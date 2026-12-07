import { describe, expect, it, vi } from "vitest";
import { act, waitFor } from "@testing-library/react";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { mockReviewList } from "@/test/fixtures/kioskFixtures";
import { useReviews } from "./useReviews";

vi.mock("@/components/ui/toaster", () => ({
    toaster: { create: vi.fn() },
}));

describe("useReviews", () => {
    it("fetches reviews for the given typeId and reviewType", async () => {
        const { result } = renderHookWithProviders(() =>
            useReviews({ typeId: "prod-1", reviewType: "PRODUCT" })
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.reviews).toEqual(mockReviewList);
        expect(result.current.rating).toBe(5);
    });

    it("does not submit when description is blank", async () => {
        const { result } = renderHookWithProviders(() =>
            useReviews({ typeId: "prod-1", reviewType: "PRODUCT" })
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        act(() => {
            result.current.handleSubmit();
        });

        expect(result.current.isSubmitting).toBe(false);
    });

    it("submits a review and resets the form on success", async () => {
        const { result } = renderHookWithProviders(() =>
            useReviews({ typeId: "prod-1", reviewType: "PRODUCT" })
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        act(() => {
            result.current.setRating(4);
            result.current.setDescription("Solid build quality");
        });

        act(() => {
            result.current.handleSubmit();
        });

        await waitFor(() => expect(result.current.description).toBe(""));
        expect(result.current.rating).toBe(5);
    });
});
