"use client";

import { useEffect, useState } from "react";
import {
  MessageCircle,
  Plus,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  Trash2,
} from "lucide-react";

import {
  getSessions,
  createSession,
  deleteSession,
} from "@/services/chatApi";

export default function ChatSidebar({
  activeConversationId,
  onConversationSelect,
  isMobileOpen = false,
  onMobileClose,
}) {
  const [conversations, setConversations] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showNameInput, setShowNameInput] = useState(false);
  const [conversationName, setConversationName] = useState("");

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");

  const loadSessions = async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await getSessions();

      setConversations(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Failed to load conversations:",
        error
      );

      let message = "Failed to load conversations.";

      if (error?.response?.status === 401) {
        message = "Session expired. Please login again.";
      } else if (error?.response?.data?.detail) {
        message = error.response.data.detail;
      } else if (error?.message) {
        message = error.message;
      }

      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleStartNewConversation = () => {
    setErrorMessage("");
    setSuccessMessage("");
    setConversationName("");
    setShowNameInput(true);
  };

  const handleCancelNewConversation = () => {
    if (isCreating) return;

    setShowNameInput(false);
    setConversationName("");
  };

  const handleCreateConversation = async () => {
    const title = conversationName.trim();

    if (!title) {
      setErrorMessage(
        "Please enter a name for the conversation."
      );
      return;
    }

    if (isCreating) return;

    setIsCreating(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const data = await createSession({
        title,
      });

      const newConversation = {
        id: data.id,
        title: data.title || title,
      };

      setConversations((prev) => [
        newConversation,
        ...prev,
      ]);

      if (onConversationSelect) {
        onConversationSelect(newConversation);
      }

      setConversationName("");
      setShowNameInput(false);

      setSuccessMessage(
        "Conversation created successfully."
      );

      setTimeout(() => {
        setSuccessMessage("");
      }, 2500);
    } catch (error) {
      console.error(
        "Failed to create conversation:",
        error
      );

      let message = "Failed to create conversation.";

      if (error?.response?.status === 401) {
        message = "Session expired. Please login again.";
      } else if (error?.response?.data?.detail) {
        message = error.response.data.detail;
      } else if (error?.message) {
        message = error.message;
      }

      setErrorMessage(message);

      setTimeout(() => {
        setErrorMessage("");
      }, 4000);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteConversation = async (
    conversation,
    e
  ) => {
    e.stopPropagation();

    if (deletingId) return;

    const confirmed = window.confirm(
      `Delete "${conversation.title || "this conversation"}"?`
    );

    if (!confirmed) return;

    setDeletingId(conversation.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await deleteSession(conversation.id);

      setConversations((prev) =>
        prev.filter(
          (item) => item.id !== conversation.id
        )
      );

      if (
        activeConversationId === conversation.id &&
        onConversationSelect
      ) {
        onConversationSelect(null);
      }

      setSuccessMessage(
        "Conversation deleted successfully."
      );

      setTimeout(() => {
        setSuccessMessage("");
      }, 2500);
    } catch (error) {
      console.error(
        "Failed to delete conversation:",
        error
      );

      let message =
        "Failed to delete conversation.";

      if (error?.response?.status === 401) {
        message =
          "Session expired. Please login again.";
      } else if (error?.response?.status === 404) {
        message = "Conversation not found.";
      } else if (error?.response?.data?.detail) {
        message = error.response.data.detail;
      } else if (error?.message) {
        message = error.message;
      }

      setErrorMessage(message);

      setTimeout(() => {
        setErrorMessage("");
      }, 4000);
    } finally {
      setDeletingId(null);
    }
  };

  const handleNameKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCreateConversation();
    }

    if (e.key === "Escape") {
      handleCancelNewConversation();
    }
  };

  const handleConversationSelect = (conversation) => {
    setErrorMessage("");
    setSuccessMessage("");

    if (onConversationSelect) {
      onConversationSelect(conversation);
    }

    // Close the drawer on mobile.
    if (onMobileClose) {
      onMobileClose();
    }
  };

  const filteredConversations = conversations.filter(
    (conversation) =>
      conversation.title
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-72 shrink-0 flex-col
          border-r border-slate-200 bg-white
          transition-transform duration-300 ease-in-out
          md:static md:z-auto md:flex md:translate-x-0
          ${
            isMobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* Mobile header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 md:hidden">
          <div className="flex items-center gap-2">
            <MessageCircle
              size={20}
              className="text-green-700"
            />

            <span className="text-sm font-semibold text-slate-800">
              Conversations
            </span>
          </div>

          <button
            type="button"
            onClick={onMobileClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close conversations"
          >
            <X size={20} />
          </button>
        </div>

        <div className="border-b border-slate-100 p-4">
          {!showNameInput ? (
            <button
              onClick={handleStartNewConversation}
              disabled={
                isCreating || deletingId !== null
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Plus size={18} />
              New conversation
            </button>
          ) : (
            <div className="space-y-2">
              <div className="relative">
                <input
                  autoFocus
                  type="text"
                  value={conversationName}
                  onChange={(e) =>
                    setConversationName(e.target.value)
                  }
                  onKeyDown={handleNameKeyDown}
                  disabled={isCreating}
                  maxLength={100}
                  placeholder="Conversation name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-green-600 focus:ring-2 focus:ring-green-600/10 disabled:opacity-60"
                />

                {!isCreating && (
                  <button
                    type="button"
                    onClick={
                      handleCancelNewConversation
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                    aria-label="Cancel"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <button
                onClick={handleCreateConversation}
                disabled={
                  isCreating ||
                  !conversationName.trim()
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreating ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Create conversation
                  </>
                )}
              </button>

              <p className="px-1 text-[11px] text-slate-400">
                Press Enter to create · Esc to cancel
              </p>
            </div>
          )}
        </div>

        {(successMessage || errorMessage) && (
          <div className="px-4 pt-3">
            {successMessage && (
              <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                <CheckCircle2
                  size={15}
                  className="shrink-0"
                />

                <span>{successMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                <AlertCircle
                  size={15}
                  className="mt-0.5 shrink-0"
                />

                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        )}

        <div className="p-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              placeholder="Search conversations"
              className="w-full rounded-xl bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-green-600/10"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3">
          <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Conversations
          </p>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <Loader2
                size={22}
                className="animate-spin"
              />

              <span className="mt-2 text-xs">
                Loading conversations...
              </span>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <MessageCircle
                size={25}
                className="mx-auto text-slate-300"
              />

              <p className="mt-2 text-sm text-slate-400">
                {searchQuery
                  ? "No conversations found."
                  : "No conversations yet."}
              </p>

              {!searchQuery && (
                <p className="mt-1 text-xs text-slate-400">
                  Start a new conversation.
                </p>
              )}
            </div>
          ) : (
            filteredConversations.map(
              (conversation) => {
                const isActive =
                  activeConversationId ===
                  conversation.id;

                const isDeleting =
                  deletingId === conversation.id;

                return (
                  <div
                    key={conversation.id}
                    className={`mb-1 flex w-full items-center rounded-xl transition ${
                      isActive
                        ? "bg-green-50"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleConversationSelect(
                          conversation
                        )
                      }
                      disabled={isDeleting}
                      className={`flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left text-sm ${
                        isActive
                          ? "font-medium text-green-800"
                          : "text-slate-600"
                      }`}
                    >
                      <MessageCircle
                        size={17}
                        className={`shrink-0 ${
                          isActive
                            ? "text-green-700"
                            : "text-slate-400"
                        }`}
                      />

                      <span className="truncate">
                        {conversation.title ||
                          "Conversation"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) =>
                        handleDeleteConversation(
                          conversation,
                          e
                        )
                      }
                      disabled={isDeleting}
                      className="mr-2 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label={`Delete ${
                        conversation.title ||
                        "conversation"
                      }`}
                      title="Delete conversation"
                    >
                      {isDeleting ? (
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                );
              }
            )
          )}
        </div>
      </aside>
    </>
  );
}