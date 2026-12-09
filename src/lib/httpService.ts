"use client";
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";
import { BASE_URLS } from "@/constants/urls";

const httpService = axios.create({
    baseURL: BASE_URLS.API,
});

export const unsecureHttpService = axios.create({
    baseURL: BASE_URLS.API,
});

unsecureHttpService.interceptors.response.use(
    (data) => data,
    async (error: AxiosError<unknown, unknown>) => Promise.reject(error)
);

httpService.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = Cookies.get("chase_token");
        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
    },
    (error: unknown) => Promise.reject(error)
);

export default httpService;
