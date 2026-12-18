import { describe, it, expect } from "vitest";
import { parseCardsText, buildDeckPayload } from "../src/validators.js";

describe("validators", () => {
  it("парсит карточки", () => {
    expect(parseCardsText("apple | яблоко")).toEqual([
      { front: "apple", back: "яблоко" },
    ]);
  });

  it("ошибка без |", () => {
    expect(() => parseCardsText("только вопрос")).toThrow();
  });

  it("payload", () => {
    const body = buildDeckPayload({
      title: "A1",
      author: "Me",
      description: "",
      cards: "hi | привет",
    });
    expect(body.cards).toHaveLength(1);
  });
});
