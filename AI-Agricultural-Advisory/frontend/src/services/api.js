import axios from "axios";

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
});


// Attach JWT token automatically
api.interceptors.request.use(
    (config) => {
        if (typeof window !== "undefined") {
            const token = localStorage.getItem("access_token");

            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


// Handle authentication errors globally
api.interceptors.response.use(
    (response) => {
        return response;
    },

    (error) => {

        if (error.response?.status === 401) {

            if (typeof window !== "undefined") {

                localStorage.removeItem("access_token");
                localStorage.removeItem("token_type");
            }
        }

        return Promise.reject(error);
    }
);


export default api;