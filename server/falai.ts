import axios from "axios";

const FAL_AI_API_KEY = process.env.FAL_AI_API_KEY;
const FAL_AI_BASE_URL = "https://queue.fal.run";

export interface GenerateImageOptions {
  prompt: string;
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
  if (!FAL_AI_API_KEY) {
    throw new Error("FAL_AI_API_KEY is not configured");
  }

  // Apply style constraints to the prompt for visual cohesion
  const styleConstraints = "vibrant colors, geometric patterns, mandala-inspired, cohesive art style";
  const enhancedPrompt = `${options.prompt}, ${styleConstraints}`;

  const requestBody = {
    prompt: enhancedPrompt,
    image_size: options.imageSize || "square_hd",
    num_inference_steps: options.numInferenceSteps || 4, // Flux Schnell is optimized for 4 steps
    num_images: options.numImages || 1,
    enable_safety_checker: options.enableSafetyChecker !== false,
    ...(options.seed && { seed: options.seed }),
  };

  try {
    // Submit the generation request
    const submitResponse = await axios.post(
      `${FAL_AI_BASE_URL}/fal-ai/flux/schnell`,
      requestBody,
      {
        headers: {
          Authorization: `Key ${FAL_AI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const requestId = submitResponse.data.request_id;

    // Poll for the result
    let result: FalAIResponse | null = null;
    let attempts = 0;
    const maxAttempts = 60; // 60 seconds timeout

    while (!result && attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait 1 second

      const statusResponse = await axios.get(
        `${FAL_AI_BASE_URL}/fal-ai/flux/schnell/requests/${requestId}`,
        {
          headers: {
            Authorization: `Key ${FAL_AI_API_KEY}`,
          },
        }
      );

      if (statusResponse.data.status === "COMPLETED") {
        result = statusResponse.data;
        break;
      } else if (statusResponse.data.status === "FAILED") {
        throw new Error(`Image generation failed: ${statusResponse.data.error || "Unknown error"}`);
      }

      attempts++;
    }

    if (!result) {
      throw new Error("Image generation timed out");
    }

    return result;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("[fal.ai] API error:", error.response?.data || error.message);
      throw new Error(`fal.ai API error: ${error.response?.data?.detail || error.message}`);
    }
    throw error;
  }
}
