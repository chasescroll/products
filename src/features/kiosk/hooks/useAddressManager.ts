"use client";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toaster } from "@/components/ui/toaster";
import { NIGERIAN_STATES } from "@/utils/nigerianStates";
import { useDetails } from "@/store/useUserDetails";
import type { IAddress } from "@/types/product";
import { kioskApi } from "../api/kioskApi";
import { kioskQueryKeys } from "../api/queryKeys";

export interface UseAddressManagerParams {
    userId?: string;
    selectedAddressId?: string;
    onSelectAddress?: (address: IAddress | null) => void;
}

export function useAddressManager({
    userId: propUserId,
    selectedAddressId,
    onSelectAddress,
}: UseAddressManagerParams) {
    const storeUserId = useDetails((s) => s.userId);
    const userId = propUserId || storeUserId || "";
    const queryClient = useQueryClient();
    const [showForm, setShowForm] = useState(false);
    const [stateName, setStateName] = useState("");
    const [lga, setLga] = useState("");
    const [phone, setPhone] = useState("");
    const [landmark, setLandmark] = useState("");
    const [locationDetails, setLocationDetails] = useState("");

    const queryKey = kioskQueryKeys.addresses(userId);

    const { data: addresses = [], isLoading } = useQuery({
        queryKey,
        queryFn: () => kioskApi.getAddresses(userId),
        enabled: Boolean(userId),
    });

    const stateOptions = useMemo(
        () => NIGERIAN_STATES.map((st) => ({ value: st, label: st })),
        []
    );

    const resetForm = () => {
        setStateName("");
        setLga("");
        setPhone("");
        setLandmark("");
        setLocationDetails("");
    };

    const createMutation = useMutation({
        mutationFn: () =>
            kioskApi.createAddress({
                userId,
                state: stateName,
                lga: lga.trim(),
                phone: phone.trim(),
                landmark: landmark.trim(),
                isDefault: addresses.length === 0,
                location: { locationDetails: locationDetails.trim() },
            }),
        onSuccess: (created) => {
            toaster.create({
                title: "Address saved",
                type: "success",
                closable: true,
            });
            resetForm();
            setShowForm(false);
            queryClient.invalidateQueries({ queryKey });
            if (created?.id && onSelectAddress) {
                onSelectAddress(created as IAddress);
            }
        },
        onError: () => {
            toaster.create({
                title: "Failed to save address",
                type: "error",
                closable: true,
            });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => kioskApi.deleteAddress(id),
        onSuccess: (_data, deletedId) => {
            toaster.create({
                title: "Address removed",
                type: "info",
                closable: true,
            });
            if (selectedAddressId === deletedId && onSelectAddress) {
                onSelectAddress(null);
            }
            queryClient.invalidateQueries({ queryKey });
        },
        onError: () => {
            toaster.create({
                title: "Failed to remove address",
                type: "error",
                closable: true,
            });
        },
    });

    const handleSaveAddress = () => {
        if (!stateName || !locationDetails.trim() || !phone.trim()) {
            toaster.create({
                title: "State, street address, and phone are required",
                type: "warning",
                closable: true,
            });
            return;
        }
        createMutation.mutate();
    };

    return {
        addresses,
        isLoading,
        showForm,
        setShowForm,
        stateName,
        setStateName,
        lga,
        setLga,
        phone,
        setPhone,
        landmark,
        setLandmark,
        locationDetails,
        setLocationDetails,
        stateOptions,
        isSaving: createMutation.isPending,
        isDeleting: deleteMutation.isPending,
        handleSaveAddress,
        handleDeleteAddress: (id: string) => deleteMutation.mutate(id),
    };
}
