"use client";

import React, { useCallback, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const MAX_MB = 10;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

interface ImageUploaderProps {
  value: string | null;
  onUpload: (dataUrl: string) => void;
  onClear: () => void;
  label?: string;
  className?: string;
}

export function ImageUploader({
  value,
  onUpload,
  onClear,
  label = "Upload image",
  className,
}: ImageUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setError(null);
      if (!ACCEPTED.includes(file.type)) {
        setError("Please use a JPEG, PNG, or WebP image.");
        return;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        setError(`File must be under ${MAX_MB} MB.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onUpload(result);
      };
      reader.readAsDataURL(file);
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  if (value) {
    return (
      <div className={cn("relative w-full", className)}>
        <img
          src={value}
          alt=""
          className="max-h-72 w-full rounded-lg border object-contain"
        />
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="absolute right-2 top-2"
          onClick={onClear}
          title="Remove image"
        >
          <X className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <Card
        role="button"
        tabIndex={0}
        className={cn(
          "cursor-pointer border-2 border-dashed shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
          dragging ? "border-primary bg-accent/30" : "border-muted-foreground/25 hover:border-muted-foreground/50"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      >
        <CardContent className="flex flex-col items-center gap-2 py-10">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-center text-xs text-muted-foreground">
            Drag and drop or click · JPEG / PNG / WebP · max {MAX_MB} MB
          </p>
        </CardContent>
      </Card>

      {error && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) processFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
