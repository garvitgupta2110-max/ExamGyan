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

  const submitButton = form.querySelector('button[type="submit"]');
  const defaultButtonText = submitButton
    ? submitButton.textContent
    : "Generate Quiz";
  const API_BASE =
    window.location.port === "5001"
      ? ""
      : `${window.location.protocol}//${window.location.hostname}:5001`;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

      let html = "";
      html += '<div class="quiz-meta">';
      html += `<span class="quiz-source ${source}">${escapeHtml(sourceLabel)}</span>`;
      html += `<span>${escapeHtml(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</span>`;
      html += "</div>";
      html += `<p class="quiz-config">Course: ${escapeHtml(data.course || course)} • Difficulty: ${escapeHtml(data.difficulty || difficulty)} • Format: ${escapeHtml(data.format || questionFormat)} • Mode: ${escapeHtml(data.mode || examMode)}</p>`;

      if (warningLine) {
        html += `<p class="quiz-warning">${escapeHtml(warningLine)}</p>`;
      }

      if (Array.isArray(questions) && questions.length > 0) {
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
            <article class="quiz-card" data-answer-index="${answerIndex}" style="--item-delay:${index * 70}ms">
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
