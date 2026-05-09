SYSTEM_PROMPT = (
    "Apply the tattoo design shown on the right side of this image onto the {body_part} "
    "of the person shown on the left side. The tattoo should look realistic, with black ink, "
    "natural skin texture, correct shading and perspective for the body part. "
    "Keep everything else about the person exactly the same."
)

BODY_PARTS = ["forearm", "shoulder", "back", "chest", "neck"]

MODEL_NAME = "black-forest-labs/FLUX.1-Kontext-dev"
MODEL_REVISION = "f9fdd1a95e0dfd7653cb0966cda2486745122695"

CACHE_DIR = "/cache"
CANVAS_SIZE = 512  # each half of the stitched image
NUM_INFERENCE_STEPS = 28
GUIDANCE_SCALE = 3.5
