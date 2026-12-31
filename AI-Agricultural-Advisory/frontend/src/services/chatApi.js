import api from "./api";



export const createSession = async (data) => {

    const response = await api.post(
        "/api/v1/chat/sessions",
        data
    );

    return response.data;
};



export const getSessions = async () => {

    const response = await api.get(
        "/api/v1/chat/sessions"
    );

    return response.data;
};



export const sendMessage = async (
    sessionId,
    data
) => {

    const response = await api.post(
        `/api/v1/chat/sessions/${sessionId}/messages`,
        data
    );

    return response.data;
};


export const getAdvisories = async (sessionId) => {
    const response = await api.get(
        `/api/v1/chat/sessions/${sessionId}/advisories`
    );

    return response.data;
};



export const deleteSession = async (sessionId) => {
    const response = await api.delete(
        `/api/v1/chat/sessions/${sessionId}`
    );

    return response.data;
};