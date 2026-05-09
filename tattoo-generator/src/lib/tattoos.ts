export interface TattooPreset {
  label: string;
  src: string;
}

export const TATTOO_PRESETS: TattooPreset[] = [
  { label: "Floral", src: "/tattoos/1409.jpg" },
  { label: "Abstract", src: "/tattoos/1348.jpg" },
];

/** Renders any image URL to a PNG base64 string via an offscreen canvas. */
export async function imageUrlToBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const SIZE = 1024;
      const canvas = document.createElement("canvas");
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("No 2D context"));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.drawImage(img, 0, 0, SIZE, SIZE);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}
