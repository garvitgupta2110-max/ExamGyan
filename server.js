const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs");
const https = require("https");
const vm = require("vm");
const { OAuth2Client } = require("google-auth-library");
const mongoose = require("mongoose");
const User = require("./models/User");
const LoginHistory = require("./models/LoginHistory");
const syllabusSync = require("./services/syllabusSync");

// Load environment variables from .env if present (do not commit .env)
try {
  require("dotenv").config();
} catch (e) {
  /* optional - dotenv not installed */
}

// Optional DNS override (leave disabled by default for better compatibility)
const dns = require("dns");
if (String(process.env.FORCE_GOOGLE_DNS || "").toLowerCase() === "true") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";
const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID_HERE";
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || null;
// Generative AI (Gemini) configuration
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || null; // set this to your API key in the environment
const GEMINI_QUIZ_MODEL = process.env.GEMINI_QUIZ_MODEL || "gemini-2.5-flash";
const GEMINI_BACKUP_MODELS = (
  process.env.GEMINI_BACKUP_MODELS || "gemini-2.5-pro,gemini-2.0-flash"
)
  .split(",")
  .map((model) => model.trim())
  .filter(Boolean);
const QUIZ_REQUEST_TIMEOUT_MS = Number(
  process.env.QUIZ_REQUEST_TIMEOUT_MS || 22000,
);
const QUIZ_REQUEST_RETRIES = Math.max(
  1,
  Number(process.env.QUIZ_REQUEST_RETRIES || 1),
);
const ALLOWED_COURSES = new Set([
  "General",
  "JEE Main",
  "JEE Advanced",
  "BITSAT",
  "VITEEE",
  "SRMJEEE",
  "COMEDK",
  "MHT-CET",
  "KCET",
  "WBJEE",
  "NEET UG",
  "AIIMS Nursing",
  "JIPMER",
  "FMGE",
  "NEET PG",
  "INI-CET",
  "NEET SS",
  "CAT",
  "XAT",
  "MAT",
  "CMAT",
  "IPMAT",
  "CUET UG",
  "UPSC CSE",
  "UPSC",
  "UPSC EPFO",
  "SSC CGL",
  "SSC",
  "Banking PO",
  "Bank PO",
  "IBPS PO",
  "SBI PO",
  "IBPS RRB PO",
  "Railway RRB",
  "NDA CDS",
  "State PSC",
  "GK and Current Affairs",
  "GK",
  "SAT",
  "PSAT/NMSQT",
  "ACT",
  "GRE",
  "GRE Subject Test",
  "GMAT",
  "TOEFL IELTS",
]);
const ALLOWED_DIFFICULTIES = new Set(["Easy", "Medium", "Hard"]);
const ALLOWED_FORMATS = new Set(["Standard", "PYQ"]);
const ALLOWED_MODES = new Set([
  "PYQ Sprint",
  "Concept Builder",
  "Mock Test",
  "Revision Blast",
  "Rapid Fire",
]);

mongoose.set("bufferCommands", false);

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("ERROR: MONGO_URI is not set in .env file");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  })
  .then(() => console.log("[OK] MongoDB connected successfully"))
  .catch((err) => {
    console.error("[ERROR] MongoDB connection error:", err.message);
    console.error("   Check your MONGO_URI and network/firewall settings.");
  });

function ensureMongoConnected(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error:
        "Database not connected. Please check MONGO_URI and network/DNS settings.",
    });
  }
  next();
}

// Initialize Google OAuth client
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("."));

// Public runtime config for frontend (non-secret values only)
app.get("/api/config/public", (req, res) => {
  const hasGoogleClientId =
    GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID_HERE";

  res.json({
    googleClientId: hasGoogleClientId ? GOOGLE_CLIENT_ID : null,
  });
});

const examsDataFile = path.join(__dirname, "data", "exams.js");
let examsDataCache = {
  mtimeMs: 0,
  payload: { exams: [], categories: ["All"], countries: ["All"] },
};

function loadExamDatasetFromFile() {
  const source = fs.readFileSync(examsDataFile, "utf8");
  const context = {};
  vm.createContext(context);

  vm.runInContext(
    `${source}
globalThis.__EXAMS_DATA__ = typeof EXAMS_DATA !== 'undefined' ? EXAMS_DATA : [];
globalThis.__CATEGORIES__ = typeof CATEGORIES !== 'undefined' ? CATEGORIES : [];
globalThis.__COUNTRIES__ = typeof COUNTRIES !== 'undefined' ? COUNTRIES : [];`,
    context,
    { timeout: 2500 },
  );

  const exams = Array.isArray(context.__EXAMS_DATA__)
    ? context.__EXAMS_DATA__
    : [];
  const categories =
    Array.isArray(context.__CATEGORIES__) && context.__CATEGORIES__.length
      ? context.__CATEGORIES__
      : [
          "All",
          ...Array.from(new Set(exams.map((e) => e.category).filter(Boolean))),
        ];
  const countries =
    Array.isArray(context.__COUNTRIES__) && context.__COUNTRIES__.length
      ? context.__COUNTRIES__
      : [
          "All",
          ...Array.from(new Set(exams.map((e) => e.country).filter(Boolean))),
        ];

  return {
    exams,
    categories,
    countries,
  };
}

function getExamDataset() {
  const stat = fs.statSync(examsDataFile);
  if (!examsDataCache.payload || examsDataCache.mtimeMs !== stat.mtimeMs) {
    examsDataCache = {
      mtimeMs: stat.mtimeMs,
      payload: loadExamDatasetFromFile(),
    };
  }
  return examsDataCache.payload;
}

app.get("/api/exams", async (req, res) => {
  try {
    const dataset = getExamDataset();
    const { id } = req.query || {};
    if (id) {
      const exam = dataset.exams.find((item) => String(item.id) === String(id));
      if (!exam) {
        return res.status(404).json({ error: "Exam not found" });
      }
      const shouldRefreshSync =
        !req.query ||
        req.query.sync === undefined ||
        req.query.sync === null ||
        String(req.query.sync).toLowerCase() === "1" ||
        String(req.query.sync).toLowerCase() === "true";
      const syncedExam = await syllabusSync.syncExam(exam, {
        forceRefresh: shouldRefreshSync,
      });
      return res.json({ exam: syncedExam });
    }

    const examsWithSync = syllabusSync.attachSyllabusSyncCache(dataset.exams);
    syllabusSync.scheduleDatasetSync(dataset.exams);

    res.json({
      exams: examsWithSync,
      categories: dataset.categories,
      countries: dataset.countries,
      syncedAt: new Date().toISOString(),
      syllabusSync: syllabusSync.getSyncOverview(examsWithSync),
    });
  } catch (error) {
    console.error("Dynamic exams load error:", error.message);
    res.status(500).json({ error: "Failed to load exams dataset dynamically" });
  }
});

function buildFallbackQuiz(
  topic,
  count,
  course = "General",
  difficulty = "Medium",
  format = "Standard",
  mode = "PYQ Sprint",
) {
  const safeCount = Number.isInteger(count) ? count : parseInt(count, 10);
  const total = Math.min(Math.max(safeCount || 5, 1), 20);
  const labels = ["A", "B", "C", "D"];
  const normalizedTopic = String(topic || "this topic").trim();
  const normalizedCourse = String(course || "General").trim();
  const normalizedDifficulty = String(difficulty || "Medium").trim();
  const normalizedMode = String(mode || "PYQ Sprint").trim();

  const normalizeCourseGroup = (value) => {
    const text = String(value || "").toLowerCase();
    if (
      text.includes("jee") ||
      text.includes("engineering") ||
      text.includes("bitsat")
    ) {
      return "engineering";
    }
    if (
      text.includes("neet") ||
      text.includes("medical") ||
      text.includes("aiims") ||
      text.includes("fmge")
    ) {
      return "medical";
    }
    if (
      text.includes("upsc") ||
      text.includes("ssc") ||
      text.includes("bank") ||
      text.includes("rrb") ||
      text.includes("nda") ||
      text.includes("government")
    ) {
      return "government";
    }
    if (
      text.includes("cat") ||
      text.includes("xat") ||
      text.includes("mat") ||
      text.includes("cmat") ||
      text.includes("mba")
    ) {
      return "management";
    }
    if (
      text.includes("sat") ||
      text.includes("act") ||
      text.includes("gre") ||
      text.includes("gmat")
    ) {
      return "international";
    }
    return "general";
  };

  const focusByGroup = {
    engineering: "multi-step concept + calculation",
    medical: "concept clarity + NCERT alignment",
    government: "accuracy + elimination strategy",
    management: "speed + selection of approach",
    international: "reasoning + precision in fundamentals",
    general: "concept understanding + exam discipline",
  };

  const rotateOptions = (options, answerIndex, shift) => {
    const size = options.length;
    const normalizedShift = ((shift % size) + size) % size;
    const rotated = [];
    for (let i = 0; i < size; i += 1) {
      rotated.push(options[(i + normalizedShift) % size]);
    }
    const newAnswerIndex = (answerIndex - normalizedShift + size) % size;
    return { rotated, newAnswerIndex };
  };

  const buildMcqTemplates = (group) => {
    const focus = focusByGroup[group] || focusByGroup.general;
    return [
      {
        question: `In ${normalizedTopic}, what should be the first reliable step for a ${normalizedDifficulty.toLowerCase()} question?`,
        options: [
          "Identify givens, unknowns, and constraints before applying any formula.",
          "Start substituting values immediately to save time.",
          "Skip assumptions and jump straight to the final option.",
          "Pick the longest option as it is usually correct.",
        ],
        answerIndex: 0,
        solution:
          "Step 1: Read the prompt and extract known quantities. Step 2: Define exactly what is being asked. Step 3: Choose the method that matches constraints.",
        reviewNote: `For ${normalizedTopic}, structure beats speed in the first 20 seconds of solving.`,
        solutionHint: "Write givens and target in one line before solving.",
      },
      {
        question: `A common trap in ${normalizedTopic} questions is:`,
        options: [
          "Ignoring domain, sign, or boundary conditions.",
          "Checking units before finalizing the answer.",
          "Comparing two close options using a quick sanity test.",
          "Re-reading the final line of the question.",
        ],
        answerIndex: 0,
        solution:
          "Step 1: Most errors occur when hidden constraints are ignored. Step 2: Boundary/domain checks remove invalid results. Step 3: This prevents high-frequency mistakes.",
        reviewNote: `Always run a quick domain and sign check in ${normalizedTopic}.`,
        solutionHint: "If two answers are close, test constraints first.",
      },
      {
        question: `For ${normalizedCourse} ${normalizedMode} pattern, the best way to improve accuracy in ${normalizedTopic} is:`,
        options: [
          "Attempt all questions in one go without review.",
          "Spend equal time on every question irrespective of difficulty.",
          "Use a two-pass strategy: sure questions first, tricky ones later.",
          "Avoid rough work to save time.",
        ],
        answerIndex: 2,
        solution:
          "Step 1: First pass captures high-confidence marks. Step 2: Second pass handles medium/hard items with remaining time. Step 3: This reduces avoidable negatives.",
        reviewNote: `${normalizedMode} works best with controlled attempt sequencing.`,
        solutionHint: "Lock easy marks first, then return to medium questions.",
      },
      {
        question: `When a ${normalizedTopic} question provides extra data, you should:`,
        options: [
          "Use every number in the statement no matter what.",
          "Filter relevant data and map it to the required relation.",
          "Ignore all data and guess by elimination only.",
          "Convert the question into memory recall only.",
        ],
        answerIndex: 1,
        solution:
          "Step 1: Identify what the final quantity depends on. Step 2: Keep only relevant values. Step 3: Extra data is often a distractor in exam settings.",
        reviewNote: `Data filtering is a high-impact skill for ${focus} in ${normalizedTopic}.`,
        solutionHint: "Ask: does this value affect the target variable directly?",
      },
      {
        question: `What is the strongest last-step check for a ${normalizedTopic} answer?`,
        options: [
          "Re-read the question and test if the answer satisfies asked conditions.",
          "Change the option if it looks too simple.",
          "Match with memory even if setup differs.",
          "Skip verification to save 10 seconds.",
        ],
        answerIndex: 0,
        solution:
          "Step 1: Final checks should verify condition-fit, not just arithmetic. Step 2: A quick sanity scan catches sign/unit/interpretation errors. Step 3: Then lock response.",
        reviewNote: "Final 5-second verification saves significant negative marking.",
        solutionHint: "Check unit, sign, and whether question asks value/range/count.",
      },
      {
        question: `In timed practice for ${normalizedTopic}, what indicates an efficient approach?`,
        options: [
          "High attempts with many avoidable errors.",
          "Balanced speed with stable accuracy and review markers.",
          "Skipping all medium questions.",
          "Spending maximum time on first two questions.",
        ],
        answerIndex: 1,
        solution:
          "Step 1: Efficiency combines hit-rate and pace. Step 2: Sustainable attempt pattern is better than random speed spikes. Step 3: Track both timing and correctness.",
        reviewNote: "Measure efficiency by score per minute with error trend.",
        solutionHint: "Don’t optimize attempts; optimize net score.",
      },
    ];
  };

  const buildNumericalQuestion = (index) => {
    const attempted = 10 + ((index * 3) % 7); // 10..16
    const wrong = 1 + (index % 3); // 1..3
    const correct = Math.max(0, attempted - wrong);
    const score = correct * 4 - wrong;
    return {
      question: `[${normalizedCourse} - ${normalizedDifficulty} - ${normalizedMode}] ${normalizedTopic} - Numerical ${index}: In a +4/-1 scheme, attempted = ${attempted}, correct = ${correct}. Find total score.`,
      section: "B",
      type: "Numerical",
      options: [],
      answer: String(score),
      solution: `Step 1: Wrong answers = attempted - correct = ${attempted} - ${correct} = ${wrong}. Step 2: Score = (4 x correct) - (1 x wrong). Step 3: Score = (4 x ${correct}) - ${wrong} = ${score}.`,
      reviewNote:
        "In numerical questions, convert words to equations first, then compute.",
      solutionHint: "Use Score = 4C - W.",
    };
  };

  const group = normalizeCourseGroup(normalizedCourse);
  const templates = buildMcqTemplates(group);
  const questions = [];

  for (let i = 1; i <= total; i += 1) {
    const pyqNumericalEligible =
      format === "PYQ" &&
      (group === "engineering" ||
        group === "management" ||
        group === "international" ||
        normalizedCourse === "General") &&
      i % 4 === 0;

    if (pyqNumericalEligible) {
      questions.push(buildNumericalQuestion(i));
      continue;
    }

    const template = templates[(i - 1) % templates.length];
    const shift = (i + normalizedTopic.length + normalizedCourse.length) % 4;
    const { rotated, newAnswerIndex } = rotateOptions(
      template.options,
      template.answerIndex,
      shift,
    );

    questions.push({
      question: `[${normalizedCourse} - ${normalizedDifficulty} - ${normalizedMode}] ${template.question}`,
      section: "A",
      type: "MCQ",
      options: rotated,
      answer: labels[newAnswerIndex],
      solution: template.solution,
      reviewNote: template.reviewNote,
      solutionHint: template.solutionHint,
    });
  }

  return questions;
}

function stripCodeFences(text) {
  if (typeof text !== "string") return text;
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

const RETRYABLE_HTTP_STATUS = new Set([408, 429, 500, 502, 503, 504]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getMongoStatusLabel() {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] || "unknown";
}

function extractQuizText(responseData) {
  if (
    responseData &&
    Array.isArray(responseData.candidates) &&
    responseData.candidates[0] &&
    responseData.candidates[0].content &&
    Array.isArray(responseData.candidates[0].content.parts) &&
    responseData.candidates[0].content.parts[0]
  ) {
    return stripCodeFences(
      responseData.candidates[0].content.parts[0].text || null,
    );
  }
  return null;
}

function parseQuizPayload(questionsText, expectedCount) {
  let parsed;
  try {
    parsed = JSON.parse(questionsText);
  } catch (error) {
    return { ok: false, error: "invalid JSON payload" };
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return { ok: false, error: "empty or non-array quiz payload" };
  }

  if (expectedCount && parsed.length !== expectedCount) {
    return {
      ok: false,
      error: `expected ${expectedCount} questions, got ${parsed.length}`,
    };
  }

  for (const [index, item] of parsed.entries()) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: `question ${index + 1} is not an object` };
    }
    if (typeof item.question !== "string" || !item.question.trim()) {
      return { ok: false, error: `question ${index + 1} missing question text` };
    }
    if (typeof item.answer !== "string" || !item.answer.trim()) {
      return { ok: false, error: `question ${index + 1} missing answer` };
    }

    const type = String(item.type || "");
    const options = Array.isArray(item.options) ? item.options : [];
    if (type === "MCQ" && options.length !== 4) {
      return {
        ok: false,
        error: `question ${index + 1} has invalid MCQ options`,
      };
    }
    if (type === "Numerical" && options.length !== 0) {
      return {
        ok: false,
        error: `question ${index + 1} numerical question must not have options`,
      };
    }
  }

  return { ok: true, parsed, normalizedText: JSON.stringify(parsed) };
}

function buildQuizPrompt({ topic, count, course, difficulty, format, mode }) {
  if (format === "PYQ") {
    return `You are a senior exam question designer for ${course} with expertise in creating high-quality, fair questions.

CREATE exactly ${count} PYQ-style questions on "${topic}" with difficulty "${difficulty}" for "${mode}" mode.

QUALITY STANDARDS (MUST FOLLOW):
✓ Questions must be factually CORRECT and well-verified
✓ Solutions must be ACCURATE - double-check all calculations
✓ Mix conceptual + calculative problems
✓ Fair, student-friendly wording (no trick questions)
✓ Self-contained questions (no missing information)
✓ Solutions should explain WHY, not just HOW
✓ Numerical values should be realistic and meaningful

SOLUTION FORMAT (for each question):
- Step 1: [Identify concept/formula]
- Step 2: [Apply formula with calculation]
- Step 3: [Verify answer logic]

Return ONLY valid JSON array with EXACTLY this structure:
[{
  "question": "Clear, unambiguous question text",
  "section": "A" or "B",
  "type": "MCQ" or "Numerical",
  "options": [4 strings for MCQ, empty array for Numerical],
  "answer": "correct answer as string",
  "solution": "DETAILED 3-step solution explaining the concept and calculation",
  "reviewNote": "Key insight or concept to remember (max 80 chars)",
  "solutionHint": "Single useful hint for solving (max 60 chars)"
}]

CRITICAL: Verify all answers are 100% correct before including them.`;
  }

  return `You are a senior exam question designer for ${course} with expertise in creating high-quality questions.

GENERATE exactly ${count} multiple-choice questions on "${topic}" with difficulty "${difficulty}" for "${mode}" mode.

QUALITY STANDARDS (MUST FOLLOW):
✓ Questions must be FACTUALLY CORRECT - verify all answers
✓ Solutions must be ACCURATE with step-by-step explanation
✓ Mix concept-based and application-based questions
✓ Fair wording - no trick questions or ambiguity
✓ Each question should test one key concept
✓ Solutions should explain the reasoning, not just the answer

SOLUTION FORMAT (for each question):
- Concept: [Name the concept being tested]
- Step 1: [Initial approach]
- Step 2: [Application with calculation]
- Step 3: [Verification and answer confirmation]

Return ONLY valid JSON array with EXACTLY this structure:
[{
  "question": "Clear, unambiguous multiple-choice question",
  "section": "A",
  "type": "MCQ",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": "The exact correct option text",
  "solution": "DETAILED 3-step solution with concept explanation and calculation verification",
  "reviewNote": "Key concept being tested (max 80 chars)",
  "solutionHint": "Most helpful hint for solving this question (max 60 chars)"
}]

CRITICAL: Verify all answers are 100% correct.`;
}

async function callGeminiQuiz({
  model,
  topic,
  count,
  course,
  difficulty,
  format,
  mode,
}) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GOOGLE_API_KEY}`;
  const prompt = buildQuizPrompt({
    topic,
    count,
    course,
    difficulty,
    format,
    mode,
  });
  const tokenBudgetPerQuestion = format === "PYQ" ? 240 : 180;
  const maxOutputTokens = 8192;
  const body = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens,
      responseMimeType: "application/json",
      thinkingConfig: {
        thinkingBudget: 0,
      },
    },
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), QUIZ_REQUEST_TIMEOUT_MS);

  try {
    const fetchFn =
      typeof fetch !== "undefined"
        ? fetch
        : (await import("node-fetch")).default;
    const response = await fetchFn(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const responseData = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        retryable: RETRYABLE_HTTP_STATUS.has(response.status),
        warning: `Gemini API error (${model}): ${responseData?.error?.message || `HTTP ${response.status}`}`,
        responseData,
      };
    }

    const questions = extractQuizText(responseData);
    if (!questions) {
      return {
        ok: false,
        retryable: false,
        warning: `Gemini returned empty response (${model}).`,
        responseData,
      };
    }

    const parsedQuiz = parseQuizPayload(questions, count);
    if (!parsedQuiz.ok) {
      return {
        ok: false,
        retryable: true,
        warning: `Gemini returned malformed quiz JSON (${model}): ${parsedQuiz.error}.`,
        responseData,
      };
    }

    return {
      ok: true,
      model,
      questions: parsedQuiz.normalizedText,
      responseData,
    };
  } catch (error) {
    const isAbort = error && error.name === "AbortError";
    return {
      ok: false,
      retryable: true,
      warning: `Gemini request failed (${model}): ${isAbort ? "request timed out" : error.message || "unknown error"}`,
    };
  } finally {
    clearTimeout(timeout);
  }
}

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    uptimeSeconds: Math.floor(process.uptime()),
    serverTime: new Date().toISOString(),
    mongodb: getMongoStatusLabel(),
    quiz: {
      apiKeyConfigured: Boolean(GOOGLE_API_KEY),
      primaryModel: GEMINI_QUIZ_MODEL,
      backupModels: GEMINI_BACKUP_MODELS,
    },
    payments: {
      stripeConfigured: Boolean(STRIPE_SECRET_KEY),
    },
  });
});

async function createStripeCheckoutSession({ amount, planName, paymentMethod, currency = "INR" }, req) {
  const data = new URLSearchParams();
  const allowedMethods = new Set(["card", "upi", "netbanking"]);
  const requestedMethod = allowedMethods.has(paymentMethod) ? paymentMethod : "card";

  const paymentTypes = [requestedMethod];
  if (requestedMethod !== "card") {
    paymentTypes.push("card");
  }

  paymentTypes.forEach((type) => {
    data.append("payment_method_types[]", type);
  });

  data.append("mode", "payment");
  data.append("line_items[0][price_data][currency]", currency);
  data.append("line_items[0][price_data][product_data][name]", `Exam Gyan ${planName || "Premium"} Plan`);
  data.append("line_items[0][price_data][product_data][description]", `Payment for ${planName || "Premium"} plan on Exam Gyan`);
  data.append("line_items[0][price_data][unit_amount]", String(Math.round(Number(amount) * 100)));
  data.append("line_items[0][quantity]", "1");
  data.append(
    "success_url",
    `${req.protocol}://${req.get("host")}/payment.html?status=success&plan=${encodeURIComponent(
      planName || "Premium",
    )}`,
  );
  data.append(
    "cancel_url",
    `${req.protocol}://${req.get("host")}/payment.html?status=cancel`,
  );

  return new Promise((resolve, reject) => {
    const options = {
      hostname: "api.stripe.com",
      path: "/v1/checkout/sessions",
      method: "POST",
      headers: {
        Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    };

    const stripeReq = https.request(options, (stripeRes) => {
      let body = "";
      stripeRes.on("data", (chunk) => {
        body += chunk;
      });
      stripeRes.on("end", () => {
        try {
          const json = JSON.parse(body);
          if (stripeRes.statusCode >= 200 && stripeRes.statusCode < 300) {
            resolve(json);
          } else {
            reject(new Error(json.error?.message || "Stripe API error"));
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    stripeReq.on("error", reject);
    stripeReq.write(data.toString());
    stripeReq.end();
  });
}

app.post("/api/payments/create", async (req, res) => {
  if (!STRIPE_SECRET_KEY) {
    return res.status(500).json({
      error:
        "Stripe payment processing is not configured. Add STRIPE_SECRET_KEY to your backend .env file.",
    });
  }

  const { amount, planName, paymentMethod } = req.body || {};
  const numericAmount = Number(amount);

  if (!numericAmount || numericAmount <= 0) {
    return res.status(400).json({ error: "Invalid payment amount provided." });
  }

  try {
    const session = await createStripeCheckoutSession({
      amount: numericAmount,
      planName,
      paymentMethod,
    }, req);

    return res.json({
      success: true,
      checkoutUrl: session.url,
    });
  } catch (error) {
    console.error("Stripe checkout session failed:", error.message || error);
    return res.status(500).json({
      error:
        "Could not create a Stripe checkout session. Check your STRIPE_SECRET_KEY and Stripe account settings.",
    });
  }
});

// Quiz generation endpoint (Gemini proxy)
app.post("/api/quiz", async (req, res) => {
  const { topic, numQuestions, course, difficulty, format, mode } =
    req.body || {};
  if (!topic || !numQuestions)
    return res
      .status(400)
      .json({ error: "Topic and numQuestions are required" });
  const parsedCount = Math.min(
    Math.max(parseInt(numQuestions, 10) || 5, 1),
    20,
  );
  const requestedCourse = String(course || "General").trim();
  const requestedDifficulty = String(difficulty || "Medium").trim();
  const requestedFormat = String(format || "PYQ").trim();
  const requestedMode = String(mode || "PYQ Sprint").trim();
  const sanitizedCourse = ALLOWED_COURSES.has(requestedCourse)
    ? requestedCourse
    : "General";
  const sanitizedDifficulty = ALLOWED_DIFFICULTIES.has(requestedDifficulty)
    ? requestedDifficulty
    : "Medium";
  const sanitizedFormat = ALLOWED_FORMATS.has(requestedFormat)
    ? requestedFormat
    : "PYQ";
  const sanitizedMode = ALLOWED_MODES.has(requestedMode)
    ? requestedMode
    : "PYQ Sprint";
  const fallbackQuestions = buildFallbackQuiz(
    topic,
    parsedCount,
    sanitizedCourse,
    sanitizedDifficulty,
    sanitizedFormat,
    sanitizedMode,
  );
  const sanitizedTopic = String(topic).trim().slice(0, 120);

  if (!GOOGLE_API_KEY) {
    return res.json({
      questions: JSON.stringify(fallbackQuestions),
      source: "fallback",
      course: sanitizedCourse,
      difficulty: sanitizedDifficulty,
      format: sanitizedFormat,
      mode: sanitizedMode,
      warning: "GOOGLE_API_KEY missing. Generated local fallback quiz.",
    });
  }

  const modelsToTry = [
    ...new Set([GEMINI_QUIZ_MODEL, ...GEMINI_BACKUP_MODELS]),
  ];
  const warnings = [];

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= QUIZ_REQUEST_RETRIES; attempt += 1) {
      const result = await callGeminiQuiz({
        model,
        topic: sanitizedTopic,
        count: parsedCount,
        course: sanitizedCourse,
        difficulty: sanitizedDifficulty,
        format: sanitizedFormat,
        mode: sanitizedMode,
      });

      if (result.ok) {
        return res.json({
          questions: result.questions,
          raw: result.responseData,
          source: "gemini",
          model: result.model,
          attempts: attempt,
          course: sanitizedCourse,
          difficulty: sanitizedDifficulty,
          format: sanitizedFormat,
          mode: sanitizedMode,
        });
      }

      warnings.push(result.warning);
      if (!result.retryable || attempt === QUIZ_REQUEST_RETRIES) {
        break;
      }
      await sleep(450 * attempt);
    }
  }

  const primaryWarning = warnings[0] || "Gemini request failed.";
  const quotaDetected = warnings.some((item) =>
    /quota exceeded|rate[_ -]?limit|billing/i.test(String(item || "")),
  );
  const friendlyWarning = quotaDetected
    ? "Gemini quota limit reached. Showing smart fallback quiz for now."
    : primaryWarning;

  res.json({
    questions: JSON.stringify(fallbackQuestions),
    source: "fallback",
    course: sanitizedCourse,
    difficulty: sanitizedDifficulty,
    format: sanitizedFormat,
    mode: sanitizedMode,
    warning: friendlyWarning,
    diagnostics: warnings.slice(0, 4),
  });
});

// Chat endpoint (Gemini proxy)
app.post("/chat", async (req, res) => {
  const message = String(req.body?.message || "").trim();
  if (!message) {
    return res.status(400).json({ error: "Message required" });
  }
  if (!GOOGLE_API_KEY) {
    return res.status(503).json({
      error: "GOOGLE_API_KEY missing. Set it in the backend .env file.",
    });
  }

  const model = process.env.GEMINI_CHAT_MODEL || GEMINI_QUIZ_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GOOGLE_API_KEY}`;
  const systemPrompt =
    "You are Exam Gyan AI, a highly intelligent career counselor. " +
    "If a user asks ANY question regarding a job, career path, skills, or professional requirements, you must answer it fully and directly without any restrictions. " +
    "However, ONLY if they strictly ask for specific university course recommendations, you must first ask what their 'budget' is for their studies. Once you know their budget, recommend courses that fit their financial capacity. " +
    "Be concise, friendly, and respond in the same language as the user (Hindi or English).";
  const body = {
    contents: [
      {
        parts: [{ text: `${systemPrompt}
User: ${message}` }],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 512,
      thinkingConfig: {
        thinkingBudget: 0,
      },
    },
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), QUIZ_REQUEST_TIMEOUT_MS);

  try {
    const fetchFn =
      typeof fetch !== "undefined"
        ? fetch
        : (await import("node-fetch")).default;
    const response = await fetchFn(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const responseData = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(502).json({
        error:
          responseData?.error?.message ||
          `Gemini API error (HTTP ${response.status})`,
      });
    }

    const reply = extractQuizText(responseData);
    if (!reply) {
      return res.status(502).json({ error: "Empty Gemini response." });
    }

    return res.json({ reply });
  } catch (error) {
    const isAbort = error && error.name === "AbortError";
    return res.status(502).json({
      error: isAbort ? "Gemini request timed out." : error.message,
    });
  } finally {
    clearTimeout(timeout);
  }
});


// Helper functions - Users
// Now using Mongoose models directly in routes or minimal wrappers if essential logic exists.

async function findUserByEmail(email) {
  return await User.findOne({ email: email.toLowerCase() });
}

async function findUserById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return await User.findById(id);
}

// Helper functions - Login History

async function recordLogin(userId, method, ipAddress, userAgent) {
  const loginRecord = new LoginHistory({
    userId,
    method, // 'email' or 'google' or 'github'
    ipAddress: ipAddress || "unknown",
    userAgent: userAgent || "unknown",
    successful: true,
    timestamp: new Date(),
  });
  await loginRecord.save();
  return loginRecord;
}

function generateToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" },
  );
}

// Middleware to verify token
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Routes

// Register endpoint
app.post("/api/auth/register", ensureMongoConnected, async (req, res) => {
  const { email, password, name } = req.body;

  // Validation
  if (!email || !password || !name) {
    return res
      .status(400)
      .json({ error: "Email, password, and name are required" });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters" });
  }

  // Check if user already exists
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({ error: "Email already registered" });
  }

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const freeUsersCount = await User.countDocuments({ subscriptionPlan: "free" });
    const isFreeUser = freeUsersCount < 100;

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      loginMethods: ["email"],
      isOAuthUser: false,
      subscriptionPlan: isFreeUser ? "free" : "standard",
      freeAccessGrantedAt: isFreeUser ? new Date() : null,
    });

    await newUser.save();

    // Generate token
    const token = generateToken(newUser);

    // Record initial login
    const ipAddress = req.ip || req.connection.remoteAddress || "unknown";
    const userAgent = req.get("user-agent") || "unknown";
    await recordLogin(newUser._id, "email", ipAddress, userAgent);

    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        subscriptionPlan: newUser.subscriptionPlan,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
});

// Login endpoint
app.post("/api/auth/login", ensureMongoConnected, async (req, res) => {
  const { email, password, remember } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Compare password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Update remember me preference and lastLogin
    user.lastLogin = new Date();
    if (remember) {
      user.remember = true;
    }
    await user.save();

    // Generate token
    const token = generateToken(user);

    // Record login in history
    const ipAddress = req.ip || req.connection.remoteAddress || "unknown";
    const userAgent = req.get("user-agent") || "unknown";
    await recordLogin(user._id, "email", ipAddress, userAgent);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        subscriptionPlan: user.subscriptionPlan || "standard",
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
});

// Verify token endpoint
app.post("/api/auth/verify", verifyToken, (req, res) => {
  res.json({
    valid: true,
    user: req.user,
  });
});

// Get current user endpoint
app.get("/api/auth/me", verifyToken, ensureMongoConnected, async (req, res) => {
  try {
    const user = await findUserByEmail(req.user.email);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        subscriptionPlan: user.subscriptionPlan || "standard",
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
});

// Logout endpoint
app.post("/api/auth/logout", (req, res) => {
  // Token invalidation happens on client-side by deleting the token
  // In production, you might want to use a token blacklist
  res.json({ message: "Logout successful" });
});

// Change password endpoint
app.post(
  "/api/auth/change-password",
  verifyToken,
  ensureMongoConnected,
  async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ error: "Current and new passwords are required" });
  }

  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ error: "New password must be at least 6 characters" });
  }

  try {
    const user = await findUserByEmail(req.user.email);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
  },
);

// Forgot password endpoint (generates reset token)
app.post("/api/auth/forgot-password", ensureMongoConnected, async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    const user = await findUserByEmail(email);

    if (!user) {
      // For security, don't reveal if email exists
      return res.json({ message: "If email exists, reset link sent" });
    }

    // Generate reset token
    const resetToken = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" },
    );

    // In production, send email with reset link
    // For now, just return the token for testing
    console.log(`Password reset token for ${email}: ${resetToken}`);

    res.json({
      message: "If email exists, reset link sent",
      // Remove this in production - only for testing
      resetToken:
        process.env.NODE_ENV === "development" ? resetToken : undefined,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
});

// Reset password endpoint
app.post("/api/auth/reset-password", ensureMongoConnected, async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res
      .status(400)
      .json({ error: "Token and new password are required" });
  }

  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await findUserByEmail(decoded.email);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Reset token has expired" });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
});

// Google OAuth endpoint
app.post("/api/auth/google", ensureMongoConnected, async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: "Token is required" });
  }

  try {
    // Verify Google token
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload.email;
    const name = payload.name;
    const googleId = payload.sub;
    const profilePicture = payload.picture;

    // Check if user exists
    let user = await findUserByEmail(email);
    let isNewUser = false;

    if (!user) {
      // Create new user from Google data
      isNewUser = true;
      user = new User({
        name: name,
        email: email.toLowerCase(),
        googleId: googleId,
        profilePicture: profilePicture,
        loginMethods: ["google"],
        isOAuthUser: true,
      });
      await user.save();
    } else {
      // Update existing user
      if (!user.googleId) user.googleId = googleId;
      if (!user.loginMethods.includes("google")) {
        user.loginMethods.push("google");
      }
      user.profilePicture = profilePicture;
      user.lastLogin = new Date();
      user.isOAuthUser = true;
      await user.save();
    }

    // Generate JWT token
    const jwtToken = generateToken(user);

    // Record login in history
    const ipAddress = req.ip || req.connection.remoteAddress || "unknown";
    const userAgent = req.get("user-agent") || "unknown";
    await recordLogin(user._id, "google", ipAddress, userAgent);

    res.json({
      message: "Google login successful",
      token: jwtToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        isNewUser: isNewUser,
      },
    });
  } catch (error) {
    console.error("Google token verification failed:", error);
    res.status(401).json({ error: "Invalid Google token" });
  }
});

// Get login history for current user
app.get(
  "/api/auth/login-history",
  verifyToken,
  ensureMongoConnected,
  async (req, res) => {
  try {
    const recentLogins = await LoginHistory.find({ userId: req.user.id })
      .sort({ timestamp: -1 })
      .limit(10);

    const totalLogins = await LoginHistory.countDocuments({
      userId: req.user.id,
    });

    res.json({
      loginHistory: recentLogins,
      totalLogins: totalLogins,
    });
  } catch (error) {
    console.error("Login history error:", error);
    res.status(500).json({ error: "Server error: " + error.message });
  }
  },
);

// Get user profile with activity
app.get(
  "/api/auth/profile",
  verifyToken,
  ensureMongoConnected,
  async (req, res) => {
  try {
    // Try finding by ID first (from token), then email as fallback
    let user = await User.findById(req.user.id);
    if (!user && mongoose.Types.ObjectId.isValid(req.user.id)) {
      // if not found, it might be an issue, but token claims user exists.
    }
    if (!user) {
      user = await findUserByEmail(req.user.email);
    }

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Use lastLogin from user record instead of querying history significantly
    // But we need totalLogins
    const totalLogins = await LoginHistory.countDocuments({ userId: user._id });

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture, // using profilePicture from schema
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        loginMethods: user.loginMethods,
        totalLogins: totalLogins,
      },
    });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ error: "Server error: " + error.message });
  }
  },
);

// Get user activity summary
app.get(
  "/api/auth/activity",
  verifyToken,
  ensureMongoConnected,
  async (req, res) => {
  try {
    // Try finding by ID first (from token), then email as fallback
    let user = await User.findById(req.user.id);
    if (!user) {
      user = await findUserByEmail(req.user.email);
    }

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const userId = user._id;

    // Calculate login statistics
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisWeek = new Date(today);
    thisWeek.setDate(today.getDate() - 7);

    const thisMonth = new Date(today);
    thisMonth.setMonth(today.getMonth() - 1);

    // Parallel queries for performance
    const [
      totalLogins,
      loginsToday,
      loginsThisWeek,
      loginsThisMonth,
      recentLogins,
      methodStats,
    ] = await Promise.all([
      LoginHistory.countDocuments({ userId }),
      LoginHistory.countDocuments({ userId, timestamp: { $gte: today } }),
      LoginHistory.countDocuments({ userId, timestamp: { $gte: thisWeek } }),
      LoginHistory.countDocuments({ userId, timestamp: { $gte: thisMonth } }),
      LoginHistory.find({ userId }).sort({ timestamp: -1 }).limit(5),
      LoginHistory.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: "$method", count: { $sum: 1 } } },
      ]),
    ]);

    // Format method stats
    const loginsByMethod = {};
    methodStats.forEach((stat) => {
      loginsByMethod[stat._id] = stat.count;
    });

    res.json({
      activity: {
        totalLogins,
        loginsToday,
        loginsThisWeek,
        loginsThisMonth,
        loginsByMethod,
        lastLogin: recentLogins.length > 0 ? recentLogins[0].timestamp : null,
        recentLogins,
      },
    });
  } catch (error) {
    console.error("Activity error:", error);
    res.status(500).json({ error: "Server error: " + error.message });
  }
  },
);

// Admin Middleware
const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Admin role required." });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: "Server error checking admin role." });
  }
};

// Protect this route with verifyToken and isAdmin
app.get("/api/admin/stats", verifyToken, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const freeUsers = await User.countDocuments({ subscriptionPlan: "free" });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const loginsToday = await LoginHistory.countDocuments({ timestamp: { $gte: today } });
    
    res.json({
      success: true,
      stats: {
        totalUsers,
        freeUsers,
        loginsToday,
        activeTests: 0 // Mock stat for UI
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Server error fetching admin stats." });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

