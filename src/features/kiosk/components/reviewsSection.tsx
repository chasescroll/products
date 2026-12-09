"use client";
import React from "react";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import { Star1 } from "iconsax-react";
import moment from "moment";
import useCustomTheme from "@/hooks/useTheme";
import { CustomButton, CustomInput } from "@/components/custom";
import { useReviews } from "../hooks/useReviews";

export interface ReviewsSectionProps {
    typeId?: string;
    typeID?: string;
    reviewType: "PRODUCT" | "RENTAL" | "SERVICE";
    canReview?: boolean;
}

export function ReviewsSection({
    typeId,
    typeID,
    reviewType,
    canReview = true,
}: ReviewsSectionProps) {
    const resolvedTypeId = typeId || typeID || "";
    const {
        headerTextColor,
        bodyTextColor,
        borderColor,
        secondaryBackgroundColor,
        primaryColor,
    } = useCustomTheme();

    const {
        reviews,
        isLoading,
        rating,
        setRating,
        description,
        setDescription,
        isSubmitting,
        handleSubmit,
    } = useReviews({ typeId: resolvedTypeId, reviewType });

    return (
        <Flex flexDir={"column"} gap={"5"} w={"full"} mt={"4"}>
            <Text fontSize={"18px"} fontWeight={"700"} color={headerTextColor}>
                Reviews ({reviews.length})
            </Text>

            {canReview && (
                <Flex
                    flexDir={"column"}
                    gap={"3"}
                    p={"4"}
                    rounded={"20px"}
                    borderWidth={"1px"}
                    borderColor={borderColor}
                    bgColor={secondaryBackgroundColor}
                >
                    <Text fontSize={"14px"} fontWeight={"600"} color={headerTextColor}>
                        Leave a review
                    </Text>
                    <Flex gap={"2"} alignItems={"center"}>
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Box
                                key={star}
                                as={"button"}
                                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                                onClick={() => setRating(star)}
                                cursor={"pointer"}
                            >
                                <Star1
                                    size={22}
                                    variant={star <= rating ? "Bold" : "Outline"}
                                    color={star <= rating ? "#F59E0B" : "#9CA3AF"}
                                />
                            </Box>
                        ))}
                    </Flex>
                    <CustomInput
                        textarea
                        rows={3}
                        placeholder={"Share your experience..."}
                        value={description}
                        onValueChange={setDescription}
                    />
                    <CustomButton
                        text={"Submit Review"}
                        onClick={handleSubmit}
                        isLoading={isSubmitting}
                        width={"160px"}
                        height={"42px"}
                        borderRadius={"full"}
                        backgroundColor={primaryColor}
                    />
                </Flex>
            )}

            {isLoading ? (
                <Flex justifyContent={"center"} py={"6"}>
                    <Spinner color={primaryColor} />
                </Flex>
            ) : reviews.length === 0 ? (
                <Text fontSize={"14px"} color={bodyTextColor}>
                    No reviews yet.
                </Text>
            ) : (
                <Flex flexDir={"column"} gap={"3"}>
                    {reviews.map((rev, idx) => (
                        <Flex
                            key={rev.id || idx}
                            flexDir={"column"}
                            gap={"1.5"}
                            p={"4"}
                            rounded={"16px"}
                            borderWidth={"1px"}
                            borderColor={borderColor}
                        >
                            <Flex justifyContent={"space-between"} alignItems={"center"}>
                                <Text
                                    fontSize={"14px"}
                                    fontWeight={"600"}
                                    color={headerTextColor}
                                >
                                    {rev.user?.firstName || rev.user?.username || "User"}
                                </Text>
                                <Flex alignItems={"center"} gap={"1"}>
                                    <Star1 size={14} variant={"Bold"} color={"#F59E0B"} />
                                    <Text fontSize={"12px"} fontWeight={"600"}>
                                        {rev.rating ?? 5}
                                    </Text>
                                </Flex>
                            </Flex>
                            <Text fontSize={"13px"} color={bodyTextColor}>
                                {rev.description}
                            </Text>
                            {rev.createdDate && (
                                <Text fontSize={"11px"} color={bodyTextColor}>
                                    {moment(rev.createdDate).fromNow()}
                                </Text>
                            )}
                        </Flex>
                    ))}
                </Flex>
            )}
        </Flex>
    );
}

export default ReviewsSection;
