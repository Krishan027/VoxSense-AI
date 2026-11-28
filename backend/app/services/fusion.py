
TEXT_WEIGHT = 0.5
AUDIO_WEIGHT = 0.5

EMOTION_LABELS = [
    "anger",
    "disgust",
    "fear",
    "joy",
    "neutral",
    "sadness",
    "surprise",
]


def fuse_emotions(text_result: dict, audio_result: dict) -> dict:
    """
    Combine text and audio emotion scores.

    Initial equal-weight baseline.
    These scores are not calibrated probabilities.
    """

    text_scores = text_result["scores"]
    audio_scores = audio_result["scores"]

    # Normalize audio model labels
    normalized_audio = {
        "anger": audio_scores.get("anger", 0.0),
        "disgust": 0.0,
        "fear": 0.0,
        "joy": audio_scores.get("happy", 0.0),
        "neutral": audio_scores.get("neutral", 0.0),
        "sadness": audio_scores.get("sadness", 0.0),
        "surprise": 0.0,
    }

    # Calculate weighted scores
    fusion_scores = {}

    for emotion in EMOTION_LABELS:
        text_score = text_scores.get(emotion, 0.0)
        audio_score = normalized_audio[emotion]

        fusion_scores[emotion] = round(
            TEXT_WEIGHT * text_score
            + AUDIO_WEIGHT * audio_score,
            4,
        )

    # Select highest-scoring emotion
    predicted_emotion = max(
        fusion_scores,
        key=fusion_scores.get,
    )

    # Check whether both models agree
    text_emotion = text_result["emotion"]

    audio_emotion = (
        "joy" if audio_result["emotion"] == "happy"
        else audio_result["emotion"]
    )

    agreement = text_emotion == audio_emotion

    return {
        "emotion": predicted_emotion,
        "score": fusion_scores[predicted_emotion],
        "scores": fusion_scores,
        "models_agree": agreement,
        "text_emotion": text_emotion,
        "audio_emotion": audio_emotion,
    }
