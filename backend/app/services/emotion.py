
from functools import lru_cache

import torch
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
)

MODEL_NAME = "j-hartmann/emotion-english-distilroberta-base"


@lru_cache(maxsize=1)
def load_emotion_model():
    """Load and cache the emotion model locally."""

    print("Loading DistilRoBERTa emotion model...")

    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_NAME,
        use_safetensors=True,
    )

    model.to("cpu")
    model.eval()

    print("DistilRoBERTa emotion model loaded successfully.")

    return tokenizer, model


def detect_emotion(text: str) -> dict:
    """Predict emotion probabilities for an English text."""

    if not text or not text.strip():
        raise ValueError("Text cannot be empty.")

    tokenizer, model = load_emotion_model()

    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        max_length=512,
        padding=True,
    )

    with torch.inference_mode():
        outputs = model(**inputs)
        probabilities = torch.softmax(outputs.logits, dim=-1)[0]

    scores = {
        model.config.id2label[index].lower(): round(
            probability.item(), 4
        )
        for index, probability in enumerate(probabilities)
    }

    predicted_emotion = max(scores, key=scores.get)

    return {
        "emotion": predicted_emotion,
        "confidence": scores[predicted_emotion],
        "scores": scores,
    }
