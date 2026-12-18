import "./styles.css";
import { loadServerUrl, saveServerUrl, normalizeServerUrl } from "./storage.js";
import {
  checkHealth,
  listDecks,
  getDeck,
  createDeck,
  createDemo,
  deleteDeck,
  resetDeck,
  setCardKnown,
} from "./api.js";
import { buildDeckPayload } from "./validators.js";

const serverInput = document.getElementById("server-url");
const statusEl = document.getElementById("server-status");
const mainUi = document.getElementById("main-ui");
const listEl = document.getElementById("list");
const searchEl = document.getElementById("search");
const studyEl = document.getElementById("study");

let baseUrl = "";
let studyCards = [];
let studyIndex = 0;
let showBack = false;
let currentDeckId = null;

function setStatus(text, ok) {
  statusEl.textContent = text;
  statusEl.className = "status " + (ok === true ? "ok" : ok === false ? "err" : "");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}

function renderDeck(d) {
  return `
    <article class="deck" data-id="${d.id}">
      <h3>${escapeHtml(d.title)}</h3>
      <p class="meta">Автор: ${escapeHtml(d.author)} · карточек: ${d.card_count ?? 0} · знаю: ${d.known_count ?? 0}</p>
      ${d.description ? `<p>${escapeHtml(d.description)}</p>` : ""}
      <div class="toolbar">
        <button type="button" class="btn btn-pink" data-action="study">Учить</button>
        <button type="button" class="btn" data-action="reset">Сброс</button>
        <button type="button" class="btn btn-danger" data-action="delete">Удалить</button>
      </div>
    </article>`;
}

function renderStudyCard() {
  const textEl = document.getElementById("card-text");
  const progressEl = document.getElementById("study-progress");
  if (!studyCards.length) {
    textEl.textContent = "Нет карточек";
    progressEl.textContent = "";
    return;
  }
  const card = studyCards[studyIndex];
  textEl.textContent = showBack ? card.back : card.front;
  progressEl.textContent =
    `Карточка ${studyIndex + 1} из ${studyCards.length}` +
    (card.known ? " · уже «знаю»" : "");
}

async function refreshList() {
  if (!baseUrl) return;
  listEl.textContent = "Загрузка...";
  try {
    const items = await listDecks(baseUrl, searchEl.value.trim());
    listEl.innerHTML = items.length
      ? items.map(renderDeck).join("")
      : "<p>Колод пока нет.</p>";
  } catch (err) {
    listEl.innerHTML = `<p class="status err">${escapeHtml(err.message)}</p>`;
  }
}

async function connect() {
  try {
    const normalized = normalizeServerUrl(serverInput.value);
    await checkHealth(normalized);
    baseUrl = saveServerUrl(normalized);
    serverInput.value = baseUrl;
    setStatus("Подключено: " + baseUrl, true);
    mainUi.classList.remove("hidden");
    await refreshList();
  } catch (err) {
    setStatus(err.message, false);
    mainUi.classList.add("hidden");
  }
}

async function startStudy(deckId) {
  const deck = await getDeck(baseUrl, deckId);
  currentDeckId = deckId;
  studyCards = deck.cards || [];
  studyIndex = 0;
  showBack = false;
  document.getElementById("study-title").textContent = "Изучение: " + deck.title;
  studyEl.classList.remove("hidden");
  renderStudyCard();
  studyEl.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("btn-connect").addEventListener("click", connect);
document.getElementById("btn-demo").addEventListener("click", async () => {
  try {
    await createDemo(baseUrl);
    await refreshList();
  } catch (err) {
    alert(err.message);
  }
});
document.getElementById("btn-refresh").addEventListener("click", () => refreshList());

let searchTimer;
searchEl.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(refreshList, 350);
});

document.getElementById("form-create").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  try {
    const payload = buildDeckPayload({
      title: form.title.value,
      author: form.author.value,
      description: form.description.value,
      cards: form.cards.value,
    });
    await createDeck(baseUrl, payload);
    form.reset();
    await refreshList();
  } catch (err) {
    alert(err.message);
  }
});

listEl.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const card = btn.closest(".deck");
  const id = card.dataset.id;
  const action = btn.dataset.action;
  try {
    if (action === "study") await startStudy(id);
    else if (action === "reset") {
      await resetDeck(baseUrl, id);
      await refreshList();
    } else if (action === "delete") {
      if (!confirm("Удалить колоду?")) return;
      await deleteDeck(baseUrl, id);
      card.remove();
    }
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById("card-box").addEventListener("click", () => {
  if (!studyCards.length) return;
  showBack = !showBack;
  renderStudyCard();
});

document.getElementById("btn-next").addEventListener("click", () => {
  if (!studyCards.length) return;
  studyIndex = (studyIndex + 1) % studyCards.length;
  showBack = false;
  renderStudyCard();
});

document.getElementById("btn-know").addEventListener("click", async () => {
  if (!studyCards.length || !currentDeckId) return;
  const card = studyCards[studyIndex];
  try {
    await setCardKnown(baseUrl, currentDeckId, card.id, true);
    card.known = true;
    studyIndex = (studyIndex + 1) % studyCards.length;
    showBack = false;
    renderStudyCard();
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById("btn-again").addEventListener("click", async () => {
  if (!studyCards.length || !currentDeckId) return;
  const card = studyCards[studyIndex];
  try {
    await setCardKnown(baseUrl, currentDeckId, card.id, false);
    card.known = false;
    studyIndex = (studyIndex + 1) % studyCards.length;
    showBack = false;
    renderStudyCard();
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById("btn-close-study").addEventListener("click", () => {
  studyEl.classList.add("hidden");
  refreshList();
});

const saved = loadServerUrl();
if (saved) {
  serverInput.value = saved;
  connect();
}
