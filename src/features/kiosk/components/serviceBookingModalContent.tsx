"use client";
import React, { useMemo, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FiCalendar, FiMinus, FiPlus } from "react-icons/fi";
import useCustomTheme from "@/hooks/useTheme";
import { useDetails } from "@/store/useUserDetails";
import type { IService } from "@/types/product";
import { CustomButton, CustomInput } from "@/components/custom";
import { CustomDatePicker } from "@/components/shared";
import { toaster } from "@/components/ui/toaster";
import { API_ENDPOINTS, ROUTES } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { formatNumber } from "@/utils/numberFormat";
import { capitalizeFLetter } from "@/utils/capitalLetter";

export interface ServiceBookingModalContentProps {
    service: IService;
    onClose: () => void;
}

export function ServiceBookingModalContent({
    service,
    onClose,
}: ServiceBookingModalContentProps) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { userId } = useDetails((s) => s);
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const basePrice = Math.max(0, Number(service?.price || 0));
    const fivePercentStep = Math.max(100, Math.round(basePrice * 0.05));

    const [bookingDate, setBookingDate] = useState<number | "">("");
    const [notes, setNotes] = useState("");
    const [negotiatedPrice, setNegotiatedPrice] = useState<number>(basePrice);

    const percentDiff = useMemo(() => {
        if (!basePrice) return 0;
        return Math.round(((negotiatedPrice - basePrice) / basePrice) * 100);
    }, [negotiatedPrice, basePrice]);

    const stepByFivePercent = (dir: 1 | -1) => {
        setNegotiatedPrice((prev) =>
            Math.max(100, Math.round((prev || basePrice) + dir * fivePercentStep))
        );
    };

    const bookService = useMutation({
        mutationFn: () =>
            httpService.post(API_ENDPOINTS.BOOKINGS.CREATE, {
                serviceID: service.id,
                userID: userId,
                price: Number(negotiatedPrice || basePrice),
                description: notes.trim() || "Service booking",
                date: bookingDate
                    ? new Date(bookingDate).toISOString()
                    : new Date().toISOString(),
                state: service.state || service.location?.state,
                location: service.location,
            }),
        onSuccess: () => {
            toaster.create({
                title: "Booking request submitted!",
                type: "success",
                closable: true,
            });
            queryClient.invalidateQueries({ queryKey: ["my-service-bookings"] });
            queryClient.invalidateQueries({ queryKey: ["vendor-service-bookings"] });
            onClose();
            router.push(ROUTES.KIOSK.HUB("mybooking"));
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Failed to book service",
                type: "error",
                closable: true,
            });
        },
    });

    const handleSubmit = () => {
        if (!bookingDate) {
            toaster.create({
                title: "Please select a preferred date",
                type: "warning",
                closable: true,
            });
            return;
        }
        bookService.mutate();
    };

    return (
        <Flex
            flexDir={"column"}
            w={"full"}
            gap={"4"}
            px={"5"}
            pb={"5"}
            pt={"1"}
            maxH={"78vh"}
            overflowY={"auto"}
        >
            {/* Service Summary */}
            <Flex
                flexDir={"column"}
                gap={"1"}
                p={"3.5"}
                rounded={"16px"}
                bgColor={secondaryBackgroundColor}
            >
                <Text fontSize={"15px"} fontWeight={"700"} color={headerTextColor}>
                    {capitalizeFLetter(service.name || "Service")}
                </Text>
                <Flex alignItems={"baseline"} gap={"2"} flexWrap={"wrap"}>
                    <Text fontSize={"12px"} color={bodyTextColor}>
                        Initial price:
                    </Text>
                    <Text
                        fontSize={"13px"}
                        fontWeight={"700"}
                        color={percentDiff !== 0 ? bodyTextColor : primaryColor}
                        textDecor={percentDiff !== 0 ? "line-through" : "none"}
                    >
                        {formatNumber(basePrice)}
                    </Text>
                    {percentDiff !== 0 && (
                        <Text
                            fontSize={"12px"}
                            fontWeight={"700"}
                            color={percentDiff < 0 ? "#16A34A" : primaryColor}
                        >
                            ({percentDiff > 0 ? `+${percentDiff}%` : `${percentDiff}%`})
                        </Text>
                    )}
                </Flex>
            </Flex>

            {/* Date Picker */}
            <CustomDatePicker
                label={"Preferred Date *"}
                name={["bookingDate"]}
                value={bookingDate}
                setValue={(_name, val) => setBookingDate(val ? Number(val) : "")}
            />

            {/* Notes */}
            <CustomInput
                textarea
                label={"Notes / Requirements"}
                value={notes}
                onValueChange={setNotes}
                placeholder={"Tell the vendor about your event or requirements..."}
                rows={3}
            />

            {/* 5% Price Negotiation Block */}
            {basePrice > 0 && (
                <Flex
                    flexDir={"column"}
                    gap={"3"}
                    p={"4"}
                    rounded={"16px"}
                    borderWidth={"1px"}
                    borderColor={borderColor}
                    bgColor={secondaryBackgroundColor}
                >
                    <Flex justifyContent={"space-between"} alignItems={"center"}>
                        <Text fontSize={"12px"} fontWeight={"700"} color={headerTextColor}>
                            Negotiate Price (5% per step)
                        </Text>
                        {percentDiff !== 0 && (
                            <Text
                                as={"button"}
                                fontSize={"11px"}
                                fontWeight={"700"}
                                color={primaryColor}
                                cursor={"pointer"}
                                onClick={() => setNegotiatedPrice(basePrice)}
                            >
                                Reset
                            </Text>
                        )}
                    </Flex>

                    <Flex alignItems={"center"} justifyContent={"space-between"} gap={"3"}>
                        <Flex
                            alignItems={"center"}
                            rounded={"full"}
                            borderWidth={"1px"}
                            borderColor={borderColor}
                            bgColor={mainBackgroundColor}
                            overflow={"hidden"}
                            h={"40px"}
                        >
                            <Flex
                                as={"button"}
                                aria-label={"Decrease price by 5%"}
                                onClick={() => stepByFivePercent(-1)}
                                w={"46px"}
                                h={"full"}
                                alignItems={"center"}
                                justifyContent={"center"}
                                color={headerTextColor}
                                cursor={"pointer"}
                                borderRightWidth={"1px"}
                                borderColor={borderColor}
                                _hover={{ bgColor: secondaryBackgroundColor }}
                            >
                                <FiMinus size={14} />
                            </Flex>
                            <Flex
                                as={"button"}
                                aria-label={"Increase price by 5%"}
                                onClick={() => stepByFivePercent(1)}
                                w={"46px"}
                                h={"full"}
                                alignItems={"center"}
                                justifyContent={"center"}
                                color={headerTextColor}
                                cursor={"pointer"}
                                _hover={{ bgColor: secondaryBackgroundColor }}
                            >
                                <FiPlus size={14} />
                            </Flex>
                        </Flex>

                        <Box flex={"1"} textAlign={"right"}>
                            <Text fontSize={"11px"} color={bodyTextColor}>
                                Your offer
                            </Text>
                            <Text fontSize={"18px"} fontWeight={"800"} color={primaryColor}>
                                {formatNumber(negotiatedPrice)}
                            </Text>
                        </Box>
                    </Flex>
                </Flex>
            )}

            {/* Total & Submit */}
            <Flex
                justifyContent={"space-between"}
                alignItems={"center"}
                pt={"3"}
                borderTopWidth={"1px"}
                borderColor={borderColor}
            >
                <Text fontSize={"14px"} fontWeight={"700"} color={headerTextColor}>
                    Total Price
                </Text>
                <Text fontSize={"18px"} fontWeight={"800"} color={primaryColor}>
                    {formatNumber(negotiatedPrice)}
                </Text>
            </Flex>

            <CustomButton
                height={"46px"}
                borderRadius={"full"}
                backgroundColor={primaryColor}
                isLoading={bookService.isPending}
                onClick={handleSubmit}
                text={
                    <Flex alignItems={"center"} gap={"2"}>
                        <FiCalendar size={15} />
                        <Text>Request Booking • {formatNumber(negotiatedPrice)}</Text>
                    </Flex>
                }
            />
        </Flex>
    );
}

export default ServiceBookingModalContent;
