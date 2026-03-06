/**
 * Exam Gyan – shared UI logic
 */

function getExamDetailUrl(exam) {
  return "exam.html?id=" + encodeURIComponent(exam.id);
}

let examsDatasetPromise = null;
let activeExamsApiEndpoint = null;

function getExamsApiCandidates() {
  const baseCandidates = ["/api/exams"];
  try {
    if (
      typeof window !== "undefined" &&
      window.location &&
      window.location.origin
    ) {
      baseCandidates.unshift(
        `${window.location.origin.replace(/\/$/, "")}/api/exams`,
      );
      if (window.location.port !== "5001") {
        baseCandidates.push("http://127.0.0.1:5001/api/exams");
        baseCandidates.push("http://localhost:5001/api/exams");
      }
    }
  } catch (error) {
    // Ignore and keep default candidate.
  }

  return Array.from(new Set(baseCandidates));
}

function buildFallbackDataset() {
  const exams =
    typeof EXAMS_DATA !== "undefined" && Array.isArray(EXAMS_DATA)
      ? EXAMS_DATA
      : Array.isArray(window.EXAMS_DATA)
        ? window.EXAMS_DATA
        : [];
  const categories =
    typeof CATEGORIES !== "undefined" &&
    Array.isArray(CATEGORIES) &&
    CATEGORIES.length
      ? CATEGORIES
      : Array.isArray(window.CATEGORIES) && window.CATEGORIES.length
        ? window.CATEGORIES
        : [
            "All",
            ...Array.from(
              new Set(exams.map((exam) => exam.category).filter(Boolean)),
            ),
          ];
  const countries =
    typeof COUNTRIES !== "undefined" &&
    Array.isArray(COUNTRIES) &&
    COUNTRIES.length
      ? COUNTRIES
      : Array.isArray(window.COUNTRIES) && window.COUNTRIES.length
        ? window.COUNTRIES
        : [
            "All",
            ...Array.from(
              new Set(exams.map((exam) => exam.country).filter(Boolean)),
            ),
          ];
  return { exams, categories, countries };
}

function syncGlobalExamDataset(dataset) {
  if (!dataset || typeof dataset !== "object") return;
  window.EXAMS_DATA = Array.isArray(dataset.exams) ? dataset.exams : [];
  window.CATEGORIES = Array.isArray(dataset.categories)
    ? dataset.categories
    : ["All"];
  window.COUNTRIES = Array.isArray(dataset.countries)
    ? dataset.countries
    : ["All"];
}

async function fetchExamDataset(forceRefresh) {
  if (!forceRefresh && examsDatasetPromise) return examsDatasetPromise;

  examsDatasetPromise = (async () => {
    const candidates = getExamsApiCandidates();
    for (const endpoint of candidates) {
      try {
        const response = await fetch(endpoint, { cache: "no-store" });
        if (!response.ok) continue;
        const data = await response.json();
        if (!data || !Array.isArray(data.exams)) continue;
        const dataset = {
          exams: data.exams,
          categories: Array.isArray(data.categories)
            ? data.categories
            : ["All"],
          countries: Array.isArray(data.countries) ? data.countries : ["All"],
        };
        activeExamsApiEndpoint = endpoint;
        syncGlobalExamDataset(dataset);
        return dataset;
      } catch (error) {
        // Try next endpoint.
      }
    }

    const fallback = buildFallbackDataset();
    syncGlobalExamDataset(fallback);
    return fallback;
  })();

  return examsDatasetPromise;
}

async function fetchExamById(id) {
  const examId = String(id || "").trim();
  if (!examId) return null;

  const candidates = activeExamsApiEndpoint
    ? [activeExamsApiEndpoint]
    : getExamsApiCandidates();

  for (const endpoint of candidates) {
    try {
      const separator = endpoint.includes("?") ? "&" : "?";
      const response = await fetch(
        `${endpoint}${separator}id=${encodeURIComponent(examId)}`,
        { cache: "no-store" },
      );
      if (!response.ok) continue;
      const data = await response.json();
      if (data && data.exam) {
        activeExamsApiEndpoint = endpoint;
        return data.exam;
      }
    } catch (error) {
      // Try next endpoint.
    }
  }

  const dataset = await fetchExamDataset();
  return (
    (dataset.exams || []).find((exam) => String(exam.id) === examId) || null
  );
}

function renderExamCard(exam) {
  const url = getExamDetailUrl(exam);
  const hasStructuredSyllabus =
    Array.isArray(exam.syllabusSections) && exam.syllabusSections.length > 0;
  const syllabusMeta = hasStructuredSyllabus
    ? "<span>Syllabus ready</span>"
    : "";
  return (
    '<article class="exam-card">' +
    '<div class="exam-card-header">' +
    '<h3><a href="' +
    url +
    '" style="color: inherit; text-decoration: none;">' +
    escapeHtml(exam.name) +
    "</a></h3>" +
    '<span class="exam-country">' +
    escapeHtml(exam.country) +
    "</span>" +
    "</div>" +
    "<p>" +
    escapeHtml(exam.shortDesc) +
    "</p>" +
    '<div class="exam-meta">' +
    "<span>" +
    escapeHtml(exam.category) +
    "</span>" +
    "<span>" +
    escapeHtml(exam.examDate) +
    "</span>" +
    syllabusMeta +
    "</div>" +
    '<a href="' +
    url +
    '" class="btn">View details & apply</a>' +
    "</article>"
  );
}

function renderExamCards(container, exams) {
  if (!container) return;
  container.innerHTML = exams.length ? exams.map(renderExamCard).join("") : "";
}

function renderSyllabusSections(sections) {
  if (!Array.isArray(sections) || !sections.length) return "";

  return (
    '<div class="syllabus-sections">' +
    sections
      .map((section) => {
        const safeTitle = escapeHtml(section.title || "Section");
        const topics = Array.isArray(section.topics) ? section.topics : [];
        const topicsHtml = topics.length
          ? "<ul>" +
            topics
              .map((topic) => "<li>" + escapeHtml(topic) + "</li>")
              .join("") +
            "</ul>"
          : "";
        return (
          '<div class="syllabus-section">' +
          "<h3>" +
          safeTitle +
          "</h3>" +
          topicsHtml +
          "</div>"
        );
      })
      .join("") +
    "</div>"
  );
}

function renderSyllabusBlock(exam) {
  const summaryText = String(exam.syllabus || "").trim();
  const sectionsHtml = renderSyllabusSections(exam.syllabusSections);
  const noteText = String(exam.syllabusNote || "").trim();
  const referenceUrl = String(exam.syllabusUrl || exam.applyUrl || "").trim();
  const officialLink = referenceUrl
    ? '<p class="syllabus-link"><a href="' +
      escapeHtml(referenceUrl) +
      '" target="_blank" rel="noopener">View official detailed syllabus</a></p>'
    : "";
  const sourceBadge = exam.syllabusSource
    ? '<span class="syllabus-source-badge">' +
      escapeHtml(
        exam.syllabusSource === "dynamic-india"
          ? "Dynamic India Syllabus"
          : String(exam.syllabusSource),
      ) +
      "</span>"
    : "";

  if (!summaryText && !sectionsHtml && !officialLink) {
    return (
      '<p>Official syllabus not added. See the <a href="' +
      escapeHtml(exam.applyUrl) +
      '" target="_blank" rel="noopener">official site</a> for the latest syllabus.</p>'
    );
  }

  return (
    '<div class="syllabus-wrap">' +
    sourceBadge +
    (summaryText
      ? '<p class="syllabus-summary">' + escapeHtml(summaryText) + "</p>"
      : "") +
    sectionsHtml +
    officialLink +
    (noteText ? '<p class="syllabus-note">' + escapeHtml(noteText) + "</p>" : "") +
    "</div>"
  );
}

function renderExamDetail(exam) {
  return (
    '<div class="detail-hero">' +
    "<h1>" +
    escapeHtml(exam.name) +
    "</h1>" +
    '<span class="country-badge">' +
    escapeHtml(exam.country) +
    "</span>" +
    '<p style="color: var(--text-muted); font-size: 1.05rem;">' +
    escapeHtml(exam.shortDesc) +
    "</p>" +
    "</div>" +
    '<div class="detail-content">' +
    "<h2>About</h2>" +
    "<p>" +
    escapeHtml(exam.description) +
    "</p>" +
    "<h2>Eligibility</h2>" +
    "<p>" +
    escapeHtml(exam.eligibility) +
    "</p>" +
    "<h2>Important dates</h2>" +
    "<p><strong>Application deadline:</strong> " +
    escapeHtml(exam.deadline) +
    "</p>" +
    "<p><strong>Exam date:</strong> " +
    escapeHtml(exam.examDate) +
    "</p>" +
    "<h2>Syllabus</h2>" +
    renderSyllabusBlock(exam) +
    '<div class="detail-actions">' +
    '<a href="' +
    escapeHtml(exam.applyUrl) +
    '" target="_blank" rel="noopener" class="btn btn-apply">Apply on official site →</a>' +
    '<a href="exams.html" class="btn btn-outline">Back to all exams</a>' +
    "</div>" +
    "</div>"
  );
}

function escapeHtml(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
