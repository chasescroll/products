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

export type RentalFormField =
    | "images"
    | "name"
    | "category"
    | "frequency"
    | "dailyPrice"
    | "hourlyPrice"
    | "maximiumNumberOfDays"
    | "quantity"
    | "location"
    | "phone"
    | "email"
    | "description";

export type RentalFormErrors = Partial<Record<RentalFormField, string>>;

const FIELD_ORDER: RentalFormField[] = [
    "images",
    "name",
    "category",
    "frequency",
    "dailyPrice",
    "hourlyPrice",
    "maximiumNumberOfDays",
    "quantity",
    "location",
    "phone",
    "email",
    "description",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    const [errors, setErrors] = useState<RentalFormErrors>({});

    const clearFieldError = (...fields: RentalFormField[]) => {
        setErrors((prev) => {
            let changed = false;
            const next = { ...prev };
            for (const f of fields) {
                if (next[f]) {
                    delete next[f];
                    changed = true;
                }
            }
            return changed ? next : prev;
        });
    };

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
        const resolvedDaily =
            existingRental.dailyPrice ||
            (existingRental.frequency !== "HOURLY" ? existingRental.price : 0);
        const resolvedHourly =
            existingRental.hourlyPrice ||
            (existingRental.frequency === "HOURLY" ? existingRental.price : 0);
        setDailyPrice(resolvedDaily ? String(resolvedDaily) : "");
        setHourlyPrice(resolvedHourly ? String(resolvedHourly) : "");
        setIsNegotiable(Boolean(existingRental.isNegotiable));
        setErrors({});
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
        clearFieldError("location");
    };

    const validateForm = (): RentalFormErrors => {
        const nextErrors: RentalFormErrors = {};
        const freq = rentaldata.frequency || "DAILY";

        if (image.length === 0 && (rentaldata.images || []).length === 0) {
            nextErrors.images = "Please upload at least one image";
        }
        if (!rentaldata.name.trim()) {
            nextErrors.name = "Rental name is required";
        }
        if (!rentaldata.category) {
            nextErrors.category = "Please select a category";
        }
        if (!freq) {
            nextErrors.frequency = "Please select a billing frequency";
        }
        if (
            (freq === "DAILY" || freq === "BOTH") &&
            !(Number(dailyPrice) > 0)
        ) {
            nextErrors.dailyPrice = "Daily price must be greater than 0";
        }
        if (
            (freq === "HOURLY" || freq === "BOTH") &&
            !(Number(hourlyPrice) > 0)
        ) {
            nextErrors.hourlyPrice = "Hourly price must be greater than 0";
        }
        if (
            rentaldata.maximiumNumberOfDays === "" ||
            rentaldata.maximiumNumberOfDays === null ||
            rentaldata.maximiumNumberOfDays === undefined
        ) {
            nextErrors.maximiumNumberOfDays = "Max rental days is required";
        } else if (Number(rentaldata.maximiumNumberOfDays) < 1) {
            nextErrors.maximiumNumberOfDays =
                "Max rental days must be at least 1";
        }
        if (quantity !== "" && Number(quantity) < 1) {
            nextErrors.quantity = "Quantity must be at least 1";
        }
        const loc = rentaldata.location || {};
        if (!loc.locationDetails?.trim() && !loc.state?.trim()) {
            nextErrors.location = "Please select a rental location";
        }
        if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
            nextErrors.email = "Please enter a valid email address";
        }
        if (!rentaldata.description.trim()) {
            nextErrors.description = "Please enter a description";
        }

        return nextErrors;
    };

    const scrollToFirstError = (nextErrors: RentalFormErrors) => {
        if (typeof document === "undefined") return;
        const firstField = FIELD_ORDER.find((field) => Boolean(nextErrors[field]));
        if (!firstField) return;
        const el = document.querySelector(`[data-field="${firstField}"]`);
        if (el && typeof el.scrollIntoView === "function") {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    };

    const handleSubmit = async () => {
        const nextErrors = validateForm();
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            scrollToFirstError(nextErrors);
            return;
        }
        setErrors({});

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
        const freq = rentaldata.frequency || "DAILY";
        const resolvedDailyPrice =
            freq === "DAILY" || freq === "BOTH" ? Number(dailyPrice) || 0 : 0;
        const resolvedHourlyPrice =
            freq === "HOURLY" || freq === "BOTH" ? Number(hourlyPrice) || 0 : 0;
        const loc = rentaldata.location || {};
        const rentalPayload = {
            name: rentaldata.name.trim(),
            description: rentaldata.description.trim(),
            category: rentaldata.category,
            dailyPrice: resolvedDailyPrice,
            hourlyPrice: resolvedHourlyPrice,
            frequency: freq,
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
        errors,
        clearFieldError,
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
