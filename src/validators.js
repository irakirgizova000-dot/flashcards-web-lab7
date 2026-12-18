export function parseCardsText(raw) {
  const lines = String(raw || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const cards = [];
  for (const line of lines) {
    const parts = line.split("|");
    if (parts.length < 2) {
      throw new Error(`Неверный формат: "${line}". Нужно: вопрос | ответ`);
    }
    const front = parts[0].trim();
    const back = parts.slice(1).join("|").trim();
    if (!front || !back) throw new Error(`Пустой вопрос или ответ: "${line}"`);
    cards.push({ front, back });
  }
  return cards;
}

export function buildDeckPayload(form) {
  const title = String(form.title || "").trim();
  const author = String(form.author || "").trim();
  if (!title) throw new Error("Укажите название колоды");
  if (!author) throw new Error("Укажите автора");
  return {
    title,
    author,
    description: String(form.description || "").trim(),
    cards: parseCardsText(form.cards || ""),
  };
}
