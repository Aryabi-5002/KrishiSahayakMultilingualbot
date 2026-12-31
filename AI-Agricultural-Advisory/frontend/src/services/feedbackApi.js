import api from "./api";

export const submitFeedback = async (data) => {
  const response = await api.post(
    "/api/v1/feedback/submit",
    data
  );

  return response.data;
};

export const getMessageFeedback = async (
  assistantMessageId
) => {
  const response = await api.get(
    `/api/v1/feedback/message/${assistantMessageId}`
  );

  return response.data;
};