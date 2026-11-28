
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.audio import router as audio_router

app = FastAPI(
    title="VoxSense AI",
    description="Local-first multimodal emotion analysis for audio and transcripts.",
    version="1.0.0"
)

app.include_router(audio_router)


# Allow the local Next.js frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to VoxSense AI",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "VoxSense AI"
    }
