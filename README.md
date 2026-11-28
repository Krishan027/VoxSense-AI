# VoxSense AI

**Multimodal Audio Emotion Analysis**

VoxSense AI is a locally operated audio analysis application that combines automatic speech recognition, text-based emotion classification, and acoustic emotion analysis.

It processes recorded speech, generates timestamped transcripts, and evaluates each segment using two independent emotion models. Their predictions are combined to provide a unified view of the emotional patterns detected throughout the recording.

The application is built with a Next.js frontend and a FastAPI backend, with AI inference performed locally.

## Overview

Traditional speech transcription systems focus primarily on converting audio into text. VoxSense AI extends this process by examining both the spoken content and characteristics of the voice.

The analysis pipeline consists of three main stages:

1. **Speech Recognition** – Converts audio recordings into timestamped text segments.
2. **Emotion Classification** – Evaluates transcript content and vocal characteristics independently.
3. **Prediction Fusion** – Combines the outputs of both models to produce a final emotion classification.

The results are presented through a web interface containing an emotion-labelled transcript, a timeline, and model prediction details.

## Features

- Audio upload and processing.
- Timestamped speech transcription.
- Text-based emotion classification.
- Acoustic emotion classification.
- Combined text and audio emotion predictions.
- Emotion-coloured transcript.
- Emotion distribution visualization.
- Segment-wise emotional timeline.
- Individual model prediction scores.
- Local audio and model processing.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| UI Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Speech Recognition | Faster-Whisper |
| Text Classification | DistilRoBERTa |
| Audio Classification | Wav2Vec2 |
| Deep Learning | PyTorch |
| Model Framework | Hugging Face Transformers |
| Audio Processing | PyAV |
| Version Control | Git, GitHub |

## Models and Processing

### 1. Speech Recognition

**Model:** Faster-Whisper (Base)

Used to convert uploaded audio into text while retaining segment-level timestamps. These timestamps are used to associate emotion predictions with their corresponding portions of the recording.

### 2. Text Emotion Classification

**Model:** `j-hartmann/emotion-english-distilroberta-base`

The transcript segments are passed to a pretrained DistilRoBERTa model. It estimates the emotional category expressed by the text.

Supported categories include anger, disgust, fear, joy, neutral, sadness, and surprise.

### 3. Acoustic Emotion Classification

**Model:** `superb/wav2vec2-base-superb-er`

This model analyses audio characteristics to estimate emotion from the voice rather than relying exclusively on the words being spoken.

Audio segments are processed as 16 kHz mono samples before classification.

### 4. Multimodal Prediction Fusion

The text and audio classifiers produce separate emotion scores. VoxSense AI combines these scores to generate a final prediction.

The current implementation uses an equal-weight baseline:

| Input | Weight |
|---|---:|
| Text emotion prediction | 50% |
| Audio emotion prediction | 50% |

When an audio segment is too short for acoustic analysis, the system falls back to the text prediction.

These weights are experimental and are not yet calibrated against a validation dataset.

## System Architecture

The application separates the user interface, API layer, and model-processing services.

```mermaid
flowchart TD
    A[Audio Upload] --> B[FastAPI API]
    B --> C[Audio Processing]
    C --> D[Faster-Whisper]
    D --> E[Timestamped Transcript]
    E --> F[Text Emotion Model]
    C --> G[Audio Emotion Model]
    F --> H[Prediction Fusion]
    G --> H
    H --> I[Analysis Results]
    I --> J[Next.js Frontend]
    J --> K[Emotion-Coloured Transcript]
    J --> L[Emotion Timeline]
    J --> M[Emotion Distribution]
```

## Project Structure

```text
VoxSense-AI/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── audio.py
│   │   │
│   │   ├── services/
│   │   │   ├── transcription.py
│   │   │   ├── emotion.py
│   │   │   ├── audio_emotion.py
│   │   │   ├── fusion.py
│   │   │   └── analysis.py
│   │   │
│   │   └── main.py
│   │
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   └── src/
│       └── app/
│           └── page.tsx
│
├── storage/
│   └── audio/
│
├── .gitignore
└── README.md
```

## Installation

### Prerequisites

- Python 3.14
- Node.js and npm
- Git

### Backend

Clone the repository and navigate to the backend directory.

```bash
git clone https://github.com/Krishan027/VoxSense-AI.git
cd VoxSense-AI/backend
```

Create and activate a virtual environment:

```cmd
python -m venv .venv
.venv\Scripts\activate
```

Install the CPU version of PyTorch:

```cmd
python -m pip install --upgrade pip
pip install torch --index-url https://download.pytorch.org/whl/cpu
```

Install the remaining dependencies:

```cmd
pip install -r requirements.txt
```

Start the FastAPI server:

```cmd
uvicorn app.main:app --reload
```

The backend will be available at:

- API: `http://127.0.0.1:8000`
- Swagger documentation: `http://127.0.0.1:8000/docs`

### Frontend

Open another terminal and navigate to the frontend directory:

```cmd
cd VoxSense-AI\frontend
npm install
npm run dev
```

The frontend will be available at:

`http://localhost:3000`

**Model downloads:** The pretrained models may need to be downloaded the first time they are initialized. They can subsequently be loaded from the local model cache.

## API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend information |
| GET | `/health` | Backend health check |
| POST | `/api/audio/upload` | Upload an audio file |
| POST | `/api/audio/{file_id}/transcribe` | Generate a transcript |
| POST | `/api/audio/{file_id}/analyze` | Run emotion analysis |

Interactive API documentation is available through FastAPI Swagger UI at `/docs`.

## Current Development Status

| Component | Status |
|---|---|
| Audio upload | Implemented |
| Speech transcription | Implemented |
| Text emotion classification | Implemented |
| Acoustic emotion classification | Implemented |
| Prediction fusion | Implemented |
| Emotion-coloured transcript | Implemented |
| Emotional timeline | Implemented |
| Model score breakdown | Implemented |
| Live microphone recording | Planned |
| Speaker diarization | Planned |
| Conversation history | Planned |
| PDF report export | Planned |

## Limitations

- Emotion labels represent model predictions, not verified human emotional states.
- Prediction quality depends on recording conditions, speech clarity, and model limitations.
- The current fusion strategy uses experimental equal weights and has not been formally calibrated.
- Acoustic emotion analysis may be unavailable for very short audio segments.
- The current pipeline does not yet provide speaker diarization.

## Future Development

Planned improvements include:

- Live microphone recording and analysis.
- Speaker diarization and speaker-wise emotion tracking.
- Conversation history and persistent analysis storage.
- PDF report generation.
- Improved multimodal fusion and model evaluation.
- Real-time transcript and emotion visualization.

## Project Information

| Field | Details |
|---|---|
| Project | VoxSense AI |
| Domain | Artificial Intelligence and Machine Learning |
| Application Type | Web Application |
| Architecture | Next.js + FastAPI |
| Inference | Local Processing |
| Repository | [GitHub](https://github.com/Krishan027/VoxSense-AI) |

