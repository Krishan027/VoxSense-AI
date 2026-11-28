
from functools import lru_cache
from pathlib import Path

import torch
from transformers import (
    Wav2Vec2FeatureExtractor,
    Wav2Vec2ForSequenceClassification,
)
from faster_whisper.audio import decode_audio

MODEL_NAME = "superb/wav2vec2-base-superb-er"

LABEL_MAP = {
    "neu": "neutral",
    "hap": "happy",
    "ang": "anger",
    "sad": "sadness",
}


@lru_cache(maxsize=1)
def load_audio_emotion_model():
    print("Loading Wav2Vec2 audio emotion model...")

    feature_extractor = Wav2Vec2FeatureExtractor.from_pretrained(
        MODEL_NAME
    )

    model = Wav2Vec2ForSequenceClassification.from_pretrained(
        MODEL_NAME
    )

    model.to("cpu")
    model.eval()

    print("Wav2Vec2 audio emotion model loaded successfully.")

    return feature_extractor, model


def detect_audio_emotion_from_samples(audio_segment) -> dict:
    if len(audio_segment) < 1600:
        raise ValueError("Audio segment is too short.")

    feature_extractor, model = load_audio_emotion_model()

    inputs = feature_extractor(
        audio_segment,
        sampling_rate=16000,
        return_tensors="pt",
        padding=True,
    )

    with torch.inference_mode():
        outputs = model(**inputs)
        probabilities = torch.softmax(
            outputs.logits, dim=-1
        )[0]

    scores = {}

    for index, probability in enumerate(probabilities):
        raw_label = model.config.id2label[index].lower()
        emotion = LABEL_MAP.get(raw_label, raw_label)
        scores[emotion] = round(probability.item(), 4)

    predicted_emotion = max(scores, key=scores.get)

    return {
        "emotion": predicted_emotion,
        "confidence": scores[predicted_emotion],
        "scores": scores,
    }


def detect_audio_emotion(
    audio_path: Path,
    start: float = 0.0,
    end: float | None = None,
) -> dict:

    if not audio_path.exists():
        raise FileNotFoundError("Audio file not found.")

    audio = decode_audio(
        str(audio_path),
        sampling_rate=16000,
    )

    start_sample = int(start * 16000)
    end_sample = int(end * 16000) if end is not None else len(audio)

    return detect_audio_emotion_from_samples(
        audio[start_sample:end_sample]
    )
