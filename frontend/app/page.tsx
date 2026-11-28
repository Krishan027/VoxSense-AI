
"use client";

import { useEffect, useState } from "react";

interface UploadResponse {
  message: string;
  file_id: string;
  filename: string;
  size_bytes: number;
  status: string;
}

interface AnalysisSegment {
  start: number;
  end: number;
  text: string;
  text_emotion: string;
  text_confidence: number;
  text_scores: Record<string, number>;
  audio_emotion: string;
  audio_confidence: number;
  audio_scores: Record<string, number>;
  fused_emotion: string;
  fused_score: number;
  fused_scores: Record<string, number>;
  models_agree: boolean | null;
}

interface AnalysisResponse {
  message: string;
  file_id: string;
  filename: string;
  status: string;
  analysis: {
    language: string;
    duration: number;
    segments: AnalysisSegment[];
  };
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function emotionHex(emotion: string) {
  const colors: Record<string, string> = {
    anger: "#ef4444",
    disgust: "#84cc16",
    fear: "#a855f7",
    joy: "#eab308",
    happy: "#eab308",
    neutral: "#6b7280",
    sadness: "#3b82f6",
    surprise: "#f97316",
  };

  return colors[emotion.toLowerCase()] ?? "#6b7280";
}

function emotionColor(emotion: string) {
  const colors: Record<string, string> = {
    anger: "bg-red-100 text-red-700",
    disgust: "bg-lime-100 text-lime-700",
    fear: "bg-purple-100 text-purple-700",
    joy: "bg-yellow-100 text-yellow-800",
    happy: "bg-yellow-100 text-yellow-800",
    neutral: "bg-gray-100 text-gray-700",
    sadness: "bg-blue-100 text-blue-700",
    surprise: "bg-orange-100 text-orange-700",
    unavailable: "bg-gray-100 text-gray-500",
  };

  return colors[emotion.toLowerCase()] ?? "bg-gray-100 text-gray-700";
}

function EmotionBadge({ emotion }: { emotion: string }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${emotionColor(
        emotion
      )}`}
    >
      {emotion}
    </span>
  );
}

function ScoreBar({
  label,
  score,
}: {
  label: string;
  score: number;
}) {
  const percentage = Math.max(0, Math.min(100, score * 100));

  return (
    <div className="mb-3">
      <div className="mb-1 flex justify-between text-xs">
        <span className="capitalize text-gray-600">{label}</span>
        <span className="font-medium text-gray-700">
          {percentage.toFixed(1)}%
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-blue-600"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default function Home() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [uploadResult, setUploadResult] =
    useState<UploadResponse | null>(null);

  const [analysisResult, setAnalysisResult] =
    useState<AnalysisResponse | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await fetch("http://127.0.0.1:8000/health");

        if (!response.ok) {
          throw new Error("Backend unavailable");
        }

        setBackendStatus("Connected");
      } catch {
        setBackendStatus("Disconnected");
      }
    }

    checkBackend();
  }, []);

  function handleFileChange(file: File | null) {
    setSelectedFile(file);
    setUploadResult(null);
    setAnalysisResult(null);
    setError("");
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError("Please select an audio file first.");
      return;
    }

    if (selectedFile.size > 100 * 1024 * 1024) {
      setError("File size must not exceed 100 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setUploading(true);
    setError("");
    setUploadResult(null);
    setAnalysisResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/audio/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Audio upload failed.");
      }

      setUploadResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleAnalyze() {
    if (!uploadResult) {
      setError("Upload an audio file before starting analysis.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setAnalysisResult(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/audio/${uploadResult.file_id}/analyze`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Audio analysis failed.");
      }

      setAnalysisResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Analysis failed."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  const segments = analysisResult?.analysis.segments ?? [];

  const agreementCount = segments.filter(
    (segment) => segment.models_agree === true
  ).length;

  const disagreementCount = segments.filter(
    (segment) => segment.models_agree === false
  ).length;

  const emotionCounts = segments.reduce<Record<string, number>>(
    (counts, segment) => {
      const emotion = segment.fused_emotion.toLowerCase();
      counts[emotion] = (counts[emotion] || 0) + 1;
      return counts;
    },
    {}
  );

  return (
    <main className="flex min-h-screen bg-gray-50 text-gray-900">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white p-6 md:flex md:flex-col">
        <h1 className="text-2xl font-bold">
          VoxSense<span className="text-blue-600"> AI</span>
        </h1>

        <p className="mt-2 text-xs text-gray-500">
          AUDIO INTELLIGENCE PLATFORM
        </p>

        <nav className="mt-12 space-y-2">
          <a
            href="#dashboard"
            className="block rounded-lg bg-blue-50 px-4 py-3 font-medium text-blue-700"
          >
            Dashboard
          </a>

          <a
            href="#transcriptions"
            className="block rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-50"
          >
            Transcriptions
          </a>

          <a
            href="#emotion-analysis"
            className="block rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-50"
          >
            Emotion Analysis
          </a>

          <a
            href="#timeline"
            className="block rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-50"
          >
            Timeline
          </a>

          <a
            href="#settings"
            className="block rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-50"
          >
            Settings
          </a>
        </nav>

        <div className="mt-auto border-t border-gray-100 pt-5 text-xs text-gray-500">
          Local processing enabled
          <p className="mt-1">Your audio stays on your device.</p>
        </div>
      </aside>

      {/* Main Dashboard */}
      <section
        id="dashboard"
        className="min-w-0 flex-1 p-6 md:p-10"
      >
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Dashboard</h2>

            <p className="mt-1 text-sm text-gray-500">
              Analyze speech, voice and emotional patterns.
            </p>
          </div>

          <div className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm">
            <span
              className={
                backendStatus === "Connected"
                  ? "text-green-600"
                  : "text-orange-600"
              }
            >
              ● {backendStatus}
            </span>
          </div>
        </header>

        {/* Statistics */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Total recordings", uploadResult ? "1" : "0"],
            ["Transcribed segments", String(segments.length)],
            ["Analyses completed", analysisResult ? "1" : "0"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-gray-200 bg-white p-6"
            >
              <p className="text-sm text-gray-500">{label}</p>

              <p className="mt-3 text-3xl font-semibold">{value}</p>
            </div>
          ))}
        </div>

        {/* Audio Upload */}
        <section className="mt-10" id="transcriptions">
          <h3 className="text-lg font-semibold">Audio workspace</h3>

          <p className="mt-1 text-sm text-gray-500">
            Upload an audio recording to begin.
          </p>

          <div className="mt-5 rounded-xl border-2 border-dashed border-gray-300 bg-white p-10 text-center">
            <div className="text-4xl text-gray-400">♫</div>

            <h4 className="mt-4 font-medium">Upload an audio file</h4>

            <p className="mt-2 text-sm text-gray-500">
              WAV, MP3, M4A, OGG, FLAC or WEBM · Maximum 100 MB
            </p>

            <label className="mt-6 inline-block cursor-pointer rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium hover:bg-gray-50">
              Choose audio file

              <input
                type="file"
                accept=".wav,.mp3,.m4a,.ogg,.flac,.webm,audio/*"
                className="hidden"
                onChange={(event) =>
                  handleFileChange(event.target.files?.[0] ?? null)
                }
              />
            </label>

            {/* Selected File */}
            {selectedFile && (
              <div className="mx-auto mt-5 max-w-md rounded-lg bg-blue-50 p-4 text-left">
                <p className="text-sm font-medium text-blue-800">
                  Selected recording
                </p>

                <p className="mt-1 break-all text-sm text-gray-700">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>

                <button
                  onClick={handleUpload}
                  disabled={uploading || analyzing}
                  className="mt-4 w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploading ? "Uploading..." : "Upload recording"}
                </button>
              </div>
            )}

            {/* Upload Error */}
            {error && (
              <p className="mx-auto mt-4 max-w-md text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Upload Success */}
            {uploadResult && (
              <div className="mx-auto mt-5 max-w-md rounded-lg border border-green-200 bg-green-50 p-4 text-left">
                <p className="font-medium text-green-800">
                  ✓ Audio uploaded successfully
                </p>

                <p className="mt-2 break-all text-sm text-gray-700">
                  File: {uploadResult.filename}
                </p>

                <p className="mt-1 text-xs text-gray-600">
                  File ID: {uploadResult.file_id}
                </p>

                <p className="mt-1 text-xs text-gray-600">
                  Status: {uploadResult.status}
                </p>

                <button
                  onClick={handleAnalyze}
                  disabled={analyzing || uploading}
                  className="mt-4 w-full rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {analyzing ? "Analyzing audio..." : "Analyze Audio"}
                </button>

                <p className="mt-2 text-xs text-gray-500">
                  Runs transcription, text emotion and vocal emotion
                  analysis locally.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Analysis Overview */}
        {analysisResult && (
          <section className="mt-10 rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">
                  Analysis overview
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Language: {analysisResult.analysis.language} · Duration:{" "}
                  {formatTime(analysisResult.analysis.duration)}
                </p>
              </div>

              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                Analysis completed
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  Segments analyzed
                </p>

                <p className="mt-2 text-2xl font-semibold">
                  {segments.length}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-sm text-gray-500">Model agreement</p>

                <p className="mt-2 text-2xl font-semibold">
                  {agreementCount}/{segments.length}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  Model disagreement
                </p>

                <p className="mt-2 text-2xl font-semibold">
                  {disagreementCount}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Emotion-Colored Complete Transcript */}
        <section id="emotion-analysis" className="mt-10">
          <h3 className="text-lg font-semibold">
            Emotion-colored transcription
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Complete speech transcription with sentence-level emotion
            colors.
          </p>

          {!analysisResult && (
            <div className="mt-5 rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-400">
              Upload and analyze an audio file to see your transcription.
            </div>
          )}

          {analysisResult && (
            <div className="mt-5 rounded-xl border border-gray-200 bg-white p-6 md:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-semibold">Complete Transcript</h4>

                <span className="text-xs text-gray-500">
                  {segments.length} segments ·{" "}
                  {formatTime(analysisResult.analysis.duration)}
                </span>
              </div>

              {/* Emotion Legend */}
              <div className="mb-6 flex flex-wrap gap-3 border-b border-gray-100 pb-5">
                {[
                  "anger",
                  "disgust",
                  "fear",
                  "joy",
                  "neutral",
                  "sadness",
                  "surprise",
                ].map((emotion) => (
                  <div
                    key={emotion}
                    className="flex items-center gap-2 text-xs text-gray-600"
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: emotionHex(emotion),
                      }}
                    />

                    <span className="capitalize">{emotion}</span>
                  </div>
                ))}
              </div>

              {/* Complete Paragraph */}
              <p className="text-lg leading-9">
                {segments.map((segment, index) => (
                  <span
                    key={`${segment.start}-${index}`}
                    style={{
                      color: emotionHex(segment.fused_emotion),
                      fontWeight: 600,
                    }}
                    title={`Emotion: ${segment.fused_emotion} | Start: ${formatTime(
                      segment.start
                    )}`}
                  >
                    {segment.text}{" "}
                  </span>
                ))}
              </p>
            </div>
          )}
        </section>

        {/* Emotion Summary */}
        {analysisResult && (
          <section className="mt-10 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="font-semibold">Emotion distribution</h3>

            <p className="mt-2 text-sm text-gray-500">
              Number of transcript segments assigned to each combined
              emotion.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(emotionCounts).map(([emotion, count]) => (
                <div
                  key={emotion}
                  className="rounded-lg border border-gray-100 p-4"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: emotionHex(emotion),
                      }}
                    />

                    <span className="text-sm capitalize text-gray-600">
                      {emotion}
                    </span>
                  </div>

                  <p
                    className="mt-3 text-2xl font-semibold"
                    style={{
                      color: emotionHex(emotion),
                    }}
                  >
                    {count}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {count === 1 ? "segment" : "segments"}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Emotional Timeline */}
        <section
          id="timeline"
          className="mt-10 rounded-xl border border-gray-200 bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Emotional timeline</h3>

              <p className="mt-2 text-sm text-gray-500">
                Combined emotion predictions across the recording.
              </p>
            </div>

            {analysisResult && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                {segments.length} segments
              </span>
            )}
          </div>

          {!analysisResult && (
            <p className="mt-6 text-sm text-gray-400">
              Timeline will appear after audio analysis.
            </p>
          )}

          {analysisResult && (
            <div className="mt-6 max-h-[420px] overflow-y-auto space-y-4 pr-3">
              {segments.map((segment, index) => {
                const color = emotionHex(segment.fused_emotion);

                return (
                  <div
                    key={`${segment.start}-timeline-${index}`}
                    className="flex items-center gap-4"
                  >
                    <span className="w-20 shrink-0 text-xs text-gray-500">
                      {formatTime(segment.start)}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="h-5 overflow-hidden rounded bg-gray-100">
                        <div
                          className="h-full rounded"
                          style={{
                            width: `${Math.max(
                              2,
                              Math.min(100, segment.fused_score * 100)
                            )}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                    </div>

                    <div className="w-24 shrink-0 text-right">
                      <EmotionBadge emotion={segment.fused_emotion} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        
        {/* Detailed Emotion Scores */}
        {analysisResult && (
          <section className="mt-10 rounded-xl border border-gray-200 bg-white p-6">
            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">
                  Model score breakdown
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Inspect the emotion scores for each transcript segment.
                </p>
              </div>

              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                {segments.length} segments
              </span>
            </div>

            {/* Scrollable Score Breakdown */}
            <div className="mt-6 max-h-[420px] space-y-4 overflow-y-auto pr-3">
              {segments.map((segment, index) => (
                <details
                  key={`${segment.start}-scores-${index}`}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <summary className="cursor-pointer text-sm font-medium">
                    Segment {index + 1} · {formatTime(segment.start)} ·{" "}
                    <span
                      style={{
                        color: emotionHex(segment.fused_emotion),
                      }}
                    >
                      {segment.fused_emotion}
                    </span>
                  </summary>

                  <p className="mt-4 text-sm text-gray-600">
                    {segment.text}
                  </p>

                  <div className="mt-5 grid gap-6 md:grid-cols-3">
                    {/* Text Model */}
                    <div>
                      <h4 className="mb-4 text-sm font-semibold">
                        Text model
                      </h4>

                      {Object.entries(segment.text_scores).map(
                        ([label, score]) => (
                          <ScoreBar
                            key={label}
                            label={label}
                            score={score}
                          />
                        )
                      )}
                    </div>

                    {/* Audio Model */}
                    <div>
                      <h4 className="mb-4 text-sm font-semibold">
                        Audio model
                      </h4>

                      {Object.entries(segment.audio_scores).map(
                        ([label, score]) => (
                          <ScoreBar
                            key={label}
                            label={label}
                            score={score}
                          />
                        )
                      )}
                    </div>

                    {/* Combined Model */}
                    <div>
                      <h4 className="mb-4 text-sm font-semibold">
                        Combined model
                      </h4>

                      {Object.entries(segment.fused_scores).map(
                        ([label, score]) => (
                          <ScoreBar
                            key={label}
                            label={label}
                            score={score}
                          />
                        )
                      )}
                    </div>
                  </div>

                  {/* Model Agreement */}
                  <div className="mt-4 text-xs">
                    {segment.models_agree === true ? (
                      <span className="font-medium text-green-700">
                        Text and audio models agree
                      </span>
                    ) : segment.models_agree === false ? (
                      <span className="font-medium text-orange-700">
                        Text and audio models disagree
                      </span>
                    ) : (
                      <span className="text-gray-500">
                        Audio emotion unavailable
                      </span>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}


        {/* Footer */}
        <footer
          id="settings"
          className="mt-12 border-t border-gray-200 pt-5 text-xs text-gray-400"
        >
          VoxSense AI · Local-first audio intelligence
        </footer>
      </section>
    </main>
  );
}
