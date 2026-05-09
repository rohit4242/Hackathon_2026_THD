from pathlib import Path

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
BASE_DIR    = Path(__file__).parent
MODEL_PATH  = BASE_DIR / "models" / "best.pt"
OUTPUT_DIR  = BASE_DIR / "outputs"
FRAMES_DIR  = OUTPUT_DIR / "frames"
HEATMAP_DIR = OUTPUT_DIR / "heatmaps"
REPORT_PATH = OUTPUT_DIR / "report.json"

# ---------------------------------------------------------------------------
# Video processing
# ---------------------------------------------------------------------------
VIDEO_SAMPLE_FPS = 2        # extract 1 frame every N seconds

# ---------------------------------------------------------------------------
# YOLO detection
# ---------------------------------------------------------------------------
YOLO_CONF   = 0.5           # minimum confidence threshold
# Match ids to your trained weights (inspect: YOLO(MODEL_PATH).names). Volleyball != badminton.
YOLO_CLASSES = {
    0: "player",
    1: "shuttle",
    2: "net",
}

# ---------------------------------------------------------------------------
# Badminton court dimensions (standard singles court in metres)
# ---------------------------------------------------------------------------
COURT_WIDTH_M  = 6.1
COURT_HEIGHT_M = 13.4

# ---------------------------------------------------------------------------
# GPT-4o
# ---------------------------------------------------------------------------
GPT_MODEL         = "gpt-4o"
GPT_VISION_SAMPLE = 10      # analyze every Nth extracted frame with GPT-4o Vision
