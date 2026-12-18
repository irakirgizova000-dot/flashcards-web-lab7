export async function apiRequest(baseUrl, path, options = {}) {
  const url = `${baseUrl.replace(/\/+$/, "")}${path}`;
  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(url, { ...options, headers });
  if (res.status === 204) return null;
  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }
  if (!res.ok) {
    let message = `Ошибка ${res.status}`;
    if (data && typeof data.detail === "string") message = data.detail;
    else if (data && Array.isArray(data.detail)) {
      message = data.detail.map((d) => d.msg || JSON.stringify(d)).join("; ");
    }
    throw new Error(message);
  }
  return data;
}

export function checkHealth(baseUrl) {
  return apiRequest(baseUrl, "/health");
}

export function listDecks(baseUrl, search = "") {
  const q = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiRequest(baseUrl, `/api/decks${q}`);
}

export function getDeck(baseUrl, id) {
  return apiRequest(baseUrl, `/api/decks/${id}`);
}

export function createDeck(baseUrl, body) {
  return apiRequest(baseUrl, "/api/decks", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function createDemo(baseUrl) {
  return apiRequest(baseUrl, "/api/decks/demo", { method: "POST" });
}

export function deleteDeck(baseUrl, id) {
  return apiRequest(baseUrl, `/api/decks/${id}`, { method: "DELETE" });
}

export function resetDeck(baseUrl, id) {
  return apiRequest(baseUrl, `/api/decks/${id}/reset`, { method: "POST" });
}

export function setCardKnown(baseUrl, deckId, cardId, known) {
  return apiRequest(baseUrl, `/api/decks/${deckId}/cards/${cardId}/known`, {
    method: "POST",
    body: JSON.stringify({ known }),
  });
}
