# Badminton Match Analyzer

An AI-powered computer vision system that takes a short badminton match video and returns a full match breakdown — including player performance, shuttle trajectory analysis, movement heatmaps, shot classification, and an AI-generated match summary.

---

## Project Overview

Traditional match analysis requires expensive professional tools or manual effort. This project automates the entire analysis pipeline using object detection, multi-object tracking, court homography, and large language models — making professional-grade match insights accessible from any video clip.

**Input:** A local badminton match video file (MP4/MOV)  
**Output:** Full match breakdown with stats, heatmaps, trajectory visuals, annotated video, and AI summary

---

## What It Analyzes

- **Player Tracking** — detect and track both players across every frame with consistent IDs
- **Shuttle Tracking** — track the shuttlecock frame-by-frame, reconstruct its full trajectory
- **Court Mapping** — transform camera perspective into a top-down 2D court view using homography
- **Shot Classification** — classify each shot as Smash, Clear, Drop, Drive, or Net Shot based on trajectory
- **Rally Segmentation** — automatically detect rally start/end, count rallies and shots per rally
- **Player Movement** — heatmaps, court coverage %, distance covered, max speed
- **Match Statistics** — shot distribution, longest rally, average rally length, shuttle speed
- **AI Summary** — GPT-4o generated narrative match summary with tactical insights

---

## Architecture

```
Local Video File
      |
      v
Frame Extractor (OpenCV)
      |
      +---> Player Detector & Tracker (YOLOv8m + ByteTrack)
      |
      +---> Shuttle Tracker (YOLOv8n fine-tuned)
      |
      +---> Court Detector (YOLOv8n fine-tuned + Homography)
      |
      v
Analytics Engine (NumPy + Pandas)
  - Rally segmentation
  - Shot classification
  - Player movement stats
      |
      +---> Visualizer (Matplotlib + OpenCV)
      |       - Heatmaps
      |       - Trajectory overlays
      |       - Annotated video
      |
      +---> LLM Summarizer (OpenAI GPT-4o)
              - Narrative match summary
              - Tactical insights
      |
      v
Streamlit Dashboard
  - Tab 1: Match Overview + AI Summary
  - Tab 2: Player Analysis + Heatmaps
  - Tab 3: Shot Analysis + Trajectories
  - Tab 4: Annotated Video Playback
```

---

## Models Used

| Model | File | Dataset | Purpose |
|---|---|---|---|
| YOLOv8m | `yolov8m.pt` | COCO (pre-trained) | Player detection |
| YOLOv8n fine-tuned | `shuttle_best.pt` | Roboflow Shuttlecock Dataset | Shuttle detection |
| YOLOv8n fine-tuned | `court_best.pt` | Roboflow Court Detection Dataset | Court keypoint detection |
| YOLOv8m-Pose | `yolov8m-pose.pt` | COCO-Pose (pre-trained) | Player pose estimation (optional) |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language | Python 3.11+ |
| Object Detection | Ultralytics YOLOv8 |
| Object Tracking | ByteTrack (via `supervision`) |
| Video Processing | OpenCV, FFmpeg |
| Pose Estimation | MediaPipe / YOLOv8-Pose |
| Analytics | NumPy, Pandas |
| Visualization | Matplotlib, OpenCV overlays |
| LLM Summary | OpenAI GPT-4o API |
| UI | Streamlit |
| Environment | python-dotenv |

---

## Project Structure

```
badminton-analyzer/
├── app.py                    # Streamlit entry point
├── pipeline/
│   ├── video_processor.py    # Frame extraction and FPS handling
│   ├── player_tracker.py     # YOLOv8 detection + ByteTrack tracking
│   ├── shuttle_tracker.py    # Shuttle detection and trajectory building
│   ├── court_detector.py     # Court line detection and homography
│   ├── analytics.py          # Rally segmentation and stats aggregation
│   ├── visualizer.py         # Heatmaps, trajectory overlays, annotated video
│   └── summarizer.py         # GPT-4o prompt construction and summary
├── models/
│   ├── yolov8m.pt            # Player detection (auto-downloaded)
│   ├── shuttle_best.pt       # Fine-tuned shuttle model
│   └── court_best.pt         # Fine-tuned court model
├── outputs/
│   ├── annotated_video.mp4
│   ├── heatmaps/
│   └── report.json
├── .env                      # API keys (never commit this)
├── requirements.txt
└── README.md
```

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/your-username/badminton-analyzer.git
cd badminton-analyzer
```

### 2. Create virtual environment
```bash
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Set up environment variables
Create a `.env` file in the root directory:
```
OPENAI_API_KEY=your_openai_api_key_here
```

### 5. Add model weights
Place your fine-tuned model weights in the `models/` folder:
```
models/shuttle_best.pt   ← from Colab fine-tuning on shuttlecock dataset
models/court_best.pt     ← from Colab fine-tuning on court dataset
```
`yolov8m.pt` downloads automatically on first run.

### 6. Run the app
```bash
streamlit run app.py
```

---

## Model Training (Fine-tuning)

Both custom models are fine-tuned from `yolov8n.pt` using Roboflow datasets.  
Run this on **Google Colab** (free GPU) for best speed.

### Shuttlecock Model
```python
from ultralytics import YOLO
model = YOLO('yolov8n.pt')
model.train(data='shuttlecock/data.yaml', epochs=50, imgsz=640, batch=16)
# Save: runs/detect/train/weights/best.pt → rename to shuttle_best.pt
```

### Court Detection Model
```python
from ultralytics import YOLO
model = YOLO('yolov8n.pt')
model.train(data='court/data.yaml', epochs=50, imgsz=640, batch=16)
# Save: runs/detect/train/weights/best.pt → rename to court_best.pt
```

---

## Datasets

| Dataset | Source | Used For |
|---|---|---|
| COCO | Built into `yolov8m.pt` | Player detection (person class) |
| Badminton Shuttlecock Detection | Roboflow Universe | Shuttle model fine-tuning |
| Badminton Court Detection | Roboflow Universe | Court model fine-tuning |

---

## Output — What You See in the Dashboard

**Tab 1 — Match Overview**
- AI-generated match summary paragraph
- Key stat cards: total shots, rallies, average rally length, shuttle max speed

**Tab 2 — Player Analysis**
- Side-by-side court heatmaps for each player
- Distance covered, max speed, court coverage percentage

**Tab 3 — Shot Analysis**
- Shuttle trajectory visualization overlaid on court diagram
- Shot type breakdown bar chart (Smash, Clear, Drop, Drive, Net)
- Per-rally shot count timeline

**Tab 4 — Annotated Video**
- Full video playback with:
  - Player bounding boxes + IDs
  - Shuttle trajectory trail (colored by shot type)
  - Shot type labels on impact frames
  - Rally counter overlay

---

## Build Phases

### Phase 1 — MVP (Hackathon)
- [x] Player detection and tracking
- [x] Court detection and homography
- [x] Shuttle tracking and trajectory
- [x] Basic rally segmentation
- [x] Movement heatmaps
- [x] AI match summary
- [x] Streamlit dashboard

### Phase 2 — Enhancements
- [ ] Pose estimation for shot stance analysis
- [ ] Real-time processing mode
- [ ] Score/point detection from court events
- [ ] Multi-camera support
- [ ] PDF report export

### Phase 3 — Advanced
- [ ] 3D shuttle trajectory reconstruction
- [ ] Player fatigue estimation from movement patterns
- [ ] Tactical pattern recognition across multiple matches
- [ ] Mobile-friendly output

---

## Team

Built at Hackathon 2026 — THD

---

## License

MIT License
