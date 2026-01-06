import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getAllMosaicPieces, insertMosaicPiece } from "./db";
import { mosaicPieces } from "../drizzle/schema";
import { generateImageWithFalAI } from "./falai";
import { detectRiverEdges, findBestPlacement, ExistingTile } from "./visionPlacement";
import { storagePut } from "./storage";
import axios from "axios";
import { nanoid } from "nanoid";
import { getRandomRiverPattern, RiverEdges } from "./riverPatterns";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  mosaic: router({
    /**
     * Clear all mosaic pieces (admin function)
     */
    clearAll: publicProcedure.mutation(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) {
        throw new Error("Database not available");
      }
      await db.delete(mosaicPieces);
      return { success: true, message: "All mosaic pieces cleared" };
    }),

    /**
     * Get all mosaic pieces for display
     */
    getAllPieces: publicProcedure.query(async () => {
      return getAllMosaicPieces();
    }),

    /**
     * Generate a new image with river and add it to the mosaic
     * This handles the complete workflow: generation → vision analysis → placement → storage
     */
    createPiece: publicProcedure
      .input(
        z.object({
          prompt: z.string().min(1, "Prompt is required"),
          creatorName: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          // Step 1: Select a random river pattern for this tile
          const riverPattern = getRandomRiverPattern();
          console.log("[Mosaic] Selected river pattern:", riverPattern.id);

          // Step 2: Generate image with fal.ai including river
          const generationResult = await generateImageWithFalAI({
            prompt: input.prompt,
            riverPattern,
            imageSize: "square",
            numInferenceSteps: 4,
          });

          if (!generationResult.images || generationResult.images.length === 0) {
            throw new Error("No image generated");
          }

          const generatedImage = generationResult.images[0];

          // Step 3: Download the image from fal.ai
          const imageResponse = await axios.get(generatedImage.url, {
            responseType: "arraybuffer",
          });
          const imageBuffer = Buffer.from(imageResponse.data);

          // Step 4: Upload to S3
          const fileKey = `mosaic-pieces/${nanoid()}.png`;
          const { url: s3Url } = await storagePut(
            fileKey,
            imageBuffer,
            generatedImage.content_type || "image/png"
          );

          // Step 5: Use vision AI to detect actual river edges in generated image
          const detectedRivers = await detectRiverEdges(s3Url);
          console.log("[Mosaic] Detected river edges:", detectedRivers);

          // Step 6: Get existing pieces for placement analysis
          const existingPieces = await getAllMosaicPieces();
          const existingTiles: ExistingTile[] = existingPieces.map(p => ({
            x: p.positionX,
            y: p.positionY,
            riverTop: p.riverTop,
            riverRight: p.riverRight,
            riverBottom: p.riverBottom,
            riverLeft: p.riverLeft,
          }));

          // Step 7: Find best placement based on river edge matching
          const riverEdges: RiverEdges = {
            top: detectedRivers.top,
            right: detectedRivers.right,
            bottom: detectedRivers.bottom,
            left: detectedRivers.left,
          };
          const placement = await findBestPlacement(riverEdges, existingTiles);
          console.log("[Mosaic] Placement decision:", placement);

          // Step 8: Save to database with river edge information
          await insertMosaicPiece({
            imageUrl: s3Url,
            imageKey: fileKey,
            positionX: placement.x,
            positionY: placement.y,
            prompt: input.prompt,
            artStyle: "abstract psychedelic pastel",
            colorPalette: "soft pastels",
            creatorName: input.creatorName || "Anonymous",
            userId: ctx.user?.id,
            riverPatternId: riverPattern.id,
            riverTop: detectedRivers.top ? 1 : 0,
            riverRight: detectedRivers.right ? 1 : 0,
            riverBottom: detectedRivers.bottom ? 1 : 0,
            riverLeft: detectedRivers.left ? 1 : 0,
          });

          return {
            success: true,
            imageUrl: s3Url,
            position: { x: placement.x, y: placement.y },
            reasoning: placement.reasoning,
            riverPattern: riverPattern.name,
          };
        } catch (error) {
          console.error("[Mosaic Creation] Error:", error);
          throw new Error(
            error instanceof Error ? error.message : "Failed to create mosaic piece"
          );
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
