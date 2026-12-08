"use client";
import React, { useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import moment from "moment";
import {
    FiCalendar,
    FiCheck,
    FiCopy,
    FiMessageCircle,
    FiMinus,
    FiPlus,
    FiStar,
} from "react-icons/fi";
import useCustomTheme from "@/hooks/useTheme";
import { assetUrl, EXTERNAL_LINKS } from "@/constants/urls";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";
import { UserImage } from "@/components/shared";
import { CustomButton } from "@/components/custom";
import { toaster } from "@/components/ui/toaster";
import type { IBooking } from "@/types/product";

export interface BookingDetailsModalContentProps {
    booking: IBooking;
    vendor: boolean;
    status: string;
    offerPrice: number;
    setOfferPrice: (price: number) => void;
    onUpdatePrice: (price: number) => void;
    onAcceptOrDecline: (accepted: boolean) => void;
    onPay: () => void;
    onMarkDone: () => void;
    onCancel: () => void;
    onDelete: () => void;
    onLeaveReview?: () => void;
    hasReviewed?: boolean;
    isUpdatingPrice: boolean;
    isAccepting: boolean;
    isDeclining: boolean;
    isPaying: boolean;
    isMarkingDone: boolean;
    isCancelling: boolean;
    isDeleting: boolean;
}

function getStatusPillMeta(status: string, vendor: boolean) {
    switch (status) {
        case "COMPLETED":
            return { label: "Completed", bg: "#DCFCE7", color: "#15803D", dot: "#22C55E" };
        case "COMPLETED_WITH_ISSUE":
            return {
                label: "Completed with issue",
                bg: "#FEE2E2",
                color: "#B91C1C",
                dot: "#EF4444",
            };
        case "APPROVED":
        case "ACCEPTED":
            return {
                label: vendor ? "Accepted — Awaiting payment" : "Accepted — Ready to pay",
                bg: "#DCFCE7",
                color: "#15803D",
                dot: "#22C55E",
            };
        case "IN_PROGRESS":
        case "AWAITING_CONFIRMATION":
            return {
                label: status === "AWAITING_CONFIRMATION" ? "Awaiting confirmation" : "In progress",
                bg: "#EEF2FF",
                color: "#4F46E5",
                dot: "#6366F1",
            };
        case "REJECTED":
        case "CANCELLED":
            return {
                label: status === "REJECTED" ? "Declined" : "Cancelled",
                bg: "#FEE2E2",
                color: "#B91C1C",
                dot: "#EF4444",
            };
        default:
            return {
                label: vendor ? "Awaiting your response" : "Awaiting vendor response",
                bg: "#FEF3C7",
                color: "#B45309",
                dot: "#F59E0B",
            };
    }
}

function truncateId(id?: string) {
    if (!id) return "—";
    if (id.length <= 16) return id;
    return `${id.slice(0, 8)}...${id.slice(-5)}`;
}

export function BookingDetailsModalContent({
    booking,
    vendor,
    status,
    offerPrice,
    setOfferPrice,
    onUpdatePrice,
    onAcceptOrDecline,
    onPay,
    onMarkDone,
    onCancel,
    onDelete,
    onLeaveReview,
    hasReviewed,
    isUpdatingPrice,
    isAccepting,
    isDeclining,
    isPaying,
    isMarkingDone,
    isCancelling,
    isDeleting,
}: BookingDetailsModalContentProps) {
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const [copied, setCopied] = useState(false);
    const [expandNote, setExpandNote] = useState(false);

    const customerNote = (booking.description || "").trim();
    const isLongNote = customerNote.length > 140;

    const svc = booking.service || booking.business;
    const counterparty = vendor
        ? booking.user
        : booking.businessOwner || booking.vendor || svc?.vendor;
    const fullName =
        [counterparty?.firstName, counterparty?.lastName]
            .filter(Boolean)
            .join(" ") ||
        counterparty?.username ||
        (vendor ? "Client" : "Vendor");
    const email = vendor
        ? counterparty?.email || "No email provided"
        : counterparty?.email || svc?.email || "No email provided";
    const phone = vendor
        ? counterparty?.data?.mobilePhone?.value || "No phone number"
        : counterparty?.data?.mobilePhone?.value || svc?.phone || "No phone number";

    const pill = getStatusPillMeta(status, vendor);
    const heroImg = assetUrl(svc?.images?.[0] || "");
    const initialPrice = Number(svc?.price || booking.price || 0);
    const currentPrice = Number(booking.price || 0);
    const fivePercentStep = Math.max(100, Math.round((initialPrice || currentPrice) * 0.05));
    const percentDiff =
        initialPrice > 0
            ? Math.round(((offerPrice - initialPrice) / initialPrice) * 100)
            : 0;
    const priceChanged = Math.round(offerPrice) !== Math.round(currentPrice);
    const canEditPrice = status === "PENDING" && !booking.hasPaid;
    const isNegotiationLocked =
        (status === "APPROVED" || status === "ACCEPTED") && !booking.hasPaid;
    const showNegotiationBlock = canEditPrice || isNegotiationLocked;
    const isFinished =
        status === "COMPLETED" ||
        status === "COMPLETED_WITH_ISSUE" ||
        status === "CANCELLED" ||
        status === "REJECTED" ||
        Boolean(booking.isCompleted);
    const canMarkDone =
        !isFinished &&
        (Boolean(booking.hasPaid) ||
            status === "IN_PROGRESS" ||
            status === "AWAITING_CONFIRMATION");

    const handleCopyId = () => {
        if (!booking.id) return;
        navigator.clipboard?.writeText(booking.id);
        setCopied(true);
        toaster.create({ title: "Receipt ID copied", type: "success", closable: true });
        setTimeout(() => setCopied(false), 1800);
    };

    const handleMessageClick = () => {
        if (counterparty?.userId) {
            window.location.href = EXTERNAL_LINKS.DASHBOARD_CHATS(counterparty.userId);
        }
    };

    const handleStepFivePercent = (dir: 1 | -1) => {
        setOfferPrice(
            Math.max(100, Math.round(Number(offerPrice || currentPrice) + dir * fivePercentStep))
        );
    };

    return (
        <Flex
            flexDir={"column"}
            w={"full"}
            minH={["auto", "auto", "full"]}
            px={"5"}
            pb={"6"}
            pt={"1"}
            gap={"4"}
        >
            {/* Status Pill */}
            <Flex justifyContent={"center"}>
                <Flex
                    alignItems={"center"}
                    gap={"1.5"}
                    px={"3"}
                    py={"1"}
                    rounded={"full"}
                    bgColor={pill.bg}
                    color={pill.color}
                >
                    <Box w={"6px"} h={"6px"} rounded={"full"} bgColor={pill.dot} />
                    <Text fontSize={"11px"} fontWeight={"600"}>
                        {pill.label}
                    </Text>
                </Flex>
            </Flex>

            {/* Hero Service Banner with Counterparty Pill */}
            <Box
                pos={"relative"}
                w={"full"}
                h={"155px"}
                rounded={"18px"}
                overflow={"hidden"}
                bgColor={secondaryBackgroundColor}
                flexShrink={0}
            >
                {heroImg ? (
                    <Image src={heroImg} alt={svc?.name || "Service"} w={"full"} h={"full"} objectFit={"cover"} />
                ) : (
                    <Flex
                        w={"full"}
                        h={"full"}
                        alignItems={"center"}
                        justifyContent={"center"}
                        bg={"linear-gradient(135deg, #1E3A5F 0%, #2D6A4F 100%)"}
                        color={"white"}
                        fontWeight={"700"}
                    >
                        {capitalizeFLetter(svc?.name || "Service")}
                    </Flex>
                )}

                <Flex
                    pos={"absolute"}
                    top={"10px"}
                    left={"10px"}
                    alignItems={"center"}
                    gap={"2"}
                    px={"2.5"}
                    py={"1.5"}
                    rounded={"full"}
                    bgColor={"rgba(15, 23, 42, 0.72)"}
                    backdropFilter={"blur(6px)"}
                    color={"white"}
                >
                    {counterparty ? (
                        <UserImage user={counterparty} size={"2xs"} />
                    ) : (
                        <Flex
                            w={"22px"}
                            h={"22px"}
                            rounded={"full"}
                            bgColor={"whiteAlpha.300"}
                            alignItems={"center"}
                            justifyContent={"center"}
                            fontSize={"10px"}
                            fontWeight={"700"}
                        >
                            {fullName.charAt(0).toUpperCase()}
                        </Flex>
                    )}
                    <Flex flexDir={"column"} pr={"1"}>
                        <Text fontSize={"11px"} fontWeight={"600"} lineHeight={"1.15"}>
                            {fullName}
                        </Text>
                        <Text fontSize={"9px"} opacity={0.8} lineHeight={"1.1"}>
                            {vendor ? "Client" : "Vendor"}
                        </Text>
                    </Flex>
                </Flex>
            </Box>

            {/* Service Name + Booking Date */}
            <Flex flexDir={"column"} gap={"1"}>
                <Text fontSize={"18px"} fontWeight={"800"} color={headerTextColor} lineHeight={"1.2"}>
                    {capitalizeFLetter(svc?.name || "Service Booking")}
                </Text>
                <Flex alignItems={"center"} gap={"1.5"} color={"#5D70F9"}>
                    <FiCalendar size={13} />
                    <Text fontSize={"12px"} fontWeight={"600"}>
                        Booking date ·{" "}
                        {moment(booking.date || booking.createdDate).format("ddd, D MMM YYYY")}
                    </Text>
                </Flex>
            </Flex>

            {/* Counterparty & Service Info Card */}
            <Flex
                flexDir={"column"}
                p={"4"}
                rounded={"18px"}
                borderWidth={"1px"}
                borderColor={borderColor}
                bgColor={mainBackgroundColor}
                gap={"3"}
            >
                <Text
                    fontSize={"10px"}
                    fontWeight={"700"}
                    color={bodyTextColor}
                    textTransform={"uppercase"}
                    letterSpacing={"0.6px"}
                >
                    {vendor ? "Client" : "Vendor"}
                </Text>

                <Flex alignItems={"center"} justifyContent={"space-between"} gap={"2"}>
                    <Flex alignItems={"center"} gap={"2.5"} minW={"0"} flex={"1"}>
                        {counterparty ? (
                            <UserImage user={counterparty} size={"sm"} />
                        ) : (
                            <Flex
                                w={"36px"}
                                h={"36px"}
                                rounded={"full"}
                                bgColor={secondaryBackgroundColor}
                                alignItems={"center"}
                                justifyContent={"center"}
                                fontWeight={"700"}
                                fontSize={"13px"}
                            >
                                {fullName.charAt(0).toUpperCase()}
                            </Flex>
                        )}
                        <Flex flexDir={"column"} minW={"0"}>
                            <Text fontSize={"13px"} fontWeight={"700"} color={headerTextColor} lineClamp={1}>
                                {fullName}
                            </Text>
                            <Text fontSize={"11px"} color={bodyTextColor} lineClamp={1}>
                                {email}
                            </Text>
                        </Flex>
                    </Flex>

                    <Flex
                        as={"button"}
                        onClick={handleMessageClick}
                        alignItems={"center"}
                        gap={"1.5"}
                        px={"3.5"}
                        h={"32px"}
                        rounded={"full"}
                        bgColor={"#EEF2FF"}
                        color={"#5D70F9"}
                        fontSize={"12px"}
                        fontWeight={"600"}
                        cursor={"pointer"}
                        flexShrink={0}
                        _hover={{ opacity: 0.9 }}
                    >
                        <FiMessageCircle size={13} />
                        <Text>Message</Text>
                    </Flex>
                </Flex>

                <Box w={"full"} h={"1px"} bgColor={borderColor} />

                <Flex flexDir={"column"} gap={"2"} fontSize={"12px"}>
                    <Flex justifyContent={"space-between"} gap={"3"}>
                        <Text color={bodyTextColor}>Payment</Text>
                        <Text
                            fontWeight={"700"}
                            color={booking.hasPaid ? "#16A34A" : "#D97706"}
                            textAlign={"right"}
                        >
                            {booking.hasPaid ? "Paid" : "Unpaid"}
                        </Text>
                    </Flex>
                    <Flex justifyContent={"space-between"} gap={"3"}>
                        <Text color={bodyTextColor}>Phone</Text>
                        <Text fontWeight={"600"} color={headerTextColor} textAlign={"right"}>
                            {phone}
                        </Text>
                    </Flex>
                    <Flex justifyContent={"space-between"} alignItems={"center"} gap={"3"}>
                        <Text color={bodyTextColor}>Receipt ID</Text>
                        <Flex
                            alignItems={"center"}
                            gap={"1.5"}
                            cursor={"pointer"}
                            onClick={handleCopyId}
                            color={headerTextColor}
                        >
                            <Text fontWeight={"600"} fontFamily={"mono"} fontSize={"11px"}>
                                {truncateId(booking.id)}
                            </Text>
                            {copied ? (
                                <FiCheck size={13} color={"#16A34A"} />
                            ) : (
                                <FiCopy size={13} color={primaryColor} />
                            )}
                        </Flex>
                    </Flex>

                    {/* Dedicated Full-Width Customer Note Block */}
                    <Flex
                        flexDir={"column"}
                        gap={"1.5"}
                        mt={"1"}
                        p={"3"}
                        rounded={"12px"}
                        bgColor={secondaryBackgroundColor}
                        borderWidth={customerNote ? "0px" : "1px"}
                        borderStyle={customerNote ? "solid" : "dashed"}
                        borderColor={borderColor}
                    >
                        <Text
                            fontSize={"10px"}
                            fontWeight={"700"}
                            color={bodyTextColor}
                            textTransform={"uppercase"}
                            letterSpacing={"0.5px"}
                        >
                            {vendor ? "Customer note" : "Your note"}
                        </Text>
                        <Text
                            fontSize={"12px"}
                            fontWeight={customerNote ? "500" : "400"}
                            fontStyle={customerNote ? "normal" : "italic"}
                            color={customerNote ? headerTextColor : bodyTextColor}
                            opacity={customerNote ? 1 : 0.7}
                            lineHeight={"1.55"}
                            whiteSpace={"pre-wrap"}
                            wordBreak={"break-word"}
                            lineClamp={expandNote ? undefined : 3}
                        >
                            {customerNote || "No note provided"}
                        </Text>
                        {isLongNote && (
                            <Text
                                as={"button"}
                                alignSelf={"flex-start"}
                                fontSize={"11px"}
                                fontWeight={"700"}
                                color={"#5D70F9"}
                                cursor={"pointer"}
                                onClick={() => setExpandNote((prev) => !prev)}
                            >
                                {expandNote ? "Show less" : "Show more"}
                            </Text>
                        )}
                    </Flex>
                </Flex>
            </Flex>

            {/* ORDER SUMMARY + 5% Price Negotiation Card */}
            <Flex
                flexDir={"column"}
                p={"4"}
                rounded={"18px"}
                bgColor={secondaryBackgroundColor}
                gap={"2.5"}
            >
                <Flex justifyContent={"space-between"} alignItems={"center"}>
                    <Text
                        fontSize={"10px"}
                        fontWeight={"700"}
                        color={bodyTextColor}
                        textTransform={"uppercase"}
                        letterSpacing={"0.6px"}
                    >
                        Order Summary
                    </Text>
                    {percentDiff !== 0 && (
                        <Text
                            fontSize={"11px"}
                            fontWeight={"700"}
                            color={percentDiff < 0 ? "#DC2626" : "#16A34A"}
                        >
                            {percentDiff > 0 ? `+${percentDiff}%` : `${percentDiff}%`}
                        </Text>
                    )}
                </Flex>

                <Flex justifyContent={"space-between"} fontSize={"12px"}>
                    <Text color={bodyTextColor}>Service initial price</Text>
                    <Text
                        fontWeight={"600"}
                        color={percentDiff !== 0 ? bodyTextColor : headerTextColor}
                        textDecor={percentDiff !== 0 ? "line-through" : "none"}
                    >
                        {formatNumber(initialPrice)}
                    </Text>
                </Flex>

                {/* Inline 5% Price Negotiation Section (Users & Vendors) */}
                {showNegotiationBlock && (
                    <Flex
                        flexDir={"column"}
                        gap={"2.5"}
                        p={"3"}
                        mt={"1"}
                        rounded={"14px"}
                        bgColor={mainBackgroundColor}
                        borderWidth={"1px"}
                        borderColor={borderColor}
                        opacity={isNegotiationLocked ? 0.55 : 1}
                    >
                        <Text fontSize={"11px"} fontWeight={"600"} color={bodyTextColor}>
                            {isNegotiationLocked
                                ? "Price accepted — negotiation disabled"
                                : "You can negotiate this price by 5%"}
                        </Text>

                        <Flex alignItems={"center"} justifyContent={"space-between"} gap={"2.5"}>
                            <Flex
                                alignItems={"center"}
                                rounded={"full"}
                                borderWidth={"1px"}
                                borderColor={borderColor}
                                bgColor={secondaryBackgroundColor}
                                overflow={"hidden"}
                                h={"38px"}
                            >
                                <Flex
                                    as={"button"}
                                    aria-label={"Decrease price by 5%"}
                                    onClick={() => {
                                        if (!isNegotiationLocked) handleStepFivePercent(-1);
                                    }}
                                    w={"44px"}
                                    h={"full"}
                                    alignItems={"center"}
                                    justifyContent={"center"}
                                    color={headerTextColor}
                                    cursor={isNegotiationLocked ? "not-allowed" : "pointer"}
                                    borderRightWidth={"1px"}
                                    borderColor={borderColor}
                                    _hover={isNegotiationLocked ? undefined : { opacity: 0.8 }}
                                >
                                    <FiMinus size={13} />
                                </Flex>
                                <Flex
                                    as={"button"}
                                    aria-label={"Increase price by 5%"}
                                    onClick={() => {
                                        if (!isNegotiationLocked) handleStepFivePercent(1);
                                    }}
                                    w={"44px"}
                                    h={"full"}
                                    alignItems={"center"}
                                    justifyContent={"center"}
                                    color={headerTextColor}
                                    cursor={isNegotiationLocked ? "not-allowed" : "pointer"}
                                    _hover={isNegotiationLocked ? undefined : { opacity: 0.8 }}
                                >
                                    <FiPlus size={13} />
                                </Flex>
                            </Flex>

                            <CustomButton
                                text={"Update Price"}
                                width={"120px"}
                                height={"38px"}
                                fontSize={"12px"}
                                borderRadius={"full"}
                                backgroundColor={"#5D70F9"}
                                disable={isNegotiationLocked || !priceChanged}
                                isLoading={isUpdatingPrice}
                                onClick={() => {
                                    if (!isNegotiationLocked) onUpdatePrice(offerPrice);
                                }}
                            />
                        </Flex>
                    </Flex>
                )}

                <Box w={"full"} h={"1px"} bgColor={borderColor} my={"1"} />

                <Flex justifyContent={"space-between"} alignItems={"center"}>
                    <Text fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                        Total price
                    </Text>
                    <Text fontSize={"18px"} fontWeight={"800"} color={headerTextColor}>
                        {formatNumber(canEditPrice ? offerPrice : currentPrice)}
                    </Text>
                </Flex>
            </Flex>

            {/* Bottom Action Footer (CSS Grid prevents horizontal overflow) */}
            <Box pt={"2"} mt={"auto"} w={"full"}>
                {vendor && status === "PENDING" && !booking.hasPaid && (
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
                            isLoading={isDeclining}
                            disable={isAccepting}
                            onClick={() => onAcceptOrDecline(false)}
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
                            isLoading={isAccepting}
                            disable={isDeclining}
                            onClick={() => onAcceptOrDecline(true)}
                        />
                    </Grid>
                )}

                {!vendor &&
                    (status === "APPROVED" || status === "ACCEPTED") &&
                    !booking.hasPaid && (
                        <Grid templateColumns={"repeat(2, minmax(0, 1fr))"} gap={"3"} w={"full"}>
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
                                isLoading={isCancelling}
                                disable={isPaying}
                                onClick={onCancel}
                            />
                            <CustomButton
                                text={`Pay ${formatNumber(currentPrice)}`}
                                width={"full"}
                                minW={"0"}
                                backgroundColor={"#5D70F9"}
                                color={"white"}
                                borderRadius={"full"}
                                height={"44px"}
                                fontSize={"13px"}
                                isLoading={isPaying}
                                disable={isCancelling}
                                onClick={onPay}
                            />
                        </Grid>
                    )}

                {!vendor && status === "PENDING" && !booking.hasPaid && (
                    <CustomButton
                        text={"Cancel Booking"}
                        width={"full"}
                        backgroundColor={"transparent"}
                        color={"#DC2626"}
                        borderWidth={"1px"}
                        borderColor={"#FECACA"}
                        borderRadius={"full"}
                        height={"44px"}
                        fontSize={"13px"}
                        isLoading={isCancelling}
                        onClick={onCancel}
                    />
                )}

                {canMarkDone &&
                    (vendor && status === "AWAITING_CONFIRMATION" ? (
                        <Flex
                            w={"full"}
                            h={"42px"}
                            rounded={"full"}
                            bgColor={"#EEF2FF"}
                            color={"#5D70F9"}
                            alignItems={"center"}
                            justifyContent={"center"}
                            fontSize={"13px"}
                            fontWeight={"600"}
                        >
                            Waiting for client to mark as done
                        </Flex>
                    ) : booking.hasPaid ? (
                        <CustomButton
                            text={vendor ? "Mark as Done" : "Mark as Done"}
                            width={"full"}
                            backgroundColor={"#10B981"}
                            color={"white"}
                            borderRadius={"full"}
                            height={"44px"}
                            fontSize={"13px"}
                            isLoading={isMarkingDone}
                            onClick={onMarkDone}
                        />
                    ) : (
                        <Grid templateColumns={"repeat(2, minmax(0, 1fr))"} gap={"3"} w={"full"}>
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
                                isLoading={isCancelling}
                                disable={isMarkingDone}
                                onClick={onCancel}
                            />
                            <CustomButton
                                text={"Mark as Done"}
                                width={"full"}
                                minW={"0"}
                                backgroundColor={"#10B981"}
                                color={"white"}
                                borderRadius={"full"}
                                height={"44px"}
                                fontSize={"13px"}
                                isLoading={isMarkingDone}
                                disable={isCancelling}
                                onClick={onMarkDone}
                            />
                        </Grid>
                    ))}
                {!vendor &&
                    (status === "COMPLETED" ||
                        status === "COMPLETED_WITH_ISSUE" ||
                        Boolean(booking.isCompleted)) &&
                    (hasReviewed ? (
                        <Flex
                            w={"full"}
                            h={"42px"}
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
                    ) : onLeaveReview ? (
                        <CustomButton
                            text={
                                <Flex alignItems={"center"} gap={"2"}>
                                    <FiStar size={15} />
                                    <Text>Leave a Review</Text>
                                </Flex>
                            }
                            width={"full"}
                            backgroundColor={"#5D70F9"}
                            color={"white"}
                            borderRadius={"full"}
                            height={"44px"}
                            fontSize={"13px"}
                            onClick={onLeaveReview}
                        />
                    ) : null)}
            </Box>
        </Flex>
    );
}

export default BookingDetailsModalContent;
