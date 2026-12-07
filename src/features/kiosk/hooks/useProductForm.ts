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

export function useProductForm(editId?: string | null) {
    const router = useRouter();
    const queryClient = useQueryClient();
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
    const [uploading, setUploading] = useState(false);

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
        if (!editId || !existingProduct) return;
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
            location: existingProduct.location || { state: "", locationDetails: "" },
        });
        updateImagePreview(existingProduct.images || []);
    }, [editId, existingProduct, updateProduct, updateImagePreview]);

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
            typeof window !== "undefined" ? localStorage.getItem("user_id") || "" : "";
        let uploadedUrls: string[] = [...(productdata.images || [])];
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
            images: uploadedUrls,
            color: productdata.color || [],
            size: productdata.size || [],
            state: productdata.location?.state || "",
            location: productdata.location,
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
        colorInput,
        setColorInput,
        sizeInput,
        setSizeInput,
        categoryOptions,
        stateOptions,
        loadingEdit,
        isSubmitting: uploading || saveMutation.isPending,
        addTag,
        removeTag,
        handleSubmit,
        handleBack: () => router.back(),
    };
}
