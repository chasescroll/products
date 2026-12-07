import { capitalizeFLetter } from "@/utils/capitalLetter";

export function normalizeCategoryList(raw: unknown): string[] {
    const obj = raw as { content?: unknown[] } | unknown[] | undefined;
    const list = Array.isArray(obj)
        ? obj
        : Array.isArray(obj?.content)
          ? obj.content
          : [];
    return list
        .map((item) => {
            if (typeof item === "string") return item;
            const rec = item as { category?: string; name?: string };
            return rec?.category || rec?.name || "";
        })
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
}

export function formatCategoryLabel(category: string): string {
    if (!category) return "";
    return capitalizeFLetter(category.replaceAll("_", " "));
}

export function toCategoryOptions(categories: string[]) {
    return categories.map((cat) => ({
        value: cat,
        label: formatCategoryLabel(cat),
    }));
}

export function getKioskStatusColor(status?: string): string {
    switch ((status || "").toUpperCase()) {
        case "COMPLETED":
        case "DELIVERED":
        case "APPROVED":
        case "ACCEPTED":
        case "PAID":
            return "green";
        case "IN_PROGRESS":
        case "SHIPPED":
        case "AWAITING_CONFIRMATION":
            return "blue";
        case "REJECTED":
        case "CANCELLED":
        case "DECLINED":
            return "red";
        default:
            return "orange";
    }
}

export function calculateNegotiatedPrice(
    currentPrice: number,
    delta: number,
    minPrice = 100
): number {
    return Math.max(minPrice, Math.round(currentPrice + delta));
}

export function calculatePercentagePrice(
    currentPrice: number,
    percent: number,
    minPrice = 100
): number {
    return Math.max(minPrice, Math.round(currentPrice * (1 + percent / 100)));
}

export function calculateRentalDays(
    startDate: string,
    endDate: string,
    maxDays?: number
): number {
    if (!startDate || !endDate) return 1;
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 1;
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    return maxDays && maxDays > 0 ? Math.min(days, maxDays) : days;
}
