/**
 * River pattern system for Carcassonne-style tile matching
 * Each tile has a river flowing through it with entry/exit points on edges
 */

export type EdgePosition = "top" | "right" | "bottom" | "left";

export interface RiverEdges {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

export interface RiverPattern {
  id: string;
  name: string;
  description: string;
  edges: RiverEdges;
  promptAddition: string;
}

/**
 * All possible river patterns for tiles
 * Patterns include straight rivers, curves, and splits
 */
export const RIVER_PATTERNS: RiverPattern[] = [
  {
    id: "horizontal",
    name: "Horizontal River",
    description: "River flows from left to right",
    edges: { top: false, right: true, bottom: false, left: true },
    promptAddition: "with a blue river visible in the far background, flowing horizontally from left edge to right edge, separate from the main subject",
  },
  {
    id: "vertical",
    name: "Vertical River",
    description: "River flows from top to bottom",
    edges: { top: true, right: false, bottom: true, left: false },
    promptAddition: "with a blue river visible in the far background, flowing vertically from top edge to bottom edge, separate from the main subject",
  },
  {
    id: "curve_top_right",
    name: "Curve Top-Right",
    description: "River curves from top to right",
    edges: { top: true, right: true, bottom: false, left: false },
    promptAddition: "with a blue river visible in the far background, curving from the top edge to the right edge, separate from the main subject",
  },
  {
    id: "curve_top_left",
    name: "Curve Top-Left",
    description: "River curves from top to left",
    edges: { top: true, right: false, bottom: false, left: true },
    promptAddition: "with a blue river visible in the far background, curving from the top edge to the left edge, separate from the main subject",
  },
  {
    id: "curve_bottom_right",
    name: "Curve Bottom-Right",
    description: "River curves from bottom to right",
    edges: { top: false, right: true, bottom: true, left: false },
    promptAddition: "with a blue river visible in the far background, curving from the bottom edge to the right edge, separate from the main subject",
  },
  {
    id: "curve_bottom_left",
    name: "Curve Bottom-Left",
    description: "River curves from bottom to left",
    edges: { top: false, right: false, bottom: true, left: true },
    promptAddition: "with a blue river visible in the far background, curving from the bottom edge to the left edge, separate from the main subject",
  },
  {
    id: "split_top",
    name: "Split from Top",
    description: "River enters from top, splits to left and right",
    edges: { top: true, right: true, bottom: false, left: true },
    promptAddition: "with a blue river visible in the far background, entering from the top edge and splitting to flow out both left and right edges, separate from the main subject",
  },
  {
    id: "split_bottom",
    name: "Split from Bottom",
    description: "River enters from bottom, splits to left and right",
    edges: { top: false, right: true, bottom: true, left: true },
    promptAddition: "with a blue river visible in the far background, entering from the bottom edge and splitting to flow out both left and right edges, separate from the main subject",
  },
  {
    id: "split_left",
    name: "Split from Left",
    description: "River enters from left, splits to top and bottom",
    edges: { top: true, right: false, bottom: true, left: true },
    promptAddition: "with a blue river visible in the far background, entering from the left edge and splitting to flow out both top and bottom edges, separate from the main subject",
  },
  {
    id: "split_right",
    name: "Split from Right",
    description: "River enters from right, splits to top and bottom",
    edges: { top: true, right: true, bottom: true, left: false },
    promptAddition: "with a blue river visible in the far background, entering from the right edge and splitting to flow out both top and bottom edges, separate from the main subject",
  },
];

/**
 * Select a random river pattern
 */
export function getRandomRiverPattern(): RiverPattern {
  return RIVER_PATTERNS[Math.floor(Math.random() * RIVER_PATTERNS.length)];
}

/**
 * Select a river pattern that matches at least one edge of an adjacent tile
 */
export function getMatchingRiverPattern(requiredEdge: EdgePosition, hasRiver: boolean): RiverPattern {
  const matchingPatterns = RIVER_PATTERNS.filter(pattern => {
    return pattern.edges[requiredEdge] === hasRiver;
  });
  
  if (matchingPatterns.length === 0) {
    // Fallback to any pattern if no match found
    return getRandomRiverPattern();
  }
  
  return matchingPatterns[Math.floor(Math.random() * matchingPatterns.length)];
}

/**
 * Check if two tiles can connect based on their river edges
 */
export function canTilesConnect(
  tile1Edges: RiverEdges,
  tile1Side: EdgePosition,
  tile2Edges: RiverEdges,
  tile2Side: EdgePosition
): boolean {
  // The connecting edges must match (both have river or both don't)
  return tile1Edges[tile1Side] === tile2Edges[tile2Side];
}

/**
 * Get the opposite edge position
 */
export function getOppositeEdge(edge: EdgePosition): EdgePosition {
  const opposites: Record<EdgePosition, EdgePosition> = {
    top: "bottom",
    bottom: "top",
    left: "right",
    right: "left",
  };
  return opposites[edge];
}
