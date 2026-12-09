"use client";
import React, { useEffect, useMemo, useState, useTransition } from "react";
import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import moment from "moment";
import { FiArrowRight, FiMinus, FiPlus } from "react-icons/fi";
import useCustomTheme from "@/hooks/useTheme";
import type { IRental } from "@/types/product";
import { CustomButton } from "@/components/custom";
import { CustomDatePicker } from "@/components/shared";
import { toaster } from "@/components/ui/toaster";
import { ROUTES } from "@/constants/urls";
import { formatNumber } from "@/utils/numberFormat";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { getRentalPriceDisplay } from "../utils";

export interface RentalRequestModalContentProps {
    rental: IRental;
    initialDuration?: number;
    initialFrequency?: "DAILY" | "HOURLY";
    onClose: () => void;
}

export function RentalRequestModalContent({
    rental,
    initialDuration = 1,
    initialFrequency,
    onClose,
}: RentalRequestModalContentProps) {
    const router = useRouter();
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const priceMeta = useMemo(() => getRentalPriceDisplay(rental), [rental]);

    const defaultMode: "DAILY" | "HOURLY" =
        initialFrequency ||
        (priceMeta.primarySuffix === "hr" ? "HOURLY" : "DAILY");

    const [billingMode, setBillingMode] = useState<"DAILY" | "HOURLY">(defaultMode);
    const [duration, setDuration] = useState<number>(Math.max(1, initialDuration));
    const [quantity, setQuantity] = useState<number>(1);
    const [startDate, setStartDate] = useState<number | "">("");
    const [isNavigating, startTransition] = useTransition();

    useEffect(() => {
        if (rental?.id) {
            router.prefetch(ROUTES.RENTAL.DETAIL_ADDRESS(rental.id));
        }
    }, [rental?.id, router]);

    const maxDays = Number(rental?.maximiumNumberOfDays || 0);
    const maxDuration =
        billingMode === "HOURLY"
            ? Math.max(24, maxDays > 0 ? maxDays * 24 : 720)
            : maxDays > 1
              ? maxDays
              : 365;
    const maxQty = Math.max(1, Number(rental?.quantity || 99));

    const endDate = useMemo<number | "">(() => {
        if (!startDate) return "";
        const parsed = moment(startDate);
        if (!parsed.isValid()) return "";
        return parsed
            .add(duration, billingMode === "HOURLY" ? "hours" : "days")
            .valueOf();
    }, [startDate, duration, billingMode]);

    const unitPrice =
        billingMode === "HOURLY"
            ? priceMeta.hourlyPrice || priceMeta.primaryPrice
            : priceMeta.dailyPrice || priceMeta.primaryPrice;

    const unitLabel = billingMode === "HOURLY" ? "hour" : "day";
    const total = Number(unitPrice || 0) * duration * quantity;

    const handleContinue = () => {
        if (!startDate || !endDate) {
            toaster.create({
                title: "Please select a start date",
                type: "warning",
                closable: true,
            });
            return;
        }
        const targetUrl = ROUTES.RENTAL.DETAIL_ADDRESS(rental.id, {
            frequency: duration,
            quantity,
            durationFrequency: billingMode,
            startDate,
            endDate,
            price: total,
        });
        startTransition(() => {
            router.push(targetUrl);
            onClose();
        });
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
            {/* Rental Summary Header */}
            <Flex
                flexDir={"column"}
                gap={"1"}
                p={"3.5"}
                rounded={"16px"}
                bgColor={secondaryBackgroundColor}
            >
                <Text fontSize={"15px"} fontWeight={"700"} color={headerTextColor}>
                    {capitalizeFLetter(rental.name || "Rental")}
                </Text>
                <Flex gap={"3"} flexWrap={"wrap"} alignItems={"baseline"}>
                    {priceMeta.dailyPrice > 0 && (
                        <Text fontSize={"13px"} fontWeight={"700"} color={primaryColor}>
                            {formatNumber(priceMeta.dailyPrice)}
                            <span style={{ fontWeight: 500, color: bodyTextColor }}>
                                {" "}
                                / day
                            </span>
                        </Text>
                    )}
                    {priceMeta.hourlyPrice > 0 && (
                        <Text fontSize={"13px"} fontWeight={"700"} color={primaryColor}>
                            {formatNumber(priceMeta.hourlyPrice)}
                            <span style={{ fontWeight: 500, color: bodyTextColor }}>
                                {" "}
                                / hr
                            </span>
                        </Text>
                    )}
                </Flex>
            </Flex>

            {/* Billing Frequency Switcher (when both rates exist) */}
            {priceMeta.hasBoth && (
                <Flex flexDir={"column"} gap={"1.5"}>
                    <Text fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                        Rental Rate
                    </Text>
                    <Grid templateColumns={"1fr 1fr"} gap={"2.5"}>
                        {(["DAILY", "HOURLY"] as const).map((mode) => {
                            const active = billingMode === mode;
                            const rate =
                                mode === "DAILY"
                                    ? priceMeta.dailyPrice
                                    : priceMeta.hourlyPrice;
                            return (
                                <Flex
                                    key={mode}
                                    as={"button"}
                                    onClick={() => setBillingMode(mode)}
                                    flexDir={"column"}
                                    alignItems={"center"}
                                    p={"2.5"}
                                    rounded={"14px"}
                                    borderWidth={"1.5px"}
                                    borderColor={active ? primaryColor : borderColor}
                                    bgColor={
                                        active
                                            ? secondaryBackgroundColor
                                            : mainBackgroundColor
                                    }
                                    cursor={"pointer"}
                                >
                                    <Text
                                        fontSize={"12px"}
                                        fontWeight={"700"}
                                        color={active ? primaryColor : headerTextColor}
                                    >
                                        {mode === "DAILY" ? "Daily" : "Hourly"}
                                    </Text>
                                    <Text fontSize={"11px"} color={bodyTextColor}>
                                        {formatNumber(rate)} /{" "}
                                        {mode === "DAILY" ? "day" : "hr"}
                                    </Text>
                                </Flex>
                            );
                        })}
                    </Grid>
                </Flex>
            )}

            {/* Duration & Quantity Steppers */}
            <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"3"}>
                <Flex flexDir={"column"} gap={"1.5"}>
                    <Text fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                        Duration ({unitLabel}s)
                    </Text>
                    <Flex
                        alignItems={"center"}
                        justifyContent={"space-between"}
                        borderWidth={"1px"}
                        borderColor={borderColor}
                        rounded={"14px"}
                        px={"3.5"}
                        h={"44px"}
                        bgColor={mainBackgroundColor}
                    >
                        <Box
                            as={"button"}
                            cursor={"pointer"}
                            onClick={() => setDuration((d) => Math.max(1, d - 1))}
                        >
                            <FiMinus />
                        </Box>
                        <Text fontWeight={"700"} fontSize={"13px"} color={headerTextColor}>
                            {duration} {unitLabel}(s)
                        </Text>
                        <Box
                            as={"button"}
                            cursor={"pointer"}
                            onClick={() =>
                                setDuration((d) => Math.min(maxDuration, d + 1))
                            }
                        >
                            <FiPlus />
                        </Box>
                    </Flex>
                </Flex>

                <Flex flexDir={"column"} gap={"1.5"}>
                    <Text fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                        Quantity
                    </Text>
                    <Flex
                        alignItems={"center"}
                        justifyContent={"space-between"}
                        borderWidth={"1px"}
                        borderColor={borderColor}
                        rounded={"14px"}
                        px={"3.5"}
                        h={"44px"}
                        bgColor={mainBackgroundColor}
                    >
                        <Box
                            as={"button"}
                            cursor={"pointer"}
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        >
                            <FiMinus />
                        </Box>
                        <Text fontWeight={"700"} fontSize={"13px"} color={headerTextColor}>
                            {quantity}
                        </Text>
                        <Box
                            as={"button"}
                            cursor={"pointer"}
                            onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                        >
                            <FiPlus />
                        </Box>
                    </Flex>
                </Flex>
            </Grid>

            {/* Start & End Dates */}
            <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"3"}>
                <CustomDatePicker
                    label={"Start Date *"}
                    name={["rentalStartDate"]}
                    value={startDate}
                    setValue={(_name, val) => setStartDate(val ? Number(val) : "")}
                />
                <CustomDatePicker
                    label={"End Date (Auto)"}
                    name={["rentalEndDate"]}
                    value={endDate}
                    setValue={() => {}}
                    disabled={true}
                />
            </Grid>

            {/* Total & Submit */}
            <Flex
                justifyContent={"space-between"}
                alignItems={"center"}
                pt={"3"}
                borderTopWidth={"1px"}
                borderColor={borderColor}
            >
                <Text fontSize={"14px"} fontWeight={"700"} color={headerTextColor}>
                    Estimated Total
                </Text>
                <Text fontSize={"18px"} fontWeight={"800"} color={primaryColor}>
                    {formatNumber(total)}
                </Text>
            </Flex>

            <CustomButton
                height={"46px"}
                borderRadius={"full"}
                backgroundColor={primaryColor}
                isLoading={isNavigating}
                onClick={handleContinue}
                text={
                    <Flex alignItems={"center"} gap={"2"}>
                        <Text>Continue to Address • {formatNumber(total)}</Text>
                        <FiArrowRight size={15} />
                    </Flex>
                }
            />
        </Flex>
    );
}

export default RentalRequestModalContent;
