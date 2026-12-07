import { beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";
import { ROUTES } from "@/constants/urls";
import useKioskStore from "@/store/useKioskStore";
import { mockRouter } from "@/test/setup";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { useProductTab } from "./useProductTab";

vi.mock("@/components/ui/color-mode", () => ({
    useColorMode: () => ({ colorMode: "light" }),
}));

vi.mock("@/hooks/useFetchData", () => ({
    useFetchData: () => ({ data: ["ELECTRONICS", "FASHION_WEAR"] }),
}));

describe("useProductTab", () => {
    beforeEach(() => {
        useKioskStore.getState().resetFilters();
    });

    it("resolves kiosk hub state, categories, and sub-view options", () => {
        const { result } = renderHookWithProviders(() => useProductTab());

        expect(result.current.isKioskHub).toBe(true);
        expect(result.current.activeVertical).toBe("kiosk");
        expect(result.current.createCtaLabel).toBe("Create Item");
        expect(result.current.categoryOptions).toEqual([
            { value: "ELECTRONICS", label: "Electronics" },
            { value: "FASHION_WEAR", label: "Fashion wear" },
        ]);
        expect(result.current.subViewOptions.map((o) => o.value)).toEqual([
            "kiosk",
            "mykiosk",
            "myorder",
            "mysales",
        ]);
    });

    it("navigates across top-level tabs and create routes using ROUTES", () => {
        const { result } = renderHookWithProviders(() => useProductTab());

        act(() => {
            result.current.navigateToTab("event");
            result.current.navigateToTab("donation");
            result.current.navigateToTab("rental");
            result.current.navigateToSubView("mykiosk");
            result.current.createMarketplaceItem();
            result.current.createEvent();
            result.current.createDonation();
        });

        expect(mockRouter.push).toHaveBeenCalledWith(
            `${ROUTES.EVENTS.LIST}?theme=light`
        );
        expect(mockRouter.push).toHaveBeenCalledWith(
            `${ROUTES.FUNDRAISING.LIST}?theme=light`
        );
        expect(mockRouter.push).toHaveBeenCalledWith(
            ROUTES.KIOSK.HUB("rental", { theme: "light" })
        );
        expect(mockRouter.push).toHaveBeenCalledWith(
            ROUTES.KIOSK.HUB("mykiosk", { theme: "light" })
        );
        expect(mockRouter.push).toHaveBeenCalledWith(ROUTES.KIOSK.CREATE);
        expect(mockRouter.push).toHaveBeenCalledWith(ROUTES.EVENTS.CREATE);
        expect(mockRouter.push).toHaveBeenCalledWith(ROUTES.FUNDRAISING.CREATE);
    });

    it("applies and clears filters cleanly", () => {
        const { result } = renderHookWithProviders(() => useProductTab());

        act(() => {
            result.current.setInitialFilter({ name: "Chair", state: "Lagos" });
        });
        act(() => {
            result.current.handleSearchSubmit();
        });
        expect(useKioskStore.getState().selectedFilter.name).toBe("Chair");

        act(() => {
            result.current.handleClearFilters();
        });
        expect(useKioskStore.getState().selectedFilter.name).toBe("");
    });
});
