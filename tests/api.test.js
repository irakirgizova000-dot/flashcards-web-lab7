import { describe, it, expect, vi, beforeEach } from "vitest";
import { checkHealth, listDecks, apiRequest } from "../src/api.js";

describe("api", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("health", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 200,
      ok: true,
      text: async () => JSON.stringify({ status: "ok" }),
    });
    const data = await checkHealth("http://localhost:8000");
    expect(data.status).toBe("ok");
  });

  it("list with search", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 200,
      ok: true,
      text: async () => "[]",
    });
    await listDecks("http://localhost:8000", "eng");
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:8000/api/decks?search=eng",
      expect.any(Object)
    );
  });

  it("204", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 204,
      ok: true,
      text: async () => "",
    });
    expect(await apiRequest("http://localhost:8000", "/x", { method: "DELETE" })).toBeNull();
  });
});
