# ---
# Quick model test — verify YOLO weights on a video (volleyball, badminton, etc.)
#
# Default: models/best.pt (latest trained export). Override with --model for other weights.
#
# Usage:
#   python test_model.py --video path/to/your_video.mp4
#   python test_model.py --video path/to/your_video.mp4 --model models/badminton_yolo26m.pt
#   python test_model.py --video path/to/your_video.mp4 --conf 0.4
# ---

import argparse
from pathlib import Path
from ultralytics import YOLO


def check_model(model_path: str) -> dict:
    """Load model and print its class names."""
    model = YOLO(model_path)
    print(f"\nModel loaded: {model_path}")
    print(f"Classes: {model.names}")
    return model.names


def run_on_video(model_path: str, video_path: str, conf: float = 0.5) -> None:
    """Run detection on a video and save annotated output."""
    if not Path(video_path).exists():
        print(f"Video not found: {video_path}")
        return

    model = YOLO(model_path)

    print(f"\nRunning detection on: {video_path}")
    print(f"Confidence threshold: {conf}")
    print(f"Classes: {model.names}")
    print("Processing... (annotated video will be saved to runs/detect/)\n")

    results = model(
        source=video_path,
        conf=conf,
        save=True,          # saves annotated video
        show=False,
        stream=True,        # process frame by frame (memory efficient)
        verbose=False,
    )

    total_detections = {name: 0 for name in model.names.values()}

    for result in results:
        for box in result.boxes:
            cls_id   = int(box.cls[0])
            cls_name = model.names[cls_id]
            conf_val = float(box.conf[0])
            total_detections[cls_name] += 1

    print("Detection Summary:")
    print("-" * 30)
    for cls_name, count in total_detections.items():
        print(f"  {cls_name:15s}: {count} detections")

    print("\nAnnotated video saved to: runs/detect/predict/")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Test YOLO model on a video")
    parser.add_argument("--video",  required=True,              help="Path to input video file")
    parser.add_argument(
        "--model",
        default="models/best.pt",
        help="Path to model weights (default: models/best.pt)",
    )
    parser.add_argument("--conf",   type=float, default=0.5,   help="Confidence threshold (0-1)")
    args = parser.parse_args()

    check_model(args.model)
    run_on_video(args.model, args.video, args.conf)
