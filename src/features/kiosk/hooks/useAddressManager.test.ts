import { describe, expect, it, vi } from "vitest";
import { act, waitFor } from "@testing-library/react";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { mockAddressList } from "@/test/fixtures/kioskFixtures";
import { useAddressManager } from "./useAddressManager";

vi.mock("@/components/ui/toaster", () => ({
    toaster: { create: vi.fn() },
}));

describe("useAddressManager", () => {
    it("loads saved addresses for the user", async () => {
        const { result } = renderHookWithProviders(() =>
            useAddressManager({ userId: "user-1" })
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.addresses).toEqual(mockAddressList);
        expect(result.current.stateOptions.length).toBeGreaterThan(30);
    });

    it("validates required fields and saves a new address", async () => {
        const onSelectAddress = vi.fn();
        const { result } = renderHookWithProviders(() =>
            useAddressManager({ userId: "user-1", onSelectAddress })
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        act(() => {
            result.current.setShowForm(true);
            result.current.setStateName("Lagos");
            result.current.setLocationDetails("22 Admiralty Way");
            result.current.setPhone("08099998888");
        });

        act(() => {
            result.current.handleSaveAddress();
        });

        await waitFor(() => expect(result.current.showForm).toBe(false));
        expect(onSelectAddress).toHaveBeenCalledWith(
            expect.objectContaining({ id: "addr-new" })
        );
    });

    it("clears selectedAddressId when the selected address is deleted", async () => {
        const onSelectAddress = vi.fn();
        const { result } = renderHookWithProviders(() =>
            useAddressManager({
                userId: "user-1",
                selectedAddressId: "addr-1",
                onSelectAddress,
            })
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        act(() => {
            result.current.handleDeleteAddress("addr-1");
        });

        await waitFor(() => expect(onSelectAddress).toHaveBeenCalledWith(null));
    });
});
