
from faster_whisper.audio import decode_audio

from app.services.emotion import detect_emotion
from app.services.transcription import transcribe_audio
from app.services.audio_emotion import detect_audio_emotion_from_samples
from app.services.fusion import fuse_emotions


def analyze_audio(audio_path):
    # 1. Transcribe audio
    transcription = transcribe_audio(audio_path)

    # 2. Decode audio once
    audio = decode_audio(
        str(audio_path),
        sampling_rate=16000,
    )

    analyzed_segments = []

    # 3. Analyze every transcript segment
    for segment in transcription["segments"]:
        start_sample = int(segment["start"] * 16000)
        end_sample = int(segment["end"] * 16000)

        audio_segment = audio[start_sample:end_sample]

        # Text emotion prediction
        text_result = detect_emotion(segment["text"])

        # Audio emotion prediction
        try:
            audio_result = detect_audio_emotion_from_samples(
                audio_segment
            )
        except ValueError:
            audio_result = {
                "emotion": "unavailable",
                "confidence": 0.0,
                "scores": {},
            }

        # 4. Combine both predictions
        if audio_result["emotion"] == "unavailable":
            fusion_result = {
                "emotion": text_result["emotion"],
                "score": text_result["confidence"],
                "scores": text_result["scores"],
                "models_agree": None,
                "text_emotion": text_result["emotion"],
                "audio_emotion": "unavailable",
            }
        else:
            fusion_result = fuse_emotions(
                text_result,
                audio_result,
            )

        # 5. Store complete segment analysis
        analyzed_segments.append({
            **segment,

            "text_emotion": text_result["emotion"],
            "text_confidence": text_result["confidence"],
            "text_scores": text_result["scores"],

            "audio_emotion": audio_result["emotion"],
            "audio_confidence": audio_result["confidence"],
            "audio_scores": audio_result["scores"],

            "fused_emotion": fusion_result["emotion"],
            "fused_score": fusion_result["score"],
            "fused_scores": fusion_result["scores"],
            "models_agree": fusion_result["models_agree"],
        })

    return {
        "language": transcription["language"],
        "duration": transcription["duration"],
        "segments": analyzed_segments,
    }
