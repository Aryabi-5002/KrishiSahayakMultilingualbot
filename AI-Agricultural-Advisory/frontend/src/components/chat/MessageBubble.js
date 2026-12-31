"use client";

import {
  Bot,
  User,
  ThumbsUp,
  ThumbsDown,
  X,
  Send,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { useEffect, useState } from "react";

import { submitFeedback } from "@/services/feedbackApi";

export default function MessageBubble({
  role,
  content,
  sources = [],
  advisoryId = null,
  initialFeedback = null,
  feedbackLoading = false,
}) {
  const isAssistant = role === "assistant";
  const isUser = role === "user";

  const getFeedbackType = (feedbackData) => {
    if (!feedbackData?.feedback_given) {
      return null;
    }

    if (feedbackData.flagged === true) {
      return "negative";
    }

    return "positive";
  };

  const [feedback, setFeedback] = useState(
    getFeedbackType(initialFeedback)
  );

  const [showNegativeFeedback, setShowNegativeFeedback] =
    useState(false);

  const [issueType, setIssueType] = useState(
    initialFeedback?.issue_type || ""
  );

  const [comment, setComment] = useState(
    initialFeedback?.comment || ""
  );

  const [rating, setRating] = useState(
    initialFeedback?.rating ?? null
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [feedbackError, setFeedbackError] = useState("");

  useEffect(() => {
    if (!initialFeedback?.feedback_given) {
      setFeedback(null);
      setRating(null);
      setIssueType("");
      setComment("");
      return;
    }

    setFeedback(getFeedbackType(initialFeedback));

    setRating(
      initialFeedback.rating !== null &&
        initialFeedback.rating !== undefined
        ? initialFeedback.rating
        : null
    );

    setIssueType(
      initialFeedback.issue_type || ""
    );

    setComment(
      initialFeedback.comment || ""
    );
  }, [initialFeedback]);

  const cleanContent = (text) => {
    if (!text) {
      return "";
    }

    return String(text)
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/__/g, "")
      .replace(/_/g, "")
      .replace(/`/g, "")
      .replace(/[ \t]+/g, " ")
      .trim();
  };

  const handlePositiveFeedback = async () => {
    if (
      advisoryId === null ||
      advisoryId === undefined
    ) {
      setFeedbackError(
        "Unable to submit feedback for this message."
      );

      return;
    }

    if (
      feedback === "positive" ||
      feedback === "negative"
    ) {
      return;
    }

    if (feedbackLoading) {
      return;
    }

    setIsSubmitting(true);
    setFeedbackError("");

    try {
      await submitFeedback({
        assistant_message_id: advisoryId,
        rating: 5,
        issue_type: null,
        flagged: false,
        comment: null,
      });

      setFeedback("positive");
      setRating(5);
    } catch (error) {
      console.error(
        "Failed to submit positive feedback:",
        error
      );

      setFeedbackError(
        error?.response?.data?.detail ||
          error?.message ||
          "Failed to submit feedback."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNegativeClick = () => {
    if (
      advisoryId === null ||
      advisoryId === undefined
    ) {
      setFeedbackError(
        "Unable to submit feedback for this message."
      );

      return;
    }

    if (
      feedback === "positive" ||
      feedback === "negative"
    ) {
      return;
    }

    if (feedbackLoading) {
      return;
    }

    setFeedbackError("");

    setRating(1);

    setShowNegativeFeedback(true);
  };

  const handleNegativeSubmit = async () => {
    if (
      advisoryId === null ||
      advisoryId === undefined
    ) {
      setFeedbackError(
        "Unable to submit feedback for this message."
      );

      return;
    }

    if (!rating) {
      setFeedbackError(
        "Please select a rating."
      );

      return;
    }

    if (!issueType) {
      setFeedbackError(
        "Please select an issue."
      );

      return;
    }

    setIsSubmitting(true);
    setFeedbackError("");

    try {
      await submitFeedback({
        assistant_message_id: advisoryId,
        rating: rating,
        issue_type: issueType,
        flagged: true,
        comment: comment.trim() || null,
      });

      setFeedback("negative");

      setShowNegativeFeedback(false);
    } catch (error) {
      console.error(
        "Failed to submit negative feedback:",
        error
      );

      setFeedbackError(
        error?.response?.data?.detail ||
          error?.message ||
          "Failed to submit feedback."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelNegative = () => {
    if (isSubmitting) {
      return;
    }

    setShowNegativeFeedback(false);

    setIssueType("");

    setComment("");

    setRating(null);

    setFeedbackError("");
  };

  if (isAssistant) {
    return (
      <div className="flex w-full justify-start">

        <div className="flex max-w-[85%] items-start gap-3">

          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
            <Bot size={18} />
          </div>

          <div className="min-w-0">

            <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">

              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                {cleanContent(content)}
              </p>

              {sources &&
                sources.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3">

                    <p className="mb-2 text-xs font-semibold text-slate-500">
                      Sources
                    </p>

                    <ul className="space-y-1">

                      {sources.map(
                        (source, index) => (
                          <li
                            key={`${source}-${index}`}
                            className="flex items-start gap-2 text-xs text-slate-500"
                          >

                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />

                            <span className="break-words">
                              {source}
                            </span>

                          </li>
                        )
                      )}

                    </ul>

                  </div>
                )}

            </div>

            <div className="mt-2">

              {feedbackLoading && (
                <div className="mb-1 flex items-center gap-1 text-xs text-slate-400">

                  <Loader2
                    size={12}
                    className="animate-spin"
                  />

                  Loading feedback...

                </div>
              )}

              {!showNegativeFeedback && (
                <div className="flex items-center gap-1">

                  <button
                    type="button"
                    onClick={
                      handlePositiveFeedback
                    }
                    disabled={
                      feedbackLoading ||
                      isSubmitting ||
                      feedback !== null
                    }
                    title="Helpful"
                    className={`rounded-lg p-1.5 transition ${
                      feedback === "positive"
                        ? "bg-green-100 text-green-700"
                        : "text-slate-400 hover:bg-slate-100 hover:text-green-600"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >

                    {feedbackLoading ||
                    isSubmitting ? (
                      <Loader2
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <ThumbsUp size={15} />
                    )}

                  </button>

                  <button
                    type="button"
                    onClick={
                      handleNegativeClick
                    }
                    disabled={
                      feedbackLoading ||
                      isSubmitting ||
                      feedback !== null
                    }
                    title="Not helpful"
                    className={`rounded-lg p-1.5 transition ${
                      feedback === "negative"
                        ? "bg-red-100 text-red-700"
                        : "text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >

                    {feedbackLoading ? (
                      <Loader2
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <ThumbsDown size={15} />
                    )}

                  </button>

                </div>
              )}

              {showNegativeFeedback && (
                <div className="mt-2 w-full max-w-sm rounded-xl border border-slate-200 bg-slate-50 p-3">

                  <div className="mb-3 flex items-center justify-between">

                    <p className="text-xs font-semibold text-slate-700">
                      What went wrong?
                    </p>

                    <button
                      type="button"
                      onClick={
                        handleCancelNegative
                      }
                      disabled={
                        isSubmitting
                      }
                      className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-50"
                    >
                      <X size={15} />
                    </button>

                  </div>

                  <div className="mb-3">

                    <p className="mb-2 text-xs font-medium text-slate-600">
                      How would you rate this response?
                    </p>

                    <div className="grid grid-cols-5 gap-1">

                      {[1, 2, 3, 4, 5].map(
                        (value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() =>
                              setRating(value)
                            }
                            disabled={
                              isSubmitting
                            }
                            className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                              rating === value
                                ? "border-green-600 bg-green-600 text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:border-green-400 hover:bg-green-50"
                            } disabled:cursor-not-allowed disabled:opacity-60`}
                          >
                            {value}
                          </button>
                        )
                      )}

                    </div>

                  </div>

                  <select
                    value={issueType}
                    onChange={(e) =>
                      setIssueType(
                        e.target.value
                      )
                    }
                    disabled={
                      isSubmitting
                    }
                    className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-green-500 disabled:opacity-60"
                  >

                    <option value="">
                      Select an issue
                    </option>

                    <option value="incorrect_information">
                      Incorrect information
                    </option>

                    <option value="irrelevant_answer">
                      Irrelevant answer
                    </option>

                    <option value="incomplete_answer">
                      Incomplete answer
                    </option>

                    <option value="language_issue">
                      Language issue
                    </option>

                    <option value="other">
                      Other
                    </option>

                  </select>

                  <textarea
                    value={comment}
                    onChange={(e) =>
                      setComment(
                        e.target.value
                      )
                    }
                    disabled={
                      isSubmitting
                    }
                    rows={3}
                    placeholder="Optional comment..."
                    className="mb-2 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-green-500 disabled:opacity-60"
                  />

                  {feedbackError && (
                    <div className="mb-2 flex items-start gap-2 text-xs text-red-600">

                      <AlertCircle
                        size={14}
                        className="mt-0.5 shrink-0"
                      />

                      <span>
                        {feedbackError}
                      </span>

                    </div>
                  )}

                  <button
                    type="button"
                    onClick={
                      handleNegativeSubmit
                    }
                    disabled={
                      isSubmitting ||
                      !issueType ||
                      !rating
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >

                    {isSubmitting ? (
                      <>
                        <Loader2
                          size={14}
                          className="animate-spin"
                        />

                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send size={14} />

                        Submit feedback
                      </>
                    )}

                  </button>

                </div>
              )}

              {!showNegativeFeedback &&
                feedbackError && (
                  <p className="mt-1 text-xs text-red-600">
                    {feedbackError}
                  </p>
                )}

            </div>

          </div>

        </div>

      </div>
    );
  }

  return (
    <div className="flex w-full justify-end">

      <div className="flex max-w-[85%] items-start gap-3">

        <div className="min-w-0 rounded-2xl rounded-tr-md bg-green-700 px-4 py-3 text-white shadow-sm">

          <p className="whitespace-pre-wrap break-words text-sm leading-6">
            {cleanContent(content)}
          </p>

        </div>

        <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">

          <User size={18} />

        </div>

      </div>

    </div>
  );
}