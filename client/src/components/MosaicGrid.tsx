import { MosaicPiece } from "../../../drizzle/schema";
import { useState, useMemo } from "react";
import { Card } from "./ui/card";
import { motion } from "framer-motion";

interface MosaicGridProps {
  pieces: MosaicPiece[];
}

export function MosaicGrid({ pieces }: MosaicGridProps) {
  const [selectedPiece, setSelectedPiece] = useState<MosaicPiece | null>(null);
  
  // Calculate grid bounds from actual database positions
  const gridLayout = useMemo(() => {
    if (pieces.length === 0) {
      return { minX: 0, minY: 0, gridWidth: 0, gridHeight: 0 };
    }
    
    let minX = pieces[0].positionX;
    let maxX = pieces[0].positionX;
    let minY = pieces[0].positionY;
    let maxY = pieces[0].positionY;
    
    pieces.forEach(piece => {
      minX = Math.min(minX, piece.positionX);
      maxX = Math.max(maxX, piece.positionX);
      minY = Math.min(minY, piece.positionY);
      maxY = Math.max(maxY, piece.positionY);
    });
    
    const gridWidth = maxX - minX + 1;
    const gridHeight = maxY - minY + 1;
    
    return { minX, minY, maxX, maxY, gridWidth, gridHeight };
  }, [pieces]);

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

  // Calculate dynamic tile size based on grid dimensions and viewport
  const tileSize = useMemo(() => {
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
    
    // Reserve space for padding and UI elements
    const availableWidth = viewportWidth * 0.7; // 70% of viewport for mosaic viewer
    const availableHeight = viewportHeight * 0.8; // 80% of viewport height
    
    // Calculate tile size to fit the grid
    const tileSizeByWidth = availableWidth / gridLayout.gridWidth;
    const tileSizeByHeight = availableHeight / gridLayout.gridHeight;
    
    // Use the smaller dimension to ensure entire grid fits
    const calculatedSize = Math.min(tileSizeByWidth, tileSizeByHeight);
    
    // Clamp between min (40px) and max (250px) for readability
    return Math.max(40, Math.min(250, calculatedSize));
  }, [gridLayout.gridWidth, gridLayout.gridHeight]);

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
          {pieces.map((piece) => {
            // Convert database grid coordinates to pixel positions
            const pixelX = (piece.positionX - gridLayout.minX) * tileSize;
            const pixelY = (piece.positionY - gridLayout.minY) * tileSize;
            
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
                {/* Only show hover info if tiles are large enough */}
                {tileSize > 80 && (
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
                    <div className="text-white text-xs text-center space-y-1">
                      <p className="line-clamp-3 font-medium">{piece.prompt}</p>
                      <p className="text-[10px] opacity-75">Position: ({piece.positionX}, {piece.positionY})</p>
                    </div>
                  </div>
                )}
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
                <span className="font-medium text-foreground">Position:</span>{" "}
                <span className="text-muted-foreground">({selectedPiece.positionX}, {selectedPiece.positionY})</span>
              </div>
              <div>
                <span className="font-medium text-foreground">Style:</span>{" "}
                <span className="text-muted-foreground">{selectedPiece.artStyle}</span>
              </div>
              <div>
                <span className="font-medium text-foreground">River Pattern:</span>{" "}
                <span className="text-muted-foreground">{selectedPiece.riverPatternId}</span>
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
