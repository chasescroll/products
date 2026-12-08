"use client";
import React, { useState } from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star1 } from "iconsax-react";
import useCustomTheme from "@/hooks/useTheme";
import { useDetails } from "@/store/useUserDetails";
import { CustomButton, CustomInput } from "@/components/custom";
import { toaster } from "@/components/ui/toaster";
import { assetUrl } from "@/constants/urls";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { kioskApi } from "../api/kioskApi";
import { kioskQueryKeys } from "../api/queryKeys";

export type KioskReviewType = "PRODUCT" | "RENTAL" | "SERVICE";

export interface LeaveReviewTarget {
    typeId: string;
    reviewType: KioskReviewType;
    itemName: string;
    itemImage?: string;
    recordId?: string;
}

export interface LeaveReviewModalContentProps {
    target: LeaveReviewTarget;
    onClose: () => void;
    onSubmitted?: (recordId?: string) => void;
}

const RATING_LABELS: Record<number, string> = {
    1: "Poor",
    2: "Fair",
    3: "Good",
    4: "Very Good",
    5: "Excellent!",
};

const QUICK_TAGS: Record<KioskReviewType, string[]> = {
    SERVICE: ["Professional", "On time", "Great communication", "Highly recommend"],
    RENTAL: ["Clean & well-kept", "Smooth handover", "Great value", "Would rent again"],
    PRODUCT: ["Great quality", "Fast delivery", "As described", "Well packaged"],
};

export function LeaveReviewModalContent({
    target,
    onClose,
    onSubmitted,
}: LeaveReviewModalContentProps) {
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();
    const { userId } = useDetails((s) => s);
    const queryClient = useQueryClient();

    const [rating, setRating] = useState<number>(5);
    const [hoveredRating, setHoveredRating] = useState<number>(0);
    const [description, setDescription] = useState<string>("");

    const activeRating = hoveredRating || rating;
    const typeLabel =
        target.reviewType === "PRODUCT"
            ? "Product"
            : target.reviewType === "RENTAL"
              ? "Rental"
              : "Service";
    const imageSrc = target.itemImage ? assetUrl(target.itemImage) : "";

    const submitReview = useMutation({
        mutationFn: () =>
            kioskApi.createReview({
                userId:
                    userId ||
                    (typeof window !== "undefined"
                        ? localStorage.getItem("user_id") || ""
                        : ""),
                typeId: target.typeId,
                reviewType: target.reviewType,
                rating,
                description: description.trim(),
            }),
        onSuccess: () => {
            toaster.create({
                title: "Thank you for your review!",
                type: "success",
                closable: true,
            });
            queryClient.invalidateQueries({
                queryKey: kioskQueryKeys.reviews(target.typeId, target.reviewType),
            });
            onSubmitted?.(target.recordId || target.typeId);
            onClose();
        },
        onError: (err: any) => {
            toaster.create({
                title:
                    err?.response?.data?.message || "Could not submit review",
                type: "error",
                closable: true,
            });
        },
    });

    const handleQuickTag = (tag: string) => {
        setDescription((prev) => {
            const trimmed = prev.trim();
            if (!trimmed) return tag;
            if (trimmed.toLowerCase().includes(tag.toLowerCase())) return prev;
            return `${trimmed}. ${tag}`;
        });
    };

    const handleSubmit = () => {
        if (!target.typeId) {
            toaster.create({
                title: "Item reference is missing",
                type: "error",
                closable: true,
            });
            return;
        }
        if (!description.trim()) {
            toaster.create({
                title: "Please write a short review",
                type: "warning",
                closable: true,
            });
            return;
        }
        submitReview.mutate();
    };

    return (
        <Flex
            flexDir={"column"}
            w={"full"}
            gap={"5"}
            px={"5"}
            pb={"5"}
            pt={"1"}
        >
            {/* Item Summary Pill */}
            <Flex
                alignItems={"center"}
                gap={"3"}
                p={"3"}
                rounded={"16px"}
                bgColor={secondaryBackgroundColor}
                borderWidth={"1px"}
                borderColor={borderColor}
            >
                <Box
                    w={"52px"}
                    h={"52px"}
                    rounded={"12px"}
                    overflow={"hidden"}
                    bgColor={mainBackgroundColor}
                    flexShrink={0}
                >
                    {imageSrc ? (
                        <Image
                            src={imageSrc}
                            alt={target.itemName}
                            w={"full"}
                            h={"full"}
                            objectFit={"cover"}
                        />
                    ) : (
                        <Flex
                            w={"full"}
                            h={"full"}
                            alignItems={"center"}
                            justifyContent={"center"}
                            fontWeight={"700"}
                            fontSize={"16px"}
                            color={primaryColor}
                        >
                            {target.itemName.charAt(0).toUpperCase()}
                        </Flex>
                    )}
                </Box>
                <Flex flexDir={"column"} minW={"0"} flex={"1"}>
                    <Text
                        fontSize={"11px"}
                        fontWeight={"700"}
                        color={primaryColor}
                        textTransform={"uppercase"}
                        letterSpacing={"0.5px"}
                    >
                        {typeLabel}
                    </Text>
                    <Text
                        fontSize={"15px"}
                        fontWeight={"700"}
                        color={headerTextColor}
                        lineClamp={1}
                    >
                        {capitalizeFLetter(target.itemName)}
                    </Text>
                </Flex>
            </Flex>

            {/* Star Rating Selector */}
            <Flex
                flexDir={"column"}
                alignItems={"center"}
                gap={"2"}
                py={"2"}
            >
                <Text fontSize={"13px"} fontWeight={"600"} color={bodyTextColor}>
                    How was your experience?
                </Text>
                <Flex alignItems={"center"} gap={"2"}>
                    {[1, 2, 3, 4, 5].map((star) => {
                        const filled = star <= activeRating;
                        return (
                            <Box
                                key={star}
                                as={"button"}
                                aria-label={`Rate ${star} out of 5`}
                                cursor={"pointer"}
                                transition={"transform 0.12s ease"}
                                _hover={{ transform: "scale(1.12)" }}
                                onMouseEnter={() => setHoveredRating(star)}
                                onMouseLeave={() => setHoveredRating(0)}
                                onClick={() => setRating(star)}
                                p={"1"}
                            >
                                <Star1
                                    size={"34"}
                                    color={filled ? "#F59E0B" : "#CBD5E1"}
                                    variant={filled ? "Bold" : "Outline"}
                                />
                            </Box>
                        );
                    })}
                </Flex>
                <Text
                    fontSize={"13px"}
                    fontWeight={"700"}
                    color={"#D97706"}
                >
                    {RATING_LABELS[activeRating]} ({activeRating}/5)
                </Text>
            </Flex>

            {/* Quick-tap Tags */}
            <Flex flexDir={"column"} gap={"2"}>
                <Text fontSize={"12px"} fontWeight={"600"} color={bodyTextColor}>
                    Quick highlights
                </Text>
                <Flex gap={"2"} flexWrap={"wrap"}>
                    {QUICK_TAGS[target.reviewType].map((tag) => {
                        const selected = description
                            .toLowerCase()
                            .includes(tag.toLowerCase());
                        return (
                            <Flex
                                key={tag}
                                as={"button"}
                                onClick={() => handleQuickTag(tag)}
                                px={"3"}
                                py={"1.5"}
                                rounded={"full"}
                                fontSize={"12px"}
                                fontWeight={"600"}
                                borderWidth={"1px"}
                                borderColor={selected ? primaryColor : borderColor}
                                bgColor={
                                    selected
                                        ? secondaryBackgroundColor
                                        : mainBackgroundColor
                                }
                                color={selected ? primaryColor : headerTextColor}
                                cursor={"pointer"}
                                _hover={{ borderColor: primaryColor }}
                            >
                                {tag}
                            </Flex>
                        );
                    })}
                </Flex>
            </Flex>

            {/* Review Comment */}
            <CustomInput
                textarea
                label={"Your Review"}
                value={description}
                onValueChange={setDescription}
                placeholder={`Tell others what you liked about this ${typeLabel.toLowerCase()}...`}
                rows={4}
            />

            {/* Submit Actions */}
            <Flex gap={"3"} pt={"1"}>
                <CustomButton
                    text={"Cancel"}
                    width={"120px"}
                    height={"44px"}
                    borderRadius={"full"}
                    backgroundColor={"transparent"}
                    color={headerTextColor}
                    borderWidth={"1px"}
                    borderColor={borderColor}
                    fontSize={"13px"}
                    onClick={onClose}
                />
                <CustomButton
                    text={"Submit Review"}
                    flex={"1"}
                    height={"44px"}
                    borderRadius={"full"}
                    backgroundColor={primaryColor}
                    color={"white"}
                    fontSize={"13px"}
                    isLoading={submitReview.isPending}
                    disable={!description.trim()}
                    onClick={handleSubmit}
                />
            </Flex>
        </Flex>
    );
}

export default LeaveReviewModalContent;
