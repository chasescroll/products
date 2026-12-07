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

export function useServiceForm(editId?: string | null) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { image, updateImage, updateImagePreview, resetProductStore } =
        useProductStore((s) => s);

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [website, setWebsite] = useState("");
    const [stateName, setStateName] = useState("");
    const [locationDetails, setLocationDetails] = useState("");
    const [hasFixedPrice, setHasFixedPrice] = useState(true);
    const [existingImages, setExistingImages] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);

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
        if (!editId || !existingService) return;
        setName(existingService.name || "");
        setCategory(existingService.category || "");
        setPrice(existingService.price ? String(existingService.price) : "");
        setDescription(existingService.description || "");
        setPhone(existingService.phone || "");
        setEmail(existingService.email || "");
        setWebsite(existingService.socialMediaHandles?.[0]?.details || "");
        setStateName(existingService.location?.state || "");
        setLocationDetails(existingService.location?.locationDetails || "");
        setHasFixedPrice(existingService.hasFixedPrice ?? true);
        setExistingImages(existingService.images || []);
        updateImagePreview(existingService.images || []);
    }, [editId, existingService, updateImagePreview]);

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
            typeof window !== "undefined" ? localStorage.getItem("user_id") || "" : "";
        let uploadedUrls: string[] = [...existingImages];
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
        const servicePayload = {
            name: name.trim(),
            category,
            price: Number(price),
            description: description.trim(),
            phone: phone.trim(),
            email: email.trim(),
            website: website.trim(),
            hasFixedPrice,
            isOnline: false,
            state: stateName,
            address: locationDetails.trim(),
            images: uploadedUrls,
            location: {
                state: stateName,
                locationDetails: locationDetails.trim(),
            },
        };
        saveMutation.mutate(
            editId ? servicePayload : { ...servicePayload, vendorID: userId }
        );
    };

    return {
        image,
        updateImage,
        name,
        setName,
        category,
        setCategory,
        price,
        setPrice,
        description,
        setDescription,
        phone,
        setPhone,
        email,
        setEmail,
        website,
        setWebsite,
        stateName,
        setStateName,
        locationDetails,
        setLocationDetails,
        hasFixedPrice,
        setHasFixedPrice,
        categoryOptions,
        stateOptions,
        loadingEdit,
        isSubmitting: uploading || saveMutation.isPending,
        handleSubmit,
        handleBack: () => router.back(),
    };
}
