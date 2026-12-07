"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toaster } from "@/components/ui/toaster";
import { ROUTES } from "@/constants/urls";
import useProductStore from "@/store/useProductStore";
import { NIGERIAN_STATES } from "@/utils/nigerianStates";
import { kioskApi } from "../api/kioskApi";
import { kioskQueryKeys } from "../api/queryKeys";
import { normalizeCategoryList, toCategoryOptions } from "../utils";

export const RENTAL_FREQUENCY_OPTIONS = [
    { value: "HOURLY", label: "Hourly" },
    { value: "DAILY", label: "Daily" },
];

export function useRentalForm(editId?: string | null) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const {
        rentaldata,
        image,
        updateRental,
        updateImage,
        updateImagePreview,
        resetProductStore,
    } = useProductStore((s) => s);

    const [uploading, setUploading] = useState(false);

    const { data: rawCategories } = useQuery({
        queryKey: kioskQueryKeys.rentalCategories(),
        queryFn: kioskApi.getRentalCategories,
    });

    const categoryOptions = useMemo(
        () => toCategoryOptions(normalizeCategoryList(rawCategories)),
        [rawCategories]
    );

    const stateOptions = useMemo(
        () => NIGERIAN_STATES.map((st) => ({ value: st, label: st })),
        []
    );

    const { data: existingRental, isLoading: loadingEdit } = useQuery({
        queryKey: kioskQueryKeys.rentalDetail(editId || ""),
        queryFn: () => kioskApi.getRentalById(editId || ""),
        enabled: Boolean(editId),
    });

    useEffect(() => {
        if (!editId || !existingRental) return;
        updateRental({
            name: existingRental.name || "",
            description: existingRental.description || "",
            category: existingRental.category || "",
            location: existingRental.location || { state: "", locationDetails: "" },
            maximiumNumberOfDays: existingRental.maximiumNumberOfDays ?? 1,
            price: existingRental.price ?? "",
            frequency: existingRental.frequency || "DAILY",
            images: existingRental.images || [],
        });
        updateImagePreview(existingRental.images || []);
    }, [editId, existingRental, updateRental, updateImagePreview]);

    const saveMutation = useMutation({
        mutationFn: (payload: Record<string, unknown>) =>
            kioskApi.saveRental(payload, editId),
        onSuccess: () => {
            toaster.create({
                title: editId ? "Rental updated" : "Rental created",
                type: "success",
                closable: true,
            });
            resetProductStore();
            queryClient.invalidateQueries({ queryKey: ["rentals"] });
            router.push(ROUTES.KIOSK.HUB("myrental"));
        },
        onError: () => {
            toaster.create({
                title: "Failed to save rental",
                type: "error",
                closable: true,
            });
        },
    });

    const handleSubmit = async () => {
        if (!rentaldata.name.trim() || !rentaldata.price || !rentaldata.category) {
            toaster.create({
                title: "Name, price, and category are required",
                type: "warning",
                closable: true,
            });
            return;
        }
        const userId =
            typeof window !== "undefined" ? localStorage.getItem("user_id") || "" : "";
        let uploadedUrls: string[] = [...(rentaldata.images || [])];
        if (image.length > 0) {
            setUploading(true);
            try {
                const results = await Promise.all(
                    image.map((file) => kioskApi.uploadImage(userId, file))
                );
                uploadedUrls = [
                    ...uploadedUrls,
                    ...results.filter((u): u is string => Boolean(u)),
                ];
            } finally {
                setUploading(false);
            }
        }
        const numericPrice = Number(rentaldata.price);
        const rentalPayload = {
            name: rentaldata.name.trim(),
            description: rentaldata.description.trim(),
            category: rentaldata.category,
            price: numericPrice,
            dailyPrice: rentaldata.frequency === "DAILY" ? numericPrice : 0,
            hourlyPrice: rentaldata.frequency === "HOURLY" ? numericPrice : 0,
            frequency: rentaldata.frequency,
            maximiumNumberOfDays: Number(rentaldata.maximiumNumberOfDays) || 1,
            state: rentaldata.location?.state || "",
            address: rentaldata.location?.locationDetails || "",
            location: rentaldata.location,
            images: uploadedUrls,
        };
        saveMutation.mutate(
            editId ? rentalPayload : { ...rentalPayload, userId }
        );
    };

    return {
        rentaldata,
        image,
        updateRental,
        updateImage,
        categoryOptions,
        stateOptions,
        frequencyOptions: RENTAL_FREQUENCY_OPTIONS,
        loadingEdit,
        isSubmitting: uploading || saveMutation.isPending,
        handleSubmit,
        handleBack: () => router.back(),
    };
}
