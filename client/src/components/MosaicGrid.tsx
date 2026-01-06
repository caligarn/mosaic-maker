import { MosaicPiece } from "../../../drizzle/schema";
import { useState, useMemo } from "react";
import { Card } from "./ui/card";
import { motion } from "framer-motion";

interface MosaicGridProps {
  pieces: MosaicPiece[];
}

interface GridPosition {
  x: number;
  y: number;
}

/**
 * Calculate grid positions for pieces in a spiral pattern starting from center
 * This creates a Carcassonne-like tile placement where pieces grow outward
 */
function calculateGridPositions(pieceCount: number): GridPosition[] {
  if (pieceCount === 0) return [];
  
  const positions: GridPosition[] = [];
  positions.push({ x: 0, y: 0 }); // First piece at center
  
  if (pieceCount === 1) return positions;
  
  // Spiral outward: right, up, left, left, down, down, right, right, right, up, up, up...
  let x = 0;
  let y = 0;
  let dx = 1; // Start moving right
  let dy = 0;
  let segmentLength = 1;
  let segmentPassed = 0;
  let directionChanges = 0;
  
  for (let i = 1; i < pieceCount; i++) {
    x += dx;
    y += dy;
    positions.push({ x, y });
    
    segmentPassed++;
    
    if (segmentPassed === segmentLength) {
      segmentPassed = 0;
      directionChanges++;
      
      // Change direction: right -> up -> left -> down -> right...
      const temp = dx;
      dx = -dy;
      dy = temp;
      
      // Increase segment length after every 2 direction changes
      if (directionChanges % 2 === 0) {
        segmentLength++;
      }
    }
  }
  
  return positions;
}

export function MosaicGrid({ pieces }: MosaicGridProps) {
  const [selectedPiece, setSelectedPiece] = useState<MosaicPiece | null>(null);
  
  // Calculate grid layout
  const gridLayout = useMemo(() => {
    const positions = calculateGridPositions(pieces.length);
    
    // Find bounds
    let minX = 0, maxX = 0, minY = 0, maxY = 0;
    positions.forEach(pos => {
      minX = Math.min(minX, pos.x);
      maxX = Math.max(maxX, pos.x);
      minY = Math.min(minY, pos.y);
      maxY = Math.max(maxY, pos.y);
    });
    
    const gridWidth = maxX - minX + 1;
    const gridHeight = maxY - minY + 1;
    
    return {
      positions,
      minX,
      minY,
      gridWidth,
      gridHeight
    };
  }, [pieces.length]);

  if (pieces.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="text-6xl">🎨</div>
          <h3 className="text-xl font-semibold text-foreground">No pieces yet</h3>
          <p className="text-muted-foreground max-w-md">
            Be the first to create a piece for this collaborative mosaic! Your psychedelic artwork will be
            placed in the center, and the mosaic will grow outward from there.
          </p>
        </div>
      </div>
    );
  }

  const tileSize = 200; // Size in pixels for each tile

  return (
    <div className="w-full h-full overflow-auto p-8">
      <div className="flex items-center justify-center min-h-full">
        {/* Grid container with exact dimensions, no gaps */}
        <div 
          className="relative"
          style={{
            width: `${gridLayout.gridWidth * tileSize}px`,
            height: `${gridLayout.gridHeight * tileSize}px`,
          }}
        >
          {pieces.map((piece, index) => {
            const pos = gridLayout.positions[index];
            if (!pos) return null;
            
            // Convert grid coordinates to pixel positions
            const pixelX = (pos.x - gridLayout.minX) * tileSize;
            const pixelY = (pos.y - gridLayout.minY) * tileSize;
            
            return (
              <motion.div
                key={piece.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="absolute cursor-pointer group"
                style={{
                  left: `${pixelX}px`,
                  top: `${pixelY}px`,
                  width: `${tileSize}px`,
                  height: `${tileSize}px`,
                }}
                onClick={() => setSelectedPiece(piece)}
              >
                <img
                  src={piece.imageUrl}
                  alt={piece.prompt}
                  className="w-full h-full object-cover"
                  style={{ display: 'block' }} // Remove inline-block spacing
                />
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
                  <p className="text-white text-xs text-center line-clamp-4">{piece.prompt}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedPiece && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPiece(null)}
        >
          <Card className="max-w-2xl w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedPiece.imageUrl}
              alt={selectedPiece.prompt}
              className="w-full rounded-lg"
            />
            <div className="space-y-2">
              <h3 className="font-semibold text-lg text-foreground">Prompt</h3>
              <p className="text-muted-foreground">{selectedPiece.prompt}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-foreground">Creator:</span>{" "}
                <span className="text-muted-foreground">{selectedPiece.creatorName}</span>
              </div>
              <div>
                <span className="font-medium text-foreground">Style:</span>{" "}
                <span className="text-muted-foreground">{selectedPiece.artStyle}</span>
              </div>
              <div className="col-span-2">
                <span className="font-medium text-foreground">Created:</span>{" "}
                <span className="text-muted-foreground">
                  {new Date(selectedPiece.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
