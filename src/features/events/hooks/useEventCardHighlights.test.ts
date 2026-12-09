import { describe, expect, it } from "vitest";
import { waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { BASE_URLS } from "@/constants/urls";
import { server } from "@/test/mocks/server";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import type { IEventType } from "@/types/event";
import { useEventCardHighlights } from "./useEventCardHighlights";

const baseEvent = {
    id: "evt-1",
    eventName: "Campiverse",
    affiliates: [],
} as unknown as IEventType;

describe("useEventCardHighlights", () => {
    it("shows carousel when multiple highlights (fundraising, product, pr) are available", async () => {
        server.use(
            http.get(`${BASE_URLS.API}/pinned-fundraisers/has-pinned/:eventId`, () =>
                HttpResponse.json(true)
            ),
            http.get(`${BASE_URLS.API}/pin-item/hasPinnedItems/:eventId`, () =>
                HttpResponse.json(true)
            )
        );

        const eventWithPr = {
            ...baseEvent,
            affiliates: [{ affiliateType: "pr", percent: 10 }],
        } as unknown as IEventType;

        const { result } = renderHookWithProviders(() =>
            useEventCardHighlights(eventWithPr)
        );

        await waitFor(() => expect(result.current.highlights.length).toBe(3));
        expect(result.current.hasCarousel).toBe(true);
        expect(result.current.highlights.map((h) => h.kind)).toEqual([
            "fundraising",
            "product",
            "pr",
        ]);
        expect(result.current.highlights[1]).toMatchObject({
            subtext: "Items for sales",
            ctaLabel: "Buy now",
        });
        expect(result.current.highlights[2]).toMatchObject({
            subtext: "Right now",
            ctaLabel: "Apply",
        });
    });

    it("disables carousel when only one highlight is available", async () => {
        server.use(
            http.get(`${BASE_URLS.API}/pinned-fundraisers/has-pinned/:eventId`, () =>
                HttpResponse.json(false)
            ),
            http.get(`${BASE_URLS.API}/pin-item/hasPinnedItems/:eventId`, () =>
                HttpResponse.json(false)
            )
        );

        const eventWithPrOnly = {
            ...baseEvent,
            affiliates: [{ affiliateType: "pr", percent: 5 }],
        } as unknown as IEventType;

        const { result } = renderHookWithProviders(() =>
            useEventCardHighlights(eventWithPrOnly)
        );

        await waitFor(() => expect(result.current.highlights.length).toBe(1));
        expect(result.current.hasCarousel).toBe(false);
        expect(result.current.currentHighlight?.kind).toBe("pr");
    });

    it("does not show PR highlight when affiliate has no percentage", async () => {
        server.use(
            http.get(`${BASE_URLS.API}/pinned-fundraisers/has-pinned/:eventId`, () =>
                HttpResponse.json(false)
            ),
            http.get(`${BASE_URLS.API}/pin-item/hasPinnedItems/:eventId`, () =>
                HttpResponse.json(false)
            )
        );

        const eventWithoutPrPercent = {
            ...baseEvent,
            prStatus: "ACTIVE",
            affiliates: [{ affiliateType: "pr", percent: 0 }],
        } as unknown as IEventType;

        const { result } = renderHookWithProviders(() =>
            useEventCardHighlights(eventWithoutPrPercent)
        );

        await waitFor(() => expect(result.current.highlights).toEqual([]));
        expect(result.current.currentHighlight).toBeNull();
    });
});
