"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { ImageUploader } from "@/components/ImageUploader";
import { TattooPicker } from "@/components/TattooPicker";
import { StylePicker, type TattooStyle } from "@/components/StylePicker";
import { BodyPartPicker, type BodyPart } from "@/components/BodyPartPicker";
import { ResultView } from "@/components/ResultView";

function stripPrefix(dataUrl: string) {
  return dataUrl.split(",")[1] ?? dataUrl;
}

export default function Home() {
  const [personDataUrl, setPersonDataUrl] = useState<string | null>(null);
  const [tattooDataUrl, setTattooDataUrl] = useState<string | null>(null);
  const [bodyPart, setBodyPart] = useState<BodyPart>("forearm");
  const [style, setStyle] = useState<TattooStyle>("blackwork");
  const [prompt, setPrompt] = useState("");
  const [resultDataUrl, setResultDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canGenerate = !!personDataUrl && !!tattooDataUrl && !loading;

  const handleGenerate = async () => {
    if (!personDataUrl || !tattooDataUrl) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          person_image: stripPrefix(personDataUrl),
          tattoo_image: stripPrefix(tattooDataUrl),
          body_part: bodyPart,
          style,
          prompt,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail ?? `Error ${res.status}`);
      }

      setResultDataUrl(`data:image/png;base64,${data.result_image}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPersonDataUrl(null);
    setTattooDataUrl(null);
    setBodyPart("forearm");
    setStyle("blackwork");
    setPrompt("");
    setResultDataUrl(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto max-w-2xl px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground text-lg font-bold select-none">
              T
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-none">InkVision</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                AI tattoo preview powered by Stable Diffusion
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        {/* Step 1 — Body photo */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <StepBadge>1</StepBadge>
              <div>
                <CardTitle>Your photo</CardTitle>
                <CardDescription>
                  Clear shot of the body area where you want the tattoo.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ImageUploader
              value={personDataUrl}
              onUpload={setPersonDataUrl}
              onClear={() => setPersonDataUrl(null)}
              label="Body photo"
            />
          </CardContent>
        </Card>

        {/* Step 2 — Tattoo design */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <StepBadge>2</StepBadge>
              <div>
                <CardTitle>Tattoo design</CardTitle>
                <CardDescription>
                  Pick a preset or upload your own design.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <TattooPicker
              onSelect={setTattooDataUrl}
              onCleared={() => setTattooDataUrl(null)}
            />
          </CardContent>
        </Card>

        {/* Step 3 — Style */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <StepBadge>3</StepBadge>
              <div>
                <CardTitle>Tattoo style</CardTitle>
                <CardDescription>
                  Choose the artistic style for the rendering.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <StylePicker value={style} onChange={setStyle} />
          </CardContent>
        </Card>

        {/* Step 4 — Placement */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <StepBadge>4</StepBadge>
              <div>
                <CardTitle>Placement</CardTitle>
                <CardDescription>
                  Should match what is visible in your photo.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="body-part">Body part</Label>
            <BodyPartPicker value={bodyPart} onChange={setBodyPart} />
          </CardContent>
        </Card>

        {/* Step 5 — Extra instructions */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <StepBadge>5</StepBadge>
              <div>
                <CardTitle>Extra instructions</CardTitle>
                <CardDescription>Optional. Added to the model prompt.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              id="prompt"
              rows={3}
              placeholder="e.g. heavier shading, finer lines, add color highlights"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </CardContent>
        </Card>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={handleGenerate} disabled={!canGenerate} size="lg">
            {loading ? (
              <>
                <Spinner className="opacity-70" />
                Generating…
              </>
            ) : (
              "Generate tattoo preview"
            )}
          </Button>
          {(personDataUrl || tattooDataUrl || resultDataUrl) && (
            <Button variant="ghost" onClick={reset} disabled={loading}>
              Clear all
            </Button>
          )}
          {loading && (
            <p className="text-sm text-muted-foreground">
              Usually takes ~25 seconds on first run.
            </p>
          )}
        </div>

        {resultDataUrl && (
          <>
            <Separator />
            <Card>
              <CardHeader>
                <CardTitle>Result</CardTitle>
              </CardHeader>
              <CardContent>
                <ResultView
                  resultDataUrl={resultDataUrl}
                  originalDataUrl={personDataUrl}
                  onReset={reset}
                />
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}

function StepBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
      {children}
    </span>
  );
}
