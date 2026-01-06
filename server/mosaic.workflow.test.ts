import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";
import * as falai from "./falai";
import * as visionPlacement from "./visionPlacement";
import * as storage from "./storage";

// Mock external dependencies
vi.mock("./falai");
vi.mock("./visionPlacement");
vi.mock("./storage");
vi.mock("axios");

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("Mosaic Workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("mosaic.getAllPieces", () => {
    it("should return all mosaic pieces from database", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      const mockPieces = [
        {
          id: 1,
          imageUrl: "https://example.com/image1.png",
          imageKey: "mosaic-pieces/abc123.png",
          positionX: 0,
          positionY: 0,
          prompt: "A beautiful sunset",
          artStyle: "geometric mandala",
          colorPalette: "vibrant",
          creatorName: "Alice",
          userId: 1,
          createdAt: new Date(),
        },
      ];

      vi.spyOn(db, "getAllMosaicPieces").mockResolvedValue(mockPieces);

      const result = await caller.mosaic.getAllPieces();

      expect(result).toEqual(mockPieces);
      expect(db.getAllMosaicPieces).toHaveBeenCalledOnce();
    });

    it("should return empty array when no pieces exist", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      vi.spyOn(db, "getAllMosaicPieces").mockResolvedValue([]);

      const result = await caller.mosaic.getAllPieces();

      expect(result).toEqual([]);
    });
  });

  describe("mosaic.createPiece", () => {
    it("should validate required prompt input", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.mosaic.createPiece({
          prompt: "",
          creatorName: "Test",
        })
      ).rejects.toThrow();
    });

    it("should handle image generation workflow successfully", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      // Mock fal.ai generation
      const mockGenerationResult = {
        images: [
          {
            url: "https://fal.ai/generated-image.png",
            width: 1024,
            height: 1024,
            content_type: "image/png",
          },
        ],
        timings: {},
        seed: 12345,
        has_nsfw_concepts: [false],
        prompt: "test prompt",
      };

      vi.mocked(falai.generateImageWithFalAI).mockResolvedValue(mockGenerationResult);

      // Mock axios for image download
      const axios = await import("axios");
      vi.mocked(axios.default.get).mockResolvedValue({
        data: Buffer.from("fake-image-data"),
      });

      // Mock S3 upload
      vi.mocked(storage.storagePut).mockResolvedValue({
        url: "https://s3.example.com/mosaic-pieces/xyz789.png",
        key: "mosaic-pieces/xyz789.png",
      });

      // Mock vision placement
      vi.mocked(visionPlacement.determineOptimalPlacement).mockResolvedValue({
        x: 1,
        y: 0,
        reasoning: "Best edge match found at position (1, 0)",
      });

      // Mock database operations
      vi.spyOn(db, "getAllMosaicPieces").mockResolvedValue([]);
      vi.spyOn(db, "insertMosaicPiece").mockResolvedValue({} as any);

      const result = await caller.mosaic.createPiece({
        prompt: "A peaceful mountain landscape",
        creatorName: "Bob",
      });

      expect(result.success).toBe(true);
      expect(result.imageUrl).toBe("https://s3.example.com/mosaic-pieces/xyz789.png");
      expect(result.position).toEqual({ x: 1, y: 0 });
      expect(result.reasoning).toBe("Best edge match found at position (1, 0)");

      // Verify all steps were called
      expect(falai.generateImageWithFalAI).toHaveBeenCalledWith({
        prompt: "A peaceful mountain landscape",
        imageSize: "square_hd",
        numInferenceSteps: 4,
      });
      expect(storage.storagePut).toHaveBeenCalled();
      expect(visionPlacement.determineOptimalPlacement).toHaveBeenCalled();
      expect(db.insertMosaicPiece).toHaveBeenCalled();
    });

    it("should use Anonymous as default creator name", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      // Setup mocks
      vi.mocked(falai.generateImageWithFalAI).mockResolvedValue({
        images: [
          {
            url: "https://fal.ai/image.png",
            width: 1024,
            height: 1024,
            content_type: "image/png",
          },
        ],
        timings: {},
        seed: 12345,
        has_nsfw_concepts: [false],
        prompt: "test",
      });

      const axios = await import("axios");
      vi.mocked(axios.default.get).mockResolvedValue({
        data: Buffer.from("data"),
      });

      vi.mocked(storage.storagePut).mockResolvedValue({
        url: "https://s3.example.com/image.png",
        key: "mosaic-pieces/test.png",
      });

      vi.mocked(visionPlacement.determineOptimalPlacement).mockResolvedValue({
        x: 0,
        y: 0,
        reasoning: "First piece",
      });

      vi.spyOn(db, "getAllMosaicPieces").mockResolvedValue([]);

      let capturedInsertData: any;
      vi.spyOn(db, "insertMosaicPiece").mockImplementation((data) => {
        capturedInsertData = data;
        return Promise.resolve({} as any);
      });

      await caller.mosaic.createPiece({
        prompt: "Test prompt",
      });

      expect(capturedInsertData.creatorName).toBe("Anonymous");
    });

    it("should handle generation errors gracefully", async () => {
      const ctx = createTestContext();
      const caller = appRouter.createCaller(ctx);

      vi.mocked(falai.generateImageWithFalAI).mockRejectedValue(
        new Error("fal.ai API error: Rate limit exceeded")
      );

      await expect(
        caller.mosaic.createPiece({
          prompt: "Test prompt",
        })
      ).rejects.toThrow("fal.ai API error: Rate limit exceeded");
    });
  });
});
