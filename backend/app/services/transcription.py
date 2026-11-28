
from functools import lru_cache
from pathlib import Path

from faster_whisper import WhisperModel


MODEL_SIZE = "base"


@lru_cache(maxsize=1)
def get_whisper_model():
    """
    Load Whisper once and reuse it for future requests.
    """
    print("Loading Faster-Whisper model...")

    model = WhisperModel(
        MODEL_SIZE,
        device="cpu",
        compute_type="int8"
    )

    print("Faster-Whisper model loaded successfully.")

    return model


def transcribe_audio(audio_path: Path) -> dict:
    """
    Transcribe an audio file and return timestamped segments.
    """

    if not audio_path.exists():
        raise FileNotFoundError("Audio file not found.")

    model = get_whisper_model()

    segments, info = model.transcribe(
        str(audio_path),
        beam_size=5,
        vad_filter=True
    )

    transcript_segments = []

    for segment in segments:
        transcript_segments.append({
            "start": round(segment.start, 2),
            "end": round(segment.end, 2),
            "text": segment.text.strip()
        })

    return {
        "language": info.language,
        "language_probability": round(
            info.language_probability, 4
        ),
        "duration": round(info.duration, 2),
        "segments": transcript_segments
    }
