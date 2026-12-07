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

export function useProductForm(editId?: string | null) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { userId: storeUserId } = useDetails((s) => s);
    const {
        productdata,
        image,
        updateProduct,
        updateImage,
        updateImagePreview,
        resetProductStore,
    } = useProductStore((s) => s);

    const [colorInput, setColorInput] = useState("");
    const [sizeInput, setSizeInput] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    const { data: rawCategories } = useQuery({
        queryKey: kioskQueryKeys.productCategories(),
        queryFn: kioskApi.getProductCategories,
    });

    const categoryOptions = useMemo(
        () => toCategoryOptions(normalizeCategoryList(rawCategories)),
        [rawCategories]
    );

    const stateOptions = useMemo(
        () => NIGERIAN_STATES.map((st) => ({ value: st, label: st })),
        []
    );

    const { data: existingProduct, isLoading: loadingEdit } = useQuery({
        queryKey: kioskQueryKeys.productDetail(editId || ""),
        queryFn: () => kioskApi.getProductById(editId || ""),
        enabled: Boolean(editId),
    });

    useEffect(() => {
        if (!editId) {
            resetProductStore();
            setPhone("");
            setEmail("");
            return;
        }
        if (!existingProduct) return;
        const loc = existingProduct.location;
        updateProduct({
            name: existingProduct.name || "",
            description: existingProduct.description || "",
            images: existingProduct.images || [],
            price: existingProduct.price ?? "",
            category: existingProduct.category || "",
            quantity: existingProduct.quantity ?? 1,
            hasDiscount: Boolean(existingProduct.hasDiscount),
            discountPrice: existingProduct.discountPrice ?? "",
            color: existingProduct.color || [],
            size: existingProduct.size || [],
            location: {
                state: loc?.state || existingProduct.state || "",
                locationDetails: loc?.locationDetails || loc?.address || "",
                latlng: loc?.latlng || "",
                placeIds: loc?.placeIds || "",
                toBeAnnounced: Boolean(loc?.toBeAnnounced),
            },
        });
        setPhone(existingProduct.phone || "");
        setEmail(existingProduct.email || "");
        updateImage([]);
        updateImagePreview(existingProduct.images || []);
    }, [editId, existingProduct, resetProductStore, updateProduct, updateImage, updateImagePreview]);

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
            kioskApi.saveProduct(payload, editId),
        onSuccess: () => {
            toaster.create({
                title: editId ? "Product updated" : "Product created",
                type: "success",
                closable: true,
            });
            resetProductStore();
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-products"] });
            queryClient.invalidateQueries({ queryKey: ["all-kiosk-products"] });
            if (editId) {
                queryClient.invalidateQueries({
                    queryKey: kioskQueryKeys.productDetail(editId),
                });
                queryClient.invalidateQueries({
                    queryKey: [`kiosk-product-detail-${editId}`],
                });
            }
            router.push(ROUTES.KIOSK.HUB("mykiosk"));
        },
        onError: () => {
            toaster.create({
                title: "Failed to save product",
                type: "error",
                closable: true,
            });
        },
    });

    const handleLocationChange = (loc: MapLocationValue) => {
        updateProduct({
            location: {
                ...productdata.location,
                ...loc,
            },
        });
    };

    const addTag = (field: "color" | "size", value: string) => {
        const trimmed = value.trim();
        if (!trimmed) return;
        if (field === "color") {
            const colors = productdata.color || [];
            if (!colors.some((c) => c.label.toLowerCase() === trimmed.toLowerCase())) {
                updateProduct({
                    color: [...colors, { label: trimmed, color: trimmed }],
                });
            }
            setColorInput("");
        } else {
            const sizes = productdata.size || [];
            if (!sizes.includes(trimmed)) {
                updateProduct({ size: [...sizes, trimmed] });
            }
            setSizeInput("");
        }
    };

    const removeTag = (field: "color" | "size", value: string) => {
        if (field === "color") {
            updateProduct({
                color: (productdata.color || []).filter((c) => c.label !== value),
            });
        } else {
            updateProduct({
                size: (productdata.size || []).filter((item) => item !== value),
            });
        }
    };

    const handleSubmit = async () => {
        if (!productdata.name.trim() || !productdata.price || !productdata.category) {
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
        let uploadedUrls: string[] = [...(productdata.images || [])];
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
        const loc = productdata.location || {};
        const commonPayload = {
            name: productdata.name.trim(),
            description: productdata.description.trim(),
            category: productdata.category,
            price: Number(productdata.price),
            quantity: Number(productdata.quantity) || 1,
            hasDiscount: Boolean(productdata.hasDiscount),
            discountPrice: productdata.hasDiscount
                ? Number(productdata.discountPrice) || 0
                : 0,
            phone: phone.trim(),
            email: email.trim(),
            images: uploadedUrls,
            color: productdata.color || [],
            size: productdata.size || [],
            state: loc.state || "",
            location: {
                address: loc.locationDetails || "",
                locationDetails: loc.locationDetails || "",
                state: loc.state || "",
                latlng: loc.latlng || "",
                placeIds: loc.placeIds || "",
                toBeAnnounced: false,
            },
        };
        saveMutation.mutate(
            editId
                ? { ...commonPayload, published: true }
                : { ...commonPayload, creatorID: userId, publish: true }
        );
    };

    return {
        productdata,
        image,
        updateProduct,
        updateImage,
        phone,
        setPhone,
        email,
        setEmail,
        colorInput,
        setColorInput,
        sizeInput,
        setSizeInput,
        categoryOptions,
        stateOptions,
        loadingEdit,
        isSubmitting: uploadImagesMutation.isPending || saveMutation.isPending,
        handleLocationChange,
        addTag,
        removeTag,
        handleSubmit,
        handleBack: () => router.back(),
    };
}
