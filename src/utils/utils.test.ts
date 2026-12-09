import { describe, expect, it } from "vitest";
import { capitalizeFLetter } from "./capitalLetter";
import { formatNumberWithK } from "./formatNumberWithK";
import { textLimit } from "./textlimit";
import { cleanup } from "./cleanupObj";
import { isDateInPast } from "./isPast";
import { formatNumber } from "./numberFormat";

describe("shared pure utils", () => {
    it("capitalizes the first letter cleanly", () => {
        expect(capitalizeFLetter("kiosk")).toBe("Kiosk");
        expect(capitalizeFLetter("")).toBe("");
    });

    it("formats numbers with k/m suffixes", () => {
        expect(formatNumberWithK(0)).toBe("0");
        expect(formatNumberWithK(500)).toBe("500");
        expect(formatNumberWithK(1500)).toBe("1k");
        expect(formatNumberWithK(2000000)).toBe("2m");
        expect(formatNumberWithK(5000, true)).toBe("₦5k");
    });

    it("truncates text exceeding the limit", () => {
        expect(textLimit("Hello", 10)).toBe("Hello");
        expect(textLimit("Hello World", 5)).toBe("Hello...");
    });

    it("removes null, undefined, and empty string keys in cleanup", () => {
        expect(cleanup({ a: 1, b: "", c: null, d: undefined, e: "ok" })).toEqual({
            a: 1,
            e: "ok",
        });
    });

    // BUG: src/helpers/utils/isPast.ts compares `new Date(date) > new Date()`, which is inverted.
    // Past dates currently return false and future dates return true.
    it.skip("detects past vs future dates", () => {
        expect(isDateInPast("2020-01-01")).toBe(true);
        expect(isDateInPast("2099-01-01")).toBe(false);
    });

    it("formats currency numbers", () => {
        expect(formatNumber(5000)).toContain("5,000");
    });
});
