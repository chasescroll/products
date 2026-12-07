import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test/renderWithProviders";
import CreateRentalPage from "@/app/product/create/rental/page";

vi.mock("@/components/ui/toaster", () => ({
    toaster: { create: vi.fn() },
}));

describe("CreateRentalPage", () => {
    it("renders the Create Rental form", () => {
        renderWithProviders(<CreateRentalPage />);
        expect(screen.getByText("Create Rental")).toBeInTheDocument();
        expect(screen.getByText("Publish Rental")).toBeInTheDocument();
    });
});
