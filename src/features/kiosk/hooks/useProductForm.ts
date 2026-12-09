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

export const DEFAULT_PRODUCT_COLORS: Array<{ label: string; color: string }> = [
    { label: "Black", color: "#000000" },
    { label: "White", color: "#FFFFFF" },
    { label: "Red", color: "#EF4444" },
    { label: "Blue", color: "#3B82F6" },
    { label: "Green", color: "#22C55E" },
    { label: "Yellow", color: "#EAB308" },
    { label: "Orange", color: "#F97316" },
    { label: "Purple", color: "#A855F7" },
    { label: "Pink", color: "#EC4899" },
    { label: "Brown", color: "#92400E" },
    { label: "Gray", color: "#6B7280" },
    { label: "Gold", color: "#D4AF37" },
];

export const DEFAULT_PRODUCT_SIZES: string[] = [
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "One Size",
];

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export type ProductFormField =
    | "images"
    | "name"
    | "category"
    | "price"
    | "quantity"
    | "location"
    | "phone"
    | "email"
    | "discountPrice"
    | "description";

export type ProductFormErrors = Partial<Record<ProductFormField, string>>;

const PRODUCT_FIELD_ORDER: ProductFormField[] = [
    "images",
    "name",
    "category",
    "price",
    "quantity",
    "location",
    "phone",
    "email",
    "discountPrice",
    "description",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    const [colorCode, setColorCode] = useState("#5D70F9");
    const [colorWarning, setColorWarning] = useState("");
    const [sizeInput, setSizeInput] = useState("");
    const [sizeWarning, setSizeWarning] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [errors, setErrors] = useState<ProductFormErrors>({});

    const clearFieldError = (...fields: ProductFormField[]) => {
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
            quantity:
                existingProduct.quantity !== undefined &&
                existingProduct.quantity !== null
                    ? String(existingProduct.quantity)
                    : "",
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
        clearFieldError("location");
    };

    const toggleDefaultColor = (preset: { label: string; color: string }) => {
        setColorWarning("");
        const colors = useProductStore.getState().productdata.color || [];
        const exists = colors.some(
            (c) => c.label.toLowerCase() === preset.label.toLowerCase()
        );
        if (exists) {
            updateProduct({
                color: colors.filter(
                    (c) => c.label.toLowerCase() !== preset.label.toLowerCase()
                ),
            });
        } else {
            updateProduct({
                color: [...colors, { label: preset.label, color: preset.color }],
            });
        }
    };

    const toggleDefaultSize = (presetSize: string) => {
        setSizeWarning("");
        const sizes = useProductStore.getState().productdata.size || [];
        const exists = sizes.some(
            (s) => s.toLowerCase() === presetSize.toLowerCase()
        );
        if (exists) {
            updateProduct({
                size: sizes.filter(
                    (s) => s.toLowerCase() !== presetSize.toLowerCase()
                ),
            });
        } else {
            updateProduct({
                size: [...sizes, presetSize],
            });
        }
    };

    const addTag = (
        field: "color" | "size",
        value: string,
        customColorHex?: string
    ) => {
        const trimmed = value.trim();
        if (!trimmed) return;
        const latest = useProductStore.getState().productdata;
        if (field === "color") {
            const normalized = trimmed.toLowerCase();
            const colors = latest.color || [];
            const inDefaults = DEFAULT_PRODUCT_COLORS.some(
                (c) => c.label.toLowerCase() === normalized
            );
            const inSelected = colors.some(
                (c) => c.label.toLowerCase() === normalized
            );
            if (inDefaults || inSelected) {
                const msg = inSelected
                    ? `"${trimmed}" is already selected.`
                    : `"${trimmed}" already exists in default colors — tap it above to select.`;
                setColorWarning(msg);
                toaster.create({
                    title: msg,
                    type: "warning",
                    closable: true,
                });
                return;
            }
            const hex = (customColorHex || colorCode || "#5D70F9").trim();
            if (!HEX_COLOR_REGEX.test(hex)) {
                const msg = "Please select a valid color hex code (e.g. #5D70F9).";
                setColorWarning(msg);
                toaster.create({
                    title: msg,
                    type: "warning",
                    closable: true,
                });
                return;
            }
            setColorWarning("");
            updateProduct({
                color: [...colors, { label: trimmed, color: hex.toUpperCase() }],
            });
            setColorInput("");
        } else {
            const normalized = trimmed.toLowerCase();
            const sizes = latest.size || [];
            const inSelected = sizes.some(
                (s) => s.toLowerCase() === normalized
            );
            const inDefaults = DEFAULT_PRODUCT_SIZES.some(
                (s) => s.toLowerCase() === normalized
            );
            if (inSelected || inDefaults) {
                const msg = inSelected
                    ? `Size "${trimmed}" is already selected.`
                    : `Size "${trimmed}" already exists in default sizes — tap it above to select.`;
                setSizeWarning(msg);
                toaster.create({
                    title: msg,
                    type: "warning",
                    closable: true,
                });
                return;
            }
            setSizeWarning("");
            updateProduct({ size: [...sizes, trimmed] });
            setSizeInput("");
        }
    };

    const removeTag = (field: "color" | "size", value: string) => {
        const latest = useProductStore.getState().productdata;
        if (field === "color") {
            updateProduct({
                color: (latest.color || []).filter((c) => c.label !== value),
            });
        } else {
            updateProduct({
                size: (latest.size || []).filter((item) => item !== value),
            });
        }
    };

    const validateForm = (): ProductFormErrors => {
        const nextErrors: ProductFormErrors = {};
        if (image.length === 0 && (productdata.images || []).length === 0) {
            nextErrors.images = "Please upload at least one product image";
        }
        if (!productdata.name.trim()) {
            nextErrors.name = "Product name is required";
        }
        if (!productdata.category) {
            nextErrors.category = "Please select a category";
        }
        if (!(Number(productdata.price) > 0)) {
            nextErrors.price = "Price must be greater than 0";
        }
        if (
            productdata.quantity === "" ||
            productdata.quantity === null ||
            productdata.quantity === undefined
        ) {
            nextErrors.quantity = "Stock quantity is required";
        } else if (Number(productdata.quantity) < 1) {
            nextErrors.quantity = "Stock quantity must be at least 1";
        }
        const loc = productdata.location || {};
        if (!loc.locationDetails?.trim() && !loc.state?.trim()) {
            nextErrors.location = "Please select a pickup / store location";
        }
        if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
            nextErrors.email = "Please enter a valid email address";
        }
        if (productdata.hasDiscount) {
            const disc = Number(productdata.discountPrice);
            if (!(disc > 0)) {
                nextErrors.discountPrice = "Discount price must be greater than 0";
            } else if (disc >= Number(productdata.price)) {
                nextErrors.discountPrice =
                    "Discount price must be less than the regular price";
            }
        }
        if (!productdata.description.trim()) {
            nextErrors.description = "Please enter a product description";
        }
        return nextErrors;
    };

    const scrollToFirstError = (nextErrors: ProductFormErrors) => {
        if (typeof document === "undefined") return;
        const firstField = PRODUCT_FIELD_ORDER.find((field) =>
            Boolean(nextErrors[field])
        );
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
        colorCode,
        setColorCode,
        colorWarning,
        setColorWarning,
        sizeInput,
        setSizeInput,
        sizeWarning,
        setSizeWarning,
        defaultColors: DEFAULT_PRODUCT_COLORS,
        defaultSizes: DEFAULT_PRODUCT_SIZES,
        toggleDefaultColor,
        toggleDefaultSize,
        errors,
        clearFieldError,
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
