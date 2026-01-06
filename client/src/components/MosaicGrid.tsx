import { MosaicPiece } from "../../../drizzle/schema";
import { useState, useMemo, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { motion } from "framer-motion";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface MosaicGridProps {
  pieces: MosaicPiece[];
}

export function MosaicGrid({ pieces }: MosaicGridProps) {
  const [selectedPiece, setSelectedPiece] = useState<MosaicPiece | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = fit to screen, can go up to 4x
  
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

  // Calculate dynamic tile size based on grid dimensions, viewport, and zoom level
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
    const baseTileSize = Math.min(tileSizeByWidth, tileSizeByHeight);
    
    // Apply zoom level
    const zoomedSize = baseTileSize * zoomLevel;
    
    // Clamp between min (40px) and max (500px) for readability
    return Math.max(40, Math.min(500, zoomedSize));
  }, [gridLayout.gridWidth, gridLayout.gridHeight, zoomLevel]);

  // Handle mouse wheel zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setZoomLevel(prev => Math.max(0.5, Math.min(4, prev + delta)));
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  const handleZoomIn = () => setZoomLevel(prev => Math.min(4, prev + 0.25));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(0.5, prev - 0.25));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div className="w-full h-full relative">
      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomIn}
          disabled={zoomLevel >= 4}
          title="Zoom In (Ctrl + Scroll)"
          className="shadow-lg"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomOut}
          disabled={zoomLevel <= 0.5}
          title="Zoom Out (Ctrl + Scroll)"
          className="shadow-lg"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleResetZoom}
          title="Reset Zoom (Fit to Screen)"
          className="shadow-lg"
        >
          <Maximize2 className="w-4 h-4" />
        </Button>
        <div className="text-xs text-center bg-secondary/80 rounded px-2 py-1 font-medium">
          {Math.round(zoomLevel * 100)}%
        </div>
      </div>

      <div className="w-full h-full overflow-auto">
        <div className="flex items-center justify-center min-h-full p-8">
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
