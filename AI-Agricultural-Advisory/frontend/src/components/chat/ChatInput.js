"use client";

import { useEffect, useRef, useState } from "react";

import {
  ArrowUp,
  Mic,
  MicOff,
  Paperclip,
  Loader2,
  AlertCircle,
  Pause,
  Play,
  Square,
  Volume2,
} from "lucide-react";

import { sendMessage } from "@/services/chatApi";
import { sendVoiceQuery } from "@/services/voiceApi";

export default function ChatInput({
  sessionId,
  onNewAdvisory,
}) {
  const [message, setMessage] = useState("");

  const [isSending, setIsSending] =
    useState(false);

  const [isRecording, setIsRecording] =
    useState(false);

  const [isProcessingVoice, setIsProcessingVoice] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [isVoicePlaying, setIsVoicePlaying] =
    useState(false);

  const [isVoicePaused, setIsVoicePaused] =
    useState(false);

  const mediaRecorderRef =
    useRef(null);

  const audioChunksRef =
    useRef([]);

  const mediaStreamRef =
    useRef(null);

  const audioRef =
    useRef(null);

  const audioUrlRef =
    useRef(null);

  useEffect(() => {
    return () => {

      if (mediaStreamRef.current) {
        mediaStreamRef.current
          .getTracks()
          .forEach((track) => {
            track.stop();
          });

        mediaStreamRef.current = null;
      }

      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }

      if (audioRef.current) {
        audioRef.current.pause();

        audioRef.current.onended = null;
        audioRef.current.onpause = null;
        audioRef.current.onplay = null;

        audioRef.current = null;
      }

      if (audioUrlRef.current) {
        URL.revokeObjectURL(
          audioUrlRef.current
        );

        audioUrlRef.current = null;
      }
    };
  }, []);

  const getErrorMessage = (
    error,
    fallback
  ) => {

    if (
      error?.response?.status === 401
    ) {
      return "Session expired. Please login again.";
    }

    if (
      error?.response?.status === 404
    ) {
      return "Conversation not found.";
    }

    if (
      error?.response?.data?.detail
    ) {
      return error.response.data.detail;
    }

    if (error?.message) {
      return error.message;
    }

    return fallback;
  };

  const handleSendMessage = async () => {

    const content =
      message.trim();

    if (!content) {
      return;
    }

    if (!sessionId) {
      setErrorMessage(
        "Please select a conversation first."
      );

      return;
    }

    if (
      isSending ||
      isRecording ||
      isProcessingVoice
    ) {
      return;
    }

    setIsSending(true);
    setErrorMessage("");

    try {

      const data = await sendMessage(sessionId, {
        content: content,
      });

      if (
        data?.assistant_message_id === undefined ||
        data?.assistant_message_id === null
      ) {
        console.error(
          "Backend did not return assistant_message_id:",
          data
        );

        setErrorMessage(
          "Invalid response from server."
        );

        return;
      }

      const advisory = {
        id: data.assistant_message_id,
        query: content,
        answer: data.answer || "",
        language: data.language || "english",
        sources: data.sources || [],
      };

      if (onNewAdvisory) {
        onNewAdvisory(advisory);
      }

      setMessage("");

    } catch (error) {

      console.error(
        "Failed to send message:",
        error
      );

      setErrorMessage(
        getErrorMessage(
          error,
          "Failed to send message."
        )
      );

    } finally {

      setIsSending(false);

    }
  };

  const base64ToBlob = (
    base64,
    mimeType = "audio/mpeg"
  ) => {

    const binaryString =
      window.atob(base64);

    const length =
      binaryString.length;

    const bytes =
      new Uint8Array(length);

    for (
      let i = 0;
      i < length;
      i++
    ) {
      bytes[i] =
        binaryString.charCodeAt(i);
    }

    return new Blob(
      [bytes],
      {
        type: mimeType,
      }
    );
  };

  const resetVoicePlayback = () => {
    setIsVoicePlaying(false);
    setIsVoicePaused(false);
  };

  const stopVoiceAudio = () => {

    const audio =
      audioRef.current;

    if (audio) {
      audio.pause();

      audio.currentTime = 0;

      audio.onended = null;
      audio.onpause = null;
      audio.onplay = null;

      audioRef.current = null;
    }

    if (audioUrlRef.current) {
      URL.revokeObjectURL(
        audioUrlRef.current
      );

      audioUrlRef.current = null;
    }

    resetVoicePlayback();
  };

  const playAudio = (
    base64Audio
  ) => {

    if (!base64Audio) {
      return;
    }

    stopVoiceAudio();

    try {

      const audioBlob =
        base64ToBlob(
          base64Audio,
          "audio/mpeg"
        );

      const audioUrl =
        URL.createObjectURL(
          audioBlob
        );

      audioUrlRef.current =
        audioUrl;

      const audio =
        new Audio(audioUrl);

      audioRef.current =
        audio;

      audio.onplay = () => {
        setIsVoicePlaying(true);
        setIsVoicePaused(false);
      };

      audio.onpause = () => {

        if (
          audioRef.current === audio &&
          audio.currentTime < audio.duration
        ) {
          setIsVoicePlaying(true);
          setIsVoicePaused(true);
        }
      };

      audio.onended = () => {

        if (
          audioRef.current === audio
        ) {

          audioRef.current = null;

          if (
            audioUrlRef.current ===
            audioUrl
          ) {
            URL.revokeObjectURL(
              audioUrl
            );

            audioUrlRef.current =
              null;
          }

          resetVoicePlayback();
        }
      };

      audio
        .play()
        .then(() => {
          setIsVoicePlaying(true);
          setIsVoicePaused(false);
        })
        .catch((error) => {

          console.warn(
            "Audio autoplay was blocked:",
            error
          );

          if (
            audioRef.current === audio
          ) {
            audioRef.current = null;
          }

          if (
            audioUrlRef.current ===
            audioUrl
          ) {
            URL.revokeObjectURL(
              audioUrl
            );

            audioUrlRef.current =
              null;
          }

          resetVoicePlayback();
        });

    } catch (error) {

      console.error(
        "Failed to play audio:",
        error
      );

      resetVoicePlayback();
    }
  };

  const toggleVoicePause = () => {

    const audio =
      audioRef.current;

    if (!audio) {
      return;
    }

    if (audio.paused) {

      audio
        .play()
        .then(() => {
          setIsVoicePlaying(true);
          setIsVoicePaused(false);
        })
        .catch((error) => {
          console.warn(
            "Failed to resume audio:",
            error
          );
        });

      return;
    }

    audio.pause();

    setIsVoicePlaying(true);
    setIsVoicePaused(true);
  };

  const processVoiceQuery =
    async (audioBlob) => {

      if (!sessionId) {

        setErrorMessage(
          "Please select a conversation first."
        );

        setIsProcessingVoice(
          false
        );

        return;
      }

      try {

        setErrorMessage("");

        const formData =
          new FormData();

        formData.append(
          "audio",
          audioBlob,
          "farmer_query.webm"
        );

        const data =
          await sendVoiceQuery(
            sessionId,
            formData
          );

        const advisory = {

          id:
            data.assistant_message_id,

          query:
            data.transcript || "",

          answer:
            data.answer || "",

          language:
            data.language || "",

          sources:
            data.sources || [],
        };

        if (
          advisory.id === undefined ||
          advisory.id === null
        ) {
          console.error(
            "Backend did not return assistant_message_id:",
            data
          );

          setErrorMessage(
            "Voice response received, but assistant message ID is missing."
          );

          return;
        }

        if (onNewAdvisory) {
          onNewAdvisory(
            advisory
          );
        }

        if (
          data.audio_base64
        ) {
          playAudio(
            data.audio_base64
          );
        }

      } catch (error) {

        console.error(
          "Failed to process voice query:",
          error
        );

        console.error(
          "STATUS:",
          error?.response?.status
        );

        console.error(
          "BACKEND RESPONSE:",
          error?.response?.data
        );

        const detail =
          error?.response?.data?.detail;

        if (
          Array.isArray(detail)
        ) {

          setErrorMessage(
            detail
              .map((item) => {

                const location =
                  item.loc
                    ? item.loc.join(
                        " → "
                      )
                    : "";

                return `${location}: ${
                  item.msg ||
                  "Validation error"
                }`;

              })
              .join(" | ")
          );

        } else if (
          typeof detail === "string"
        ) {

          setErrorMessage(
            detail
          );

        } else {

          setErrorMessage(
            error?.message ||
              "Voice query failed."
          );

        }

      } finally {

        setIsProcessingVoice(
          false
        );
      }
    };

  const startRecording =
    async () => {

      if (!sessionId) {

        setErrorMessage(
          "Please select a conversation first."
        );

        return;
      }

      if (
        isSending ||
        isProcessingVoice ||
        isRecording
      ) {
        return;
      }

      if (audioRef.current) {
        stopVoiceAudio();
      }

      setErrorMessage("");

      try {

        const stream =
          await navigator.mediaDevices
            .getUserMedia({
              audio: true,
            });

        mediaStreamRef.current =
          stream;

        let recorder;

        if (
          MediaRecorder.isTypeSupported(
            "audio/webm;codecs=opus"
          )
        ) {

          recorder =
            new MediaRecorder(
              stream,
              {
                mimeType:
                  "audio/webm;codecs=opus",
              }
            );

        } else {

          recorder =
            new MediaRecorder(
              stream
            );
        }

        mediaRecorderRef.current =
          recorder;

        audioChunksRef.current =
          [];

        recorder.ondataavailable =
          (event) => {

            if (
              event.data &&
              event.data.size > 0
            ) {

              audioChunksRef.current.push(
                event.data
              );

            }
          };

        recorder.onstop =
          async () => {

            try {

              if (
                mediaStreamRef.current
              ) {

                mediaStreamRef.current
                  .getTracks()
                  .forEach(
                    (track) => {
                      track.stop();
                    }
                  );

                mediaStreamRef.current =
                  null;
              }

              const mimeType =
                recorder.mimeType ||
                "audio/webm";

              const audioBlob =
                new Blob(
                  audioChunksRef.current,
                  {
                    type: mimeType,
                  }
                );

              audioChunksRef.current =
                [];

              if (
                audioBlob.size === 0
              ) {

                setErrorMessage(
                  "No audio was recorded. Please try again."
                );

                setIsProcessingVoice(
                  false
                );

                return;
              }

              await processVoiceQuery(
                audioBlob
              );

            } catch (error) {

              console.error(
                "Error handling recorded audio:",
                error
              );

              setErrorMessage(
                error?.message ||
                  "Failed to process recorded audio."
              );

              setIsProcessingVoice(
                false
              );
            }
          };

        recorder.onerror =
          (event) => {

            console.error(
              "MediaRecorder error:",
              event
            );

            setErrorMessage(
              "Unable to record audio."
            );

            setIsRecording(
              false
            );

            setIsProcessingVoice(
              false
            );
          };

        recorder.start();

        setIsRecording(true);

      } catch (error) {

        console.error(
          "Microphone access failed:",
          error
        );

        if (
          error?.name ===
          "NotAllowedError"
        ) {

          setErrorMessage(
            "Microphone permission was denied. Please allow microphone access and try again."
          );

        } else if (
          error?.name ===
          "NotFoundError"
        ) {

          setErrorMessage(
            "No microphone was found on this device."
          );

        } else {

          setErrorMessage(
            "Unable to access the microphone."
          );
        }

        setIsRecording(
          false
        );

        setIsProcessingVoice(
          false
        );
      }
    };

  const stopRecording = () => {

    const recorder =
      mediaRecorderRef.current;

    if (
      !recorder ||
      recorder.state === "inactive"
    ) {
      return;
    }

    setIsRecording(false);

    setIsProcessingVoice(
      true
    );

    recorder.stop();
  };

  const handleMicrophoneClick =
    () => {

      if (isRecording) {

        stopRecording();

      } else {

        startRecording();

      }
    };

  const handleKeyDown =
    (e) => {

      if (
        e.key === "Enter" &&
        !e.shiftKey
      ) {

        e.preventDefault();

        handleSendMessage();
      }
    };

  return (
    <div className="border-t border-slate-200 bg-white p-4">

      <div className="mx-auto max-w-4xl">

        {errorMessage && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">

            <AlertCircle
              size={15}
              className="shrink-0"
            />

            <span>
              {errorMessage}
            </span>

          </div>
        )}

        {isRecording && (
          <div className="mb-3 flex items-center justify-center gap-2 text-xs font-medium text-red-600">

            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />

            Recording... Click the microphone
            again to stop.

          </div>
        )}

        {isProcessingVoice && (
          <div className="mb-3 flex items-center justify-center gap-2 text-xs font-medium text-green-700">

            <Loader2
              size={14}
              className="animate-spin"
            />

            Processing your voice query...

          </div>
        )}

        {isVoicePlaying && (
          <div className="mb-3 flex items-center justify-center">

            <div className="flex items-center gap-1 rounded-xl border border-green-100 bg-green-50 px-2 py-1.5">

              <div className="mr-2 flex items-center gap-1.5 px-2 text-xs font-medium text-green-700">

                <Volume2 size={15} />

                <span>
                  AI voice
                </span>

              </div>

              <button
                type="button"
                onClick={
                  toggleVoicePause
                }
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-100"
                title={
                  isVoicePaused
                    ? "Resume voice"
                    : "Pause voice"
                }
              >

                {isVoicePaused ? (
                  <>
                    <Play size={14} />
                    <span>
                      Resume
                    </span>
                  </>
                ) : (
                  <>
                    <Pause size={14} />
                    <span>
                      Pause
                    </span>
                  </>
                )}

              </button>

              <button
                type="button"
                onClick={
                  stopVoiceAudio
                }
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                title="Stop voice"
              >

                <Square size={13} />

                <span>
                  Stop
                </span>

              </button>

            </div>

          </div>
        )}

        <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-sm focus-within:border-green-300 focus-within:ring-4 focus-within:ring-green-600/5">

          <button
            type="button"
            disabled={
              isSending ||
              isRecording ||
              isProcessingVoice
            }
            className="rounded-xl p-2.5 text-slate-400 transition hover:bg-white hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >

            <Paperclip size={19} />

          </button>

          <textarea
            rows={1}
            value={message}
            onChange={(e) =>
              setMessage(
                e.target.value
              )
            }
            onKeyDown={
              handleKeyDown
            }
            disabled={
              isSending ||
              isRecording ||
              isProcessingVoice
            }
            placeholder={
              sessionId
                ? "Ask about crops, diseases, fertilizers..."
                : "Select a conversation first..."
            }
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="button"
            onClick={
              handleMicrophoneClick
            }
            disabled={
              isSending ||
              isProcessingVoice ||
              !sessionId
            }
            className={`rounded-xl p-2.5 transition disabled:cursor-not-allowed disabled:opacity-50 ${
              isRecording
                ? "bg-red-100 text-red-600 hover:bg-red-200"
                : "text-slate-500 hover:bg-white hover:text-green-700"
            }`}
            title={
              isRecording
                ? "Stop recording"
                : "Record voice query"
            }
          >

            {isRecording ? (
              <MicOff size={19} />
            ) : (
              <Mic size={19} />
            )}

          </button>

          <button
            type="button"
            onClick={
              handleSendMessage
            }
            disabled={
              isSending ||
              isRecording ||
              isProcessingVoice ||
              !message.trim() ||
              !sessionId
            }
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-700 text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {isSending ? (
              <Loader2
                size={19}
                className="animate-spin"
              />
            ) : (
              <ArrowUp size={19} />
            )}

          </button>

        </div>

        <p className="mt-2 text-center text-[11px] text-slate-400">

          AI-generated advice may require verification
          with local agricultural experts.

        </p>

      </div>

    </div>
  );
}