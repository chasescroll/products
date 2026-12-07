"use client";
import React, { useEffect, useMemo } from "react";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import moment from "moment";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import { LoadingAnimation } from "@/components/shared";
import { useDetails } from "@/store/useUserDetails";
import useKioskStore from "@/store/useKioskStore";
import { IOrder } from "@/types/product";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";
import { API_ENDPOINTS, ROUTES } from "@/constants/urls";
import { KioskAnalyticsRow, KioskAnalyticsStat } from "./kioskAnalyticsRow";
import { ManagementListCard, StatusTone } from "./managementListCard";

function normalizeOrderStatus(order: IOrder): "PENDING" | "SHIPPED" | "DELIVERED" {
    if (order?.hasReceived || order?.orderStatus === "DELIVERED") return "DELIVERED";
    if (order?.orderStatus === "SHIPPED" || order?.orderStatus === "IN_TRANSIT") {
        return "SHIPPED";
    }
    return "PENDING";
}

function getOrderStatusMeta(status: "PENDING" | "SHIPPED" | "DELIVERED"): {
    label: string;
    tone: StatusTone;
} {
    if (status === "DELIVERED") return { label: "Delivered", tone: "green" };
    if (status === "SHIPPED") return { label: "Shipped", tone: "blue" };
    return { label: "New order", tone: "amber" };
}

export default function GetOrders({ vendor = false }: { vendor?: boolean }) {
    const router = useRouter();
    const { userId } = useDetails((state) => state);
    const { statusFilter, sortBy, setListSummary } = useKioskStore((state) => state);

    const { results, isLoading, ref, isRefetching } = useInfiniteScroller({
        url: API_ENDPOINTS.ORDERS.SEARCH,
        limit: 20,
        filter: "id",
        name: vendor ? "my-kiosk-sales" : "my-kiosk-orders",
        paramsObj: vendor ? { vendorId: userId } : { userId },
    });

    const orders = useMemo(() => (results || []) as IOrder[], [results]);

    const { counts, totalRevenue, pendingCount, shippedCount, deliveredCount } =
        useMemo(() => {
            const map: Record<string, number> = {
                PENDING: 0,
                SHIPPED: 0,
                DELIVERED: 0,
            };
            let sum = 0;
            orders.forEach((o) => {
                const st = normalizeOrderStatus(o);
                map[st] = (map[st] || 0) + 1;
                sum += Number(o?.total || 0);
            });
            return {
                counts: map,
                totalRevenue: sum,
                pendingCount: map.PENDING,
                shippedCount: map.SHIPPED,
                deliveredCount: map.DELIVERED,
            };
        }, [orders]);

    useEffect(() => {
        setListSummary({
            total: orders.length,
            label: orders.length === 1 ? "order" : "orders",
            counts,
        });
    }, [orders.length, counts, setListSummary]);

    const displayedOrders = useMemo(() => {
        const filtered =
            statusFilter === "ALL"
                ? orders
                : orders.filter((o) => normalizeOrderStatus(o) === statusFilter);
        return [...filtered].sort((a, b) => {
            if (sortBy === "oldest") {
                return (
                    new Date(a.createdDate || 0).getTime() -
                    new Date(b.createdDate || 0).getTime()
                );
            }
            if (sortBy === "price_high") return Number(b.total || 0) - Number(a.total || 0);
            if (sortBy === "price_low") return Number(a.total || 0) - Number(b.total || 0);
            return (
                new Date(b.createdDate || 0).getTime() -
                new Date(a.createdDate || 0).getTime()
            );
        });
    }, [orders, statusFilter, sortBy]);

    const stats: KioskAnalyticsStat[] = [
        {
            label: vendor ? "Total Sales" : "Total Spent",
            value: formatNumber(totalRevenue),
            caption: `${orders.length} total ${orders.length === 1 ? "order" : "orders"}`,
            featured: true,
        },
        {
            label: "Orders",
            value: orders.length,
            caption: `${shippedCount} in transit`,
        },
        {
            label: vendor ? "To Ship" : "Pending",
            value: pendingCount,
            caption: vendor ? "Awaiting dispatch" : "Processing orders",
        },
        {
            label: "Delivered",
            value: deliveredCount,
            caption: "Completed orders",
        },
    ];

    return (
        <Flex w={"full"} flexDir={"column"}>
            {vendor && <KioskAnalyticsRow stats={stats} />}

            <LoadingAnimation
                loading={isLoading}
                length={displayedOrders.length}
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
                    {displayedOrders.map((order: IOrder, i: number) => {
                        const isLast = displayedOrders.length === i + 1;
                        const statusKey = normalizeOrderStatus(order);
                        const statusMeta = getOrderStatusMeta(statusKey);
                        const counterparty = vendor ? order?.user : order?.vendor;
                        const fullName =
                            [counterparty?.firstName, counterparty?.lastName]
                                .filter(Boolean)
                                .join(" ") ||
                            counterparty?.username ||
                            (vendor ? "Customer" : "Vendor");
                        const locationLabel =
                            order?.address?.location?.locationDetails ||
                            order?.address?.state ||
                            order?.product?.location?.state ||
                            "Nigeria";

                        return (
                            <GridItem
                                key={order.id || i}
                                w={"full"}
                                ref={isLast ? ref : undefined}
                            >
                                <ManagementListCard
                                    image={order?.product?.images?.[0]}
                                    categoryTag={
                                        order?.product?.category
                                            ? capitalizeFLetter(
                                                  order.product.category.replaceAll("_", " ")
                                              )
                                            : "Kiosk item"
                                    }
                                    dateLabel={moment(order?.createdDate).format(
                                        "ddd, D MMM YYYY"
                                    )}
                                    title={capitalizeFLetter(
                                        order?.product?.name || "Order"
                                    )}
                                    metaText={`Qty ${order?.quantity || 1} · ${locationLabel}`}
                                    user={counterparty}
                                    userName={fullName}
                                    userRoleLabel={vendor ? "Customer" : "Vendor"}
                                    userEmail={counterparty?.email}
                                    userPhone={
                                        order?.address?.phone ||
                                        counterparty?.data?.mobilePhone?.value
                                    }
                                    statusLabel={statusMeta.label}
                                    statusTone={statusMeta.tone}
                                    price={Number(order?.total || 0)}
                                    ctaLabel={
                                        vendor && statusKey === "PENDING"
                                            ? "Ship order"
                                            : "View order"
                                    }
                                    onClick={() =>
                                        router.push(
                                            ROUTES.KIOSK.ORDER_DETAIL(order.id)
                                        )
                                    }
                                />
                            </GridItem>
                        );
                    })}
                </Grid>
            </LoadingAnimation>
        </Flex>
    );
}
