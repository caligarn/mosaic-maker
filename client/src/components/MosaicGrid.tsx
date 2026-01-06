import { MosaicPiece } from "../../../drizzle/schema";
import { useState } from "react";
import { Card } from "./ui/card";
import { motion } from "framer-motion";

interface MosaicGridProps {
  pieces: MosaicPiece[];
}

export function MosaicGrid({ pieces }: MosaicGridProps) {
  const [selectedPiece, setSelectedPiece] = useState<MosaicPiece | null>(null);

  if (pieces.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="text-6xl">🎨</div>
          <h3 className="text-xl font-semibold text-foreground">No pieces yet</h3>
          <p className="text-muted-foreground max-w-md">
            Be the first to create a piece for this collaborative mosaic! Your image will be the
            foundation of something beautiful.
          </p>
        </div>
      </div>
    );
  }

  // Calculate grid boundaries
  const minX = Math.min(...pieces.map((p) => p.positionX));
  const maxX = Math.max(...pieces.map((p) => p.positionX));
  const minY = Math.min(...pieces.map((p) => p.positionY));
  const maxY = Math.max(...pieces.map((p) => p.positionY));

  const gridWidth = maxX - minX + 1;
  const gridHeight = maxY - minY + 1;

  // Create a map for quick lookup
  const pieceMap = new Map(pieces.map((p) => [`${p.positionX},${p.positionY}`, p]));

  return (
    <div className="w-full h-full overflow-auto p-4">
      <div className="flex items-center justify-center min-h-full">
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${gridWidth}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridHeight}, minmax(0, 1fr))`,
            maxWidth: "min(90vw, 1200px)",
          }}
        >
          {Array.from({ length: gridHeight }).map((_, rowIndex) => {
            const y = maxY - rowIndex; // Flip Y axis so positive Y is up
            return Array.from({ length: gridWidth }).map((_, colIndex) => {
              const x = minX + colIndex;
              const piece = pieceMap.get(`${x},${y}`);

              if (!piece) {
                return (
                  <div
                    key={`${x},${y}`}
                    className="aspect-square bg-muted/20 rounded-md border border-dashed border-border"
                  />
                );
              }

              return (
                <motion.div
                  key={piece.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="aspect-square relative group cursor-pointer"
                  onClick={() => setSelectedPiece(piece)}
                >
                  <img
                    src={piece.imageUrl}
                    alt={piece.prompt}
                    className="w-full h-full object-cover rounded-md border-2 border-border group-hover:border-primary transition-colors"
                  />
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center p-2">
                    <p className="text-white text-xs text-center line-clamp-3">{piece.prompt}</p>
                  </div>
                </motion.div>
              );
            });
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
                <span className="text-muted-foreground">
                  ({selectedPiece.positionX}, {selectedPiece.positionY})
                </span>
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
