// Quiz page logic with retry-aware networking and live connectivity state

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("quiz-form");
  const output = document.getElementById("quiz-output");
  const liveBadge = document.getElementById("quiz-live");
  const liveText = document.getElementById("quiz-live-text");
  const courseSelect = document.getElementById("quiz-course");
  const formatSelect = document.getElementById("quiz-format");
  const courseChipButtons = Array.from(
    document.querySelectorAll(".course-chip"),
  );
  if (!form || !output) return;

  const progressPanel = document.getElementById("quiz-progress");
  const progressAttemptedEl = document.getElementById(
    "quiz-progress-attempted",
  );
  const progressCorrectEl = document.getElementById("quiz-progress-correct");
  const progressWrongEl = document.getElementById("quiz-progress-wrong");
  const progressAccuracyEl = document.getElementById("quiz-progress-accuracy");
  const progressFillEl = document.getElementById("quiz-progress-fill");
  const progressMetaEl = document.getElementById("quiz-progress-meta");
  const progressNoteEl = document.getElementById("quiz-progress-note");

  const submitButton = form.querySelector('button[type="submit"]');
  const defaultButtonText = submitButton
    ? submitButton.textContent
    : "Generate Quiz";
  const API_BASE = (
    window.EXAMGYAN_API_BASE ||
    (window.location.port === "5001"
      ? window.location.origin
      : "http://localhost:5001")
  ).replace(/\/$/, "");
  const STORAGE_KEY = "examGyanQuizProgress";
  const MAX_SESSIONS = 12;
  let activeSessionId = null;
  let activeSession = null;

  // Timer & Anti-Cheat State
  let timerInterval = null;
  let timeRemainingInSeconds = 0;
  let isExamActive = false;
  let cheatWarnings = 0;
  const MAX_CHEAT_WARNINGS = 3;

  const timerBar = document.getElementById("exam-timer-bar");
  const timerDisplay = document.getElementById("exam-timer-display");
  const forceSubmitBtn = document.getElementById("btn-force-submit");
  if (timerBar) {
    timerBar.style.display = "none";
  }

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const getSafeNumber = (value) => {
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : 0;
  };

  const buildBucket = () => ({
    quizzes: 0,
    questions: 0,
    attempted: 0,
    correct: 0,
    wrong: 0,
    skipped: 0,
    ungraded: 0,
  });

  const buildEmptyProgress = () => ({
    updatedAt: null,
    totals: buildBucket(),
    byCourse: {},
    byDifficulty: {},
    byMode: {},
    sessions: [],
  });

  const loadProgress = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const base = buildEmptyProgress();
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        totals: { ...base.totals, ...(parsed.totals || {}) },
        byCourse: parsed.byCourse || {},
        byDifficulty: parsed.byDifficulty || {},
        byMode: parsed.byMode || {},
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      };
    } catch (error) {
      return buildEmptyProgress();
    }
  };

  const saveProgress = (state) => {
    const nextState = { ...state, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    return nextState;
  };

  const getBucket = (collection, key) => {
    if (!key) return null;
    if (!collection[key]) {
      collection[key] = buildBucket();
    }
    return collection[key];
  };

  const STATUS_COUNTS = {
    correct: { attempted: 1, correct: 1 },
    wrong: { attempted: 1, wrong: 1 },
    skipped: { skipped: 1 },
    ungraded: { ungraded: 1 },
  };

  const applyStatusDelta = (target, status, factor) => {
    if (!target || !status || !STATUS_COUNTS[status]) return;
    const delta = STATUS_COUNTS[status];
    Object.keys(delta).forEach((key) => {
      const nextValue = getSafeNumber(target[key]) + delta[key] * factor;
      target[key] = Math.max(0, nextValue);
    });
  };

  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const stripCodeFences = (text) => {
    if (typeof text !== "string") return text;
    return text
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  };

  const formatMathLikeText = (value) => {
    const escaped = escapeHtml(value ?? "");
    // Basic readability formatting for expressions like x^2, mL^2
    return escaped.replace(/([A-Za-z0-9)\]])\^(-?\d+)/g, "$1<sup>$2</sup>");
  };

  const formatMultilineText = (value) =>
    formatMathLikeText(value).replace(/\n/g, "<br>");

  const labels = ["A", "B", "C", "D"];

  const toPrettyAnswer = (answer, options) => {
    const raw = String(answer || "").trim();
    if (!raw) return "Not provided";

    const upper = raw.toUpperCase();
    const letterIndex = labels.indexOf(upper);
    if (letterIndex >= 0 && Array.isArray(options) && options[letterIndex]) {
      return `${upper}. ${String(options[letterIndex]).trim()}`;
    }
    return raw;
  };

  const normalizeOptionText = (value) =>
    String(value || "")
      .replace(/^[A-D][.)]\s*/i, "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");

  const resolveAnswerIndex = (answer, options) => {
    if (!Array.isArray(options) || options.length === 0) return -1;
    const raw = String(answer || "").trim();
    if (!raw) return -1;

    const letterOnly = raw.toUpperCase();
    if (labels.includes(letterOnly)) {
      return labels.indexOf(letterOnly);
    }

    const letterWithText = raw.match(/^\s*([A-D])(?:[.)]|\s|$)/i);
    if (letterWithText) {
      return labels.indexOf(letterWithText[1].toUpperCase());
    }

    const normalizedAnswer = normalizeOptionText(raw);
    return options.findIndex(
      (option) => normalizeOptionText(option) === normalizedAnswer,
    );
  };

  const updateTimerDisplay = () => {
    if (!timerDisplay) return;
    const m = Math.floor(timeRemainingInSeconds / 60).toString().padStart(2, "0");
    const s = (timeRemainingInSeconds % 60).toString().padStart(2, "0");
    timerDisplay.textContent = `${m}:${s}`;
    timerDisplay.style.color = timeRemainingInSeconds <= 30 ? "red" : "#ef4444";
  };

  const forceSubmitExam = (reason = "Time is up!") => {
    isExamActive = false;
    clearInterval(timerInterval);
    if (timerBar) timerBar.style.display = "none";
    
    const answerButtons = output.querySelectorAll(".quiz-answer-btn");
    answerButtons.forEach(btn => {
      if (btn.getAttribute("aria-expanded") === "false") btn.click();
    });

    const optionButtons = output.querySelectorAll(".quiz-option-btn");
    optionButtons.forEach(btn => {
      btn.style.pointerEvents = "none";
      btn.style.opacity = "0.7";
    });

    alert(`Exam Ended: ${reason}`);
  };

  const startTimer = (totalSeconds) => {
    if (timerInterval) clearInterval(timerInterval);
    timeRemainingInSeconds = totalSeconds;
    isExamActive = true;
    cheatWarnings = 0;
    
    if (timerBar) timerBar.style.display = "flex";
    if (forceSubmitBtn) {
      forceSubmitBtn.onclick = () => forceSubmitExam("Manually ended by user.");
    }
    
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      timeRemainingInSeconds--;
      if (timeRemainingInSeconds <= 0) {
        forceSubmitExam("Time is up!");
      } else {
        updateTimerDisplay();
      }
    }, 1000);
  };

  document.addEventListener('visibilitychange', () => {
    if (isExamActive && document.hidden) {
      cheatWarnings++;
      if (cheatWarnings >= MAX_CHEAT_WARNINGS) {
        forceSubmitExam("Exam terminated due to repeated tab switching.");
      } else {
        alert(`Warning (${cheatWarnings}/${MAX_CHEAT_WARNINGS}): Switching tabs is not allowed during an active exam. Exam will terminate on next violation.`);
      }
    }
  });

  document.addEventListener("contextmenu", (e) => {
    if (isExamActive && e.target.closest("#quiz-output")) e.preventDefault();
  });

  document.addEventListener("copy", (e) => {
    if (isExamActive && e.target.closest("#quiz-output")) {
      e.preventDefault();
      alert("Copying is disabled during an active exam.");
    }
  });

  const startProgressSession = (meta, totalQuestions) => {
    if (!Number.isInteger(totalQuestions) || totalQuestions <= 0) return null;

    const progress = loadProgress();
    const session = {
      id: `quiz-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      topic: meta?.topic || "Quiz Session",
      course: meta?.course || "General",
      difficulty: meta?.difficulty || "Medium",
      format: meta?.format || "Standard",
      mode: meta?.mode || "Practice",
      totalQuestions,
      questionStates: Array.from({ length: totalQuestions }, () => "pending"),
      attempted: 0,
      correct: 0,
      wrong: 0,
      skipped: 0,
      ungraded: 0,
    };

    progress.totals.quizzes += 1;
    progress.totals.questions += totalQuestions;

    const courseBucket = getBucket(progress.byCourse, session.course);
    const difficultyBucket = getBucket(progress.byDifficulty, session.difficulty);
    const modeBucket = getBucket(progress.byMode, session.mode);

    [courseBucket, difficultyBucket, modeBucket].forEach((bucket) => {
      if (!bucket) return;
      bucket.quizzes += 1;
      bucket.questions += totalQuestions;
    });

    progress.sessions = [session, ...(progress.sessions || [])].slice(
      0,
      MAX_SESSIONS,
    );

    const saved = saveProgress(progress);
    activeSessionId = session.id;
    activeSession = saved.sessions.find((item) => item.id === session.id) || session;

    if (progressPanel) {
      progressPanel.hidden = false;
    }
    if (progressNoteEl) {
      const note = `${session.topic} | ${session.course} | ${session.difficulty}`;
      progressNoteEl.textContent = `Tracking: ${note}`;
    }

    updateProgressPanel();
    return session;
  };

  const updateQuestionStatus = (questionIndex, status) => {
    if (!activeSessionId || !Number.isInteger(questionIndex)) return;

    const progress = loadProgress();
    const session =
      progress.sessions &&
      progress.sessions.find((item) => item.id === activeSessionId);
    if (!session || !Array.isArray(session.questionStates)) return;

    const previousStatus = session.questionStates[questionIndex] || "pending";
    if (previousStatus === status) return;

    const courseBucket = getBucket(progress.byCourse, session.course);
    const difficultyBucket = getBucket(progress.byDifficulty, session.difficulty);
    const modeBucket = getBucket(progress.byMode, session.mode);

    applyStatusDelta(session, previousStatus, -1);
    applyStatusDelta(progress.totals, previousStatus, -1);
    [courseBucket, difficultyBucket, modeBucket].forEach((bucket) =>
      applyStatusDelta(bucket, previousStatus, -1),
    );

    if (status && status !== "pending") {
      applyStatusDelta(session, status, 1);
      applyStatusDelta(progress.totals, status, 1);
      [courseBucket, difficultyBucket, modeBucket].forEach((bucket) =>
        applyStatusDelta(bucket, status, 1),
      );
    }

    session.questionStates[questionIndex] = status;
    session.updatedAt = new Date().toISOString();

    const saved = saveProgress(progress);
    activeSession =
      saved.sessions.find((item) => item.id === activeSessionId) || session;
  };

  const getQuestionStatus = (card) => {
    if (!card) return "pending";
    const optionButtons = getOptionButtons(card);
    const hasOptions = optionButtons.length > 0;
    const answerIndex = Number(card.dataset.answerIndex);

    if (!hasOptions) {
      const answerEl = card.querySelector(".quiz-answer");
      return answerEl && !answerEl.hidden ? "ungraded" : "pending";
    }

    const selectedButton = optionButtons.find((btn) =>
      btn.classList.contains("selected"),
    );

    if (selectedButton) {
      const selectedIndex = Number(selectedButton.dataset.optionIndex);
      if (Number.isInteger(answerIndex) && answerIndex >= 0) {
        return selectedIndex === answerIndex ? "correct" : "wrong";
      }
      return "ungraded";
    }

    const answerEl = card.querySelector(".quiz-answer");
    return answerEl && !answerEl.hidden ? "skipped" : "pending";
  };

  const updateProgressPanel = () => {
    if (!progressPanel || !activeSession) return;
    progressPanel.hidden = false;

    const attempted = getSafeNumber(activeSession.attempted);
    const correct = getSafeNumber(activeSession.correct);
    const wrong = getSafeNumber(activeSession.wrong);
    const total = getSafeNumber(activeSession.totalQuestions);
    const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
    const completion = total ? Math.round((attempted / total) * 100) : 0;

    if (progressAttemptedEl) progressAttemptedEl.textContent = attempted;
    if (progressCorrectEl) progressCorrectEl.textContent = correct;
    if (progressWrongEl) progressWrongEl.textContent = wrong;
    if (progressAccuracyEl) progressAccuracyEl.textContent = `${accuracy}%`;
    if (progressFillEl) progressFillEl.style.width = `${completion}%`;
    if (progressMetaEl) {
      progressMetaEl.textContent = `${attempted} of ${total} questions attempted`;
    }
  };

  const syncQuestionProgress = (card) => {
    if (!card || !activeSessionId) return;
    const questionIndex = Number(card.dataset.questionIndex);
    if (!Number.isInteger(questionIndex) || questionIndex < 0) return;
    const status = getQuestionStatus(card);
    updateQuestionStatus(questionIndex, status);
    updateProgressPanel();
  };

  const parseQuestions = (quizText) => {
    if (Array.isArray(quizText)) return quizText;
    if (typeof quizText !== "string") return null;

    const cleaned = stripCodeFences(quizText);
    try {
      const parsed = JSON.parse(cleaned);
      return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
      return null;
    }
  };

  const isRetryableStatus = (status) =>
    status === 408 || status === 429 || status >= 500;

  const setConnectionState = (state, text) => {
    if (!liveBadge || !liveText) return;
    liveBadge.classList.remove("online", "offline", "degraded");
    if (state) {
      liveBadge.classList.add(state);
    }
    liveText.textContent = text;
  };

  const fetchJsonWithRetry = async (url, options = {}, config = {}) => {
    const attempts = Math.max(1, config.attempts || 1);
    const timeoutMs = config.timeoutMs || 20000;
    const retryDelayMs = config.retryDelayMs || 550;

    let lastError = new Error("Request failed");

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        const data = await response.json().catch(() => ({}));
        if (!response.ok && !isRetryableStatus(response.status)) {
          return { response, data };
        }

        if (!response.ok) {
          throw new Error(data?.error || `Request failed (${response.status})`);
        }

        return { response, data };
      } catch (error) {
        clearTimeout(timeoutId);
        const isAbortError = error && error.name === "AbortError";
        lastError = new Error(
          isAbortError
            ? "Request timed out."
            : error.message || "Network error",
        );

        if (attempt < attempts) {
          await sleep(retryDelayMs * attempt);
          continue;
        }
      }
    }

    throw lastError;
  };

  const refreshConnectivity = async () => {
    try {
      const { data } = await fetchJsonWithRetry(
        `${API_BASE}/api/health`,
        { method: "GET" },
        {
          attempts: 2,
          timeoutMs: 5500,
          retryDelayMs: 350,
        },
      );

      const mongo = data?.mongodb || "unknown";
      const apiReady = Boolean(data?.quiz?.apiKeyConfigured);
      const model = data?.quiz?.primaryModel || "n/a";

      if (!apiReady) {
        setConnectionState("degraded", `Server connected • Gemini key missing`);
      } else if (mongo !== "connected") {
        setConnectionState(
          "degraded",
          `Server connected • DB ${mongo} • Model ${model}`,
        );
      } else {
        setConnectionState("online", `Server connected • Gemini ${model}`);
      }
    } catch (error) {
      setConnectionState(
        "offline",
        "Server unreachable. Retrying automatically...",
      );
    }
  };

  const setLoading = (isLoading) => {
    output.classList.toggle("is-loading", isLoading);
    if (!submitButton) return;
    submitButton.disabled = isLoading;
    submitButton.textContent = isLoading ? "Generating..." : defaultButtonText;
  };

  const getOptionButtons = (card) =>
    Array.from(card.querySelectorAll(".quiz-option-btn"));

  const markSelectedOption = (card, selectedIndex) => {
    if (!card || !Number.isInteger(selectedIndex) || selectedIndex < 0) return;
    getOptionButtons(card).forEach((btn) => {
      const isSelected = Number(btn.dataset.optionIndex) === selectedIndex;
      btn.classList.toggle("selected", isSelected);
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });
    evaluateSelectedOption(card);
    syncQuestionProgress(card);
  };

  const bindOptionButtons = () => {
    output.querySelectorAll(".quiz-option-btn").forEach((btn) => {
      if (btn.dataset.bound === "1") return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        const card = btn.closest(".quiz-card");
        if (!card) return;
        markSelectedOption(card, Number(btn.dataset.optionIndex));
      });
    });
  };

  const evaluateSelectedOption = (card) => {
    if (!card) return;

    const optionButtons = getOptionButtons(card);
    if (!optionButtons.length) return;

    optionButtons.forEach((btn) => btn.classList.remove("correct", "wrong"));

    const selectedButton = optionButtons.find((btn) =>
      btn.classList.contains("selected"),
    );
    const feedbackEl = card.querySelector(".quiz-choice-feedback");
    if (!selectedButton) {
      if (feedbackEl) feedbackEl.textContent = "Select an option.";
      return;
    }

    const selectedIndex = Number(selectedButton.dataset.optionIndex);
    const selectedLabel = labels[selectedIndex] || String(selectedIndex + 1);
    const answerEl = card.querySelector(".quiz-answer");
    const answerVisible = answerEl ? !answerEl.hidden : false;

    if (!answerVisible) {
      if (feedbackEl) feedbackEl.textContent = `Selected option ${selectedLabel}.`;
      return;
    }

    const answerIndex = Number(card.dataset.answerIndex);
    if (!Number.isInteger(answerIndex) || answerIndex < 0) {
      if (feedbackEl) feedbackEl.textContent = `Selected option ${selectedLabel}.`;
      return;
    }

    const correctLabel = labels[answerIndex] || String(answerIndex + 1);
    const correctButton = optionButtons.find(
      (btn) => Number(btn.dataset.optionIndex) === answerIndex,
    );

    if (selectedIndex === answerIndex) {
      selectedButton.classList.add("correct");
      if (feedbackEl) feedbackEl.textContent = `Correct. You selected ${selectedLabel}.`;
      return;
    }

    selectedButton.classList.add("wrong");
    if (correctButton) correctButton.classList.add("correct");
    if (feedbackEl) {
      feedbackEl.textContent = `Selected ${selectedLabel}. Correct option is ${correctLabel}.`;
    }
  };

  output.addEventListener("click", (event) => {
    const optionButton = event.target.closest(".quiz-option-btn");
    if (optionButton) {
      const card = optionButton.closest(".quiz-card");
      if (!card) return;
      markSelectedOption(card, Number(optionButton.dataset.optionIndex));
      return;
    }

    const answerButton = event.target.closest(".quiz-answer-btn");
    if (!answerButton) return;

    const wrapper = answerButton.closest(".quiz-answer-row");
    const answerEl = wrapper ? wrapper.querySelector(".quiz-answer") : null;
    if (!answerEl) return;

    const shouldShow = answerEl.hidden;
    answerEl.hidden = !shouldShow;
    answerButton.textContent = shouldShow ? "Hide Answer" : "Show Answer";
    answerButton.setAttribute("aria-expanded", shouldShow ? "true" : "false");

    const card = answerButton.closest(".quiz-card");
    evaluateSelectedOption(card);
    syncQuestionProgress(card);
  });

  const syncCourseChips = () => {
    if (!courseSelect) return;
    const selectedCourse = courseSelect.value;
    courseChipButtons.forEach((button) => {
      const isActive = button.dataset.course === selectedCourse;
      button.classList.toggle("active", isActive);
    });
  };

  if (courseSelect) {
    courseSelect.addEventListener("change", () => {
      syncCourseChips();
      if (!formatSelect) return;
      if (courseSelect.value.includes("JEE") && formatSelect.value !== "PYQ") {
        formatSelect.value = "PYQ";
      }
    });
  }

  courseChipButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (!courseSelect) return;
      courseSelect.value = button.dataset.course || "General";
      syncCourseChips();
      if (formatSelect && courseSelect.value.includes("JEE")) {
        formatSelect.value = "PYQ";
      }
    });
  });

  refreshConnectivity();
  setInterval(refreshConnectivity, 20000);
  syncCourseChips();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const topic = document.getElementById("quiz-topic").value.trim();
    const course = (
      document.getElementById("quiz-course")?.value || "General"
    ).trim();
    const difficulty = (
      document.getElementById("quiz-difficulty")?.value || "Medium"
    ).trim();
    const questionFormat = (
      document.getElementById("quiz-format")?.value || "PYQ"
    ).trim();
    const examMode = (
      document.getElementById("quiz-mode")?.value || "PYQ Sprint"
    ).trim();
    const numQuestions = document.getElementById("num-questions").value;

    if (!topic) {
      output.innerHTML =
        '<div class="quiz-placeholder"><h3>Add a topic first</h3><p>Enter a subject to generate your quiz.</p></div>';
      return;
    }

    setLoading(true);
    output.innerHTML =
      '<div class="quiz-placeholder"><h3>Building your quiz...</h3><p>Optimizing prompt and checking model availability.</p></div>';

    try {
      const { response, data } = await fetchJsonWithRetry(
        `${API_BASE}/api/quiz`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic,
            numQuestions,
            course,
            difficulty,
            format: questionFormat,
            mode: examMode,
          }),
        },
        {
          attempts: 3,
          timeoutMs: 30000,
          retryDelayMs: 650,
        },
      );

      if (!response.ok) {
        throw new Error(
          data?.error || `API request failed: ${response.status}`,
        );
      }

      const quizText = data.questions || data.error || "No quiz generated.";
      const questions = parseQuestions(quizText);
      const source = data.source === "gemini" ? "gemini" : "fallback";
      const sourceLabel =
        source === "gemini"
          ? `Generated by Gemini${data.model ? ` (${data.model})` : ""}`
          : "Fallback Quiz";
      const warningLine = data.warning
        ? String(data.warning).split("\n")[0]
        : "";
      const hasQuestions = Array.isArray(questions) && questions.length > 0;

      if (hasQuestions) {
        startProgressSession(
          {
            topic,
            course: data.course || course,
            difficulty: data.difficulty || difficulty,
            format: data.format || questionFormat,
            mode: data.mode || examMode,
          },
          questions.length,
        );
      } else {
        activeSessionId = null;
        activeSession = null;
        if (progressPanel) {
          progressPanel.hidden = true;
        }
      }

      let html = "";
      html += '<div class="quiz-meta">';
      html += `<span class="quiz-source ${source}">${escapeHtml(sourceLabel)}</span>`;
      html += `<span>${escapeHtml(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</span>`;
      html += "</div>";
      html += `<p class="quiz-config">Course: ${escapeHtml(data.course || course)} • Difficulty: ${escapeHtml(data.difficulty || difficulty)} • Format: ${escapeHtml(data.format || questionFormat)} • Mode: ${escapeHtml(data.mode || examMode)}</p>`;

      if (warningLine) {
        html += `<p class="quiz-warning">${escapeHtml(warningLine)}</p>`;
      }

      if (hasQuestions) {
        const cards = questions
          .map((item, index) => {
            const question = formatMathLikeText(
              item?.question || `Question ${index + 1}`,
            );
            const options = Array.isArray(item?.options) ? item.options : [];
            const answerIndex = resolveAnswerIndex(item?.answer, options);
            const questionType = escapeHtml(
              item?.type || (options.length > 0 ? "MCQ" : "Numerical"),
            );
            const questionSection = item?.section
              ? `Section ${escapeHtml(item.section)}`
              : "";
            const optionsHtml = options
              .map((option, optIndex) => {
                const optionText = String(option || "")
                  .replace(/^[A-D][.)]\s*/i, "")
                  .trim();
                const optionLabel = labels[optIndex] || String(optIndex + 1);
                return `<li><button type="button" class="quiz-option-btn" data-option-index="${optIndex}"><span class="quiz-opt-label">${optionLabel}</span><span class="quiz-opt-text">${formatMathLikeText(optionText)}</span></button></li>`;
              })
              .join("");
            const answer = formatMathLikeText(
              toPrettyAnswer(item?.answer, options),
            );
            const solution = item?.solution || "";
            const reviewNote = item?.reviewNote || "";
            const solutionHint = item?.solutionHint
              ? `<p class="quiz-hint">Hint: ${escapeHtml(item.solutionHint)}</p>`
              : "";
            const solutionBlock =
              solution || reviewNote
                ? `
              <details class="quiz-solution-block">
                <summary>Solution & Review</summary>
                ${solution ? `<p class="quiz-solution-text">${formatMultilineText(solution)}</p>` : ""}
                ${reviewNote ? `<p class="quiz-review-note"><strong>Review:</strong> ${formatMathLikeText(reviewNote)}</p>` : ""}
              </details>
            `
                : "";

            return `
            <article class="quiz-card" data-answer-index="${answerIndex}" data-question-index="${index}" style="--item-delay:${index * 70}ms">
              <p class="quiz-qmeta">${questionType}${questionSection ? ` • ${questionSection}` : ""}</p>
              <h4>Q${index + 1}. ${question}</h4>
              ${options.length > 0 ? `<ul class="quiz-options">${optionsHtml}</ul><p class="quiz-choice-feedback">Select an option.</p>` : '<p class="quiz-numerical">Numerical Value Type</p>'}
              <div class="quiz-answer-row">
                <button type="button" class="quiz-answer-btn" aria-expanded="false">Show Answer</button>
                <p class="quiz-answer" hidden>Answer: ${answer}</p>
              </div>
              ${solutionBlock}
              ${solutionHint}
            </article>
          `;
          })
          .join("");

        html += `<div class="quiz-list">${cards}</div>`;
      } else {
        const fallbackText =
          typeof quizText === "string"
            ? stripCodeFences(quizText)
            : JSON.stringify(quizText, null, 2);
        html += `<pre class="quiz-raw-text">${escapeHtml(fallbackText)}</pre>`;
      }

      output.innerHTML = html;
      bindOptionButtons();
      refreshConnectivity();

      if (hasQuestions) {
        let timePerQuestion = 60; // Medium default
        if (difficulty === 'Easy') timePerQuestion = 45;
        if (difficulty === 'Hard') timePerQuestion = 90;
        
        startTimer(questions.length * timePerQuestion); 
      }
    } catch (error) {
      output.innerHTML = `
        <div class="quiz-placeholder">
          <h3>Could not generate quiz</h3>
          <p>${escapeHtml(error.message || "Please try again later.")}</p>
        </div>
      `;
      setConnectionState(
        "offline",
        "Request failed. Retrying network checks...",
      );
      refreshConnectivity();
    } finally {
      setLoading(false);
    }
  });
});
