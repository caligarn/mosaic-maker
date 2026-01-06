import { trpc } from "@/lib/trpc";
import { MosaicGrid } from "@/components/MosaicGrid";
import { CreatePieceForm } from "@/components/CreatePieceForm";
import { Button } from "@/components/ui/button";
import { RefreshCw, Palette, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const [showForm, setShowForm] = useState(false);
  const { data: pieces = [], isLoading, refetch } = trpc.mosaic.getAllPieces.useQuery(undefined, {
    refetchInterval: 10000, // Auto-refresh every 10 seconds for real-time collaboration
  });

  const clearAllMutation = trpc.mosaic.clearAll.useMutation({
    onSuccess: () => {
      toast.success("All pieces cleared! Start fresh.");
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to clear: ${error.message}`);
    },
  });

  const handleClearAll = () => {
    if (pieces.length === 0) {
      toast.info("No pieces to clear");
      return;
    }
    if (window.confirm(`Are you sure you want to clear all ${pieces.length} pieces? This cannot be undone.`)) {
      clearAllMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center">
                <Palette className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Collaborative Mosaic</h1>
                <p className="text-sm text-muted-foreground">
                  {pieces.length} {pieces.length === 1 ? "piece" : "pieces"} created
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              </Button>
              <Button
                size="sm"
                onClick={() => setShowForm(!showForm)}
                className="hidden sm:flex"
              >
                {showForm ? "View Mosaic" : "Create Piece"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row">
        {/* Desktop: Side-by-side layout */}
        <div className="hidden lg:flex lg:flex-1">
          {/* Mosaic Viewer */}
          <div className="flex-1 border-r border-border">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center space-y-4">
                  <RefreshCw className="w-12 h-12 animate-spin text-primary mx-auto" />
                  <p className="text-muted-foreground">Loading mosaic...</p>
                </div>
              </div>
            ) : (
              <MosaicGrid pieces={pieces} />
            )}
          </div>

          {/* Creation Panel */}
          <div className="w-[400px] p-6 overflow-auto">
            <CreatePieceForm onSuccess={() => refetch()} />
          </div>
        </div>

        {/* Mobile: Toggle between views */}
        <div className="lg:hidden flex-1 flex flex-col">
          {showForm ? (
            <div className="p-4 overflow-auto">
              <CreatePieceForm onSuccess={() => {
                setShowForm(false);
                refetch();
              }} />
            </div>
          ) : (
            <div className="flex-1">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-4">
                    <RefreshCw className="w-12 h-12 animate-spin text-primary mx-auto" />
                    <p className="text-muted-foreground">Loading mosaic...</p>
                  </div>
                </div>
              ) : (
                <MosaicGrid pieces={pieces} />
              )}
            </div>
          )}

          {/* Mobile FAB */}
          <div className="fixed bottom-6 right-6 lg:hidden">
            <Button
              size="lg"
              onClick={() => setShowForm(!showForm)}
              className="rounded-full shadow-lg h-14 w-14 p-0"
            >
              {showForm ? (
                <Palette className="w-6 h-6" />
              ) : (
                <span className="text-2xl">+</span>
              )}
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4 bg-card/30">
        <div className="container">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Create together • Share the link • Watch the mosaic grow
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearAll}
              disabled={clearAllMutation.isPending || pieces.length === 0}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
