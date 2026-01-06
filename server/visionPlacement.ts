import { invokeLLM } from "./_core/llm";
import { RiverEdges, EdgePosition, getOppositeEdge, canTilesConnect } from "./riverPatterns";

export interface PlacementPosition {
  x: number;
  y: number;
  reasoning: string;
}

export interface DetectedRiverEdges {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

/**
 * Use OpenAI vision to detect which edges of the image have river exit/entry points
 */
export async function detectRiverEdges(imageUrl: string): Promise<DetectedRiverEdges> {
  if (!process.env.OPENAI_API_KEY) {
    console.warn("[Vision] OPENAI_API_KEY not configured, using fallback detection");
    // Fallback: assume all edges have rivers (will be corrected by actual generation)
    return { top: true, right: true, bottom: true, left: true };
  }

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are analyzing watercolor tile images for a Carcassonne-style game. Identify which edges of the image have a river flowing through them. A river is visible as a blue/water-colored path that reaches the edge of the image. Respond ONLY with a JSON object.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this watercolor tile image and tell me which edges (top, right, bottom, left) have a river flowing through them. The river should be clearly visible reaching the edge. Respond with a JSON object with boolean values for each edge: {\"top\": true/false, \"right\": true/false, \"bottom\": true/false, \"left\": true/false}",
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
                detail: "high",
              },
            },
          ],
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "river_edges",
          strict: true,
          schema: {
            type: "object",
            properties: {
              top: { type: "boolean", description: "River exits from top edge" },
              right: { type: "boolean", description: "River exits from right edge" },
              bottom: { type: "boolean", description: "River exits from bottom edge" },
              left: { type: "boolean", description: "River exits from left edge" },
            },
            required: ["top", "right", "bottom", "left"],
            additionalProperties: false,
          },
        },
      },
    });

    const message = response.choices[0]?.message;
    if (!message || !message.content) {
      throw new Error("No response from vision model");
    }

    // Content is a string when using response_format
    const contentStr = typeof message.content === 'string' ? message.content : JSON.stringify(message.content);
    const detected = JSON.parse(contentStr) as DetectedRiverEdges;
    console.log("[Vision] Detected river edges:", detected);
    return detected;
  } catch (error) {
    console.error("[Vision] Error detecting river edges:", error);
    // Fallback to all edges having rivers
    return { top: true, right: true, bottom: true, left: true };
  }
}

export interface ExistingTile {
  x: number;
  y: number;
  riverTop: number;
  riverRight: number;
  riverBottom: number;
  riverLeft: number;
}

/**
 * Find the best placement position for a new tile based on river edge matching
 */
export async function findBestPlacement(
  newTileRivers: RiverEdges,
  existingTiles: ExistingTile[]
): Promise<PlacementPosition> {
  // If no existing tiles, place at origin
  if (existingTiles.length === 0) {
    return {
      x: 0,
      y: 0,
      reasoning: "First tile placed at origin (0, 0)",
    };
  }

  // Find all empty positions adjacent to existing tiles
  const occupiedPositions = new Set(existingTiles.map(t => `${t.x},${t.y}`));
  const candidatePositions: Array<{
    x: number;
    y: number;
    adjacentTile: ExistingTile;
    connectingEdge: EdgePosition;
    matches: boolean;
  }> = [];

  for (const tile of existingTiles) {
    // Check all four adjacent positions
    const adjacentChecks: Array<{ x: number; y: number; edge: EdgePosition; oppositeEdge: EdgePosition }> = [
      { x: tile.x, y: tile.y - 1, edge: "top", oppositeEdge: "bottom" }, // Above
      { x: tile.x + 1, y: tile.y, edge: "right", oppositeEdge: "left" }, // Right
      { x: tile.x, y: tile.y + 1, edge: "bottom", oppositeEdge: "top" }, // Below
      { x: tile.x - 1, y: tile.y, edge: "left", oppositeEdge: "right" }, // Left
    ];

    for (const check of adjacentChecks) {
      const posKey = `${check.x},${check.y}`;
      if (!occupiedPositions.has(posKey)) {
        // This position is empty - check if rivers match
        const existingTileRivers: RiverEdges = {
          top: tile.riverTop === 1,
          right: tile.riverRight === 1,
          bottom: tile.riverBottom === 1,
          left: tile.riverLeft === 1,
        };

        const existingEdgeHasRiver = existingTileRivers[check.edge];
        const newEdgeHasRiver = newTileRivers[check.oppositeEdge];
        const matches = existingEdgeHasRiver === newEdgeHasRiver;

        candidatePositions.push({
          x: check.x,
          y: check.y,
          adjacentTile: tile,
          connectingEdge: check.edge,
          matches,
        });
      }
    }
  }

  if (candidatePositions.length === 0) {
    // Should not happen, but fallback to random adjacent position
    const randomTile = existingTiles[Math.floor(Math.random() * existingTiles.length)];
    return {
      x: randomTile.x + 1,
      y: randomTile.y,
      reasoning: "Fallback: placed adjacent to random existing tile",
    };
  }

  // Prioritize positions where rivers match
  const matchingPositions = candidatePositions.filter(p => p.matches);

  if (matchingPositions.length > 0) {
    // Pick a random matching position
    const chosen = matchingPositions[Math.floor(Math.random() * matchingPositions.length)];
    return {
      x: chosen.x,
      y: chosen.y,
      reasoning: `Placed at (${chosen.x}, ${chosen.y}) - river edges match with adjacent tile at (${chosen.adjacentTile.x}, ${chosen.adjacentTile.y})`,
    };
  }

  // If no perfect matches, pick the first available position
  const chosen = candidatePositions[0];
  return {
    x: chosen.x,
    y: chosen.y,
    reasoning: `Placed at (${chosen.x}, ${chosen.y}) - best available position adjacent to tile at (${chosen.adjacentTile.x}, ${chosen.adjacentTile.y})`,
  };
}
