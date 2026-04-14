document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "examGyanQuizProgress";
  const MAX_RECENT = 8;

  const contentSection = document.getElementById("analysis-content");
  const emptySection = document.getElementById("analysis-empty");
  const graphsSection = document.getElementById("analysis-graphs");
  const resetButton = document.getElementById("analysis-reset");
  const trendCanvas = document.getElementById("analysis-trend-chart");
  const splitCanvas = document.getElementById("analysis-split-chart");
  const splitLegend = document.getElementById("analysis-split-legend");
  const trendMeta = document.getElementById("analysis-trend-meta");

  const getSafeNumber = (value) => {
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : 0;
  };

  const buildEmptyProgress = () => ({
    updatedAt: null,
    totals: {
      quizzes: 0,
      questions: 0,
      attempted: 0,
      correct: 0,
      wrong: 0,
      skipped: 0,
      ungraded: 0,
    },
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

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = value;
  };

  const setWidth = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.width = value;
  };

  const formatTimestamp = (value) => {
    if (!value) return "Updated: --";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Updated: --";
    const dateLabel = date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const timeLabel = date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `Updated: ${dateLabel} | ${timeLabel}`;
  };

  const calcAccuracy = (correct, wrong) => {
    const total = correct + wrong;
    if (!total) return 0;
    return Math.round((correct / total) * 100);
  };

  const prepareCanvas = (canvas) => {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * ratio));
    canvas.height = Math.max(1, Math.floor(rect.height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx, width: rect.width, height: rect.height };
  };

  const drawEmptyMessage = (ctx, width, height, message) => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "rgba(159, 182, 211, 0.7)";
    ctx.font = "600 13px Sora, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(message, width / 2, height / 2);
  };

  const drawTrendChart = (canvas, values) => {
    const prepared = prepareCanvas(canvas);
    if (!prepared) return;
    const { ctx, width, height } = prepared;

    if (!values.length) {
      drawEmptyMessage(ctx, width, height, "No attempts yet");
      return;
    }

    const padding = { top: 18, right: 18, bottom: 26, left: 32 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.fillStyle = "rgba(159, 182, 211, 0.7)";
    ctx.font = "600 11px Sora, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    [0, 25, 50, 75, 100].forEach((level) => {
      const y = padding.top + chartHeight - (level / 100) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
      ctx.fillText(`${level}%`, padding.left - 6, y);
    });

    const stepX = chartWidth / Math.max(values.length - 1, 1);
    const points = values.map((value, index) => ({
      x: padding.left + index * stepX,
      y: padding.top + chartHeight - (value / 100) * chartHeight,
    }));

    const gradient = ctx.createLinearGradient(
      0,
      padding.top,
      0,
      padding.top + chartHeight,
    );
    gradient.addColorStop(0, "rgba(53, 194, 180, 0.35)");
    gradient.addColorStop(1, "rgba(53, 194, 180, 0)");

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    ctx.lineTo(padding.left, padding.top + chartHeight);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.strokeStyle = "#35c2b4";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ff9d66";
    points.forEach((point) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const drawSplitChart = (canvas, segments) => {
    const prepared = prepareCanvas(canvas);
    if (!prepared) return;
    const { ctx, width, height } = prepared;

    const total = segments.reduce((sum, item) => sum + item.value, 0);
    if (!total) {
      drawEmptyMessage(ctx, width, height, "No attempts yet");
      return;
    }

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 14;
    const innerRadius = radius * 0.58;
    const strokeWidth = radius - innerRadius;
    const ringRadius = innerRadius + strokeWidth / 2;

    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = strokeWidth;
    let startAngle = -Math.PI / 2;

    segments.forEach((segment) => {
      const slice = (segment.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.strokeStyle = segment.color;
      ctx.arc(centerX, centerY, ringRadius, startAngle, startAngle + slice);
      ctx.stroke();
      startAngle += slice;
    });

    ctx.fillStyle = "#eef5ff";
    ctx.font = "700 18px Merriweather, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(total, centerX, centerY - 6);
    ctx.fillStyle = "rgba(159, 182, 211, 0.8)";
    ctx.font = "600 11px Sora, sans-serif";
    ctx.fillText("Attempts", centerX, centerY + 14);
  };

  const renderSplitLegend = (segments) => {
    if (!splitLegend) return;
    splitLegend.innerHTML = segments
      .map(
        (segment) => `
        <div class="analysis-legend-item">
          <span class="analysis-legend-dot" style="background:${segment.color}"></span>
          <span>${segment.label}</span>
          <strong>${segment.value}</strong>
        </div>
      `,
      )
      .join("");
  };

  const renderCourseBreakdown = (courses) => {
    const container = document.getElementById("analysis-course-breakdown");
    if (!container) return;

    const entries = Object.entries(courses || {})
      .map(([name, data]) => {
        const correct = getSafeNumber(data.correct);
        const wrong = getSafeNumber(data.wrong);
        const attempted = getSafeNumber(data.attempted);
        const questions = getSafeNumber(data.questions);
        return {
          name,
          correct,
          wrong,
          attempted,
          questions,
          accuracy: calcAccuracy(correct, wrong),
        };
      })
      .filter((item) => item.questions > 0 || item.attempted > 0)
      .sort((a, b) => b.attempted - a.attempted)
      .slice(0, 6);

    if (!entries.length) {
      container.innerHTML =
        '<p class="analysis-muted">No course attempts yet.</p>';
      return;
    }

    container.innerHTML = entries
      .map(
        (item) => `
          <div class="analysis-row">
            <div class="analysis-row-head">
              <strong>${item.name}</strong>
              <span>${item.attempted} attempted | ${item.accuracy}% accuracy</span>
            </div>
            <div class="analysis-row-bar">
              <span style="width: ${item.accuracy}%;"></span>
            </div>
            <p class="analysis-muted">${item.correct} correct | ${item.wrong} wrong | ${item.questions} questions</p>
          </div>
        `,
      )
      .join("");
  };

  const renderRecentAttempts = (sessions) => {
    const container = document.getElementById("analysis-recent-list");
    if (!container) return;

    const entries = (sessions || [])
      .slice()
      .sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, MAX_RECENT);

    if (!entries.length) {
      container.innerHTML =
        '<p class="analysis-muted">No recent attempts yet.</p>';
      return;
    }

    container.innerHTML = entries
      .map((session) => {
        const correct = getSafeNumber(session.correct);
        const wrong = getSafeNumber(session.wrong);
        const attempted = getSafeNumber(session.attempted);
        const totalQuestions = getSafeNumber(session.totalQuestions);
        const accuracy = calcAccuracy(correct, wrong);
        const updatedAt = session.updatedAt || session.createdAt;
        const dateLabel = updatedAt
          ? new Date(updatedAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })
          : "Recently";
        const timeLabel = updatedAt
          ? new Date(updatedAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "";
        const meta = [
          session.course,
          session.difficulty,
          session.mode,
        ].filter(Boolean);

        return `
          <div class="analysis-recent-item">
            <div class="analysis-recent-title">
              <strong>${session.topic || "Quiz Session"}</strong>
              <span>${meta.join(" | ") || "Practice quiz"}</span>
            </div>
            <div class="analysis-recent-meta">
              <span class="analysis-pill">Accuracy ${accuracy}%</span>
              <span class="analysis-pill muted">Attempted ${attempted}/${totalQuestions}</span>
              <span class="analysis-time">${dateLabel}${timeLabel ? ` | ${timeLabel}` : ""}</span>
            </div>
          </div>
        `;
      })
      .join("");
  };

  const renderCharts = (progressState) => {
    const sessions = progressState.sessions || [];
    const trendSessions = sessions
      .filter((session) => getSafeNumber(session.correct) + getSafeNumber(session.wrong) > 0)
      .slice()
      .sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return dateA - dateB;
      })
      .slice(-7);

    const trendValues = trendSessions.map((session) =>
      calcAccuracy(getSafeNumber(session.correct), getSafeNumber(session.wrong)),
    );

    if (trendMeta) {
      if (!trendValues.length) {
        trendMeta.textContent = "No attempts yet";
      } else {
        const avg =
          trendValues.reduce((sum, value) => sum + value, 0) /
          trendValues.length;
        trendMeta.textContent = `Last ${trendValues.length} attempts | Avg ${Math.round(avg)}%`;
      }
    }

    drawTrendChart(trendCanvas, trendValues);

    const totals = progressState.totals || buildEmptyProgress().totals;
    const splitSegments = [
      {
        label: "Correct",
        value: getSafeNumber(totals.correct),
        color: "#35c2b4",
      },
      {
        label: "Wrong",
        value: getSafeNumber(totals.wrong),
        color: "#ff7b6b",
      },
      {
        label: "Skipped",
        value: getSafeNumber(totals.skipped),
        color: "#ffd190",
      },
      {
        label: "Ungraded",
        value: getSafeNumber(totals.ungraded),
        color: "#4fb8f4",
      },
    ];

    drawSplitChart(splitCanvas, splitSegments);
    renderSplitLegend(splitSegments);
  };

  const progress = loadProgress();
  const totals = progress.totals || buildEmptyProgress().totals;
  const quizCount = getSafeNumber(totals.quizzes);

  if (quizCount === 0) {
    if (contentSection) contentSection.style.display = "none";
    if (emptySection) emptySection.style.display = "block";
  } else {
    if (contentSection) contentSection.style.display = "block";
    if (emptySection) emptySection.style.display = "none";
  }

  setText("analysis-quiz-count", `${quizCount} Quizzes`);
  setText("analysis-total-questions", getSafeNumber(totals.questions));
  setText("analysis-total-attempted", getSafeNumber(totals.attempted));
  setText("analysis-total-correct", getSafeNumber(totals.correct));
  setText("analysis-total-wrong", getSafeNumber(totals.wrong));

  const accuracy = calcAccuracy(
    getSafeNumber(totals.correct),
    getSafeNumber(totals.wrong),
  );
  setText("analysis-accuracy", `${accuracy}%`);
  setWidth("analysis-accuracy-fill", `${accuracy}%`);
  setText(
    "analysis-accuracy-detail",
    `${getSafeNumber(totals.correct)} correct / ${getSafeNumber(totals.wrong)} wrong`,
  );
  setText(
    "analysis-skip-detail",
    `Skipped: ${getSafeNumber(totals.skipped)} / Ungraded: ${getSafeNumber(totals.ungraded)}`,
  );
  setText("analysis-last-updated", formatTimestamp(progress.updatedAt));

  renderCourseBreakdown(progress.byCourse);
  renderRecentAttempts(progress.sessions);
  renderCharts(progress);

  if (graphsSection) {
    graphsSection.style.display = "block";
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => renderCharts(progress), 150);
  });

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      const confirmed = window.confirm(
        "Reset all quiz progress on this device?",
      );
      if (!confirmed) return;
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    });
  }
});
