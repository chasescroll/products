import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, waitFor } from "@testing-library/react";
import { ROUTES } from "@/constants/urls";
import useProductStore from "@/store/useProductStore";
import { mockRouter } from "@/test/setup";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { useProductForm } from "./useProductForm";

vi.mock("@/components/ui/toaster", () => ({
    toaster: { create: vi.fn() },
}));

describe("useProductForm", () => {
    beforeEach(() => {
        useProductStore.getState().resetProductStore();
    });

    it("loads and formats product categories", async () => {
        const { result } = renderHookWithProviders(() => useProductForm());

        await waitFor(() => expect(result.current.categoryOptions.length).toBe(3));
        expect(result.current.categoryOptions[0]).toEqual({
            value: "ELECTRONICS",
            label: "Electronics",
        });
    });

    it("adds custom color with hex code, warns on default/duplicate, and toggles sizes", () => {
        const { result } = renderHookWithProviders(() => useProductForm());

        act(() => {
            result.current.addTag("color", "Navy Blue", "#1E3A8A");
            result.current.addTag("color", "Navy Blue", "#1E3A8A");
            result.current.addTag("color", "Black", "#000000");
            result.current.toggleDefaultSize("M");
            result.current.addTag("size", "42");
        });

        expect(result.current.productdata.color).toEqual([
            { label: "Navy Blue", color: "#1E3A8A" },
        ]);
        expect(result.current.colorWarning).toContain("Black");
        expect(result.current.productdata.size).toEqual(["M", "42"]);

        act(() => {
            result.current.removeTag("color", "Navy Blue");
        });

        expect(result.current.productdata.color).toEqual([]);
    });

    it("submits a valid product and navigates to mykiosk route", async () => {
        const { result } = renderHookWithProviders(() => useProductForm());

        act(() => {
            result.current.updateProduct({
                name: "Studio Mic",
                description: "Condenser studio microphone",
                price: "25000",
                category: "ELECTRONICS",
                quantity: 5,
                images: ["https://example.com/mic.jpg"],
                location: {
                    state: "Lagos",
                    locationDetails: "Ikeja, Lagos",
                },
            });
        });

        await act(async () => {
            await result.current.handleSubmit();
        });

        await waitFor(() =>
            expect(mockRouter.push).toHaveBeenCalledWith(ROUTES.KIOSK.HUB("mykiosk"))
        );
    });
});
