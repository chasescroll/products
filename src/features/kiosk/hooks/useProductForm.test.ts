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

    it("adds and removes color and size tags without duplicates", () => {
        const { result } = renderHookWithProviders(() => useProductForm());

        act(() => {
            result.current.addTag("color", "Black");
            result.current.addTag("color", "Black");
            result.current.addTag("size", "Large");
        });

        expect(result.current.productdata.color).toEqual([
            { label: "Black", color: "Black" },
        ]);
        expect(result.current.productdata.size).toEqual(["Large"]);

        act(() => {
            result.current.removeTag("color", "Black");
        });

        expect(result.current.productdata.color).toEqual([]);
    });

    it("submits a valid product and navigates to mykiosk route", async () => {
        const { result } = renderHookWithProviders(() => useProductForm());

        act(() => {
            result.current.updateProduct({
                name: "Studio Mic",
                price: "25000",
                category: "ELECTRONICS",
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
