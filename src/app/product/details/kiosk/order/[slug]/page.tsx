"use client";
import React, { useState } from "react";
import { Badge, Flex, Text } from "@chakra-ui/react";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { IoIosArrowBack } from "react-icons/io";
import { FiStar } from "react-icons/fi";
import moment from "moment";
import useCustomTheme from "@/hooks/useTheme";
import { useFetchData } from "@/hooks/useFetchData";
import { IOrder } from "@/types/product";
import { useDetails } from "@/store/useUserDetails";
import { useModal } from "@/store/useRootModalStore";
import {
    ChatBtn,
    CustomButton,
    LoadingAnimation,
    ProductImageScroller,
    UserImage,
} from "@/components/shared";
import {
    LeaveReviewModalContent,
    LeaveReviewTarget,
} from "@/features/kiosk/components/leaveReviewModalContent";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";
import { API_ENDPOINTS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { toaster } from "@/components/ui/toaster";

export default function OrderDetailPage() {
    const params = useParams();
    const slug = String(params?.slug || "");
    const router = useRouter();
    const queryClient = useQueryClient();
    const { userId } = useDetails((state) => state);
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const { data, isLoading, refetch } = useFetchData<any>({
        name: `kiosk-order-detail-${slug}`,
        endpoint: API_ENDPOINTS.ORDERS.SEARCH,
        params: { id: slug },
        enable: Boolean(slug),
    });

    const order: IOrder | undefined = data?.content?.[0] || data;
    const isBuyer = order?.user?.userId === userId;
    const counterpart = isBuyer ? order?.vendor : order?.user;
    const [reviewTarget, setReviewTarget] = useState<LeaveReviewTarget | null>(
        null
    );
    const [hasSubmittedReview, setHasSubmittedReview] = useState<boolean>(
        () => {
            if (typeof window === "undefined") return false;
            try {
                const raw = window.localStorage.getItem(
                    "chasescroll_reviewed_products"
                );
                const ids: string[] = raw ? JSON.parse(raw) : [];
                return Boolean(slug && ids.includes(slug));
            } catch {
                return false;
            }
        }
    );

    useModal({
        open: Boolean(reviewTarget),
        size: "md",
        title: "Leave a Review",
        closeBtn: true,
        close: () => setReviewTarget(null),
        children: reviewTarget ? (
            <LeaveReviewModalContent
                target={reviewTarget}
                onClose={() => setReviewTarget(null)}
                onSubmitted={(recordId) => {
                    setHasSubmittedReview(true);
                    if (recordId) {
                        try {
                            const raw = window.localStorage.getItem(
                                "chasescroll_reviewed_products"
                            );
                            const ids: string[] = raw ? JSON.parse(raw) : [];
                            if (!ids.includes(recordId)) {
                                window.localStorage.setItem(
                                    "chasescroll_reviewed_products",
                                    JSON.stringify([...ids, recordId])
                                );
                            }
                        } catch {
                            // ignore storage errors
                        }
                    }
                    refetch();
                }}
            />
        ) : null,
    });

    const confirmDelivery = useMutation({
        mutationFn: () =>
            httpService.post(API_ENDPOINTS.ORDERS.MARK_AS_RECEIVED(order?.id || "")),
        onSuccess: () => {
            toaster.create({
                title: "Delivery confirmed",
                type: "success",
                closable: true,
            });
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-orders"] });
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-sales"] });
            refetch();
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Could not update order",
                type: "error",
                closable: true,
            });
        },
    });

    return (
        <Flex w={"full"} justifyContent={"center"} px={["4", "6", "8"]} py={"6"}>
            <Flex w={"full"} maxW={"860px"} flexDir={"column"} gap={"6"}>
                <Flex alignItems={"center"} gap={"3"}>
                    <Flex
                        as={"button"}
                        onClick={() => router.back()}
                        w={"38px"}
                        h={"38px"}
                        rounded={"full"}
                        bgColor={secondaryBackgroundColor}
                        alignItems={"center"}
                        justifyContent={"center"}
                        cursor={"pointer"}
                    >
                        <IoIosArrowBack size={"18px"} />
                    </Flex>
                    <Text fontSize={"22px"} fontWeight={"700"} color={headerTextColor}>
                        Order Details
                    </Text>
                </Flex>

                <LoadingAnimation loading={isLoading}>
                    {order && (
                        <Flex
                            flexDir={"column"}
                            gap={"5"}
                            p={["4", "6"]}
                            rounded={"24px"}
                            borderWidth={"1px"}
                            borderColor={borderColor}
                            bgColor={mainBackgroundColor}
                            shadow={"sm"}
                        >
                            <ProductImageScroller
                                images={order?.product?.images || []}
                                height={"240px"}
                                objectFit={"cover"}
                                rounded={"18px"}
                            />

                            <Flex justifyContent={"space-between"} alignItems={"center"} flexWrap={"wrap"} gap={"2"}>
                                <Text fontSize={"22px"} fontWeight={"800"} color={headerTextColor}>
                                    {capitalizeFLetter(order?.product?.name || "Order")}
                                </Text>
                                <Badge
                                    colorPalette={
                                        order.hasReceived || order.orderStatus === "DELIVERED"
                                            ? "green"
                                            : "blue"
                                    }
                                    rounded={"full"}
                                    px={"3"}
                                    py={"1"}
                                >
                                    {order.hasReceived
                                        ? "DELIVERED"
                                        : order.orderStatus || order.paymentStatus || "PROCESSING"}
                                </Badge>
                            </Flex>

                            <Flex
                                p={"4"}
                                rounded={"16px"}
                                bgColor={secondaryBackgroundColor}
                                flexDir={"column"}
                                gap={"2.5"}
                                fontSize={"14px"}
                            >
                                <Flex justifyContent={"space-between"}>
                                    <Text color={bodyTextColor}>Order Date</Text>
                                    <Text fontWeight={"600"}>
                                        {moment(order.createdDate).format("MMM D, YYYY • h:mm A")}
                                    </Text>
                                </Flex>
                                <Flex justifyContent={"space-between"}>
                                    <Text color={bodyTextColor}>Quantity</Text>
                                    <Text fontWeight={"600"}>{order.quantity}</Text>
                                </Flex>
                                <Flex justifyContent={"space-between"}>
                                    <Text color={bodyTextColor}>Payment Status</Text>
                                    <Text fontWeight={"600"}>{order.paymentStatus || "PAID"}</Text>
                                </Flex>
                                <Flex justifyContent={"space-between"}>
                                    <Text color={bodyTextColor}>Total Paid</Text>
                                    <Text fontWeight={"800"} color={primaryColor} fontSize={"16px"}>
                                        {formatNumber(order.total || 0)}
                                    </Text>
                                </Flex>
                            </Flex>

                            {order.address && (
                                <Flex
                                    p={"4"}
                                    rounded={"16px"}
                                    borderWidth={"1px"}
                                    borderColor={borderColor}
                                    flexDir={"column"}
                                    gap={"1"}
                                >
                                    <Text fontSize={"13px"} fontWeight={"700"} color={headerTextColor}>
                                        Shipping Address
                                    </Text>
                                    <Text fontSize={"13px"} color={bodyTextColor}>
                                        {order.address.location?.locationDetails ||
                                            order.address.location?.address ||
                                            order.address.landmark}
                                        , {order.address.lga}, {order.address.state}
                                    </Text>
                                    <Text fontSize={"12px"} color={bodyTextColor}>
                                        Phone: {order.address.phone}
                                    </Text>
                                </Flex>
                            )}

                            {counterpart && (
                                <Flex
                                    p={"4"}
                                    rounded={"16px"}
                                    bgColor={secondaryBackgroundColor}
                                    justifyContent={"space-between"}
                                    alignItems={"center"}
                                >
                                    <Flex alignItems={"center"} gap={"3"}>
                                        <UserImage size={"sm"} user={counterpart} />
                                        <Flex flexDir={"column"}>
                                            <Text fontSize={"11px"} color={bodyTextColor}>
                                                {isBuyer ? "Vendor" : "Buyer"}
                                            </Text>
                                            <Text fontSize={"14px"} fontWeight={"700"}>
                                                {counterpart.firstName} {counterpart.lastName}
                                            </Text>
                                        </Flex>
                                    </Flex>
                                    {counterpart.userId && (
                                        <ChatBtn userId={counterpart.userId} />
                                    )}
                                </Flex>
                            )}

                            {isBuyer &&
                                !order.hasReceived &&
                                order.orderStatus !== "DELIVERED" && (
                                    <CustomButton
                                        text={"Confirm Order Received"}
                                        height={"46px"}
                                        borderRadius={"full"}
                                        backgroundColor={"#10B981"}
                                        isLoading={confirmDelivery.isPending}
                                        onClick={() => confirmDelivery.mutate()}
                                    />
                                )}

                            {isBuyer &&
                                (order.hasReceived ||
                                    order.orderStatus === "DELIVERED") &&
                                (Boolean(order?.product?.hasReviewed) ||
                                hasSubmittedReview ? (
                                    <Flex
                                        w={"full"}
                                        h={"44px"}
                                        rounded={"full"}
                                        bgColor={"#FEF3C7"}
                                        color={"#B45309"}
                                        alignItems={"center"}
                                        justifyContent={"center"}
                                        fontSize={"13px"}
                                        fontWeight={"600"}
                                        gap={"1.5"}
                                    >
                                        <FiStar size={14} />
                                        <Text>Review Submitted</Text>
                                    </Flex>
                                ) : (
                                    <CustomButton
                                        text={
                                            <Flex alignItems={"center"} gap={"2"}>
                                                <FiStar size={15} />
                                                <Text>Leave a Review</Text>
                                            </Flex>
                                        }
                                        height={"46px"}
                                        borderRadius={"full"}
                                        backgroundColor={"#5D70F9"}
                                        color={"white"}
                                        onClick={() =>
                                            setReviewTarget({
                                                typeId:
                                                    order?.product?.id ||
                                                    order.id,
                                                reviewType: "PRODUCT",
                                                itemName:
                                                    order?.product?.name ||
                                                    "Product",
                                                itemImage:
                                                    order?.product?.images?.[0],
                                                recordId: order.id,
                                            })
                                        }
                                    />
                                ))}
                        </Flex>
                    )}
                </LoadingAnimation>
            </Flex>
        </Flex>
    );
}
