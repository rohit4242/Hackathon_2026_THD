"use client";

import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ResultViewProps {
  resultDataUrl: string;
  originalDataUrl: string | null;
  onReset: () => void;
}

export function ResultView({ resultDataUrl, originalDataUrl, onReset }: ResultViewProps) {
  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = resultDataUrl;
    a.download = `tattoo-result-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="space-y-4">
      {originalDataUrl ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground text-center">Before</p>
            <img
              src={originalDataUrl}
              alt="Original"
              className="w-full rounded-lg border object-contain aspect-square"
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground text-center">After</p>
            <img
              src={resultDataUrl}
              alt="With tattoo"
              className="w-full rounded-lg border object-contain aspect-square"
            />
          </div>
        </div>
      ) : (
        <img
          src={resultDataUrl}
          alt="Generated result"
          className="w-full rounded-lg border object-contain"
        />
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button size="lg" className="sm:flex-1" onClick={handleDownload}>
          <Download className="size-4" />
          Download PNG
        </Button>
        <Button size="lg" variant="outline" className="sm:flex-1" onClick={onReset}>
          <RotateCcw className="size-4" />
          Start over
        </Button>
      </div>
    </div>
  );
}
