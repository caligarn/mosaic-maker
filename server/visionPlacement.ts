import axios from "axios";
import { MosaicPiece } from "../drizzle/schema";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = "https://api.openai.com/v1";

export interface PlacementPosition {
  x: number;
  y: number;
  reasoning: string;
}

/**
 * Analyze an image and determine optimal placement in the mosaic
 * Uses OpenAI vision model to analyze edge colors and patterns
 */
export async function determineOptimalPlacement(
  imageUrl: string,
  existingPieces: MosaicPiece[]
): Promise<PlacementPosition> {
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  // If no existing pieces, place at origin
  if (existingPieces.length === 0) {
    return {
      x: 0,
      y: 0,
      reasoning: "First piece in the mosaic, placed at origin",
    };
  }

  // Build a map of occupied positions
  const occupiedPositions = new Set(
    existingPieces.map((p) => `${p.positionX},${p.positionY}`)
  );

  // Find all available edge positions (adjacent to existing pieces)
  const availablePositions: Array<{ x: number; y: number }> = [];
  const directions = [
    { dx: 0, dy: 1 },  // top
    { dx: 1, dy: 0 },  // right
    { dx: 0, dy: -1 }, // bottom
    { dx: -1, dy: 0 }, // left
  ];

  existingPieces.forEach((piece) => {
    directions.forEach(({ dx, dy }) => {
      const newX = piece.positionX + dx;
      const newY = piece.positionY + dy;
      const posKey = `${newX},${newY}`;
      
      if (!occupiedPositions.has(posKey)) {
        availablePositions.push({ x: newX, y: newY });
      }
    });
  });

  // Remove duplicates
  const uniquePositions = Array.from(
    new Map(availablePositions.map((p) => [`${p.x},${p.y}`, p])).values()
  );

  // For simplicity, if we have many available positions, sample a few neighbors
  // to analyze with vision API (to avoid too many API calls)
  const positionsToAnalyze = uniquePositions.slice(0, Math.min(8, uniquePositions.length));

  // Get neighboring pieces for each candidate position
  const candidatesWithNeighbors = positionsToAnalyze.map((pos) => {
    const neighbors = existingPieces.filter((piece) => {
      const dx = Math.abs(piece.positionX - pos.x);
      const dy = Math.abs(piece.positionY - pos.y);
      return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
    });
    return { position: pos, neighbors };
  });

  // Use vision API to analyze the new image and find best match
  try {
    const analysisPrompt = `You are analyzing an image that will be placed in a collaborative mosaic. 
    
The image URL is provided. Your task is to determine which position would create the best visual cohesion based on edge colors and patterns.

Available positions and their neighboring pieces:
${candidatesWithNeighbors
  .map(
    (c, idx) =>
      `Position ${idx + 1}: (${c.position.x}, ${c.position.y}) - Neighbors: ${c.neighbors.length > 0 ? c.neighbors.map((n) => n.prompt).join(", ") : "none"}`
  )
  .join("\n")}

Analyze the image's edge colors and patterns, then respond with:
1. The position number (1-${candidatesWithNeighbors.length}) that would create the best visual flow
2. Brief reasoning (one sentence)

Respond in JSON format: {"position": <number>, "reasoning": "<explanation>"}`;

    const response = await axios.post(
      `${OPENAI_BASE_URL}/chat/completions`,
      {
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: analysisPrompt },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          },
        ],
        max_tokens: 300,
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const content = response.data.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from OpenAI");
    }

    const result = JSON.parse(content);
    const selectedIndex = result.position - 1;

    if (selectedIndex >= 0 && selectedIndex < candidatesWithNeighbors.length) {
      const selected = candidatesWithNeighbors[selectedIndex];
      return {
        x: selected.position.x,
        y: selected.position.y,
        reasoning: result.reasoning || "Optimal placement based on edge analysis",
      };
    }

    // Fallback to first available position
    return {
      x: uniquePositions[0].x,
      y: uniquePositions[0].y,
      reasoning: "Default placement at first available edge position",
    };
  } catch (error) {
    console.error("[Vision Placement] Error:", error);
    
    // Fallback: place at first available position
    return {
      x: uniquePositions[0].x,
      y: uniquePositions[0].y,
      reasoning: "Automatic placement (vision analysis unavailable)",
    };
  }
}
