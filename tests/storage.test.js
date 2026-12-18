import { describe, it, expect, beforeEach } from "vitest";
import {
  normalizeServerUrl,
  saveServerUrl,
  loadServerUrl,
  clearServerUrl,
} from "../src/storage.js";

describe("storage", () => {
  beforeEach(() => localStorage.clear());

  it("добавляет http://", () => {
    expect(normalizeServerUrl("localhost:8000")).toBe("http://localhost:8000");
  });

  it("сохраняет адрес", () => {
    saveServerUrl("localhost:8000");
    expect(loadServerUrl()).toBe("http://localhost:8000");
  });

  it("очищает", () => {
    saveServerUrl("http://127.0.0.1:8000");
    clearServerUrl();
    expect(loadServerUrl()).toBe("");
  });

  it("ошибка на пустой", () => {
    expect(() => normalizeServerUrl("")).toThrow();
  });
});
