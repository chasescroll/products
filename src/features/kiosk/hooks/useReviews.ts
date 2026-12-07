"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toaster } from "@/components/ui/toaster";
import { useDetails } from "@/store/useUserDetails";
import { kioskApi } from "../api/kioskApi";
import { kioskQueryKeys } from "../api/queryKeys";

export interface UseReviewsParams {
    typeId: string;
    reviewType: "PRODUCT" | "RENTAL" | "SERVICE";
}

export function useReviews({ typeId, reviewType }: UseReviewsParams) {
    const queryClient = useQueryClient();
    const { userId } = useDetails((s) => s);
    const [rating, setRating] = useState<number>(5);
    const [description, setDescription] = useState<string>("");

    const queryKey = kioskQueryKeys.reviews(typeId, reviewType);

    const { data: reviews = [], isLoading } = useQuery({
        queryKey,
        queryFn: () => kioskApi.getReviews(typeId),
        enabled: Boolean(typeId),
    });

    const createReviewMutation = useMutation({
        mutationFn: () =>
            kioskApi.createReview({
                userId:
                    userId ||
                    (typeof window !== "undefined"
                        ? localStorage.getItem("user_id") || ""
                        : ""),
                typeId,
                reviewType,
                rating,
                description: description.trim(),
            }),
        onSuccess: () => {
            setDescription("");
            setRating(5);
            toaster.create({
                title: "Review submitted",
                type: "success",
                closable: true,
            });
            queryClient.invalidateQueries({ queryKey });
        },
        onError: () => {
            toaster.create({
                title: "Could not submit review",
                type: "error",
                closable: true,
            });
        },
    });

    const handleSubmit = () => {
        if (!description.trim()) {
            toaster.create({
                title: "Please write a review comment",
                type: "warning",
                closable: true,
            });
            return;
        }
        createReviewMutation.mutate();
    };

    return {
        reviews,
        isLoading,
        rating,
        setRating,
        description,
        setDescription,
        isSubmitting: createReviewMutation.isPending,
        handleSubmit,
    };
}
