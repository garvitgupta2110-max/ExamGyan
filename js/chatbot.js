/**
 * Exam Gyan – Chatbot with voice (Hindi + English) and Hindi phrase support
 */
(function () {
  if (typeof EXAMS_DATA === "undefined") return;

  const MAX_EXAMS_IN_REPLY = 5;
  const CHAT_API_BASE = (
    window.EXAMGYAN_API_BASE ||
    (window.location.port === "5001"
      ? window.location.origin
      : "http://localhost:5001")
  ).replace(/\/$/, "");
  const CHAT_API_URL = `${CHAT_API_BASE}/chat`;

  // Hindi / Hinglish phrase → English query (for voice and text)
  const HINDI_TO_QUERY = [
    // Specific "X क्या है" first (before category keywords that contain JEE, NEET, CAT)
    [
      /जेईई\s*मेन\s*क्या\s*है|जेईई\s*मेन\s*बताओ|jee main kya hai/i,
      "what is JEE Main",
    ],
    [/नीट\s*क्या\s*है|नीट\s*बताओ|neet kya hai/i, "what is NEET"],
    [/कैट\s*क्या\s*है|कैट\s*बताओ|cat kya hai/i, "what is CAT"],
    [/सैट\s*क्या\s*है|SAT\s*क्या\s*है|sat kya hai/i, "what is SAT"],
    [/जीआरई\s*क्या\s*है|GRE\s*क्या\s*है|gre kya hai/i, "what is GRE"],
    [/जीएटी\s*क्या\s*है|gate kya hai/i, "what is GATE"],
    [/क्या\s*है\s*(.+)/i, "what is $1"],
    // Country / exams in country
    [
      /भारत\s*में\s*परीक्षा|भारत\s*की\s*परीक्षा|इंडिया\s*में\s*एग्जाम/i,
      "exams in india",
    ],
    [
      /अमेरिका\s*में\s*परीक्षा|यूएसए\s*में\s*एग्जाम|अमेरिका\s*की\s*परीक्षा/i,
      "exams in united states",
    ],
    [/यूके\s*में\s*परीक्षा|ब्रिटेन\s*की\s*परीक्षा/i, "exams in united kingdom"],
    [/ऑस्ट्रेलिया\s*में\s*परीक्षा/i, "exams in australia"],
    [/जर्मनी\s*में\s*परीक्षा/i, "exams in germany"],
    [/भारत|इंडिया/i, "india"],
    [/अमेरिका|यूएसए|यू एस ए/i, "united states"],
    [/यूके|ब्रिटेन/i, "united kingdom"],
    // Category
    [
      /मेडिकल\s*परीक्षा|चिकित्सा\s*परीक्षा|डॉक्टर\s*बनने\s*की\s*परीक्षा|मेडिकल\s*एग्जाम/i,
      "medical exams",
    ],
    [
      /इंजीनियरिंग\s*परीक्षा|इंजीनियर\s*बनने\s*की\s*परीक्षा|जेईई|जीएटी/i,
      "engineering exams",
    ],
    [/एमबीए\s*परीक्षा|एमबीए\s*एग्जाम|कैट|बिजनेस\s*स्कूल/i, "mba exams"],
    [/कानून\s*परीक्षा|लॉ\s*एग्जाम|क्लैट/i, "law exams"],
    [/सरकारी\s*नौकरी|यूपीएससी|आईएएस|सिविल\s*सर्विसेज/i, "government exams"],
    [
      /कैसे\s*आवेदन\s*करें|कैसे\s*एप्लाई\s*करें|आवेदन\s*कैसे\s*करें|how to apply/i,
      "how to apply",
    ],
    [/मदद|हेल्प|सहायता|help/i, "help"],
    [/नमस्ते|नमस्कार|हाय|हैलो|hi|hello/i, "hi"],
  ];

  function normalizeHindiInput(text) {
    let s = (text || "").trim();
    for (const [regex, replacement] of HINDI_TO_QUERY) {
      const match = s.match(regex);
      if (match) {
        if (replacement.includes("$1") && match[1])
          s = replacement.replace("$1", match[1].trim());
        else return replacement;
      }
    }
    return s;
  }

  function isHindiInput(text) {
    return /[\u0900-\u097F]/.test(text || "");
  }

  function escapeHtml(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function getExamDetailUrl(exam) {
    return "exam.html?id=" + encodeURIComponent(exam.id);
  }

  function renderChatExamItem(exam) {
    const url = getExamDetailUrl(exam);
    return (
      '<a href="' +
      url +
      '" class="chat-exam-item" target="_self">' +
      "<strong>" +
      escapeHtml(exam.name) +
      "</strong>" +
      "<span>" +
      escapeHtml(exam.country) +
      " · " +
      escapeHtml(exam.category) +
      "</span>" +
      "</a>"
    );
  }

  function getBotResponse(text, respondInHindi) {
    const raw = (text || "").trim();
    const normalized = normalizeHindiInput(raw);
    const t = (normalized || raw).trim().toLowerCase();
    const hindi = respondInHindi || isHindiInput(raw);
    if (!t) {
      return {
        text: hindi
          ? "आप मुझसे देश (जैसे भारत, USA), श्रेणी (मेडिकल, MBA), या परीक्षा के नाम (जैसे JEE Main क्या है) पूछ सकते हैं। <strong>मदद</strong> लिखें।"
          : 'You can ask me about exams by country (e.g. "exams in India"), category (e.g. "medical exams"), or by name (e.g. "what is JEE Main"). Type <strong>help</strong> for more.',
      };
    }

    // Greetings
    if (/^(hi|hello|hey|hiya|yo|namaste|namaskar)\s*!*$/.test(t)) {
      return {
        text: hindi
          ? "नमस्ते! मैं परीक्षाओं के बारे में बता सकता हूँ। बोलें या लिखें: <strong>भारत में परीक्षा</strong>, <strong>मेडिकल परीक्षा</strong>, या <strong>JEE Main क्या है</strong>। <strong>माइक</strong> बटन से हिंदी में बोल सकते हैं।"
          : "Hi! I can help you find exams. Try: <strong>exams in India</strong>, <strong>medical exams</strong>, or <strong>what is JEE Main</strong>. You can also use the <strong>mic</strong> to speak in Hindi.",
      };
    }

    // Help
    if (t === "help" || t === "?") {
      return {
        text: hindi
          ? "आप ये पूछ सकते हैं:<br>• <strong>भारत में परीक्षा</strong> / <strong>USA</strong> / <strong>UK</strong><br>• <strong>मेडिकल</strong> / <strong>इंजीनियरिंग</strong> / <strong>MBA</strong> / <strong>कानून</strong> परीक्षा<br>• <strong>JEE Main क्या है</strong>, <strong>NEET</strong>, <strong>SAT</strong><br>• <strong>कैसे आवेदन करें</strong>"
          : "Ask me things like:<br>• <strong>exams in India</strong> / <strong>USA</strong> / <strong>UK</strong><br>• <strong>medical</strong> / <strong>engineering</strong> / <strong>MBA</strong> / <strong>law</strong> exams<br>• <strong>what is JEE Main</strong>, <strong>NEET</strong>, <strong>SAT</strong>, etc.<br>• <strong>how to apply</strong>",
      };
    }

    // How to apply
    if (/how to apply|how do i apply|apply for exam/.test(t)) {
      return {
        text: hindi
          ? "किसी भी परीक्षा पर क्लिक करें, फिर <strong>Apply on official site</strong> बटन दबाएँ। वहाँ से आधिकारिक आवेदन करें।"
          : "Click any exam on this site, then use the <strong>Apply on official site</strong> button. That takes you to the real application portal. We only link to official sources.",
      };
    }

    // Country filter: "exams in India", "India exams", "USA", "UK exams"
    const countryNames = (COUNTRIES || [])
      .filter((c) => c !== "All")
      .map((c) => c.toLowerCase());
    for (const country of countryNames) {
      if (
        t === country ||
        t === "exams in " + country ||
        t === country + " exams" ||
        t === "exams " + country
      ) {
        const list = EXAMS_DATA.filter(
          (e) => e.country.toLowerCase() === country,
        );
        if (list.length === 0) {
          return {
            text: hindi
              ? "इस देश की कोई परीक्षा नहीं मिली।"
              : "No exams found for " + escapeHtml(country) + ".",
          };
        }
        const items = list
          .slice(0, MAX_EXAMS_IN_REPLY)
          .map(renderChatExamItem)
          .join("");
        const more =
          list.length > MAX_EXAMS_IN_REPLY
            ? '<p style="margin-top:8px;font-size:0.85rem;color:var(--text-muted);">' +
              (hindi
                ? "और " +
                  (list.length - MAX_EXAMS_IN_REPLY) +
                  ' और <a href="exams.html">सभी परीक्षाएँ</a> पेज पर।'
                : "And " +
                  (list.length - MAX_EXAMS_IN_REPLY) +
                  ' more on the <a href="exams.html">All exams</a> page.') +
              "</p>"
            : "";
        return {
          text:
            (hindi ? "देश <strong>" : "Exams in <strong>") +
            escapeHtml(country) +
            "</strong>" +
            (hindi ? " में परीक्षाएँ:" : ":"),
          examItems: items,
          extra: more,
        };
      }
    }

    // Category filter: "medical exams", "engineering", "MBA", "law"
    const categoryKeywords = {
      medical: ["medical", "medicine", "mbbs", "neet", "mcat", "ucat", "imat"],
      engineering: ["engineering", "jee", "gate", "b.tech"],
      mba: ["mba", "business", "cat", "gmat"],
      law: ["law", "clat", "lsat", "lnat"],
      government: ["government", "upsc", "civil services", "ias"],
      undergraduate: ["undergraduate", "ug", "sat", "act", "gaokao", "eju"],
      postgraduate: ["postgraduate", "gre", "ms", "phd"],
      language: ["language", "german", "testdaf"],
    };
    for (const [cat, keywords] of Object.entries(categoryKeywords)) {
      if (
        keywords.some((kw) => t.includes(kw)) ||
        t === cat + " exams" ||
        t === cat
      ) {
        const categoryTitle = cat.charAt(0).toUpperCase() + cat.slice(1);
        const list = EXAMS_DATA.filter(
          (e) => e.category.toLowerCase() === categoryTitle.toLowerCase(),
        );
        if (list.length === 0) {
          const listAlt = EXAMS_DATA.filter((e) =>
            keywords.some((kw) =>
              (e.name + " " + e.shortDesc).toLowerCase().includes(kw),
            ),
          );
          if (listAlt.length > 0) {
            const items = listAlt
              .slice(0, MAX_EXAMS_IN_REPLY)
              .map(renderChatExamItem)
              .join("");
            return {
              text:
                "Exams related to <strong>" +
                escapeHtml(categoryTitle) +
                "</strong>:",
              examItems: items,
            };
          }
        } else {
          const items = list
            .slice(0, MAX_EXAMS_IN_REPLY)
            .map(renderChatExamItem)
            .join("");
          const more =
            list.length > MAX_EXAMS_IN_REPLY
              ? '<p style="margin-top:8px;font-size:0.85rem;color:var(--text-muted);">See <a href="exams.html">All exams</a> for more.</p>'
              : "";
          return {
            text: "<strong>" + escapeHtml(categoryTitle) + "</strong> exams:",
            examItems: items,
            extra: more,
          };
        }
        break;
      }
    }

    // Single exam: "what is JEE Main", "JEE Main", "NEET", "SAT"
    const words = t.split(/\s+/).filter(Boolean);
    for (const exam of EXAMS_DATA) {
      const nameLower = exam.name.toLowerCase();
      const matchName =
        nameLower.includes(t) ||
        t.includes(nameLower) ||
        words.some((w) => w.length >= 2 && nameLower.includes(w));
      const matchWhatIs =
        /what is\s+(.+)/.test(t) &&
        nameLower.includes(t.replace(/what is\s+/, "").trim());
      if (matchName || matchWhatIs) {
        const url = getExamDetailUrl(exam);
        return {
          text:
            "<strong>" +
            escapeHtml(exam.name) +
            "</strong> (" +
            escapeHtml(exam.country) +
            "): " +
            escapeHtml(exam.shortDesc) +
            ' <a href="' +
            url +
            '">View details & apply →</a>',
        };
      }
    }

    // Fuzzy search by name/shortDesc/country/category
    const query = t.replace(/^(exams?|list|show|find)\s+(in\s+)?/i, "").trim();
    if (query.length >= 2) {
      const list = EXAMS_DATA.filter(
        (e) =>
          e.name.toLowerCase().includes(query) ||
          e.shortDesc.toLowerCase().includes(query) ||
          e.country.toLowerCase().includes(query) ||
          e.category.toLowerCase().includes(query),
      );
      if (list.length > 0) {
        const items = list
          .slice(0, MAX_EXAMS_IN_REPLY)
          .map(renderChatExamItem)
          .join("");
        const more =
          list.length > MAX_EXAMS_IN_REPLY
            ? '<p style="margin-top:8px;font-size:0.85rem;color:var(--text-muted);">See <a href="exams.html">All exams</a> for more.</p>'
            : "";
        return {
          text: "Found " + list.length + " exam(s):",
          examItems: items,
          extra: more,
        };
      }
    }

    return {
      text: hindi
        ? "मैच नहीं मिला। <strong>भारत में परीक्षा</strong>, <strong>मेडिकल परीक्षा</strong>, या <strong>JEE Main क्या है</strong> बोलें। या <strong>मदद</strong> लिखें।"
        : "I didn't find a match. Try <strong>exams in India</strong>, <strong>medical exams</strong>, or <strong>what is JEE Main</strong>. Or type <strong>help</strong>.",
    };
  }

  function createWidget() {
    const wrap = document.createElement("div");
    wrap.className = "chatbot-wrap";
    wrap.innerHTML =
      '<button type="button" class="chatbot-toggle" aria-label="Open chat">' +
      '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>' +
      "</button>" +
      '<div class="chatbot-panel" role="dialog" aria-label="Exam help chat">' +
      '<div class="chatbot-header">' +
      "<h3>Exam help</h3>" +
      '<button type="button" class="chatbot-close" aria-label="Close chat">' +
      '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>' +
      "</button>" +
      "</div>" +
      '<div class="chatbot-messages"></div>' +
      '<div class="chatbot-input-wrap">' +
      '<form action="#" method="get">' +
      '<input type="text" placeholder="Ask in English or Hindi..." autocomplete="off" aria-label="Your message">' +
      '<button type="button" class="chatbot-mic" aria-label="Voice input (Hindi / English)" title="Voice – Hindi / English">' +
      '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v3m0 0V4a7 7 0 0114 0v4m-7 7v.01M12 18h.01"/></svg>' +
      "</button>" +
      '<button type="submit">Send</button>' +
      "</form>" +
      "</div>" +
      "</div>";
    document.body.appendChild(wrap);

    const toggle = wrap.querySelector(".chatbot-toggle");
    const panel = wrap.querySelector(".chatbot-panel");
    const closeBtn = wrap.querySelector(".chatbot-close");
    const messages = wrap.querySelector(".chatbot-messages");
    const form = wrap.querySelector("form");
    const input = wrap.querySelector("input");
    const micBtn = wrap.querySelector(".chatbot-mic");

    function appendMessage(content, isUser) {
      const div = document.createElement("div");
      div.className = "chat-msg " + (isUser ? "user" : "bot");
      div.innerHTML = content;
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }

    function appendBotReply(res) {
      let html = res.text;
      if (res.examItems)
        html += '<div class="chat-exams">' + res.examItems + "</div>";
      if (res.extra) html += res.extra;
      appendMessage(html, false);
    }

    // Welcome message (bilingual hint)
    appendMessage(
      "नमस्ते! Ask in English or Hindi—by country (भारत, USA), category (मेडिकल, MBA), or name (JEE Main क्या है). Use the <strong>mic</strong> for voice. Type <strong>help</strong>.",
      false,
    );

    // Voice input (Web Speech API – Hindi + English)
    var SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    var recognition = null;
    if (SpeechRecognition) {
      recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "hi-IN"; // Hindi (India); falls back to English for Hinglish
      recognition.maxAlternatives = 1;
      recognition.onresult = function (event) {
        var transcript =
          event.results[0] && event.results[0][0]
            ? event.results[0][0].transcript
            : "";
        if (transcript) {
          input.value = transcript;
          micBtn.classList.remove("chatbot-mic-active");
          // Submit and respond in Hindi if transcript has Devanagari
          var isHindi = /[\u0900-\u097F]/.test(transcript);
          appendMessage(escapeHtml(transcript), true);
          input.value = "";
          var res = getBotResponse(transcript, isHindi);
          appendBotReply(res);
        }
      };
      recognition.onerror = function () {
        micBtn.classList.remove("chatbot-mic-active");
      };
      var isListening = false;
      micBtn.addEventListener("click", function () {
        if (!recognition || isListening) return;
        try {
          isListening = true;
          micBtn.classList.add("chatbot-mic-active");
          recognition.start();
        } catch (err) {
          isListening = false;
          micBtn.classList.remove("chatbot-mic-active");
        }
      });
      recognition.onend = function () {
        isListening = false;
        micBtn.classList.remove("chatbot-mic-active");
      };
      var origOnResult = recognition.onresult;
      recognition.onresult = function (event) {
        isListening = false;
        if (origOnResult) origOnResult.call(this, event);
      };
    } else {
      micBtn.style.display = "none";
    }

    toggle.addEventListener("click", function () {
      panel.classList.toggle("open");
      if (panel.classList.contains("open")) input.focus();
    });
    closeBtn.addEventListener("click", function () {
      panel.classList.remove("open");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const text = (input.value || "").trim();
      if (!text) return;
      appendMessage(escapeHtml(text), true);
      input.value = "";
      // Try server-side AI first (requires server configured with GOOGLE_API_KEY)
      (async function () {
        try {
          const resp = await fetch(CHAT_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text }),
          });
          const data = await resp.json().catch(() => null);
          if (data && data.reply) {
            appendBotReply({ text: data.reply });
            return;
          }
          if (data && data.error) {
            appendBotReply({ text: data.error });
            return;
          }
        } catch (err) {
          // network/server error — fall back to local logic
        }

        // Fallback to built-in rule-based responses
        const res = getBotResponse(text, isHindiInput(text));
        appendBotReply(res);
      })();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createWidget);
  } else {
    createWidget();
  }
})();

