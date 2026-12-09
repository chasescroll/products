"use client";
import React from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { FiCalendar, FiMail, FiPhone, FiTag } from "react-icons/fi";
import useCustomTheme from "@/hooks/useTheme";
import { assetUrl } from "@/constants/urls";
import { formatNumber } from "@/utils/numberFormat";
import { UserImage } from "@/components/shared";
import { IUser } from "@/types/user";
import { textLimit } from "@/utils/textlimit";

export type StatusTone = "amber" | "blue" | "green" | "red" | "gray";

export interface ManagementListCardProps {
    image?: string;
    categoryTag: string;
    dateLabel: string;
    title: string;
    metaText: string;
    user?: IUser;
    userName: string;
    userRoleLabel?: string;
    userEmail?: string;
    userPhone?: string;
    statusLabel: string;
    statusTone: StatusTone;
    price: number;
    ctaLabel: string;
    onClick: () => void;
}

const TONE_STYLES: Record<
    StatusTone,
    { bg: string; color: string; dot: string }
> = {
    amber: { bg: "#FEF3C7", color: "#B45309", dot: "#F59E0B" },
    blue: { bg: "#EEF2FF", color: "#4F46E5", dot: "#6366F1" },
    green: { bg: "#DCFCE7", color: "#15803D", dot: "#22C55E" },
    red: { bg: "#FEE2E2", color: "#B91C1C", dot: "#EF4444" },
    gray: { bg: "#F3F4F6", color: "#4B5563", dot: "#9CA3AF" },
};

export function ManagementListCard({
    image,
    categoryTag,
    dateLabel,
    title,
    metaText,
    user,
    userName,
    userRoleLabel,
    userEmail,
    userPhone,
    statusLabel,
    statusTone,
    price,
    ctaLabel,
    onClick,
}: ManagementListCardProps) {
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const tone = TONE_STYLES[statusTone] || TONE_STYLES.gray;
    const resolvedImg = assetUrl(image || "");

    return (
        <Flex
            onClick={onClick}
            flexDir={"column"}
            justifyContent={"space-between"}
            w={"full"}
            h={"full"}
            bgColor={mainBackgroundColor}
            borderWidth={"1px"}
            borderColor={borderColor}
            rounded={"22px"}
            overflow={"hidden"}
            shadow={"xs"}
            cursor={"pointer"}
            transition={"all 0.2s ease"}
            _hover={{
                transform: "translateY(-2px)",
                shadow: "md",
                borderColor: primaryColor,
            }}
        >
            {/* Top Image Banner with Top-Left Dark Category Pill */}
            <Box
                pos={"relative"}
                w={"full"}
                h={"170px"}
                bgColor={secondaryBackgroundColor}
                overflow={"hidden"}
            >
                {resolvedImg ? (
                    <Image
                        src={resolvedImg}
                        alt={title}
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
                        bg={"linear-gradient(135deg, #1E3A5F 0%, #2D6A4F 100%)"}
                        color={"white"}
                        fontWeight={"700"}
                        fontSize={"14px"}
                    >
                        {categoryTag}
                    </Flex>
                )}

                <Box
                    pos={"absolute"}
                    top={"12px"}
                    left={"12px"}
                    bgColor={"rgba(15, 23, 42, 0.72)"}
                    backdropFilter={"blur(6px)"}
                    color={"white"}
                    px={"3"}
                    py={"1"}
                    rounded={"full"}
                    fontSize={"11px"}
                    fontWeight={"600"}
                >
                    {textLimit(categoryTag.replaceAll("_", " "), 20)}
                </Box>
            </Box>

            {/* Card Body */}
            <Flex flexDir={"column"} p={"4"} gap={"2.5"} flex={"1"}>
                <Flex alignItems={"center"} gap={"1.5"} color={primaryColor}>
                    <FiCalendar size={13} />
                    <Text fontSize={"12px"} fontWeight={"600"}>
                        {dateLabel}
                    </Text>
                </Flex>

                <Text
                    fontSize={"16px"}
                    fontWeight={"700"}
                    color={headerTextColor}
                    lineClamp={1}
                >
                    {title}
                </Text>

                <Flex alignItems={"center"} gap={"1.5"} color={bodyTextColor}>
                    <Box flexShrink={0}>
                        <FiTag size={12} />
                    </Box>
                    <Text fontSize={"12px"} lineClamp={1}>
                        {metaText}
                    </Text>
                </Flex>

                {/* Counterparty Avatar + Status Pill */}
                <Flex
                    alignItems={"center"}
                    justifyContent={"space-between"}
                    gap={"2"}
                    pt={"1"}
                >
                    <Flex alignItems={"center"} gap={"2"} minW={"0"} flex={"1"}>
                        {user ? (
                            <UserImage user={user} size={"2xs"} />
                        ) : (
                            <Flex
                                w={"24px"}
                                h={"24px"}
                                rounded={"full"}
                                bgColor={secondaryBackgroundColor}
                                alignItems={"center"}
                                justifyContent={"center"}
                                fontSize={"10px"}
                                fontWeight={"700"}
                                color={headerTextColor}
                                flexShrink={0}
                            >
                                {(userName || "U").charAt(0).toUpperCase()}
                            </Flex>
                        )}
                        <Flex flexDir={"column"} minW={"0"}>
                            {userRoleLabel && (
                                <Text
                                    fontSize={"10px"}
                                    fontWeight={"600"}
                                    color={bodyTextColor}
                                    textTransform={"uppercase"}
                                    letterSpacing={"0.4px"}
                                    lineHeight={"1.1"}
                                >
                                    {userRoleLabel}
                                </Text>
                            )}
                            <Text
                                fontSize={"12px"}
                                fontWeight={"600"}
                                color={headerTextColor}
                                lineClamp={1}
                            >
                                {userName}
                            </Text>
                        </Flex>
                    </Flex>

                    <Flex
                        alignItems={"center"}
                        gap={"1.5"}
                        px={"2.5"}
                        py={"1"}
                        rounded={"full"}
                        bgColor={tone.bg}
                        color={tone.color}
                        flexShrink={0}
                    >
                        <Box w={"6px"} h={"6px"} rounded={"full"} bgColor={tone.dot} />
                        <Text fontSize={"11px"} fontWeight={"600"}>
                            {statusLabel}
                        </Text>
                    </Flex>
                </Flex>

                <Flex
                    flexDir={"column"}
                    gap={"1"}
                    px={"2.5"}
                    py={"2"}
                    rounded={"12px"}
                    bgColor={secondaryBackgroundColor}
                    borderWidth={userEmail || userPhone ? "0px" : "1px"}
                    borderStyle={userEmail || userPhone ? "solid" : "dashed"}
                    borderColor={borderColor}
                >
                    <Flex alignItems={"center"} gap={"1.5"} color={bodyTextColor}>
                        <Box flexShrink={0} opacity={userEmail ? 1 : 0.6}>
                            <FiMail size={11} />
                        </Box>
                        <Text
                            fontSize={"11px"}
                            fontWeight={"500"}
                            opacity={userEmail ? 1 : 0.65}
                            fontStyle={userEmail ? "normal" : "italic"}
                            lineClamp={1}
                        >
                            {userEmail || "No email provided"}
                        </Text>
                    </Flex>
                    <Flex alignItems={"center"} gap={"1.5"} color={bodyTextColor}>
                        <Box flexShrink={0} opacity={userPhone ? 1 : 0.6}>
                            <FiPhone size={11} />
                        </Box>
                        <Text
                            fontSize={"11px"}
                            fontWeight={"500"}
                            opacity={userPhone ? 1 : 0.65}
                            fontStyle={userPhone ? "normal" : "italic"}
                            lineClamp={1}
                        >
                            {userPhone || "No phone number"}
                        </Text>
                    </Flex>
                </Flex>

                {/* Footer: Price + Primary Pill Button */}
                <Flex
                    alignItems={"center"}
                    justifyContent={"space-between"}
                    pt={"3"}
                    mt={"auto"}
                    borderTopWidth={"1px"}
                    borderColor={borderColor}
                    gap={"2"}
                >
                    <Flex flexDir={"column"}>
                        <Text
                            fontSize={"10px"}
                            fontWeight={"700"}
                            color={bodyTextColor}
                            textTransform={"uppercase"}
                            letterSpacing={"0.5px"}
                        >
                            Price
                        </Text>
                        <Text
                            fontSize={"16px"}
                            fontWeight={"800"}
                            color={headerTextColor}
                        >
                            {formatNumber(price || 0)}
                        </Text>
                    </Flex>

                    <Flex
                        alignItems={"center"}
                        justifyContent={"center"}
                        px={"4"}
                        h={"36px"}
                        rounded={"full"}
                        bgColor={"#5D70F9"}
                        color={"white"}
                        fontSize={"12px"}
                        fontWeight={"600"}
                        transition={"opacity 0.15s ease"}
                        _hover={{ opacity: 0.9 }}
                    >
                        {ctaLabel}
                    </Flex>
                </Flex>
            </Flex>
        </Flex>
    );
}

export default ManagementListCard;
