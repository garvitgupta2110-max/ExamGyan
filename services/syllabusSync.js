const fs = require("fs")
const path = require("path")

const CACHE_FILE = path.join(__dirname, "..", "data", "syllabus-sync-cache.json")
const DEFAULT_TTL_MS = Math.max(
  5 * 60 * 1000,
  Number(process.env.SYLLABUS_SYNC_TTL_MS || 12 * 60 * 60 * 1000),
)
const DEFAULT_TIMEOUT_MS = Math.max(
  3000,
  Number(process.env.SYLLABUS_SYNC_TIMEOUT_MS || 8000),
)
const DEFAULT_MAX_HTML_BYTES = Math.max(
  16 * 1024,
  Number(process.env.SYLLABUS_SYNC_MAX_HTML_BYTES || 256 * 1024),
)
const DEFAULT_CONCURRENCY = Math.max(
  1,
  Number(process.env.SYLLABUS_SYNC_CONCURRENCY || 4),
)

const syncCache = new Map()
const inFlightSyncs = new Map()
let backgroundSyncPromise = null
let cachedFetchImpl = typeof fetch === "function" ? fetch.bind(globalThis) : null

loadCacheFromDisk()

function loadCacheFromDisk() {
  try {
    if (!fs.existsSync(CACHE_FILE)) return
    const raw = fs.readFileSync(CACHE_FILE, "utf8")
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object") return

    Object.entries(parsed).forEach(([key, value]) => {
      if (value && typeof value === "object") {
        syncCache.set(key, value)
      }
    })
  } catch (error) {
    console.warn("Syllabus sync cache load failed:", error.message)
  }
}

function saveCacheToDisk() {
  try {
    const serialized = {}
    syncCache.forEach((value, key) => {
      serialized[key] = value
    })
    fs.writeFileSync(CACHE_FILE, JSON.stringify(serialized, null, 2), "utf8")
  } catch (error) {
    console.warn("Syllabus sync cache save failed:", error.message)
  }
}

function isHttpUrl(value) {
  const text = String(value || "").trim()
  return /^https?:\/\//i.test(text)
}

function looksLikePdf(value) {
  return /\.pdf(?:$|[?#])/i.test(String(value || ""))
}

function getExamSyncKey(exam) {
  const id = String(exam && exam.id ? exam.id : "").trim()
  if (id) return id
  const source = getSourceDescriptor(exam)
  return source ? source.url : ""
}

function getSourceDescriptor(exam) {
  const syllabusUrl = String(exam && exam.syllabusUrl ? exam.syllabusUrl : "").trim()
  if (isHttpUrl(syllabusUrl)) {
    return {
      kind: "syllabusUrl",
      label: "Official syllabus page",
      url: syllabusUrl,
    }
  }

  const applyUrl = String(exam && exam.applyUrl ? exam.applyUrl : "").trim()
  if (isHttpUrl(applyUrl)) {
    return {
      kind: "applyUrl",
      label: "Official exam site",
      url: applyUrl,
    }
  }

  return null
}

function getCachedEntry(exam) {
  const key = getExamSyncKey(exam)
  return key ? syncCache.get(key) || null : null
}

function isFresh(entry, ttlMs = DEFAULT_TTL_MS) {
  if (!entry || !entry.checkedAt) return false
  const checkedAt = Date.parse(entry.checkedAt)
  if (!Number.isFinite(checkedAt)) return false
  return Date.now() - checkedAt < ttlMs
}

function stripTags(value) {
  return String(value || "").replace(/<[^>]+>/g, " ")
}

function decodeHtml(value) {
  const replacements = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
  }

  return String(value || "")
    .replace(/&#(\d+);/g, (_, code) => {
      const next = Number(code)
      return Number.isFinite(next) ? String.fromCharCode(next) : ""
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => {
      const next = parseInt(code, 16)
      return Number.isFinite(next) ? String.fromCharCode(next) : ""
    })
    .replace(/&([a-z]+);/gi, (_, key) => replacements[key.toLowerCase()] || "")
}

function normalizeWhitespace(value) {
  return decodeHtml(stripTags(value)).replace(/\s+/g, " ").trim()
}

function extractMetaContent(html, matcher) {
  const patterns = [
    new RegExp(
      `<meta[^>]+${matcher}[^>]+content=["']([^"']+)["'][^>]*>`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+${matcher}[^>]*>`,
      "i",
    ),
  ]

  for (const pattern of patterns) {
    const match = html.match(pattern)
    if (match && match[1]) {
      return normalizeWhitespace(match[1])
    }
  }

  return ""
}

function extractHtmlMetadata(html, fallbackUrl) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const ogTitle = extractMetaContent(html, `property=["']og:title["']`)
  const description =
    extractMetaContent(html, `name=["']description["']`) ||
    extractMetaContent(html, `property=["']og:description["']`)
  const headingMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)

  const title =
    normalizeWhitespace(ogTitle) ||
    normalizeWhitespace(titleMatch && titleMatch[1]) ||
    normalizeWhitespace(headingMatch && headingMatch[1]) ||
    buildFallbackTitle(fallbackUrl)

  return {
    title,
    summary: description,
  }
}

function buildFallbackTitle(url) {
  try {
    const parsed = new URL(url)
    const lastSegment = parsed.pathname.split("/").filter(Boolean).pop() || parsed.hostname
    const decoded = decodeURIComponent(lastSegment)
    return decoded
      .replace(/[-_]+/g, " ")
      .replace(/\.pdf$/i, "")
      .trim()
  } catch (error) {
    return ""
  }
}

async function getFetchImpl() {
  if (cachedFetchImpl) return cachedFetchImpl

  const imported = await import("node-fetch")
  cachedFetchImpl = imported.default
  return cachedFetchImpl
}

async function requestUrl(url, options = {}) {
  const fetchImpl = await getFetchImpl()
  const controller = new AbortController()
  const timeoutMs = Math.max(1000, Number(options.timeoutMs || DEFAULT_TIMEOUT_MS))
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    return await fetchImpl(url, {
      method: options.method || "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf;q=0.9,*/*;q=0.8",
        "User-Agent": "ExamGyanSyllabusSync/1.0",
      },
    })
  } finally {
    clearTimeout(timer)
  }
}

async function readResponseText(response, maxBytes = DEFAULT_MAX_HTML_BYTES) {
  if (!response || !response.body || typeof response.body.getReader !== "function") {
    return response ? response.text() : ""
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let collected = ""
  let totalBytes = 0

  try {
    while (totalBytes < maxBytes) {
      const { done, value } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      collected += decoder.decode(value, { stream: true })
      if (totalBytes >= maxBytes) break
    }
    collected += decoder.decode()
  } finally {
    try {
      await reader.cancel()
    } catch (error) {
      // Ignore cancellation errors from remote streams.
    }
  }

  return collected
}

function getContentType(response) {
  return String(
    (response && response.headers && response.headers.get("content-type")) || "",
  ).trim()
}

function getHeader(response, name) {
  return String(
    (response && response.headers && response.headers.get(name)) || "",
  ).trim()
}

function buildErrorEntry(exam, source, error, previousEntry) {
  return {
    status: previousEntry && previousEntry.checkedAt ? "cached-error" : "error",
    checkedAt: new Date().toISOString(),
    sourceKind: source ? source.kind : "missing",
    sourceLabel: source ? source.label : "Missing official source",
    sourceUrl: source ? source.url : "",
    resolvedUrl:
      (previousEntry && previousEntry.resolvedUrl) ||
      (source && source.url) ||
      "",
    title: (previousEntry && previousEntry.title) || "",
    summary: (previousEntry && previousEntry.summary) || "",
    contentType: (previousEntry && previousEntry.contentType) || "",
    lastModified: (previousEntry && previousEntry.lastModified) || "",
    etag: (previousEntry && previousEntry.etag) || "",
    httpStatus: (previousEntry && previousEntry.httpStatus) || null,
    error: String(error && error.message ? error.message : error || "Sync failed"),
    fallbackUsed: Boolean(previousEntry),
    examId: exam && exam.id ? exam.id : "",
  }
}

async function fetchExamSyllabusMetadata(exam, options = {}) {
  const source = getSourceDescriptor(exam)
  const previousEntry = getCachedEntry(exam)

  if (!source) {
    const missingEntry = {
      status: "missing-source",
      checkedAt: new Date().toISOString(),
      sourceKind: "missing",
      sourceLabel: "Missing official source",
      sourceUrl: "",
      resolvedUrl: "",
      title: "",
      summary: "",
      contentType: "",
      lastModified: "",
      etag: "",
      httpStatus: null,
      error: "This exam does not have an official syllabus link yet.",
      fallbackUsed: false,
      examId: exam && exam.id ? exam.id : "",
    }
    return missingEntry
  }

  let headResponse = null
  let response = null

  try {
    headResponse = await requestUrl(source.url, {
      method: "HEAD",
      timeoutMs: options.timeoutMs,
    })
  } catch (error) {
    headResponse = null
  }

  const headStatus = headResponse ? headResponse.status : null
  const headContentType = getContentType(headResponse)
  const shouldReadHtml =
    !headResponse ||
    !headResponse.ok ||
    /^text\/html\b/i.test(headContentType) ||
    /^application\/xhtml\+xml\b/i.test(headContentType) ||
    (!headContentType && !looksLikePdf(source.url))

  if (shouldReadHtml) {
    response = await requestUrl(source.url, {
      method: "GET",
      timeoutMs: options.timeoutMs,
    })
  } else {
    response = headResponse
  }

  const finalUrl = String((response && response.url) || source.url || "").trim()
  const contentType = getContentType(response) || headContentType
  const lastModified = getHeader(response, "last-modified") || getHeader(headResponse, "last-modified")
  const etag = getHeader(response, "etag") || getHeader(headResponse, "etag")
  const httpStatus = response ? response.status : headStatus

  if (!response || !response.ok) {
    throw new Error(
      httpStatus ? `Official site returned ${httpStatus}` : "Official site did not respond",
    )
  }

  let title = buildFallbackTitle(finalUrl || source.url)
  let summary = ""

  if (
    /^text\/html\b/i.test(contentType) ||
    /^application\/xhtml\+xml\b/i.test(contentType) ||
    (!contentType && !looksLikePdf(finalUrl || source.url))
  ) {
    const html = await readResponseText(response, options.maxHtmlBytes)
    const metadata = extractHtmlMetadata(html, finalUrl || source.url)
    title = metadata.title || title
    summary = metadata.summary || ""
  }

  const nextEntry = {
    status: "synced",
    checkedAt: new Date().toISOString(),
    sourceKind: source.kind,
    sourceLabel: source.label,
    sourceUrl: source.url,
    resolvedUrl: finalUrl || source.url,
    title,
    summary,
    contentType,
    lastModified,
    etag,
    httpStatus,
    error: "",
    fallbackUsed: false,
    examId: exam && exam.id ? exam.id : "",
  }

  return nextEntry
}

async function syncExam(exam, options = {}) {
  const key = getExamSyncKey(exam)
  const cachedEntry = getCachedEntry(exam)
  const forceRefresh = Boolean(options.forceRefresh)

  if (!key) {
    return mergeExamWithSync(exam, cachedEntry)
  }

  if (!forceRefresh && cachedEntry && isFresh(cachedEntry, options.ttlMs)) {
    return mergeExamWithSync(exam, cachedEntry)
  }

  if (inFlightSyncs.has(key)) {
    const inFlightEntry = await inFlightSyncs.get(key)
    return mergeExamWithSync(exam, inFlightEntry)
  }

  const syncPromise = (async () => {
    try {
      const nextEntry = await fetchExamSyllabusMetadata(exam, options)
      syncCache.set(key, nextEntry)
      saveCacheToDisk()
      return nextEntry
    } catch (error) {
      const errorEntry = buildErrorEntry(
        exam,
        getSourceDescriptor(exam),
        error,
        cachedEntry,
      )
      syncCache.set(key, errorEntry)
      saveCacheToDisk()
      return errorEntry
    }
  })()

  inFlightSyncs.set(key, syncPromise)

  try {
    const entry = await syncPromise
    return mergeExamWithSync(exam, entry)
  } finally {
    inFlightSyncs.delete(key)
  }
}

function mergeExamWithSync(exam, entry) {
  if (!exam || typeof exam !== "object") return exam

  const nextExam = { ...exam }
  const source = getSourceDescriptor(nextExam)
  const effectiveUrl =
    (entry && entry.resolvedUrl) ||
    (entry && entry.sourceUrl) ||
    (source && source.url) ||
    nextExam.syllabusUrl ||
    nextExam.applyUrl ||
    ""

  if (!String(nextExam.syllabusUrl || "").trim() && effectiveUrl) {
    nextExam.syllabusUrl = effectiveUrl
  }

  if (
    (!String(nextExam.syllabus || "").trim() ||
      String(nextExam.syllabusSource || "").trim() === "official-sync") &&
    entry &&
    entry.summary
  ) {
    nextExam.syllabus = entry.summary
    nextExam.syllabusSource = "official-sync"
  }

  if (!entry) {
    nextExam.syllabusSync = source
      ? {
          status: "pending",
          sourceLabel: source.label,
          sourceKind: source.kind,
          sourceUrl: source.url,
          resolvedUrl: source.url,
          title: "",
          checkedAt: "",
          summary: "",
          contentType: "",
          lastModified: "",
          etag: "",
          error: "",
          fallbackUsed: false,
        }
      : {
          status: "missing-source",
          sourceLabel: "Missing official source",
          sourceKind: "missing",
          sourceUrl: "",
          resolvedUrl: "",
          title: "",
          checkedAt: "",
          summary: "",
          contentType: "",
          lastModified: "",
          etag: "",
          error: "This exam does not have an official syllabus link yet.",
          fallbackUsed: false,
        }
    return nextExam
  }

  nextExam.syllabusSync = {
    status: entry.status || "pending",
    sourceLabel:
      entry.sourceLabel || (source ? source.label : "Official syllabus source"),
    sourceKind: entry.sourceKind || (source ? source.kind : "missing"),
    sourceUrl: entry.sourceUrl || (source ? source.url : ""),
    resolvedUrl: effectiveUrl,
    title: entry.title || "",
    checkedAt: entry.checkedAt || "",
    summary: entry.summary || "",
    contentType: entry.contentType || "",
    lastModified: entry.lastModified || "",
    etag: entry.etag || "",
    error: entry.error || "",
    httpStatus:
      entry.httpStatus === null || entry.httpStatus === undefined
        ? null
        : entry.httpStatus,
    fallbackUsed: Boolean(entry.fallbackUsed),
    isFresh: isFresh(entry),
  }

  return nextExam
}

function attachSyllabusSyncCache(exams) {
  if (!Array.isArray(exams)) return []
  return exams.map((exam) => mergeExamWithSync(exam, getCachedEntry(exam)))
}

async function runWithConcurrency(items, worker, concurrency = DEFAULT_CONCURRENCY) {
  const queue = Array.isArray(items) ? items.slice() : []
  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length) {
      const next = queue.shift()
      await worker(next)
    }
  })
  await Promise.all(workers)
}

function scheduleDatasetSync(exams, options = {}) {
  if (backgroundSyncPromise) return backgroundSyncPromise
  if (!Array.isArray(exams) || !exams.length) return Promise.resolve()

  const staleExams = exams.filter((exam) => {
    const source = getSourceDescriptor(exam)
    if (!source) return false
    const cachedEntry = getCachedEntry(exam)
    return !cachedEntry || !isFresh(cachedEntry, options.ttlMs)
  })

  if (!staleExams.length) return Promise.resolve()

  backgroundSyncPromise = runWithConcurrency(
    staleExams,
    async (exam) => {
      await syncExam(exam, {
        forceRefresh: true,
        ttlMs: options.ttlMs,
        timeoutMs: options.timeoutMs,
        maxHtmlBytes: options.maxHtmlBytes,
      })
    },
    options.concurrency,
  )
    .catch((error) => {
      console.warn("Background syllabus sync failed:", error.message)
    })
    .finally(() => {
      backgroundSyncPromise = null
    })

  return backgroundSyncPromise
}

function getSyncOverview(exams) {
  const items = Array.isArray(exams) ? exams : []
  let synced = 0
  let pending = 0
  let errors = 0
  let missing = 0

  items.forEach((exam) => {
    const status = exam && exam.syllabusSync ? exam.syllabusSync.status : "pending"
    if (status === "synced") synced += 1
    else if (status === "missing-source") missing += 1
    else if (status === "error" || status === "cached-error") errors += 1
    else pending += 1
  })

  return {
    synced,
    pending,
    errors,
    missing,
    total: items.length,
  }
}

module.exports = {
  attachSyllabusSyncCache,
  getSyncOverview,
  scheduleDatasetSync,
  syncExam,
}
