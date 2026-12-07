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

export function useServiceForm(editId?: string | null) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { userId: storeUserId } = useDetails((s) => s);
    const { image, updateImage, updateImagePreview, resetProductStore } =
        useProductStore((s) => s);

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState("");
    const [discount, setDiscount] = useState("");
    const [description, setDescription] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [website, setWebsite] = useState("");
    const [isOnline, setIsOnline] = useState(false);
    const [location, setLocation] = useState<MapLocationValue>({
        state: "",
        locationDetails: "",
        latlng: "",
        placeIds: "",
    });
    const [hasFixedPrice, setHasFixedPrice] = useState(true);
    const [existingImages, setExistingImages] = useState<string[]>([]);

    const { data: rawCategories } = useQuery({
        queryKey: kioskQueryKeys.serviceCategories(),
        queryFn: kioskApi.getServiceCategories,
    });

    const categoryOptions = useMemo(
        () => toCategoryOptions(normalizeCategoryList(rawCategories)),
        [rawCategories]
    );

    const stateOptions = useMemo(
        () => NIGERIAN_STATES.map((st) => ({ value: st, label: st })),
        []
    );

    const { data: existingService, isLoading: loadingEdit } = useQuery({
        queryKey: kioskQueryKeys.serviceDetail(editId || ""),
        queryFn: () => kioskApi.getServiceById(editId || ""),
        enabled: Boolean(editId),
    });

    useEffect(() => {
        if (!editId) {
            updateImage([]);
            return;
        }
        if (!existingService) return;
        setName(existingService.name || "");
        setCategory(existingService.category || existingService.service?.category || "");
        setPrice(existingService.price ? String(existingService.price) : "");
        setDiscount(existingService.discount ? String(existingService.discount) : "");
        setDescription(existingService.description || "");
        setPhone(existingService.phone || "");
        setEmail(existingService.email || "");
        setWebsite(
            existingService.website ||
                existingService.socialMediaHandles?.[0]?.details ||
                ""
        );
        setIsOnline(Boolean(existingService.isOnline));
        setLocation({
            state: existingService.state || existingService.location?.state || "",
            locationDetails:
                existingService.location?.locationDetails ||
                existingService.address ||
                existingService.location?.address ||
                "",
            address:
                existingService.address ||
                existingService.location?.locationDetails ||
                existingService.location?.address ||
                "",
            latlng: existingService.location?.latlng || "",
            placeIds: existingService.location?.placeIds || "",
        });
        setHasFixedPrice(existingService.hasFixedPrice ?? true);
        setExistingImages(existingService.images || []);
        updateImage([]);
        updateImagePreview(existingService.images || []);
    }, [editId, existingService, updateImage, updateImagePreview]);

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
            kioskApi.saveService(payload, editId),
        onSuccess: () => {
            toaster.create({
                title: editId ? "Service updated" : "Service created",
                type: "success",
                closable: true,
            });
            resetProductStore();
            queryClient.invalidateQueries({ queryKey: ["services"] });
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-services"] });
            queryClient.invalidateQueries({ queryKey: ["all-kiosk-services"] });
            if (editId) {
                queryClient.invalidateQueries({
                    queryKey: kioskQueryKeys.serviceDetail(editId),
                });
                queryClient.invalidateQueries({
                    queryKey: [`kiosk-service-detail-${editId}`],
                });
            }
            router.push(ROUTES.KIOSK.HUB("myservice"));
        },
        onError: () => {
            toaster.create({
                title: "Failed to save service",
                type: "error",
                closable: true,
            });
        },
    });

    const handleSubmit = async () => {
        if (!name.trim() || !price || !category) {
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
        let uploadedUrls: string[] = [...existingImages];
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
        const servicePayload = {
            name: name.trim(),
            category,
            price: Number(price),
            discount: Number(discount) || 0,
            description: description.trim(),
            phone: phone.trim(),
            email: email.trim(),
            website: website.trim(),
            hasFixedPrice,
            isOnline,
            openingHours: existingService?.openingHours || [],
            socialMediaHandles: existingService?.socialMediaHandles || [],
            state: location.state || "",
            address: location.locationDetails || "",
            images: uploadedUrls,
            location: {
                address: location.locationDetails || "",
                locationDetails: location.locationDetails || "",
                state: location.state || "",
                latlng: location.latlng || "",
                placeIds: location.placeIds || "",
                toBeAnnounced: isOnline,
            },
        };
        saveMutation.mutate(
            editId ? servicePayload : { ...servicePayload, vendorID: userId }
        );
    };

    return {
        image,
        updateImage,
        existingImages,
        setExistingImages,
        name,
        setName,
        category,
        setCategory,
        price,
        setPrice,
        discount,
        setDiscount,
        description,
        setDescription,
        phone,
        setPhone,
        email,
        setEmail,
        website,
        setWebsite,
        isOnline,
        setIsOnline,
        location,
        setLocation,
        hasFixedPrice,
        setHasFixedPrice,
        categoryOptions,
        stateOptions,
        loadingEdit,
        isSubmitting: uploadImagesMutation.isPending || saveMutation.isPending,
        handleSubmit,
        handleBack: () => router.back(),
    };
}
