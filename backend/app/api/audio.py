
from app.services.analysis import analyze_audio
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile

from uuid import UUID
from app.services.transcription import transcribe_audio

router = APIRouter(prefix="/api/audio", tags=["Audio"])

# Project root: E:\VoxSense-AI
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Store uploaded audio outside the backend application
AUDIO_DIR = PROJECT_ROOT / "storage" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 100 * 1024 * 1024  # 100 MB

ALLOWED_EXTENSIONS = {
    ".wav",
    ".mp3",
    ".m4a",
    ".ogg",
    ".flac",
    ".webm",
}


@router.post("/upload")
async def upload_audio(file: UploadFile = File(...)):
    original_name = Path(file.filename or "").name
    extension = Path(original_name).suffix.lower()

    if not original_name or extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format."
        )

    file_id = str(uuid4())
    saved_path = AUDIO_DIR / f"{file_id}{extension}"

    total_size = 0

    try:
        with saved_path.open("wb") as destination:
            while chunk := await file.read(1024 * 1024):
                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="Audio file exceeds the 100 MB limit."
                    )

                destination.write(chunk)

    except Exception:
        saved_path.unlink(missing_ok=True)
        raise

    finally:
        await file.close()

    return {
        "message": "Audio uploaded successfully.",
        "file_id": file_id,
        "filename": original_name,
        "size_bytes": total_size,
        "status": "uploaded"
    }


@router.post("/{file_id}/transcribe")
def transcribe_uploaded_audio(file_id: str):
    """
    Transcribe an audio file that was previously uploaded.
    """

    # Validate the generated file ID
    try:
        validated_id = str(UUID(file_id))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid audio file ID."
        )

    # Find the uploaded audio file
    matching_files = list(
        AUDIO_DIR.glob(f"{validated_id}.*")
    )

    if not matching_files:
        raise HTTPException(
            status_code=404,
            detail="Uploaded audio file not found."
        )

    audio_path = matching_files[0]

    try:
        result = transcribe_audio(audio_path)

        return {
            "message": "Transcription completed successfully.",
            "file_id": validated_id,
            "filename": audio_path.name,
            "status": "transcribed",
            "transcription": result
        }

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Audio file not found."
        )

@router.post("/{file_id}/analyze")
def analyze_uploaded_audio(file_id: str):
    # Validate the uploaded file ID
    try:
        validated_id = str(UUID(file_id))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid audio file ID."
        )

    # Find the uploaded audio file
    matching_files = list(AUDIO_DIR.glob(f"{validated_id}.*"))

    if not matching_files:
        raise HTTPException(
            status_code=404,
            detail="Uploaded audio file not found."
        )

    audio_path = matching_files[0]

    # Run transcription + text emotion analysis
    try:
        result = analyze_audio(audio_path)

        return {
            "message": "Audio analysis completed successfully.",
            "file_id": validated_id,
            "filename": audio_path.name,
            "status": "analyzed",
            "analysis": result
        }

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Audio file not found."
        )
