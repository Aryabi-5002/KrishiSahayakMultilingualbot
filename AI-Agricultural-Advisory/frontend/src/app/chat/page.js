"use client";

import { useEffect, useState } from "react";

import {
  AlertCircle,
  Loader2,
  Menu,
} from "lucide-react";

import ChatSidebar from "@/components/chat/ChatSidebar";
import MessageBubble from "@/components/chat/MessageBubble";
import ChatInput from "@/components/chat/ChatInput";

import {
  getAdvisories,
} from "@/services/chatApi";

import {
  getMessageFeedback,
} from "@/services/feedbackApi";

export default function ChatPage() {
  const [
    activeConversation,
    setActiveConversation,
  ] = useState(null);

  const [
    advisories,
    setAdvisories,
  ] = useState([]);

  const [
    isLoadingMessages,
    setIsLoadingMessages,
  ] = useState(false);

  const [
    isLoadingFeedback,
    setIsLoadingFeedback,
  ] = useState(false);

  const [
    feedbackMap,
    setFeedbackMap,
  ] = useState({});

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  // Mobile sidebar state
  const [
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
  ] = useState(false);

  const buildAdvisoriesFromMessages = (
    messages
  ) => {
    const conversation = [];

    let pendingUserMessage = null;

    for (
      const currentMessage
      of messages || []
    ) {
      if (
        currentMessage.role ===
        "user"
      ) {
        pendingUserMessage =
          currentMessage;

        continue;
      }

      if (
        currentMessage.role ===
        "assistant"
      ) {
        if (
          pendingUserMessage
        ) {
          conversation.push({
            id:
              currentMessage.id,

            query:
              pendingUserMessage.content,

            answer:
              currentMessage.content,

            language:
              currentMessage.language ||
              pendingUserMessage.language ||
              "",

            sources:
              currentMessage.sources ||
              [],
          });
        } else {
          conversation.push({
            id:
              currentMessage.id,

            query:
              "",

            answer:
              currentMessage.content,

            language:
              currentMessage.language ||
              "",

            sources:
              currentMessage.sources ||
              [],
          });
        }

        pendingUserMessage = null;
      }
    }

    return conversation;
  };

  const loadFeedbackForConversation = async (
    conversation
  ) => {
    if (
      !conversation ||
      conversation.length === 0
    ) {
      setFeedbackMap({});
      return;
    }

    setIsLoadingFeedback(true);

    try {
      const feedbackResults =
        await Promise.all(
          conversation.map(
            async (advisory) => {
              try {
                const feedback =
                  await getMessageFeedback(
                    advisory.id
                  );

                return {
                  id: advisory.id,
                  feedback:
                    feedback?.feedback_given
                      ? feedback
                      : null,
                };
              } catch (error) {
                console.error(
                  `Failed to load feedback for message ${advisory.id}:`,
                  error
                );

                return {
                  id: advisory.id,
                  feedback: null,
                };
              }
            }
          )
        );

      const feedbackByMessage = {};

      feedbackResults.forEach(
        ({ id, feedback }) => {
          feedbackByMessage[id] =
            feedback;
        }
      );

      setFeedbackMap(
        feedbackByMessage
      );
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  useEffect(() => {
    const loadConversation =
      async () => {
        if (
          !activeConversation?.id
        ) {
          setAdvisories([]);
          setFeedbackMap({});
          return;
        }

        setIsLoadingMessages(true);
        setIsLoadingFeedback(false);
        setErrorMessage("");

        try {
          const messages =
            await getAdvisories(
              activeConversation.id
            );

          const conversation =
            buildAdvisoriesFromMessages(
              messages
            );

          setAdvisories(
            conversation
          );

          await loadFeedbackForConversation(
            conversation
          );
        } catch (error) {
          console.error(
            "Failed to load conversation:",
            error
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
                .map(
                  (item) =>
                    item.msg ||
                    "Validation error"
                )
                .join(" | ")
            );
          } else {
            setErrorMessage(
              typeof detail === "string"
                ? detail
                : error?.message ||
                  "Failed to load conversation."
            );
          }

          setAdvisories([]);
          setFeedbackMap({});
        } finally {
          setIsLoadingMessages(
            false
          );
        }
      };

    loadConversation();
  }, [
    activeConversation?.id,
  ]);

  const handleNewAdvisory =
    (advisory) => {
      setAdvisories(
        (previous) => {
          const exists =
            previous.some(
              (item) =>
                item.id === advisory.id
            );

          if (exists) {
            return previous.map(
              (item) =>
                item.id === advisory.id
                  ? advisory
                  : item
            );
          }

          return [
            ...previous,
            advisory,
          ];
        }
      );

      setFeedbackMap(
        (previous) => ({
          ...previous,
          [advisory.id]: null,
        })
      );
    };

  const handleConversationSelect = (
    conversation
  ) => {
    setActiveConversation(
      conversation
    );

    // Close mobile sidebar
    setIsMobileSidebarOpen(false);
  };

  return (
    <div className="flex h-[calc(100vh-0px)] overflow-hidden bg-slate-50">

      <ChatSidebar
        activeConversationId={
          activeConversation?.id || null
        }
        onConversationSelect={
          handleConversationSelect
        }
        isMobileOpen={
          isMobileSidebarOpen
        }
        onMobileClose={() =>
          setIsMobileSidebarOpen(false)
        }
      />

      <main className="flex min-w-0 flex-1 flex-col">

        <div className="flex h-16 shrink-0 items-center border-b border-slate-200 bg-white px-4 md:px-6">

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() =>
              setIsMobileSidebarOpen(true)
            }
            className="mr-3 rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-800 md:hidden"
            aria-label="Open conversations"
          >
            <Menu size={22} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-slate-800">
              {activeConversation?.title ||
                "Agricultural Advisory"}
            </h1>

            <p className="truncate text-xs text-slate-400">
              AI-powered agricultural assistance
            </p>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6">

            {!activeConversation && (
              <div className="flex flex-1 items-center justify-center py-24">
                <div className="max-w-md text-center">

                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <span className="text-2xl">
                      🌱
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold text-slate-800">
                    Start an agricultural conversation
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Select a conversation from the
                    sidebar or create a new one to
                    ask about crops, diseases,
                    fertilizers, and farming practices.
                  </p>

                </div>
              </div>
            )}

            {activeConversation &&
              isLoadingMessages && (
                <div className="flex items-center justify-center py-20">
                  <div className="flex items-center gap-2 text-sm text-slate-500">

                    <Loader2
                      size={18}
                      className="animate-spin"
                    />

                    Loading conversation...

                  </div>
                </div>
              )}

            {activeConversation &&
              !isLoadingMessages &&
              errorMessage && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                  />

                  <span>
                    {errorMessage}
                  </span>

                </div>
              )}

            {activeConversation &&
              !isLoadingMessages &&
              !errorMessage &&
              advisories.length === 0 && (
                <div className="flex items-center justify-center py-20">

                  <div className="text-center">

                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                      <span className="text-xl">
                        🌾
                      </span>
                    </div>

                    <p className="text-sm font-medium text-slate-700">
                      Ask your first question
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      You can type your question or
                      use the microphone.
                    </p>

                  </div>

                </div>
              )}

            {!isLoadingMessages &&
              advisories.map(
                (advisory) => (
                  <div
                    key={advisory.id}
                    className="flex flex-col gap-4"
                  >

                    <MessageBubble
                      role="user"
                      content={
                        advisory.query
                      }
                    />

                    <MessageBubble
                      role="assistant"
                      content={
                        advisory.answer
                      }
                      sources={
                        advisory.sources ||
                        []
                      }
                      advisoryId={
                        advisory.id
                      }
                      initialFeedback={
                        feedbackMap[
                          advisory.id
                        ] || null
                      }
                      feedbackLoading={
                        isLoadingFeedback
                      }
                    />

                  </div>
                )
              )}

          </div>
        </div>

        <ChatInput
          sessionId={
            activeConversation?.id
          }
          onNewAdvisory={
            handleNewAdvisory
          }
        />

      </main>
    </div>
  );
}