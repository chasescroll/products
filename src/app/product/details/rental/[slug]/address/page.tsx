"use client";
import React, { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { IoIosArrowBack } from "react-icons/io";
import moment from "moment";
import useCustomTheme from "@/hooks/useTheme";
import { useFetchData } from "@/hooks/useFetchData";
import { IAddress, IRental } from "@/types/product";
import { CustomButton, LoadingAnimation, ProductImageScroller } from "@/components/shared";
import AddressManager from "@/features/kiosk/components/addressManager";
import { kioskApi } from "@/features/kiosk/api/kioskApi";
import { getRentalPriceDisplay } from "@/features/kiosk/utils";
import { API_ENDPOINTS, ROUTES } from "@/constants/urls";
import { toaster } from "@/components/ui/toaster";
import { useDetails } from "@/store/useUserDetails";
import { formatNumber } from "@/utils/numberFormat";
import { capitalizeFLetter } from "@/utils/capitalLetter";

export default function RentalAddressPage() {
    const params = useParams();
    const slug = String(params?.slug || "");
    const query = useSearchParams();
    const router = useRouter();
    const queryClient = useQueryClient();

    const frequency = Math.max(1, Number(query?.get("frequency") || 1));
    const quantity = Math.max(1, Number(query?.get("quantity") || 1));
    const durationFrequencyParam = (query?.get("durationFrequency") || "").toUpperCase();
    const startDate = query?.get("startDate") || "";
    const endDate = query?.get("endDate") || "";
    const queryPrice = Number(query?.get("price") || 0);

    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const { userId } = useDetails((state) => state);
    const [selectedAddress, setSelectedAddress] = useState<IAddress | null>(null);

    const { data, isLoading } = useFetchData<any>({
        name: `kiosk-rental-detail-${slug}`,
        endpoint: API_ENDPOINTS.RENTALS.SEARCH,
        params: { id: slug },
        enable: Boolean(slug),
    });

    const rental: IRental | undefined = data?.content?.[0] || data;
    const priceInfo = getRentalPriceDisplay(rental);
    const durationFrequency: "DAILY" | "HOURLY" =
        durationFrequencyParam === "HOURLY" || durationFrequencyParam === "DAILY"
            ? durationFrequencyParam
            : priceInfo.primarySuffix === "hr"
              ? "HOURLY"
              : "DAILY";
    const unitPrice =
        durationFrequency === "HOURLY"
            ? priceInfo.hourlyPrice || priceInfo.primaryPrice
            : priceInfo.dailyPrice || priceInfo.primaryPrice;
    const total = queryPrice > 0 ? queryPrice : Number(unitPrice || 0) * frequency * quantity;

    const parseDateMs = (raw: string): number | undefined => {
        if (!raw) return undefined;
        const ms = /^\d+$/.test(raw) ? Number(raw) : new Date(raw).getTime();
        return Number.isNaN(ms) ? undefined : ms;
    };
    const startDateMs = parseDateMs(startDate);
    const endDateMs = parseDateMs(endDate);

    const createReceipt = useMutation({
        mutationFn: () => {
            if (!rental || !selectedAddress) throw new Error("Missing details");
            return kioskApi.createReceipt({
                userID: userId,
                rentalID: rental.id,
                addressedId: selectedAddress.id,
                approvalStatus: "PENDING",
                frequency,
                quantity,
                durationFrequency,
                price: total,
                startDate: startDateMs,
                endDate: endDateMs,
            });
        },
        onSuccess: () => {
            toaster.create({
                title: "Rental request sent!",
                type: "success",
                closable: true,
            });
            queryClient.invalidateQueries({ queryKey: ["my-rental-receipts"] });
            queryClient.invalidateQueries({ queryKey: ["vendor-rental-receipts"] });
            router.push(ROUTES.KIOSK.HUB("myreciept"));
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Failed to submit rental request",
                type: "error",
                closable: true,
            });
        },
    });

    return (
        <Flex w={"full"} justifyContent={"center"} px={["4", "6", "8"]} py={"6"}>
            <Flex w={"full"} maxW={"980px"} flexDir={"column"} gap={"6"}>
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
                        Delivery Address & Confirmation
                    </Text>
                </Flex>

                <LoadingAnimation loading={isLoading}>
                    <Flex gap={"6"} flexDir={["column", "column", "row"]}>
                        <Box flex={"1.3"}>
                            <AddressManager
                                selectedAddressId={selectedAddress?.id || ""}
                                onSelectAddress={setSelectedAddress}
                            />
                        </Box>

                        {rental && (
                            <Flex
                                flex={"0.9"}
                                flexDir={"column"}
                                gap={"4"}
                                p={"5"}
                                rounded={"24px"}
                                borderWidth={"1px"}
                                borderColor={borderColor}
                                bgColor={mainBackgroundColor}
                                h={"fit-content"}
                                shadow={"sm"}
                            >
                                <Text fontSize={"16px"} fontWeight={"700"} color={headerTextColor}>
                                    Rental Summary
                                </Text>
                                <ProductImageScroller
                                    images={rental.images}
                                    height={"160px"}
                                    objectFit={"cover"}
                                    rounded={"16px"}
                                />
                                <Flex flexDir={"column"} gap={"1.5"} fontSize={"13px"}>
                                    <Text fontSize={"15px"} fontWeight={"700"} color={headerTextColor}>
                                        {capitalizeFLetter(rental.name)}
                                    </Text>
                                    <Flex justifyContent={"space-between"}>
                                        <Text color={bodyTextColor}>Rate</Text>
                                        <Text fontWeight={"600"}>
                                            {formatNumber(unitPrice)} /{" "}
                                            {durationFrequency === "HOURLY" ? "hr" : "day"}
                                        </Text>
                                    </Flex>
                                    <Flex justifyContent={"space-between"}>
                                        <Text color={bodyTextColor}>Duration</Text>
                                        <Text fontWeight={"600"}>
                                            {frequency}{" "}
                                            {durationFrequency === "HOURLY" ? "hour(s)" : "day(s)"}
                                        </Text>
                                    </Flex>
                                    <Flex justifyContent={"space-between"}>
                                        <Text color={bodyTextColor}>Quantity</Text>
                                        <Text fontWeight={"600"}>{quantity}</Text>
                                    </Flex>
                                    {startDateMs && (
                                        <Flex justifyContent={"space-between"}>
                                            <Text color={bodyTextColor}>Start Date</Text>
                                            <Text fontWeight={"600"}>
                                                {moment(startDateMs).format("MMM D, YYYY · h:mm A")}
                                            </Text>
                                        </Flex>
                                    )}
                                    {endDateMs && (
                                        <Flex justifyContent={"space-between"}>
                                            <Text color={bodyTextColor}>End Date</Text>
                                            <Text fontWeight={"600"}>
                                                {moment(endDateMs).format("MMM D, YYYY · h:mm A")}
                                            </Text>
                                        </Flex>
                                    )}
                                    <Flex
                                        justifyContent={"space-between"}
                                        pt={"3"}
                                        mt={"2"}
                                        borderTopWidth={"1px"}
                                        borderColor={borderColor}
                                    >
                                        <Text fontSize={"15px"} fontWeight={"700"}>
                                            Estimated Total
                                        </Text>
                                        <Text fontSize={"18px"} fontWeight={"800"} color={primaryColor}>
                                            {formatNumber(total)}
                                        </Text>
                                    </Flex>
                                </Flex>

                                <CustomButton
                                    text={"Send Rental Request"}
                                    height={"48px"}
                                    borderRadius={"full"}
                                    isLoading={createReceipt.isPending}
                                    disable={!selectedAddress}
                                    onClick={() => createReceipt.mutate()}
                                />
                            </Flex>
                        )}
                    </Flex>
                </LoadingAnimation>
            </Flex>
        </Flex>
    );
}
