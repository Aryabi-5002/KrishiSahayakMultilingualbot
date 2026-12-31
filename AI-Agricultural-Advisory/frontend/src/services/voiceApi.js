import api from "./api";

export const sendVoiceQuery = async (sessionId, formData) => {
    const response = await api.post(
        `/api/v1/voice/sessions/${sessionId}`,
        formData
    );

    return response.data;
};