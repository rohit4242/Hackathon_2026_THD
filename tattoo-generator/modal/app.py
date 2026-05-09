import base64
from io import BytesIO

import modal

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

TATTOO_STYLES = {
    "blackwork": "bold solid black ink tattoo, high contrast, no color, crisp edges",
    "watercolor": "watercolor tattoo, soft color washes, painterly bleeding edges, vibrant hues",
    "geometric": "geometric tattoo, precise clean linework, symmetrical shapes, mathematical patterns",
    "japanese": "Japanese irezumi tattoo, bold black outlines, rich color fills, traditional motifs",
    "minimalist": "minimalist fine-line tattoo, single needle, delicate thin linework, subtle",
    "tribal": "tribal tattoo, solid black patterns, ethnic motifs, bold graphic shapes",
    "neo_traditional": "neo-traditional tattoo, bold outlines, illustrative shading, vivid saturated colors",
}

BODY_PARTS = [
    "forearm",
    "upper arm",
    "shoulder",
    "wrist",
    "hand",
    "chest",
    "back",
    "lower back",
    "ribs",
    "neck",
    "thigh",
    "calf",
    "ankle",
]

NEGATIVE_PROMPT = (
    "blurry, deformed, ugly, bad anatomy, disfigured, "
    "changed person, different background, watermark, text, logo, "
    "extra limbs, missing limbs, low quality, worst quality"
)

MODEL_NAME = "stabilityai/stable-diffusion-xl-base-1.0"
IP_ADAPTER_REPO = "h94/IP-Adapter"
IP_ADAPTER_WEIGHT = "ip-adapter_sdxl.bin"

CACHE_DIR = "/cache"
CANVAS_SIZE = 1024
NUM_INFERENCE_STEPS = 30
GUIDANCE_SCALE = 7.5
IMG2IMG_STRENGTH = 0.65
IP_ADAPTER_SCALE = 0.85

# ---------------------------------------------------------------------------
# Container image
# ---------------------------------------------------------------------------

image = (
    modal.Image.from_registry("nvidia/cuda:12.1.1-cudnn8-devel-ubuntu22.04", add_python="3.11")
    .entrypoint([])
    .apt_install("git")
    .uv_pip_install(
        "Pillow~=11.2.1",
        "accelerate~=0.33.0",
        "diffusers>=0.31.0",
        "huggingface-hub>=0.23.0",
        "safetensors==0.4.3",
        "torch==2.3.1",
        "torchvision==0.18.1",
        "transformers~=4.44.0",
        "fastapi[standard]==0.115.4",
        "pydantic==2.9.2",
        extra_options="--index-strategy unsafe-best-match",
        extra_index_url="https://download.pytorch.org/whl/cu121",
    )
    .env({"HF_HOME": CACHE_DIR})
)

# ---------------------------------------------------------------------------
# Modal app + infrastructure
# ---------------------------------------------------------------------------

app = modal.App("tattoo-generator", image=image)

cache_volume = modal.Volume.from_name("hf-hub-cache", create_if_missing=True)
hf_secret = modal.Secret.from_name("huggingface-secret")

with image.imports():
    import torch
    from diffusers import AutoPipelineForImage2Image
    from PIL import Image

# ---------------------------------------------------------------------------
# Model class
# ---------------------------------------------------------------------------

MINUTES = 60


@app.cls(
    gpu="A10G",
    scaledown_window=10 * MINUTES,
    timeout=5 * MINUTES,
    volumes={CACHE_DIR: cache_volume},
    secrets=[hf_secret],
)
class TattooModel:
    @modal.enter()
    def enter(self):
        self.pipe = AutoPipelineForImage2Image.from_pretrained(
            MODEL_NAME,
            torch_dtype=torch.float16,
            variant="fp16",
            use_safetensors=True,
            cache_dir=CACHE_DIR,
        ).to("cuda")

        self.pipe.load_ip_adapter(
            IP_ADAPTER_REPO,
            subfolder="sdxl_models",
            weight_name=IP_ADAPTER_WEIGHT,
            cache_dir=CACHE_DIR,
        )
        self.pipe.set_ip_adapter_scale(IP_ADAPTER_SCALE)

    @modal.method()
    def generate(
        self,
        person_bytes: bytes,
        tattoo_bytes: bytes,
        body_part: str,
        style: str = "blackwork",
        user_prompt: str = "",
    ) -> bytes:
        person_img = (
            Image.open(BytesIO(person_bytes))
            .convert("RGB")
            .resize((CANVAS_SIZE, CANVAS_SIZE), Image.LANCZOS)
        )
        tattoo_img = (
            Image.open(BytesIO(tattoo_bytes))
            .convert("RGB")
            .resize((CANVAS_SIZE, CANVAS_SIZE), Image.LANCZOS)
        )

        style_description = TATTOO_STYLES.get(style, TATTOO_STYLES["blackwork"])
        prompt = (
            f"{style_description}, tattooed on {body_part}, "
            "photorealistic skin texture, high detail, 8k quality, "
            "professional tattoo photography"
        )
        if user_prompt.strip():
            prompt += f", {user_prompt.strip()}"

        output = self.pipe(
            prompt=prompt,
            negative_prompt=NEGATIVE_PROMPT,
            image=person_img,
            ip_adapter_image=tattoo_img,
            strength=IMG2IMG_STRENGTH,
            guidance_scale=GUIDANCE_SCALE,
            num_inference_steps=NUM_INFERENCE_STEPS,
        ).images[0]

        buf = BytesIO()
        output.save(buf, format="PNG")
        return buf.getvalue()


# ---------------------------------------------------------------------------
# FastAPI endpoint
# ---------------------------------------------------------------------------


@app.function(max_containers=1)
@modal.concurrent(max_inputs=10)
@modal.asgi_app()
def fastapi_app():
    from fastapi import FastAPI, HTTPException
    from pydantic import BaseModel

    class GenerateRequest(BaseModel):
        person_image: str   # base64 encoded
        tattoo_image: str   # base64 encoded
        body_part: str
        style: str = "blackwork"
        prompt: str = ""

    class GenerateResponse(BaseModel):
        result_image: str   # base64 encoded

    web = FastAPI(title="Tattoo Generator API")

    @web.post("/generate", response_model=GenerateResponse)
    async def generate(req: GenerateRequest):
        if req.body_part not in BODY_PARTS:
            raise HTTPException(
                status_code=422,
                detail=f"body_part must be one of: {', '.join(BODY_PARTS)}",
            )
        if req.style not in TATTOO_STYLES:
            raise HTTPException(
                status_code=422,
                detail=f"style must be one of: {', '.join(TATTOO_STYLES.keys())}",
            )

        try:
            person_bytes = base64.b64decode(req.person_image)
            tattoo_bytes = base64.b64decode(req.tattoo_image)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid base64 image data")

        result_bytes = TattooModel().generate.remote(
            person_bytes, tattoo_bytes, req.body_part, req.style, req.prompt
        )

        return GenerateResponse(result_image=base64.b64encode(result_bytes).decode())

    @web.get("/health")
    async def health():
        return {"status": "ok"}

    return web
