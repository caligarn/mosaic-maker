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
            Be the first to create a piece for this collaborative mosaic! Your watercolor will be
            the foundation of something beautiful.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-auto p-4">
      <div className="container mx-auto">
        {/* Simple grid layout - pieces displayed in order of creation */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {pieces.map((piece) => (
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
                className="w-full h-full object-cover rounded-lg border-2 border-border group-hover:border-primary transition-colors shadow-sm"
              />
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center p-3">
                <p className="text-white text-xs text-center line-clamp-4">{piece.prompt}</p>
              </div>
            </motion.div>
          ))}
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
