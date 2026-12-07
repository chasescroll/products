import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// Set deterministic test environment variables before importing urls / handlers
process.env.NEXT_PUBLIC_BASE_URL = "https://api.test.chasescroll.com";
process.env.NEXT_PUBLIC_RESOURCE_URL = "https://cdn.test.chasescroll.com/";
process.env.NEXT_PUBLIC_AWS_BASE_URL = "https://aws.test.chasescroll.com/";
process.env.NEXT_PUBLIC_SHAREPAGE_URL = "https://share.test.chasescroll.com";
process.env.NEXT_PUBLIC_WEBSITE_DOMAIN = "https://chasescroll.test";
process.env.NEXT_PUBLIC_LANDINGPAGE_URL = "https://landing.test.chasescroll.com";
process.env.NEXT_PUBLIC_EVENTPAGE_URL = "https://events.test.chasescroll.com";
process.env.NEXT_PUBLIC_DASHBOARDPAGE_URL = "https://dashboard.test.chasescroll.com";
process.env.NEXT_PUBLIC_PAYSTACK_KEY = "pk_test_12345";

import { server } from "./mocks/server";

// Mock Next.js App Router primitives globally
export const mockRouter = {
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
    refresh: vi.fn(),
};

vi.mock("next/navigation", () => ({
    useRouter: () => mockRouter,
    usePathname: () => "/product/kiosk",
    useSearchParams: () => new URLSearchParams(),
    useParams: () => ({}),
}));

// Chakra UI / jsdom polyfills
Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

if (typeof ResizeObserver === "undefined") {
    global.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
}

beforeAll(() => {
    server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
    cleanup();
    server.resetHandlers();
    vi.clearAllMocks();
});

afterAll(() => {
    server.close();
});
