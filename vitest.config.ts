import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: ["./src/test/setup.ts"],
        include: ["src/**/*.test.{ts,tsx}"],
        env: {
            NEXT_PUBLIC_BASE_URL: "https://api.test.chasescroll.com",
            NEXT_PUBLIC_RESOURCE_URL: "https://cdn.test.chasescroll.com/",
            NEXT_PUBLIC_AWS_BASE_URL: "https://aws.test.chasescroll.com/",
            NEXT_PUBLIC_SHAREPAGE_URL: "https://share.test.chasescroll.com",
            NEXT_PUBLIC_WEBSITE_DOMAIN: "https://chasescroll.test",
            NEXT_PUBLIC_LANDINGPAGE_URL: "https://landing.test.chasescroll.com",
            NEXT_PUBLIC_EVENTPAGE_URL: "https://events.test.chasescroll.com",
            NEXT_PUBLIC_DASHBOARDPAGE_URL: "https://dashboard.test.chasescroll.com",
            NEXT_PUBLIC_PAYSTACK_KEY: "pk_test_12345",
        },
        coverage: {
            provider: "v8",
            reporter: ["text", "html", "json-summary"],
            include: [
                "src/constants/urls.ts",
                "src/features/**/hooks/**/*.{ts,tsx}",
                "src/features/**/api/**/*.{ts,tsx}",
                "src/features/**/utils.{ts,tsx}",
                "src/utils/**/*.ts",
            ],
            exclude: ["**/*.test.{ts,tsx}", "**/index.{ts,tsx}"],
        },
    },
});
