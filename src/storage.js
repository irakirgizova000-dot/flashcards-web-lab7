const STORAGE_KEY = "flashcards_api_base";

export function normalizeServerUrl(raw) {
  let url = String(raw || "").trim();
  if (!url) throw new Error("Адрес сервера не может быть пустым");
  if (!/^https?:\/\//i.test(url)) url = "http://" + url;
  url = url.replace(/\/+$/, "");
  try {
    // eslint-disable-next-line no-new
    new URL(url);
  } catch {
    throw new Error("Некорректный адрес сервера");
  }
  return url;
}

export function saveServerUrl(url) {
  const normalized = normalizeServerUrl(url);
  localStorage.setItem(STORAGE_KEY, normalized);
  return normalized;
}

export function loadServerUrl() {
  return localStorage.getItem(STORAGE_KEY) || "";
}

export function clearServerUrl() {
  localStorage.removeItem(STORAGE_KEY);
}
