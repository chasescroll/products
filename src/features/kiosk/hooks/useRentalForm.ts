"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { toaster } from "@/components/ui/toaster";
import { ROUTES } from "@/constants/urls";
import useProductStore from "@/store/useProductStore";
import { useDetails } from "@/store/useUserDetails";
import { NIGERIAN_STATES } from "@/utils/nigerianStates";
import { kioskApi } from "../api/kioskApi";
import { kioskQueryKeys } from "../api/queryKeys";
import { normalizeCategoryList, toCategoryOptions } from "../utils";
import type { MapLocationValue } from "../components/mapLocationPicker";

export const RENTAL_FREQUENCY_OPTIONS = [
    { value: "HOURLY", label: "Hourly" },
    { value: "DAILY", label: "Daily" },
    { value: "BOTH", label: "Both (Hourly & Daily)" },
];

export function useRentalForm(editId?: string | null) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { userId: storeUserId } = useDetails((s) => s);
    const {
        rentaldata,
        image,
        updateRental,
        updateImage,
        updateImagePreview,
        resetProductStore,
    } = useProductStore((s) => s);

    const [quantity, setQuantity] = useState<string>("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [isNegotiable, setIsNegotiable] = useState(false);
    const [dailyPrice, setDailyPrice] = useState("");
    const [hourlyPrice, setHourlyPrice] = useState("");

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
        if (!editId) {
            resetProductStore();
            setQuantity("");
            setPhone("");
            setEmail("");
            setDailyPrice("");
            setHourlyPrice("");
            setIsNegotiable(false);
            return;
        }
        if (!existingRental) return;
        const loc = existingRental.location;
        const fallbackAddress =
            typeof existingRental.address === "string" ? existingRental.address : "";
        updateRental({
            name: existingRental.name || "",
            description: existingRental.description || "",
            category: existingRental.category || "",
            location: {
                state: loc?.state || existingRental.state || "",
                locationDetails:
                    loc?.locationDetails || loc?.address || fallbackAddress,
                latlng: loc?.latlng || "",
                placeIds: loc?.placeIds || "",
                toBeAnnounced: Boolean(loc?.toBeAnnounced),
            },
            maximiumNumberOfDays: existingRental.maximiumNumberOfDays ?? "",
            price: existingRental.price ?? "",
            frequency: existingRental.frequency || "DAILY",
            images: existingRental.images || [],
        });
        setQuantity(
            existingRental.quantity !== undefined && existingRental.quantity !== null
                ? String(existingRental.quantity)
                : ""
        );
        setPhone(existingRental.phone || "");
        setEmail(existingRental.email || "");
        setDailyPrice(existingRental.dailyPrice ? String(existingRental.dailyPrice) : "");
        setHourlyPrice(existingRental.hourlyPrice ? String(existingRental.hourlyPrice) : "");
        setIsNegotiable(Boolean(existingRental.isNegotiable));
        updateImage([]);
        updateImagePreview(existingRental.images || []);
    }, [editId, existingRental, resetProductStore, updateRental, updateImage, updateImagePreview]);

    const uploadImagesMutation = useMutation({
        mutationFn: ({ userId, files }: { userId: string; files: File[] }) =>
            kioskApi.uploadImages(userId, files),
        onError: (error: AxiosError<{ message?: string }>) => {
            toaster.create({
                title: error?.response?.data?.message || "Failed to upload images",
                type: "error",
                closable: true,
            });
        },
    });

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
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-rentals"] });
            queryClient.invalidateQueries({ queryKey: ["all-kiosk-rentals"] });
            if (editId) {
                queryClient.invalidateQueries({
                    queryKey: kioskQueryKeys.rentalDetail(editId),
                });
                queryClient.invalidateQueries({
                    queryKey: [`kiosk-rental-detail-${editId}`],
                });
            }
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

    const handleLocationChange = (loc: MapLocationValue) => {
        updateRental({
            location: {
                ...rentaldata.location,
                ...loc,
            },
        });
    };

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
            storeUserId ||
            (typeof window !== "undefined" ? localStorage.getItem("user_id") || "" : "");
        let uploadedUrls: string[] = [...(rentaldata.images || [])];
        if (image.length > 0) {
            try {
                const results = await uploadImagesMutation.mutateAsync({
                    userId,
                    files: image,
                });
                uploadedUrls = [...uploadedUrls, ...results];
            } catch {
                return;
            }
        }
        const numericPrice = Number(rentaldata.price);
        const loc = rentaldata.location || {};
        const rentalPayload = {
            name: rentaldata.name.trim(),
            description: rentaldata.description.trim(),
            category: rentaldata.category,
            price: numericPrice,
            dailyPrice:
                rentaldata.frequency === "BOTH"
                    ? Number(dailyPrice) || numericPrice
                    : rentaldata.frequency === "DAILY"
                      ? numericPrice
                      : 0,
            hourlyPrice:
                rentaldata.frequency === "BOTH"
                    ? Number(hourlyPrice) || numericPrice
                    : rentaldata.frequency === "HOURLY"
                      ? numericPrice
                      : 0,
            frequency: rentaldata.frequency,
            maximiumNumberOfDays: Number(rentaldata.maximiumNumberOfDays) || 1,
            quantity: Number(quantity) || 1,
            isNegotiable,
            phone: phone.trim(),
            email: email.trim(),
            state: loc.state || "",
            address: loc.locationDetails || "",
            location: {
                address: loc.locationDetails || "",
                locationDetails: loc.locationDetails || "",
                state: loc.state || "",
                latlng: loc.latlng || "",
                placeIds: loc.placeIds || "",
                toBeAnnounced: false,
            },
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
        quantity,
        setQuantity,
        phone,
        setPhone,
        email,
        setEmail,
        isNegotiable,
        setIsNegotiable,
        dailyPrice,
        setDailyPrice,
        hourlyPrice,
        setHourlyPrice,
        categoryOptions,
        stateOptions,
        frequencyOptions: RENTAL_FREQUENCY_OPTIONS,
        loadingEdit,
        isSubmitting: uploadImagesMutation.isPending || saveMutation.isPending,
        handleLocationChange,
        handleSubmit,
        handleBack: () => router.back(),
    };
}
