import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getAllMosaicPieces, insertMosaicPiece } from "./db";
import { generateImageWithFalAI } from "./falai";
import { determineOptimalPlacement } from "./visionPlacement";
import { storagePut } from "./storage";
import axios from "axios";
import { nanoid } from "nanoid";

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
     * Get all mosaic pieces for display
     */
    getAllPieces: publicProcedure.query(async () => {
      return getAllMosaicPieces();
    }),

    /**
     * Generate a new image and add it to the mosaic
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
          // Step 1: Generate image with fal.ai
          const generationResult = await generateImageWithFalAI({
            prompt: input.prompt,
            imageSize: "square",
            numInferenceSteps: 4,
          });

          if (!generationResult.images || generationResult.images.length === 0) {
            throw new Error("No image generated");
          }

          const generatedImage = generationResult.images[0];

          // Step 2: Download the image from fal.ai
          const imageResponse = await axios.get(generatedImage.url, {
            responseType: "arraybuffer",
          });
          const imageBuffer = Buffer.from(imageResponse.data);

          // Step 3: Upload to S3
          const fileKey = `mosaic-pieces/${nanoid()}.png`;
          const { url: s3Url } = await storagePut(
            fileKey,
            imageBuffer,
            generatedImage.content_type || "image/png"
          );

          // Step 4: Get existing pieces for placement analysis
          const existingPieces = await getAllMosaicPieces();

          // Step 5: Determine optimal placement using vision AI
          const placement = await determineOptimalPlacement(s3Url, existingPieces);

          // Step 6: Save to database
          await insertMosaicPiece({
            imageUrl: s3Url,
            imageKey: fileKey,
            positionX: placement.x,
            positionY: placement.y,
            prompt: input.prompt,
            artStyle: "watercolor pastel",
            colorPalette: "soft pastels",
            creatorName: input.creatorName || "Anonymous",
            userId: ctx.user?.id,
          });

          return {
            success: true,
            imageUrl: s3Url,
            position: { x: placement.x, y: placement.y },
            reasoning: placement.reasoning,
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
