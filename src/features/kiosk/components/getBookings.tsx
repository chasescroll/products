"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import moment from "moment";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import { LoadingAnimation } from "@/components/shared";
import { useDetails } from "@/store/useUserDetails";
import useKioskStore from "@/store/useKioskStore";
import { IBooking } from "@/types/product";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";
import httpService from "@/lib/httpService";
import { API_ENDPOINTS } from "@/constants/urls";
import { toaster } from "@/components/ui/toaster";
import { useModal } from "@/store/useRootModalStore";
import usePayStack from "@/hooks/usePayStack";
import { kioskApi } from "../api/kioskApi";
import { kioskQueryKeys } from "../api/queryKeys";
import { KioskAnalyticsRow, KioskAnalyticsStat } from "./kioskAnalyticsRow";
import { ManagementListCard, StatusTone } from "./managementListCard";
import { BookingDetailsModalContent } from "./bookingDetailsModalContent";

export default function GetBookings({ vendor = false }: { vendor?: boolean }) {
    const { userId } = useDetails((state) => state);
    const { selectedFilter } = useKioskStore((state) => state);
    const queryClient = useQueryClient();

    const [selected, setSelected] = useState<IBooking | null>(null);
    const [offerPrice, setOfferPrice] = useState<number>(0);

    const queryName = vendor ? "vendor-service-bookings" : "my-service-bookings";

    const { results, isLoading, ref, isRefetching, refetch } =
        useInfiniteScroller({
            url: API_ENDPOINTS.BOOKINGS.SEARCH,
            limit: 20,
            filter: "id",
            name: queryName,
            paramsObj: {
                ...(vendor ? { vendorID: userId } : { userID: userId }),
                description: selectedFilter.name || undefined,
            },
        });

    const { data: serviceAnalytics } = useQuery({
        queryKey: kioskQueryKeys.serviceAnalytics(),
        queryFn: kioskApi.getServiceAnalytics,
        enabled: vendor,
    });

    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey: [queryName] });
        if (vendor) {
            queryClient.invalidateQueries({
                queryKey: kioskQueryKeys.serviceAnalytics(),
            });
        }
        refetch();
    };

    const updatePrice = useMutation({
        mutationFn: ({ bookingID, price }: { bookingID: string; price: number }) =>
            httpService.put(API_ENDPOINTS.BOOKINGS.UPDATE_PRICE, {
                bookingID,
                newPrice: price,
                isVendor: vendor,
            }),
        onSuccess: () => {
            toaster.create({ title: "Booking price updated", type: "success", closable: true });
            invalidate();
            setSelected((prev) => (prev ? { ...prev, price: offerPrice } : null));
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Failed to update price",
                type: "error",
                closable: true,
            });
        },
    });

    const acceptOrDecline = useMutation({
        mutationFn: ({ bookingID, accepted }: { bookingID: string; accepted: boolean }) =>
            httpService.put(API_ENDPOINTS.BOOKINGS.ACCEPT_OR_DECLINE, { bookingID, accepted }),
        onSuccess: () => {
            toaster.create({ title: "Booking updated", type: "success", closable: true });
            invalidate();
            setSelected(null);
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Action failed",
                type: "error",
                closable: true,
            });
        },
    });

    const markDone = useMutation({
        mutationFn: (bookingID: string) =>
            httpService.put(
                vendor
                    ? API_ENDPOINTS.BOOKINGS.VENDOR_MARK_DONE
                    : API_ENDPOINTS.BOOKINGS.USER_MARK_DONE,
                vendor
                    ? { bookingID, vendorID: userId }
                    : { bookingID, userID: userId, completedWithIssues: false }
            ),
        onSuccess: () => {
            toaster.create({ title: "Marked as done", type: "success", closable: true });
            invalidate();
            setSelected(null);
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Failed to mark done",
                type: "error",
                closable: true,
            });
        },
    });

    const cancelBooking = useMutation({
        mutationFn: (bookingID: string) =>
            httpService.put(API_ENDPOINTS.BOOKINGS.CANCEL, {
                bookingID,
                userID: userId,
            }),
        onSuccess: () => {
            toaster.create({ title: "Booking cancelled", type: "success", closable: true });
            invalidate();
            setSelected(null);
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Failed to cancel",
                type: "error",
                closable: true,
            });
        },
    });

    const deleteBooking = useMutation({
        mutationFn: (id: string) => httpService.delete(API_ENDPOINTS.BOOKINGS.DELETE(id)),
        onSuccess: () => {
            toaster.create({ title: "Booking deleted", type: "success", closable: true });
            invalidate();
            setSelected(null);
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Failed to delete",
                type: "error",
                closable: true,
            });
        },
    });

    const { payForDonation } = usePayStack({
        onSuccess: () => invalidate(),
    });

    const handlePayBooking = (booking: IBooking) => {
        payForDonation.mutate(
            {
                seller:
                    booking?.businessOwner?.userId ||
                    booking?.service?.vendorID ||
                    booking?.vendor?.userId ||
                    booking?.service?.vendor?.userId,
                price: Number(booking.price),
                currency: "NGN",
                orderType: "BOOKING",
                typeID: booking.id,
            },
            {
                onSuccess: () => setSelected(null),
            }
        );
    };

    const getStatus = (b: IBooking) =>
        b?.bookingStatus || (b?.isCompleted ? "COMPLETED" : b?.status) || "PENDING";

    const openBooking = (b: IBooking) => {
        setSelected(b);
        setOfferPrice(Number(b.price || 0));
    };

    useModal({
        open: Boolean(selected),
        size: "md",
        variant: "drawer",
        title: vendor ? "Booking Request" : "Booking Details",
        closeBtn: true,
        close: () => setSelected(null),
        children: selected ? (
            <BookingDetailsModalContent
                booking={selected}
                vendor={vendor}
                status={getStatus(selected)}
                offerPrice={offerPrice}
                setOfferPrice={setOfferPrice}
                onUpdatePrice={(newPrice) =>
                    updatePrice.mutate({ bookingID: selected.id, price: newPrice })
                }
                onAcceptOrDecline={(accepted) =>
                    acceptOrDecline.mutate({ bookingID: selected.id, accepted })
                }
                onPay={() => handlePayBooking(selected)}
                onMarkDone={() => markDone.mutate(selected.id)}
                onCancel={() => cancelBooking.mutate(selected.id)}
                onDelete={() => deleteBooking.mutate(selected.id)}
                isUpdatingPrice={updatePrice.isPending}
                isAccepting={
                    acceptOrDecline.isPending &&
                    acceptOrDecline.variables?.accepted === true
                }
                isDeclining={
                    acceptOrDecline.isPending &&
                    acceptOrDecline.variables?.accepted === false
                }
                isPaying={payForDonation.isPending}
                isMarkingDone={markDone.isPending}
                isCancelling={cancelBooking.isPending}
                isDeleting={deleteBooking.isPending}
            />
        ) : null,
    });

    const { statusFilter, sortBy, setListSummary } = useKioskStore((state) => state);
    const bookings = useMemo(() => (results || []) as IBooking[], [results]);

    const normalizeBookingKey = (st: string) => {
        if (st === "COMPLETED" || st === "COMPLETED_WITH_ISSUE") return "COMPLETED";
        if (
            st === "APPROVED" ||
            st === "IN_PROGRESS" ||
            st === "AWAITING_CONFIRMATION"
        ) {
            return "IN_PROGRESS";
        }
        if (st === "CANCELLED" || st === "REJECTED") return "CANCELLED";
        return "PENDING";
    };

    const { counts, totalValue, pendingCount, activeCount, completedCount } =
        useMemo(() => {
            const map: Record<string, number> = {
                PENDING: 0,
                IN_PROGRESS: 0,
                COMPLETED: 0,
                CANCELLED: 0,
            };
            let sum = 0;
            bookings.forEach((b) => {
                const key = normalizeBookingKey(getStatus(b));
                map[key] = (map[key] || 0) + 1;
                sum += Number(b?.price || 0);
            });
            return {
                counts: map,
                totalValue: sum,
                pendingCount: map.PENDING,
                activeCount: map.IN_PROGRESS,
                completedCount: map.COMPLETED,
            };
        }, [bookings]);

    useEffect(() => {
        setListSummary({
            total: bookings.length,
            label: vendor ? "requests" : "bookings",
            counts,
        });
    }, [bookings.length, counts, vendor, setListSummary]);

    const displayedBookings = useMemo(() => {
        const filtered =
            statusFilter === "ALL"
                ? bookings
                : bookings.filter(
                      (b) => normalizeBookingKey(getStatus(b)) === statusFilter
                  );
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
    }, [bookings, statusFilter, sortBy]);

    const analyticsInProgress = serviceAnalytics
        ? (serviceAnalytics.totalApprovedBookings || 0) +
          (serviceAnalytics.totalInProgressBookings || 0) +
          (serviceAnalytics.totalAwaitingConfirmationBookings || 0)
        : activeCount;

    const analyticsCompleted = serviceAnalytics
        ? (serviceAnalytics.totalCompletedBookings || 0) +
          (serviceAnalytics.totalCompletedWithIssueBookings || 0)
        : completedCount;

    const stats: KioskAnalyticsStat[] = [
        {
            label: vendor ? "Total Sales" : "Total Bookings Value",
            value: formatNumber(serviceAnalytics?.totalSales ?? totalValue),
            caption: serviceAnalytics
                ? `${serviceAnalytics.totalPaidBookings ?? 0} paid · ${serviceAnalytics.totalListings ?? 0} listings`
                : `${bookings.length} total ${vendor ? "requests" : "bookings"}`,
            featured: true,
        },
        {
            label: vendor ? "Total Bookings" : "Bookings",
            value: serviceAnalytics?.totalBookings ?? bookings.length,
            caption: `${analyticsInProgress} active / in progress`,
        },
        {
            label: "Pending",
            value: serviceAnalytics?.totalPendingBookings ?? pendingCount,
            caption: serviceAnalytics
                ? `${serviceAnalytics.totalApprovedBookings ?? 0} approved`
                : "Awaiting response",
        },
        {
            label: "Completed",
            value: analyticsCompleted,
            caption: serviceAnalytics
                ? `${serviceAnalytics.totalCancelledBookings ?? 0} cancelled · ${serviceAnalytics.totalRejectedBookings ?? 0} rejected`
                : "Finished services",
        },
    ];

    return (
        <Flex w={"full"} flexDir={"column"}>
            {vendor && <KioskAnalyticsRow stats={stats} />}

            <LoadingAnimation
                loading={isLoading}
                length={displayedBookings.length}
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
                    {displayedBookings.map((booking: IBooking, i: number) => {
                        const isLast = displayedBookings.length === i + 1;
                        const st = getStatus(booking);
                        const svc = booking.service || booking.business;
                        const statusTone: StatusTone =
                            st === "COMPLETED" || st === "APPROVED"
                                ? "green"
                                : st === "IN_PROGRESS" || st === "AWAITING_CONFIRMATION"
                                  ? "blue"
                                  : st === "CANCELLED" ||
                                      st === "REJECTED" ||
                                      st === "COMPLETED_WITH_ISSUE"
                                    ? "red"
                                    : "amber";
                        const counterparty = vendor
                            ? booking.user
                            : booking.businessOwner || booking.vendor || svc?.vendor;
                        const fullName =
                            [counterparty?.firstName, counterparty?.lastName]
                                .filter(Boolean)
                                .join(" ") ||
                            counterparty?.username ||
                            (vendor ? "Client" : "Vendor");
                        const contactEmail = vendor
                            ? counterparty?.email
                            : counterparty?.email || svc?.email;
                        const contactPhone = vendor
                            ? counterparty?.data?.mobilePhone?.value
                            : counterparty?.data?.mobilePhone?.value || svc?.phone;
                        const paymentTag = booking.hasPaid ? "Paid" : "Unpaid";
                        const metaText = booking.description
                            ? `${paymentTag} · ${vendor ? "Customer note" : "Your note"}: ${booking.description}`
                            : `${paymentTag} · ${svc?.state || svc?.location?.state || (svc?.isOnline ? "Online" : "No note provided")}`;

                        return (
                            <GridItem
                                key={booking.id || i}
                                w={"full"}
                                ref={isLast ? ref : undefined}
                            >
                                <ManagementListCard
                                    image={svc?.images?.[0]}
                                    categoryTag={
                                        svc?.category
                                            ? capitalizeFLetter(
                                                  svc.category.replaceAll("_", " ")
                                              )
                                            : "Service"
                                    }
                                    dateLabel={moment(
                                        booking.date || booking.createdDate
                                    ).format("ddd, D MMM YYYY")}
                                    title={capitalizeFLetter(svc?.name || "Service")}
                                    metaText={metaText}
                                    user={counterparty}
                                    userName={fullName}
                                    userRoleLabel={vendor ? "Client" : "Vendor"}
                                    userEmail={contactEmail}
                                    userPhone={contactPhone}
                                    statusLabel={capitalizeFLetter(
                                        st.toLowerCase().replaceAll("_", " ")
                                    )}
                                    statusTone={statusTone}
                                    price={Number(booking.price || 0)}
                                    ctaLabel={vendor ? "View request" : "View booking"}
                                    onClick={() => openBooking(booking)}
                                />
                            </GridItem>
                        );
                    })}
                </Grid>
            </LoadingAnimation>
        </Flex>
    );
}
