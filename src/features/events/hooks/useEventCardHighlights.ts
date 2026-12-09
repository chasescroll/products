"use client";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import httpService from "@/lib/httpService";
import { API_ENDPOINTS } from "@/constants/urls";
import type { IEventType } from "@/types/event";

export type EventHighlightKind = "fundraising" | "product" | "pr";

export interface EventHighlightItem {
    kind: EventHighlightKind;
    title: string;
    subtext: string;
    ctaLabel: string;
    bg: string;
    darkBg: string;
    border: string;
    darkBorder: string;
    iconBg: string;
    titleColor: string;
    darkTitleColor: string;
    subtextColor: string;
    darkSubtextColor: string;
    ctaColor: string;
    darkCtaColor: string;
}

function resolveBooleanResponse(data: unknown): boolean {
    if (typeof data === "boolean") return data;
    if (data && typeof data === "object") {
        const rec = data as Record<string, unknown>;
        if (typeof rec.content === "boolean") return rec.content;
        if (typeof rec.data === "boolean") return rec.data;
        if (typeof rec.hasPinned === "boolean") return rec.hasPinned;
        if (typeof rec.hasPinnedItems === "boolean") return rec.hasPinnedItems;
    }
    return false;
}

export function useEventCardHighlights(event: IEventType, disabled = false) {
    const eventId = event?.id || "";
    const enabled = Boolean(eventId) && !disabled;

    const { data: hasFundraising = false } = useQuery({
        queryKey: ["event-has-pinned-fundraiser", eventId],
        queryFn: async () => {
            const res = await httpService.get(
                API_ENDPOINTS.FUNDRAISING.HAS_PINNED(eventId)
            );
            return resolveBooleanResponse(res.data);
        },
        enabled,
        staleTime: 5 * 60 * 1000,
        retry: false,
    });

    const { data: hasProduct = false } = useQuery({
        queryKey: ["event-has-pinned-items", eventId],
        queryFn: async () => {
            const res = await httpService.get(
                API_ENDPOINTS.PRODUCTS.HAS_PINNED_ITEMS(eventId)
            );
            return resolveBooleanResponse(res.data);
        },
        enabled,
        staleTime: 5 * 60 * 1000,
        retry: false,
    });

    const hasPr = useMemo(() => {
        if (disabled) return false;
        const affiliates = event?.affiliates;
        if (Array.isArray(affiliates) && affiliates.length > 0 && affiliates[0].percent) {
            return affiliates.some(
                (a) =>
                    Number(a?.percent) > 0 ||
                    a?.affiliateType?.toLowerCase() === "pr"
            );
        }
        return Boolean(event?.prStatus && event.prStatus !== "NONE");
    }, [event?.affiliates, event?.prStatus, disabled]);

    const highlights = useMemo<EventHighlightItem[]>(() => {
        const list: EventHighlightItem[] = [];

        if (hasFundraising) {
            list.push({
                kind: "fundraising",
                title: "Fundraising available",
                subtext: "Support this event with a donation",
                ctaLabel: "Donate",
                bg: "#F3EFFF",
                darkBg: "rgba(124, 58, 237, 0.16)",
                border: "#E4DCFF",
                darkBorder: "rgba(124, 58, 237, 0.35)",
                iconBg: "#7C3AED",
                titleColor: "#3B1E8C",
                darkTitleColor: "#DDD6FE",
                subtextColor: "#6B5B95",
                darkSubtextColor: "#C4B5FD",
                ctaColor: "#7C3AED",
                darkCtaColor: "#A78BFA",
            });
        }

        if (hasProduct) {
            list.push({
                kind: "product",
                title: "Product available",
                subtext: "Items for sales",
                ctaLabel: "Buy now",
                bg: "#FEFCE8",
                darkBg: "rgba(234, 179, 8, 0.16)",
                border: "#FDE68A",
                darkBorder: "rgba(234, 179, 8, 0.35)",
                iconBg: "#EAB308",
                titleColor: "#854D0E",
                darkTitleColor: "#FEF08A",
                subtextColor: "#A16207",
                darkSubtextColor: "#FDE047",
                ctaColor: "#CA8A04",
                darkCtaColor: "#FACC15",
            });
        }

        if (hasPr) {
            list.push({
                kind: "pr",
                title: "PR needed",
                subtext: "Right now",
                ctaLabel: "Apply",
                bg: "#ECFDF5",
                darkBg: "rgba(16, 185, 129, 0.16)",
                border: "#A7F3D0",
                darkBorder: "rgba(16, 185, 129, 0.35)",
                iconBg: "#10B981",
                titleColor: "#065F46",
                darkTitleColor: "#A7F3D0",
                subtextColor: "#047857",
                darkSubtextColor: "#6EE7B7",
                ctaColor: "#059669",
                darkCtaColor: "#34D399",
            });
        }

        return list;
    }, [hasFundraising, hasProduct, hasPr]);

    const [activeIndex, setActiveIndex] = useState(0);
    const hasCarousel = highlights.length > 1;

    useEffect(() => {
        if (activeIndex >= highlights.length) {
            setActiveIndex(0);
        }
    }, [highlights.length, activeIndex]);

    useEffect(() => {
        if (!hasCarousel) return;
        const timer = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % highlights.length);
        }, 4500);
        return () => clearInterval(timer);
    }, [hasCarousel, highlights.length]);

    const currentHighlight = highlights[activeIndex] || highlights[0] || null;

    return {
        highlights,
        currentHighlight,
        activeIndex,
        setActiveIndex,
        hasCarousel,
    };
}
