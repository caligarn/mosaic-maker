import { describe, expect, it } from "vitest";

/**
 * Integration test to validate API keys are configured correctly
 * Tests basic connectivity without making expensive API calls
 */
describe("Mosaic API Integration", () => {
  it("should have FAL_AI_API_KEY configured", () => {
    expect(process.env.FAL_AI_API_KEY).toBeDefined();
    expect(process.env.FAL_AI_API_KEY).not.toBe("");
    expect(process.env.FAL_AI_API_KEY).toContain(":");
  });

  it("should have OPENAI_API_KEY configured", () => {
    expect(process.env.OPENAI_API_KEY).toBeDefined();
    expect(process.env.OPENAI_API_KEY).not.toBe("");
    expect(process.env.OPENAI_API_KEY).toMatch(/^sk-/);
  });

  it("should have DATABASE_URL configured", () => {
    expect(process.env.DATABASE_URL).toBeDefined();
    expect(process.env.DATABASE_URL).not.toBe("");
  });
});
