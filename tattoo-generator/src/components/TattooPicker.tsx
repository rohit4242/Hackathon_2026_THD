"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { ImageUploader } from "@/components/ImageUploader";
import { TATTOO_PRESETS, imageUrlToBase64 } from "@/lib/tattoos";
import { cn } from "@/lib/utils";

interface TattooPickerProps {
  onSelect: (dataUrl: string) => void;
  onCleared?: () => void;
}

export function TattooPicker({ onSelect, onCleared }: TattooPickerProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [customDataUrl, setCustomDataUrl] = useState<string | null>(null);

  const handlePreset = async (key: string, src: string) => {
    if (loadingKey) return;
    setLoadingKey(key);
    try {
      const dataUrl = await imageUrlToBase64(src);
      setSelectedKey(key);
      setCustomDataUrl(null);
      setShowUpload(false);
      onSelect(dataUrl);
    } catch {
      /* retry allowed */
    } finally {
      setLoadingKey(null);
    }
  };

  const handleCustom = (dataUrl: string) => {
    setCustomDataUrl(dataUrl);
    setSelectedKey(null);
    setShowUpload(false);
    onSelect(dataUrl);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TATTOO_PRESETS.map((preset) => {
          const key = preset.src;
          const isSelected = selectedKey === key;
          const isLoading = loadingKey === key;

          return (
            <button
              type="button"
              key={key}
              disabled={!!loadingKey}
              onClick={() => handlePreset(key, preset.src)}
              className={cn(
                "group rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected && "ring-2 ring-ring ring-offset-2 ring-offset-background"
              )}
            >
              <Card className="overflow-hidden shadow-none transition-colors group-hover:bg-accent/30">
                <CardContent className="relative aspect-square p-0">
                  <img
                    src={preset.src}
                    alt=""
                    className="size-full object-contain p-2"
                  />
                  {isSelected && (
                    <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3.5" />
                    </span>
                  )}
                  {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                      <Spinner className="size-6 opacity-70" />
                    </div>
                  )}
                </CardContent>
              </Card>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                {preset.label}
              </p>
            </button>
          );
        })}
      </div>

      <Separator />

      <div className="space-y-3">
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-muted-foreground"
          onClick={() => setShowUpload((v) => !v)}
        >
          {showUpload ? "Hide upload" : "Upload your own design"}
        </Button>
        {showUpload && (
          <ImageUploader
            value={customDataUrl}
            onUpload={handleCustom}
            onClear={() => {
              setCustomDataUrl(null);
              setSelectedKey(null);
              onCleared?.();
            }}
            label="Tattoo image"
          />
        )}
        {customDataUrl && !showUpload && (
          <p className="text-sm text-muted-foreground">
            Using your uploaded design.
          </p>
        )}
      </div>
    </div>
  );
}
