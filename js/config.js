/**
 * Exam Gyan frontend API configuration
 * Update DEFAULT_REMOTE_BASE when your tunnel / backend URL changes.
 */
(function () {
  if (typeof window === "undefined") return;
  if (window.EXAMGYAN_API_BASE) return;

  const LOCAL_BASE = "http://localhost:5001";
  const DEFAULT_REMOTE_BASE =
    "https://nonrandom-artiodactylous-syreeta.ngrok-free.dev";
  const hostname = window.location.hostname || "";
  const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1";
  const base = isLocalHost ? LOCAL_BASE : DEFAULT_REMOTE_BASE;

  window.EXAMGYAN_API_BASE = String(base || "").replace(/\/$/, "");
})();
