\# VoxSense AI

\### Multimodal Audio Emotion Analysis System



VoxSense AI is a local-first audio analysis application that combines speech recognition, text emotion detection, and voice emotion analysis to understand the emotional patterns in spoken conversations.



The system converts audio into timestamped transcripts, analyzes each segment using text and audio emotion models, and presents the results through an interactive web interface.



\---



\## 1. Project Overview



VoxSense AI aims to make conversations easier to understand by identifying emotional patterns throughout an audio recording.



It uses two different approaches:



\- \*\*Text Emotion Analysis:\*\* Detects emotional patterns from the words spoken.

\- \*\*Audio Emotion Analysis:\*\* Analyzes vocal characteristics to estimate emotion from the audio.



The results are combined using a basic fusion mechanism to produce a final emotion prediction for each transcript segment.



All core inference is designed to run locally, without requiring paid cloud AI APIs.



\## 2. Key Features



\- Audio file upload and processing.

\- Speech-to-text transcription with timestamps.

\- Text-based emotion detection.

\- Voice-based emotion detection.

\- Multimodal emotion fusion.

\- Emotion-colored transcript display.

\- Emotional timeline visualization.

\- Emotion distribution overview.

\- Detailed model score breakdown.

\- Local audio processing and storage.



\## 3. Technology Stack



| Component | Technology |

|---|---|

| Frontend | Next.js, React, TypeScript |

| Styling | Tailwind CSS |

| Backend | Python, FastAPI |

| Speech Recognition | Faster-Whisper |

| Text Emotion Model | DistilRoBERTa |

| Audio Emotion Model | Wav2Vec2 |

| Deep Learning | PyTorch |

| Model Integration | Hugging Face Transformers |

| Audio Processing | PyAV |

| Development Tools | VS Code, Git, GitHub |



\## 4. AI Models



\### Speech Recognition

\*\*Faster-Whisper (Base Model)\*\*



Converts uploaded audio into text and provides timestamps for individual speech segments.



\### Text Emotion Detection

\*\*j-hartmann/emotion-english-distilroberta-base\*\*



Analyzes transcript text and predicts emotion categories such as anger, joy, sadness, fear, disgust, surprise, and neutral.



\### Audio Emotion Detection

\*\*superb/wav2vec2-base-superb-er\*\*



Analyzes vocal characteristics to estimate emotional patterns directly from speech audio.



\### Emotion Fusion



The system combines the predictions from the text and audio models using an experimental equal-weight approach.



Current baseline:



\- Text emotion weight: 50%

\- Audio emotion weight: 50%



If an audio segment is too short for reliable audio analysis, the system falls back to the text emotion prediction.



\## 5. System Architecture



The application follows a frontend-backend architecture with a multimodal AI processing pipeline.



```mermaid

flowchart TD

&#x20;   A\[Audio Upload] --> B\[FastAPI Backend]

&#x20;   B --> C\[Audio Processing]

&#x20;   C --> D\[Faster-Whisper]

&#x20;   D --> E\[Timestamped Transcript]

&#x20;   E --> F\[Text Emotion Model]

&#x20;   C --> G\[Audio Emotion Model]

&#x20;   F --> H\[Emotion Fusion]

&#x20;   G --> H

&#x20;   H --> I\[Analysis Results]

&#x20;   I --> J\[Next.js Frontend]

&#x20;   J --> K\[Colored Transcript]

&#x20;   J --> L\[Emotion Timeline]

&#x20;   J --> M\[Emotion Distribution]

```



\## 6. Project Structure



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

│   │   │   ├── audio\_emotion.py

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



\## 7. Installation and Setup



\### Prerequisites



\- Python 3.14

\- Node.js and npm

\- Git

\- VS Code (recommended)



\### Backend Setup



Open a terminal in the project directory:



```bash

cd backend



\# Create virtual environment

python -m venv .venv



\# Activate virtual environment (Windows CMD)

.venv\\Scripts\\activate



\# Upgrade pip

python -m pip install --upgrade pip



\# Install CPU-only PyTorch

pip install torch --index-url https://download.pytorch.org/whl/cpu



\# Install backend dependencies

pip install -r requirements.txt



\# Start backend

uvicorn app.main:app --reload

```



Backend URL: `http://127.0.0.1:8000`



API documentation: `http://127.0.0.1:8000/docs`



\### Frontend Setup



Open a second terminal:



```bash

cd frontend



\# Install dependencies

npm install



\# Start frontend

npm run dev

```



Frontend URL: `http://localhost:3000`



\*\*Note:\*\* The first model initialization may require downloading model files. Subsequent runs can use the locally cached models.



\## 8. API Endpoints



| Method | Endpoint | Description |

|---|---|---|

| GET | `/` | Backend status |

| GET | `/health` | Health check |

| POST | `/api/audio/upload` | Upload audio |

| POST | `/api/audio/{file\_id}/transcribe` | Generate transcript |

| POST | `/api/audio/{file\_id}/analyze` | Perform emotion analysis |



\## 9. Emotion Categories



The application currently displays the following emotion categories:



\- Anger

\- Disgust

\- Fear

\- Joy

\- Neutral

\- Sadness

\- Surprise



Each category is represented using a distinct color in the transcript and emotional timeline.



\## 10. Future Improvements



The following features are planned for future development:



\- Live microphone recording.

\- Speaker diarization and speaker identification.

\- Real-time emotion visualization.

\- Conversation history and analysis storage.

\- Export reports in PDF format.

\- Improved multimodal fusion and model calibration.

\- Advanced speaker-wise emotion analytics.



\## 11. Important Limitations



Emotion predictions are estimates generated by machine learning models. They do not establish a person's actual feelings or psychological state.



The current fusion weights are experimental and have not been calibrated against a validated evaluation dataset. Prediction accuracy may vary depending on audio quality, language, speaker characteristics, and recording conditions.



\## 12. Conclusion



VoxSense AI demonstrates how speech recognition and multimodal emotion analysis can be integrated into a single application.



By combining textual and acoustic information, the system provides a visual representation of emotional patterns across spoken conversations. Its local-first architecture also makes it suitable for experimentation without relying on paid cloud AI services.



\---



\*\*Project:\*\* VoxSense AI  

\*\*Category:\*\* Artificial Intelligence / Machine Learning  

\*\*Architecture:\*\* Next.js Frontend + FastAPI Backend  

\*\*Processing:\*\* Local AI Inference

