import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/test/renderWithProviders";
import { mockReviewList } from "@/test/fixtures/kioskFixtures";
import { ReviewsSection } from "./reviewsSection";
import * as useReviewsModule from "../hooks/useReviews";

vi.mock("@/hooks/useTheme", () => ({
    default: () => ({
        headerTextColor: "#111",
        bodyTextColor: "#555",
        borderColor: "#E2E8F0",
        secondaryBackgroundColor: "#F7FAFC",
        mainBackgroundColor: "#FFF",
        primaryColor: "#5465E0",
    }),
}));

describe("ReviewsSection", () => {
    it("renders reviews and invokes hook callbacks on user interaction", async () => {
        const user = userEvent.setup();
        const setRating = vi.fn();
        const setDescription = vi.fn();
        const handleSubmit = vi.fn();

        vi.spyOn(useReviewsModule, "useReviews").mockReturnValue({
            reviews: mockReviewList,
            isLoading: false,
            rating: 5,
            setRating,
            description: "",
            setDescription,
            isSubmitting: false,
            handleSubmit,
        });

        renderWithProviders(
            <ReviewsSection typeId="prod-1" reviewType="PRODUCT" />
        );

        expect(screen.getByText("Reviews (1)")).toBeInTheDocument();
        expect(
            screen.getByText("Excellent quality and fast delivery")
        ).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Rate 3 stars" }));
        expect(setRating).toHaveBeenCalledWith(3);

        await user.click(screen.getByRole("button", { name: "Submit Review" }));
        expect(handleSubmit).toHaveBeenCalledTimes(1);
    });

    it("renders empty state when there are no reviews", () => {
        vi.spyOn(useReviewsModule, "useReviews").mockReturnValue({
            reviews: [],
            isLoading: false,
            rating: 5,
            setRating: vi.fn(),
            description: "",
            setDescription: vi.fn(),
            isSubmitting: false,
            handleSubmit: vi.fn(),
        });

        renderWithProviders(
            <ReviewsSection typeId="prod-1" reviewType="PRODUCT" canReview={false} />
        );

        expect(screen.getByText("No reviews yet.")).toBeInTheDocument();
        expect(screen.queryByText("Leave a review")).not.toBeInTheDocument();
    });
});
