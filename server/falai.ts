import { fal } from "@fal-ai/client";
import { RiverPattern } from "./riverPatterns";

// Configure fal.ai client with API key
if (process.env.FAL_AI_API_KEY) {
  fal.config({
    credentials: process.env.FAL_AI_API_KEY,
  });
}

export interface GenerateImageOptions {
  prompt: string;
  riverPattern: RiverPattern;
  imageSize?: "square_hd" | "square" | "portrait_4_3" | "portrait_16_9" | "landscape_4_3" | "landscape_16_9";
  numInferenceSteps?: number;
  seed?: number;
  guidanceScale?: number;
  numImages?: number;
  enableSafetyChecker?: boolean;
}

export interface FalAIImageResult {
  url: string;
  width: number;
  height: number;
  content_type: string;
}

export interface FalAIResponse {
  images: FalAIImageResult[];
  timings: Record<string, number>;
  seed: number;
  has_nsfw_concepts: boolean[];
  prompt: string;
}

/**
 * Generate an image using fal.ai Flux Schnell model
 * This function applies style and color constraints to maintain mosaic cohesion
 */
export async function generateImageWithFalAI(options: GenerateImageOptions): Promise<FalAIResponse> {
  if (!process.env.FAL_AI_API_KEY) {
    throw new Error("FAL_AI_API_KEY is not configured");
  }

  // Apply style constraints and river pattern to the prompt
  const styleConstraints = "abstract psychedelic art style, soft pastel colors (light pink, lavender, mint green, peach, baby blue, soft yellow), dreamy swirling patterns, flowing organic shapes, ethereal atmosphere, trippy background elements";
  const enhancedPrompt = `${options.prompt}, ${styleConstraints}, ${options.riverPattern.promptAddition}`;

  try {
    const result = await fal.subscribe("fal-ai/flux/schnell", {
      input: {
        prompt: enhancedPrompt,
        image_size: options.imageSize || "square",
        num_inference_steps: options.numInferenceSteps || 4,
        num_images: options.numImages || 1,
        enable_safety_checker: options.enableSafetyChecker !== false,
        ...(options.seed && { seed: options.seed }),
        ...(options.guidanceScale && { guidance_scale: options.guidanceScale }),
      },
      logs: true,
      onQueueUpdate: (update: any) => {
        if (update.status === "IN_PROGRESS") {
          update.logs?.map((log: any) => log.message).forEach((msg: string) => console.log("[fal.ai]", msg));
        }
      },
    });

    return result.data as FalAIResponse;
  } catch (error) {
    console.error("[fal.ai] API error:", error);
    if (error instanceof Error) {
      throw new Error(`fal.ai API error: ${error.message}`);
    }
    throw new Error("fal.ai API error: Unknown error");
  }
}
