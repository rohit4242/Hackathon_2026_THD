# ---
# Badminton Match Analyzer — YOLO26m Training on Modal
#
# Usage:
#   modal run training/train_badminton.py
#
# After training completes, download weights:
#   modal volume get badminton-yolo-weights runs/badminton_yolo26m/weights/best.pt
#   → rename to: models/badminton_yolo26m.pt
# ---

from dataclasses import dataclass
from pathlib import Path

import modal

# ---------------------------------------------------------------------------
# Container image — installs all dependencies inside the cloud container
# ---------------------------------------------------------------------------
image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install(["libgl1-mesa-glx", "libglib2.0-0", "curl"])
    .pip_install(["ultralytics", "roboflow", "opencv-python"])
)

# ---------------------------------------------------------------------------
# Persistent volume — dataset + trained weights survive after the run ends
# ---------------------------------------------------------------------------
volume = modal.Volume.from_name("volleyball-yolo-weights", create_if_missing=True)
VOLUME_PATH = Path("/root/data")

app = modal.App(
    "volleyball-yolo-train",
    image=image,
    volumes={VOLUME_PATH: volume},
)

# ---------------------------------------------------------------------------
# Your Roboflow dataset config
# Fill in your workspace_id, project_id and version from your Roboflow URL:
# https://app.roboflow.com/<workspace_id>/<project_id>/<version>
# ---------------------------------------------------------------------------
@dataclass
class DatasetConfig:
    workspace_id: str
    project_id: str
    version: int
    format: str = "yolov8"

    @property
    def id(self) -> str:
        return f"{self.workspace_id}/{self.project_id}/{self.version}"


BADMINTON_DATASET = DatasetConfig(
    workspace_id="genratives-workspace",   # ← replace with your Roboflow workspace ID
    project_id="vollyball-ayfgj-yg8co",       # ← replace with your Roboflow project ID
    version=1,                          # ← replace with your dataset version number
)

# ---------------------------------------------------------------------------
# Step 1 — Download dataset from Roboflow into the Modal Volume
# ---------------------------------------------------------------------------
@app.function(
    secrets=[
        modal.Secret.from_name(
            "roboflow-api-key", required_keys=["ROBOFLOW_API_KEY"]
        )
    ]
)
def download_dataset(config: DatasetConfig) -> None:
    import os
    from roboflow import Roboflow

    print(f"Downloading dataset: {config.id}")
    rf = Roboflow(api_key=os.environ["ROBOFLOW_API_KEY"])
    project = (
        rf.workspace(config.workspace_id)
        .project(config.project_id)
        .version(config.version)
    )
    dataset_dir = VOLUME_PATH / "dataset" / config.id
    project.download(config.format, location=str(dataset_dir))
    volume.commit()
    print(f"Dataset saved to {dataset_dir}")


# ---------------------------------------------------------------------------
# Step 2 — Train YOLO26m on A100 GPU
# ---------------------------------------------------------------------------
@app.function(
    gpu="A100",
    cpu=4,
    timeout=60 * 60,  # 1 hour max
)
def train(config: DatasetConfig) -> None:
    from ultralytics import YOLO

    volume.reload()

    data_yaml = VOLUME_PATH / "dataset" / config.id / "data.yaml"
    if not data_yaml.exists():
        raise FileNotFoundError(
            f"data.yaml not found at {data_yaml}. "
            "Make sure download_dataset() ran successfully first."
        )

    print(f"Starting YOLO26m training on dataset: {config.id}")
    model = YOLO("yolo26m.pt")
    model.train(
        data=str(data_yaml),
        epochs=50,
        imgsz=640,
        batch=0.95,             # auto-fill GPU memory
        device=0,               # use GPU
        workers=4,
        seed=42,
        project=str(VOLUME_PATH / "runs"),
        name="volleyball_yolo26m",
        exist_ok=True,
        verbose=True,
    )

    volume.commit()
    weights_path = VOLUME_PATH / "runs" / "badminton_yolo26m" / "weights" / "best.pt"
    print(f"Training complete. Weights saved to: {weights_path}")
    print("\nDownload your model with:")
    print("  modal volume get volleyball-yolo-weights runs/volleyball_yolo26m/weights/best.pt")


# ---------------------------------------------------------------------------
# Entry point — runs download then training sequentially
# ---------------------------------------------------------------------------
@app.local_entrypoint()
def main() -> None:
    print("Step 1/2 — Downloading Roboflow dataset...")
    download_dataset.remote(BADMINTON_DATASET)

    print("Step 2/2 — Training YOLO26m on A100 GPU...")
    train.remote(BADMINTON_DATASET)

    print("\nDone! Run this to get your model weights locally:")
    print("  modal volume get volleyball-yolo-weights runs/volleyball_yolo26m/weights/best.pt")
    print("  → copy to: models/volleyball_yolo26m.pt")
