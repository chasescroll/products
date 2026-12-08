"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Badge, Box, Flex, Grid, GridItem, Text } from "@chakra-ui/react";
import moment from "moment";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import {
    CustomButton,
    LoadingAnimation,
    ProductImageScroller,
    UserImage,
} from "@/components/shared";
import { useDetails } from "@/store/useUserDetails";
import useKioskStore from "@/store/useKioskStore";
import { IReceipt } from "@/types/product";
import useCustomTheme from "@/hooks/useTheme";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";
import httpService from "@/lib/httpService";
import { API_ENDPOINTS } from "@/constants/urls";
import { toaster } from "@/components/ui/toaster";
import { useModal } from "@/store/useRootModalStore";
import usePayStack from "@/hooks/usePayStack";
import { kioskApi } from "../api/kioskApi";
import { kioskQueryKeys } from "../api/queryKeys";
import { FiMinus, FiPlus } from "react-icons/fi";
import { KioskAnalyticsRow, KioskAnalyticsStat } from "./kioskAnalyticsRow";
import { ManagementListCard, StatusTone } from "./managementListCard";
import { getRentalPriceDisplay } from "../utils";

export default function GetReceipt({ vendor = false }: { vendor?: boolean }) {
    const { userId } = useDetails((state) => state);
    const queryClient = useQueryClient();
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const [selected, setSelected] = useState<IReceipt | null>(null);
    const [negotiatedPrice, setNegotiatedPrice] = useState<number>(0);

    const queryName = vendor ? "vendor-rental-receipts" : "my-rental-receipts";

    const { results, isLoading, ref, isRefetching, refetch } =
        useInfiniteScroller({
            url: API_ENDPOINTS.RECEIPTS.SEARCH,
            limit: 20,
            filter: "id",
            name: queryName,
            paramsObj: vendor ? { vendorID: userId } : { userID: userId },
        });

    const { data: rentalAnalytics } = useQuery({
        queryKey: kioskQueryKeys.rentalAnalytics(),
        queryFn: kioskApi.getRentalAnalytics,
        enabled: vendor,
    });

    const invalidateReceipts = () => {
        queryClient.invalidateQueries({ queryKey: [queryName] });
        if (vendor) {
            queryClient.invalidateQueries({
                queryKey: kioskQueryKeys.rentalAnalytics(),
            });
        }
        refetch();
    };

    const updateStatus = useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            httpService.put(API_ENDPOINTS.RECEIPTS.UPDATE_STATUS(id, status)),
        onSuccess: () => {
            toaster.create({
                title: "Receipt status updated",
                type: "success",
                closable: true,
            });
            invalidateReceipts();
            setSelected(null);
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Failed to update status",
                type: "error",
                closable: true,
            });
        },
    });

    const updatePrice = useMutation({
        mutationFn: async ({
            id,
            price,
            preservePending,
        }: {
            id: string;
            price: number;
            preservePending: boolean;
        }) => {
            const res = await httpService.put(
                API_ENDPOINTS.RECEIPTS.UPDATE_PRICE(id, price)
            );
            if (preservePending) {
                try {
                    await httpService.put(
                        API_ENDPOINTS.RECEIPTS.UPDATE_STATUS(id, "PENDING")
                    );
                } catch {
                    // Ignore if backend restricts resetting status for this role
                }
            }
            return res;
        },
        onSuccess: (_data, variables) => {
            toaster.create({
                title: "Rental price updated",
                type: "success",
                closable: true,
            });
            invalidateReceipts();
            setSelected((prev) =>
                prev
                    ? {
                          ...prev,
                          price: variables.price,
                          ...(variables.preservePending
                              ? { approvalStatus: "PENDING" }
                              : {}),
                      }
                    : null
            );
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Failed to update price",
                type: "error",
                closable: true,
            });
        },
    });

    const { payForDonation } = usePayStack({
        onSuccess: () => {
            invalidateReceipts();
        },
    });

    const handlePayRental = (receipt: IReceipt) => {
        payForDonation.mutate(
            {
                seller: receipt?.vendor?.userId || receipt?.rental?.creator?.userId,
                price: Number(receipt.price),
                currency: "NGN",
                orderType: "RECEIPT",
                typeID: receipt.id,
            },
            {
                onSuccess: () => setSelected(null),
            }
        );
    };

    const openReceipt = (item: IReceipt) => {
        setSelected(item);
        setNegotiatedPrice(Number(item.price || 0));
    };

    const rentalBilling = (() => {
        if (!selected) {
            return {
                isHourly: false,
                unitRate: 0,
                frequency: 1,
                quantity: 1,
                initialTotal: 0,
            };
        }
        const rate = getRentalPriceDisplay(selected?.rental);
        const freq = Math.max(1, Number(selected?.frequency || 1));
        const qty = Math.max(1, Number(selected?.quantity || 1));
        const receiptPrice = Number(selected?.price || 0);
        const receiptFreq = String(selected?.durationFrequency || "").toUpperCase();

        let isHourly = false;
        if (receiptFreq === "HOURLY") {
            isHourly = true;
        } else if (receiptFreq === "DAILY") {
            isHourly = false;
        } else if (rate.dailyPrice > 0 && rate.hourlyPrice > 0) {
            const dailyTotal = rate.dailyPrice * freq * qty;
            const hourlyTotal = rate.hourlyPrice * freq * qty;
            isHourly =
                Math.abs(hourlyTotal - receiptPrice) <
                Math.abs(dailyTotal - receiptPrice);
        } else if (rate.hourlyPrice > 0 && rate.dailyPrice === 0) {
            isHourly = true;
        } else {
            isHourly =
                String(selected?.rental?.frequency || "").toUpperCase() ===
                "HOURLY";
        }

        const unitRate = isHourly
            ? rate.hourlyPrice || rate.dailyPrice
            : rate.dailyPrice || rate.hourlyPrice;
        const initialTotal = unitRate > 0 ? unitRate * freq * qty : receiptPrice;

        return { isHourly, unitRate, frequency: freq, quantity: qty, initialTotal };
    })();

    const rentalInitialTotal = rentalBilling.initialTotal;

    const adjustByFivePercent = (dir: 1 | -1) => {
        const base = rentalInitialTotal || Number(selected?.price || 0);
        if (base <= 0) return;
        const step = Math.max(100, Math.round(base * 0.05));
        const current = negotiatedPrice || Number(selected?.price || 0);
        setNegotiatedPrice(Math.max(step, current + dir * step));
    };

    const rentalPercentDiff =
        rentalInitialTotal > 0
            ? Math.round(
                  ((negotiatedPrice - rentalInitialTotal) / rentalInitialTotal) *
                      100
              )
            : 0;
    const isNegotiatedPriceChanged =
        Boolean(selected) && negotiatedPrice !== Number(selected?.price || 0);
    const isRentalPriceAccepted =
        selected?.approvalStatus === "ACCEPTED" ||
        selected?.approvalStatus === "APPROVED";

    const statusBadgeColor = (status?: string) => {
        if (status === "ACCEPTED" || status === "COMPLETED") return "green";
        if (status === "CANCELLED" || status === "REJECTED") return "red";
        return "orange";
    };

    useModal({
        open: Boolean(selected),
        size: "md",
        variant: "drawer",
        title: "Rental Receipt",
        closeBtn: true,
        close: () => setSelected(null),
        children: selected ? (
            <Flex
                flexDir={"column"}
                w={"full"}
                h={"full"}
                px={"5"}
                pb={"5"}
                pt={"2"}
                gap={"4"}
                overflowY={"auto"}
                overflowX={"hidden"}
            >
                <ProductImageScroller
                    images={selected?.rental?.images || []}
                    height={"190px"}
                    objectFit={"cover"}
                    rounded={"16px"}
                />

                <Flex justifyContent={"space-between"} alignItems={"center"}>
                    <Text fontSize={"18px"} fontWeight={"700"} color={headerTextColor}>
                        {capitalizeFLetter(selected?.rental?.name || "Rental")}
                    </Text>
                    <Badge
                        colorPalette={statusBadgeColor(selected?.approvalStatus)}
                        rounded={"full"}
                        px={"3"}
                        py={"1"}
                    >
                        {selected?.hasPaid
                            ? "PAID"
                            : selected?.approvalStatus || "PENDING"}
                    </Badge>
                </Flex>

                <Flex
                    p={"3.5"}
                    rounded={"16px"}
                    bgColor={secondaryBackgroundColor}
                    flexDir={"column"}
                    gap={"2"}
                    fontSize={"13px"}
                >
                    <Flex justifyContent={"space-between"}>
                        <Text color={bodyTextColor}>
                            {vendor ? "Customer" : "Vendor"}
                        </Text>
                        <Flex alignItems={"center"} gap={"2"}>
                            <UserImage
                                size={"2xs"}
                                user={
                                    vendor
                                        ? selected?.userID || selected?.createdBy
                                        : selected?.vendor || selected?.rental?.creator
                                }
                            />
                            <Text fontWeight={"600"} color={headerTextColor}>
                                {vendor
                                    ? `${selected?.userID?.firstName || ""} ${selected?.userID?.lastName || ""}`
                                    : `${selected?.vendor?.firstName || selected?.rental?.creator?.firstName || ""} ${selected?.vendor?.lastName || selected?.rental?.creator?.lastName || ""}`}
                            </Text>
                        </Flex>
                    </Flex>
                    <Flex justifyContent={"space-between"}>
                        <Text color={bodyTextColor}>Duration</Text>
                        <Text fontWeight={"600"} color={headerTextColor}>
                            {rentalBilling.frequency}{" "}
                            {rentalBilling.isHourly ? "hr(s)" : "day(s)"}
                        </Text>
                    </Flex>
                    {rentalBilling.quantity > 1 && (
                        <Flex justifyContent={"space-between"}>
                            <Text color={bodyTextColor}>Quantity</Text>
                            <Text fontWeight={"600"} color={headerTextColor}>
                                {rentalBilling.quantity}
                            </Text>
                        </Flex>
                    )}
                    <Flex justifyContent={"space-between"}>
                        <Text color={bodyTextColor}>Rental Rate</Text>
                        <Flex gap={"2"} flexWrap={"wrap"} justifyContent={"flex-end"}>
                            {rentalBilling.unitRate > 0 ? (
                                <Text fontWeight={"700"} color={headerTextColor}>
                                    {formatNumber(rentalBilling.unitRate)} /{" "}
                                    {rentalBilling.isHourly ? "hr" : "day"}
                                </Text>
                            ) : (
                                <Text fontWeight={"700"} color={headerTextColor}>
                                    {formatNumber(selected?.price || 0)}
                                </Text>
                            )}
                        </Flex>
                    </Flex>
                    <Flex justifyContent={"space-between"}>
                        <Text color={bodyTextColor}>Agreed Price</Text>
                        <Text fontWeight={"800"} color={primaryColor} fontSize={"16px"}>
                            {formatNumber(selected?.price || 0)}
                        </Text>
                    </Flex>
                </Flex>

                {/* Price Negotiation (+/- 5%) */}
                {!selected?.hasPaid &&
                    selected?.approvalStatus !== "CANCELLED" &&
                    selected?.approvalStatus !== "REJECTED" &&
                    selected?.approvalStatus !== "COMPLETED" && (
                        <Flex
                            flexDir={"column"}
                            gap={"3"}
                            p={"4"}
                            rounded={"16px"}
                            borderWidth={"1px"}
                            borderColor={borderColor}
                            bgColor={mainBackgroundColor}
                            opacity={isRentalPriceAccepted ? 0.55 : 1}
                        >
                            <Flex
                                alignItems={"center"}
                                justifyContent={"space-between"}
                                gap={"2"}
                            >
                                <Text
                                    fontSize={"13px"}
                                    fontWeight={"600"}
                                    color={headerTextColor}
                                >
                                    {isRentalPriceAccepted
                                        ? "Price accepted — negotiation disabled"
                                        : "You can negotiate this price by 5%"}
                                </Text>
                                {!isRentalPriceAccepted && isNegotiatedPriceChanged && (
                                    <Text
                                        as={"button"}
                                        fontSize={"12px"}
                                        fontWeight={"600"}
                                        color={primaryColor}
                                        cursor={"pointer"}
                                        onClick={() =>
                                            setNegotiatedPrice(
                                                Number(selected?.price || 0)
                                            )
                                        }
                                    >
                                        Reset
                                    </Text>
                                )}
                            </Flex>

                            {rentalInitialTotal > 0 &&
                                rentalPercentDiff !== 0 && (
                                    <Flex
                                        alignItems={"center"}
                                        justifyContent={"space-between"}
                                        fontSize={"12px"}
                                    >
                                        <Text color={bodyTextColor}>
                                            Initial Price
                                        </Text>
                                        <Flex alignItems={"center"} gap={"1.5"}>
                                            <Text
                                                color={bodyTextColor}
                                                textDecoration={"line-through"}
                                            >
                                                {formatNumber(
                                                    rentalInitialTotal
                                                )}
                                            </Text>
                                            <Text
                                                fontWeight={"700"}
                                                color={
                                                    rentalPercentDiff < 0
                                                        ? "#DC2626"
                                                        : "#16A34A"
                                                }
                                            >
                                                {rentalPercentDiff < 0
                                                    ? `-${Math.abs(rentalPercentDiff)}%`
                                                    : `+${rentalPercentDiff}%`}
                                            </Text>
                                        </Flex>
                                    </Flex>
                                )}

                            <Flex
                                alignItems={"center"}
                                justifyContent={"space-between"}
                                gap={"3"}
                            >
                                <Flex
                                    alignItems={"center"}
                                    rounded={"full"}
                                    bgColor={secondaryBackgroundColor}
                                    borderWidth={"1px"}
                                    borderColor={borderColor}
                                    overflow={"hidden"}
                                >
                                    <Flex
                                        as={"button"}
                                        aria-label={"Decrease price by 5%"}
                                        onClick={() => {
                                            if (!isRentalPriceAccepted)
                                                adjustByFivePercent(-1);
                                        }}
                                        w={"48px"}
                                        h={"38px"}
                                        alignItems={"center"}
                                        justifyContent={"center"}
                                        color={headerTextColor}
                                        cursor={
                                            isRentalPriceAccepted
                                                ? "not-allowed"
                                                : "pointer"
                                        }
                                        _hover={
                                            isRentalPriceAccepted
                                                ? undefined
                                                : { opacity: 0.75 }
                                        }
                                    >
                                        <FiMinus size={"15px"} />
                                    </Flex>
                                    <Box
                                        w={"1px"}
                                        h={"20px"}
                                        bgColor={borderColor}
                                    />
                                    <Flex
                                        as={"button"}
                                        aria-label={"Increase price by 5%"}
                                        onClick={() => {
                                            if (!isRentalPriceAccepted)
                                                adjustByFivePercent(1);
                                        }}
                                        w={"48px"}
                                        h={"38px"}
                                        alignItems={"center"}
                                        justifyContent={"center"}
                                        color={headerTextColor}
                                        cursor={
                                            isRentalPriceAccepted
                                                ? "not-allowed"
                                                : "pointer"
                                        }
                                        _hover={
                                            isRentalPriceAccepted
                                                ? undefined
                                                : { opacity: 0.75 }
                                        }
                                    >
                                        <FiPlus size={"15px"} />
                                    </Flex>
                                </Flex>

                                <Flex flexDir={"column"} alignItems={"flex-end"}>
                                    <Text fontSize={"11px"} color={bodyTextColor}>
                                        Total Price
                                    </Text>
                                    <Text
                                        fontSize={"18px"}
                                        fontWeight={"800"}
                                        color={primaryColor}
                                    >
                                        {formatNumber(
                                            isRentalPriceAccepted
                                                ? Number(selected?.price || 0)
                                                : negotiatedPrice
                                        )}
                                    </Text>
                                </Flex>
                            </Flex>

                            <CustomButton
                                text={"Update Price"}
                                width={"full"}
                                height={"40px"}
                                fontSize={"13px"}
                                borderRadius={"full"}
                                disable={
                                    isRentalPriceAccepted ||
                                    !isNegotiatedPriceChanged ||
                                    negotiatedPrice <= 0
                                }
                                isLoading={updatePrice.isPending}
                                onClick={() => {
                                    if (!isRentalPriceAccepted) {
                                        updatePrice.mutate({
                                            id: selected.id,
                                            price: negotiatedPrice,
                                            preservePending:
                                                !selected?.approvalStatus ||
                                                selected?.approvalStatus ===
                                                    "PENDING",
                                        });
                                    }
                                }}
                            />
                        </Flex>
                    )}

                {/* Actions */}
                <Box pt={"2"} mt={"auto"} w={"full"}>
                    {vendor && selected?.approvalStatus === "PENDING" && (
                        <Grid templateColumns={"repeat(2, minmax(0, 1fr))"} gap={"3"} w={"full"}>
                            <CustomButton
                                text={"Decline"}
                                width={"full"}
                                minW={"0"}
                                backgroundColor={"transparent"}
                                color={"#DC2626"}
                                borderWidth={"1px"}
                                borderColor={"#FECACA"}
                                borderRadius={"full"}
                                height={"44px"}
                                fontSize={"13px"}
                                isLoading={updateStatus.isPending}
                                onClick={() =>
                                    updateStatus.mutate({
                                        id: selected.id,
                                        status: "CANCELLED",
                                    })
                                }
                            />
                            <CustomButton
                                text={"Accept Request"}
                                width={"full"}
                                minW={"0"}
                                backgroundColor={"#5D70F9"}
                                color={"white"}
                                borderRadius={"full"}
                                height={"44px"}
                                fontSize={"13px"}
                                isLoading={updateStatus.isPending}
                                onClick={() =>
                                    updateStatus.mutate({
                                        id: selected.id,
                                        status: "ACCEPTED",
                                    })
                                }
                            />
                        </Grid>
                    )}

                    {!vendor &&
                        (selected?.approvalStatus === "ACCEPTED" ||
                            selected?.approvalStatus === "APPROVED") &&
                        !selected?.hasPaid && (
                            <Grid
                                templateColumns={"repeat(2, minmax(0, 1fr))"}
                                gap={"3"}
                                w={"full"}
                            >
                                <CustomButton
                                    text={"Cancel"}
                                    width={"full"}
                                    minW={"0"}
                                    backgroundColor={"transparent"}
                                    color={"#DC2626"}
                                    borderWidth={"1px"}
                                    borderColor={"#FECACA"}
                                    borderRadius={"full"}
                                    height={"44px"}
                                    fontSize={"13px"}
                                    isLoading={updateStatus.isPending}
                                    onClick={() =>
                                        updateStatus.mutate({
                                            id: selected.id,
                                            status: "CANCELLED",
                                        })
                                    }
                                />
                                <CustomButton
                                    text={`Pay ${formatNumber(selected.price)}`}
                                    width={"full"}
                                    minW={"0"}
                                    backgroundColor={"#5D70F9"}
                                    color={"white"}
                                    borderRadius={"full"}
                                    height={"44px"}
                                    fontSize={"13px"}
                                    isLoading={payForDonation.isPending}
                                    onClick={() => handlePayRental(selected)}
                                />
                            </Grid>
                        )}

                    {!vendor &&
                        selected?.approvalStatus === "PENDING" &&
                        !selected?.hasPaid && (
                        <CustomButton
                            text={"Cancel Request"}
                            width={"full"}
                            backgroundColor={"transparent"}
                            color={"#DC2626"}
                            borderWidth={"1px"}
                            borderColor={"#FECACA"}
                            borderRadius={"full"}
                            height={"44px"}
                            fontSize={"13px"}
                            isLoading={updateStatus.isPending}
                            onClick={() =>
                                updateStatus.mutate({
                                    id: selected.id,
                                    status: "CANCELLED",
                                })
                            }
                        />
                    )}
                </Box>
            </Flex>
        ) : null,
    });

    const { statusFilter, sortBy, setListSummary } = useKioskStore((state) => state);
    const receipts = useMemo(() => (results || []) as IReceipt[], [results]);

    const { counts, totalValue, pendingCount, acceptedCount, cancelledCount } =
        useMemo(() => {
            const map: Record<string, number> = {
                PENDING: 0,
                ACCEPTED: 0,
                CANCELLED: 0,
            };
            let sum = 0;
            receipts.forEach((r) => {
                const raw = (r?.approvalStatus || "PENDING").toUpperCase();
                const key =
                    raw === "ACCEPTED" || r?.hasPaid
                        ? "ACCEPTED"
                        : raw === "CANCELLED" || raw === "REJECTED"
                            ? "CANCELLED"
                            : "PENDING";
                map[key] = (map[key] || 0) + 1;
                sum += Number(r?.price || 0);
            });
            return {
                counts: map,
                totalValue: sum,
                pendingCount: map.PENDING,
                acceptedCount: map.ACCEPTED,
                cancelledCount: map.CANCELLED,
            };
        }, [receipts]);

    useEffect(() => {
        setListSummary({
            total: receipts.length,
            label: vendor ? "requests" : "receipts",
            counts,
        });
    }, [receipts.length, counts, vendor, setListSummary]);

    const displayedReceipts = useMemo(() => {
        const filtered =
            statusFilter === "ALL"
                ? receipts
                : receipts.filter((r) => {
                    const raw = (r?.approvalStatus || "PENDING").toUpperCase();
                    const key =
                        raw === "ACCEPTED" || r?.hasPaid
                            ? "ACCEPTED"
                            : raw === "CANCELLED" || raw === "REJECTED"
                                ? "CANCELLED"
                                : "PENDING";
                    return key === statusFilter;
                });
        return [...filtered].sort((a, b) => {
            if (sortBy === "oldest") {
                return (
                    new Date(a.createdDate || 0).getTime() -
                    new Date(b.createdDate || 0).getTime()
                );
            }
            if (sortBy === "price_high") return Number(b.price || 0) - Number(a.price || 0);
            if (sortBy === "price_low") return Number(a.price || 0) - Number(b.price || 0);
            return (
                new Date(b.createdDate || 0).getTime() -
                new Date(a.createdDate || 0).getTime()
            );
        });
    }, [receipts, statusFilter, sortBy]);

    const stats: KioskAnalyticsStat[] = [
        {
            label: vendor ? "Total Sales" : "Total Rental Value",
            value: formatNumber(rentalAnalytics?.totalSales ?? totalValue),
            caption: rentalAnalytics
                ? `${rentalAnalytics.totalPaidReceipts ?? 0} paid · ${rentalAnalytics.totalListings ?? 0} listings`
                : `${receipts.length} total ${vendor ? "requests" : "receipts"}`,
            featured: true,
        },
        {
            label: vendor ? "Total Requests" : "Receipts",
            value: rentalAnalytics?.totalReceipts ?? receipts.length,
            caption: rentalAnalytics
                ? `${rentalAnalytics.totalReceivedReceipts ?? 0} received · ${rentalAnalytics.totalReturnedReceipts ?? 0} returned`
                : "All rental records",
        },
        {
            label: "Pending",
            value: rentalAnalytics?.totalPendingReceipts ?? pendingCount,
            caption: "Awaiting approval",
        },
        {
            label: "Accepted",
            value: rentalAnalytics?.totalAcceptedReceipts ?? acceptedCount,
            caption: `${rentalAnalytics?.totalCancelledReceipts ?? cancelledCount} cancelled`,
        },
    ];

    return (
        <Flex w={"full"} flexDir={"column"}>
            {vendor && <KioskAnalyticsRow stats={stats} />}

            <LoadingAnimation
                loading={isLoading}
                length={displayedReceipts.length}
                refeching={isRefetching}
            >
                <Grid
                    w={"full"}
                    templateColumns={[
                        "repeat(1, 1fr)",
                        "repeat(2, 1fr)",
                        "repeat(2, 1fr)",
                        "repeat(3, 1fr)",
                    ]}
                    gap={["4", "5"]}
                >
                    {displayedReceipts.map((item: IReceipt, i: number) => {
                        const isLast = displayedReceipts.length === i + 1;
                        const raw = (item?.approvalStatus || "PENDING").toUpperCase();
                        const statusLabel = item?.hasPaid
                            ? "Paid"
                            : raw === "ACCEPTED"
                                ? "Accepted"
                                : raw === "CANCELLED"
                                    ? "Cancelled"
                                    : "Pending";
                        const statusTone: StatusTone =
                            item?.hasPaid || raw === "ACCEPTED"
                                ? "green"
                                : raw === "CANCELLED" || raw === "REJECTED"
                                    ? "red"
                                    : "amber";
                        const counterparty = vendor ? item?.createdBy : item?.vendor
                        const fullName =
                            [counterparty?.firstName, counterparty?.lastName]
                                .filter(Boolean)
                                .join(" ") ||
                            counterparty?.username ||
                            (vendor ? "Customer" : "Vendor");
                        const loc =
                            item?.rental?.location?.state ||
                            item?.rental?.location?.locationDetails ||
                            "Nigeria";
                        const rateInfo = getRentalPriceDisplay(item?.rental);
                        const rateSummary = [
                            rateInfo.dailyPrice > 0
                                ? `${formatNumber(rateInfo.dailyPrice)}/day`
                                : "",
                            rateInfo.hourlyPrice > 0
                                ? `${formatNumber(rateInfo.hourlyPrice)}/hr`
                                : "",
                        ]
                            .filter(Boolean)
                            .join(" · ");

                        return (
                            <GridItem
                                key={item.id || i}
                                w={"full"}
                                ref={isLast ? ref : undefined}
                            >
                                <ManagementListCard
                                    image={item?.rental?.images?.[0]}
                                    categoryTag={
                                        item?.rental?.category
                                            ? capitalizeFLetter(
                                                item.rental.category.replaceAll("_", " ")
                                            )
                                            : "Rental"
                                    }
                                    dateLabel={moment(
                                        item?.startDate || item?.createdDate
                                    ).format("ddd, D MMM YYYY")}
                                    title={capitalizeFLetter(
                                        item?.rental?.name || "Rental"
                                    )}
                                    metaText={`${item?.frequency || 1} ${item?.rental?.frequency?.toLowerCase() === "hourly" ? "hrs" : "days"}${rateSummary ? ` · ${rateSummary}` : ""} · ${loc}`}
                                    user={counterparty}
                                    userName={fullName}
                                    userRoleLabel={vendor ? "Client" : "Vendor"}
                                    userEmail={counterparty?.email}
                                    userPhone={counterparty?.data?.mobilePhone?.value}
                                    statusLabel={statusLabel}
                                    statusTone={statusTone}
                                    price={Number(item?.price || rateInfo.primaryPrice || 0)}
                                    ctaLabel={vendor ? "Manage" : "View receipt"}
                                    onClick={() => openReceipt(item)}
                                />
                            </GridItem>
                        );
                    })}
                </Grid>
            </LoadingAnimation>
        </Flex>
    );
}
