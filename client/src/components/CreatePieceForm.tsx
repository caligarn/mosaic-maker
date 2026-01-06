import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface CreatePieceFormProps {
  onSuccess?: () => void;
}

export function CreatePieceForm({ onSuccess }: CreatePieceFormProps) {
  const [prompt, setPrompt] = useState("");
  const [creatorName, setCreatorName] = useState("");

  const utils = trpc.useUtils();
  const createPiece = trpc.mosaic.createPiece.useMutation({
    onSuccess: (data) => {
      toast.success("Mosaic piece created!", {
        description: `Placed at position (${data.position.x}, ${data.position.y}). ${data.reasoning}`,
      });
      setPrompt("");
      utils.mosaic.getAllPieces.invalidate();
      onSuccess?.();
    },
    onError: (error) => {
      toast.error("Failed to create piece", {
        description: error.message,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }
    createPiece.mutate({
      prompt: prompt.trim(),
      creatorName: creatorName.trim() || undefined,
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          Create Your Piece
        </CardTitle>
        <CardDescription>
          Describe what you want to create. The AI will generate an abstract psychedelic artwork with soft
          pastel colors and dreamy swirling patterns.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="prompt">Image Prompt</Label>
            <Input
              id="prompt"
              placeholder="e.g., A peaceful mountain landscape at sunset"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={createPiece.isPending}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Your prompt will be rendered in abstract psychedelic style with soft pastel colors
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="creatorName">Your Name (Optional)</Label>
            <Input
              id="creatorName"
              placeholder="Anonymous"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              disabled={createPiece.isPending}
              className="w-full"
            />
          </div>

          <Button type="submit" disabled={createPiece.isPending} className="w-full">
            {createPiece.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating & Placing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Image
              </>
            )}
          </Button>

          {createPiece.isPending && (
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-primary rounded-full animate-pulse" />
                Generating your image with AI...
              </p>
              <p className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-secondary rounded-full animate-pulse" />
                Analyzing edges and finding the perfect spot...
              </p>
              <p className="text-xs">This may take 10-20 seconds</p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
