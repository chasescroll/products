import { describe, expect, it, vi } from "vitest";
import { act, waitFor } from "@testing-library/react";
import { ROUTES } from "@/constants/urls";
import { mockRouter } from "@/test/setup";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { useServiceForm } from "./useServiceForm";

vi.mock("@/components/ui/toaster", () => ({
    toaster: { create: vi.fn() },
}));

describe("useServiceForm", () => {
    it("loads service categories and creates a business service", async () => {
        const { result } = renderHookWithProviders(() => useServiceForm());

        await waitFor(() => expect(result.current.categoryOptions.length).toBe(2));

        act(() => {
            result.current.setName("Luxe Catering");
            result.current.setCategory("CATERING");
            result.current.setPrice("150000");
            result.current.setExistingImages(["https://example.com/catering.jpg"]);
            result.current.setLocation({
                state: "Lagos",
                locationDetails: "Lekki, Lagos",
            });
            result.current.setDescription("Full event catering services");
        });

        await act(async () => {
            await result.current.handleSubmit();
        });

        await waitFor(() =>
            expect(mockRouter.push).toHaveBeenCalledWith(
                ROUTES.KIOSK.HUB("myservice")
            )
        );
    });
});
