import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, waitFor } from "@testing-library/react";
import { ROUTES } from "@/constants/urls";
import useProductStore from "@/store/useProductStore";
import { mockRouter } from "@/test/setup";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { useRentalForm } from "./useRentalForm";

vi.mock("@/components/ui/toaster", () => ({
    toaster: { create: vi.fn() },
}));

describe("useRentalForm", () => {
    beforeEach(() => {
        useProductStore.getState().resetProductStore();
    });

    it("loads rental categories and submits a valid rental", async () => {
        const { result } = renderHookWithProviders(() => useRentalForm());

        await waitFor(() => expect(result.current.categoryOptions.length).toBe(2));

        act(() => {
            result.current.updateRental({
                name: "LED Stage Wall",
                description: "High brightness indoor/outdoor LED screen",
                category: "SOUND_EQUIPMENT",
                frequency: "DAILY",
                maximiumNumberOfDays: "7",
                images: ["https://example.com/led.jpg"],
                location: {
                    state: "Lagos",
                    locationDetails: "Victoria Island, Lagos",
                },
            });
            result.current.setDailyPrice("90000");
        });

        await act(async () => {
            await result.current.handleSubmit();
        });

        await waitFor(() =>
            expect(mockRouter.push).toHaveBeenCalledWith(
                ROUTES.KIOSK.HUB("myrental")
            )
        );
    });
});
