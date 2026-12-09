import { describe, expect, it } from "vitest";
import {
    calculateNegotiatedPrice,
    calculatePercentagePrice,
    calculateRentalDays,
    formatCategoryLabel,
    getKioskStatusColor,
    getRentalPriceDisplay,
    normalizeCategoryList,
    toCategoryOptions,
} from "./utils";

describe("kiosk utils", () => {
    describe("normalizeCategoryList", () => {
        it("normalizes string arrays and sorts alphabetically", () => {
            expect(normalizeCategoryList(["ZEBRA", "APPLE", "MANGO"])).toEqual([
                "APPLE",
                "MANGO",
                "ZEBRA",
            ]);
        });

        it("extracts category/name from paginated content objects", () => {
            expect(
                normalizeCategoryList({
                    content: [{ category: "SOUND" }, { name: "CATERING" }, {}],
                })
            ).toEqual(["CATERING", "SOUND"]);
        });

        it("returns empty array for undefined or invalid input", () => {
            expect(normalizeCategoryList(undefined)).toEqual([]);
            expect(normalizeCategoryList(null)).toEqual([]);
        });
    });

    describe("formatCategoryLabel & toCategoryOptions", () => {
        it("replaces underscores with spaces and capitalizes", () => {
            expect(formatCategoryLabel("FASHION_WEAR")).toBe("Fashion wear");
            expect(formatCategoryLabel("")).toBe("");
        });

        it("maps category list to select options", () => {
            expect(toCategoryOptions(["HOME_DECOR"])).toEqual([
                { value: "HOME_DECOR", label: "Home decor" },
            ]);
        });
    });

    describe("getKioskStatusColor", () => {
        it("returns semantic colors for known statuses and orange fallback", () => {
            expect(getKioskStatusColor("COMPLETED")).toBe("green");
            expect(getKioskStatusColor("DELIVERED")).toBe("green");
            expect(getKioskStatusColor("IN_PROGRESS")).toBe("blue");
            expect(getKioskStatusColor("CANCELLED")).toBe("red");
            expect(getKioskStatusColor("PENDING")).toBe("orange");
            expect(getKioskStatusColor(undefined)).toBe("orange");
        });
    });

    describe("price negotiation helpers", () => {
        it("adds/subtracts delta while respecting minPrice floor", () => {
            expect(calculateNegotiatedPrice(5000, 1000)).toBe(6000);
            expect(calculateNegotiatedPrice(500, -1000, 100)).toBe(100);
        });

        it("adjusts price by percentage with floor", () => {
            expect(calculatePercentagePrice(10000, 5)).toBe(10500);
            expect(calculatePercentagePrice(10000, -5)).toBe(9500);
            expect(calculatePercentagePrice(50, -90, 100)).toBe(100);
        });
    });

    describe("calculateRentalDays", () => {
        it("calculates day span and respects maxDays cap", () => {
            expect(calculateRentalDays("2026-05-01", "2026-05-04")).toBe(3);
            expect(calculateRentalDays("2026-05-01", "2026-05-10", 5)).toBe(5);
        });

        it("returns 1 for invalid, missing, or reversed dates", () => {
            expect(calculateRentalDays("", "2026-05-04")).toBe(1);
            expect(calculateRentalDays("2026-05-05", "2026-05-01")).toBe(1);
            expect(calculateRentalDays("invalid", "2026-05-01")).toBe(1);
        });
    });

    describe("getRentalPriceDisplay", () => {
        it("returns both daily and hourly prices when both are set", () => {
            expect(
                getRentalPriceDisplay({
                    dailyPrice: 50000,
                    hourlyPrice: 8000,
                    price: 99999,
                    frequency: "BOTH",
                })
            ).toEqual({
                primaryPrice: 50000,
                primarySuffix: "day",
                secondaryPrice: 8000,
                secondarySuffix: "hr",
                dailyPrice: 50000,
                hourlyPrice: 8000,
                hasBoth: true,
            });
        });

        it("returns hourly price when only hourlyPrice is set", () => {
            expect(
                getRentalPriceDisplay({ hourlyPrice: 7500, dailyPrice: 0, price: 0 })
            ).toMatchObject({
                primaryPrice: 7500,
                primarySuffix: "hr",
                hasBoth: false,
            });
        });

        it("returns daily price when only dailyPrice is set", () => {
            expect(
                getRentalPriceDisplay({ dailyPrice: 35000, hourlyPrice: 0, price: 0 })
            ).toMatchObject({
                primaryPrice: 35000,
                primarySuffix: "day",
                hasBoth: false,
            });
        });
    });
});
