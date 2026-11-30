import axios from "axios";
import { BACKEND_URL } from "../config";

export const api = axios.create({
    baseURL: BACKEND_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = token;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const path = window.location.pathname;
        const isPublicPage = path.startsWith("/share/") || path === "/signin" || path === "/signup";

        if ((status === 401 || status === 403) && !isPublicPage) {
            localStorage.removeItem("token");
            localStorage.removeItem("username");
            window.location.href = "/signin";
        }

        return Promise.reject(error);
    }
);

export function getErrorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError(error)) {
        return (error.response?.data as { message?: string } | undefined)?.message ?? fallback;
    }
    if (error instanceof Error) {
        return error.message;
    }
    return fallback;
}
