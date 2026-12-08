"use client";
import React, { useEffect, useState } from "react";
import { Box, Flex, Image, Skeleton, Text } from "@chakra-ui/react";
import { FiArrowRight, FiEdit2, FiMapPin } from "react-icons/fi";
import { Star1 } from "iconsax-react";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { IMAGE_URL } from "@/lib/legacyUrls";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";
import { DeleteBtn, ShareLink } from "@/components/shared";
import { ShareType } from "@/types/share";

interface MarketplaceCardProps {
    id: string;
    title: string;
    category?: string;
    description?: string;
    location?: string;
    images?: string[];
    price?: number | string;
    originalPrice?: number | string;
    priceSuffix?: string;
    secondaryPrice?: number | string;
    secondaryPriceSuffix?: string;
    rating?: number;
    reviewCount?: number;
    ctaLabel: string;
    onClick: () => void;
    shareType: ShareType;
    shareData: any;
    isOwner?: boolean;
    onEdit?: () => void;
    deleteType?: "product" | "rental" | "service";
    hideActions?: boolean;
    badgeText?: string;
}

export default function MarketplaceCard({
    id,
    title,
    category,
    description,
    location,
    images = [],
    price,
    originalPrice,
    priceSuffix,
    secondaryPrice,
    secondaryPriceSuffix,
    rating = 0,
    reviewCount,
    ctaLabel,
    onClick,
    shareType,
    shareData,
    isOwner,
    onEdit,
    deleteType,
    hideActions,
    badgeText,
}: MarketplaceCardProps) {
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();
    const { colorMode } = useColorMode();

    const validImages = (images || []).filter(Boolean);
    const [activeIdx, setActiveIdx] = useState(0);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        if (validImages.length <= 1) return;
        const interval = setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % validImages.length);
        }, 6000);
        return () => clearInterval(interval);
    }, [validImages.length]);

    const currentImg = validImages[activeIdx];
    const resolvedSrc = currentImg
        ? currentImg.startsWith("http")
            ? currentImg
            : `${IMAGE_URL}${currentImg}`
        : "";

    const formattedPrice =
        Number(price) > 0 ? formatNumber(Number(price)) : "Contact for price";

    return (
        <Flex
            onClick={onClick}
            flexDir={"column"}
            justifyContent={"space-between"}
            w={"full"}
            h={"full"}
            bgColor={mainBackgroundColor}
            borderWidth={"1px"}
            borderColor={colorMode === "dark" ? borderColor : "#EAECF0"}
            rounded={"24px"}
            overflow={"hidden"}
            shadow={"sm"}
            cursor={"pointer"}
            transition={"all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1)"}
            _hover={{
                transform: "translateY(-3px)",
                shadow: "lg",
                borderColor: primaryColor,
            }}
        >
            {/* Top Media Carousel */}
            <Box
                pos={"relative"}
                w={"full"}
                h={["200px", "215px", "230px"]}
                bgColor={secondaryBackgroundColor}
                overflow={"hidden"}
            >
                {(!loaded || !resolvedSrc) && (
                    <Skeleton w={"full"} h={"full"} pos={"absolute"} inset={"0"} />
                )}

                {resolvedSrc && (
                    <Image
                        src={resolvedSrc}
                        alt={title}
                        w={"full"}
                        h={"full"}
                        objectFit={"cover"}
                        onLoad={() => setLoaded(true)}
                        onError={() => setLoaded(true)}
                        transition={"transform 0.4s ease"}
                        _hover={{ transform: "scale(1.04)" }}
                    />
                )}

                {/* Carousel Dots (Top Left) */}
                {validImages.length > 1 && (
                    <Flex
                        pos={"absolute"}
                        top={"3"}
                        left={"3"}
                        zIndex={"3"}
                        gap={"1.5"}
                        bgColor={"rgba(0,0,0,0.45)"}
                        backdropFilter={"blur(6px)"}
                        px={"2.5"}
                        py={"1.5"}
                        rounded={"full"}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {validImages.map((_, i) => (
                            <Box
                                key={i}
                                as={"button"}
                                onClick={() => setActiveIdx(i)}
                                w={activeIdx === i ? "16px" : "6px"}
                                h={"6px"}
                                rounded={"full"}
                                bgColor={
                                    activeIdx === i
                                        ? "white"
                                        : "rgba(255,255,255,0.45)"
                                }
                                transition={"all 0.2s ease"}
                                cursor={"pointer"}
                            />
                        ))}
                    </Flex>
                )}

                {/* Top Right Actions (Delete + Share) */}
                {!hideActions && (
                    <Flex
                        pos={"absolute"}
                        top={"3"}
                        right={"3"}
                        zIndex={"3"}
                        gap={"2"}
                        alignItems={"center"}
                        bgColor={"rgba(0,0,0,0.55)"}
                        backdropFilter={"blur(8px)"}
                        px={"2"}
                        py={"1.5"}
                        rounded={"full"}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <ShareLink
                            data={shareData}
                            type={shareType}
                            showText={false}
                            id={id}
                        />
                        {isOwner && onEdit && (
                            <Flex
                                as={"button"}
                                aria-label={"Edit listing"}
                                onClick={onEdit}
                                w={"24px"}
                                h={"24px"}
                                alignItems={"center"}
                                justifyContent={"center"}
                                color={"white"}
                                cursor={"pointer"}
                                _hover={{ color: primaryColor }}
                            >
                                <FiEdit2 size={"14px"} />
                            </Flex>
                        )}
                        {isOwner && deleteType && (
                            <Box pos={"relative"} w={"24px"} h={"24px"}>
                                <DeleteBtn
                                    id={id}
                                    name={title}
                                    isOrganizer={true}
                                    isProduct={deleteType === "product"}
                                    isRental={deleteType === "rental"}
                                    isServices={deleteType === "service"}
                                />
                            </Box>
                        )}
                    </Flex>
                )}

                {/* Bottom Gradient Overlay */}
                <Flex
                    pos={"absolute"}
                    insetX={"0"}
                    bottom={"0"}
                    pt={"10"}
                    pb={"3.5"}
                    px={"4"}
                    flexDir={"column"}
                    gap={"1"}
                    background={
                        "linear-gradient(to top, rgba(0,0,0,0.84) 0%, rgba(0,0,0,0.38) 60%, transparent 100%)"
                    }
                >
                    <Flex alignItems={"center"} gap={"2"} flexWrap={"wrap"}>
                        {category && (
                            <Box
                                bgColor={"rgba(255,255,255,0.22)"}
                                backdropFilter={"blur(8px)"}
                                borderWidth={"1px"}
                                borderColor={"rgba(255,255,255,0.25)"}
                                px={"2.5"}
                                py={"0.5"}
                                rounded={"full"}
                                w={"fit-content"}
                            >
                                <Text
                                    fontSize={"10px"}
                                    fontWeight={"600"}
                                    color={"white"}
                                    letterSpacing={"0.3px"}
                                >
                                    {capitalizeFLetter(
                                        category.replaceAll("_", " ")
                                    )}
                                </Text>
                            </Box>
                        )}
                        {badgeText && (
                            <Box
                                bgColor={primaryColor}
                                px={"2.5"}
                                py={"0.5"}
                                rounded={"full"}
                                w={"fit-content"}
                            >
                                <Text
                                    fontSize={"10px"}
                                    fontWeight={"700"}
                                    color={"white"}
                                >
                                    {badgeText}
                                </Text>
                            </Box>
                        )}
                    </Flex>

                    <Text
                        fontSize={["15px", "16px", "18px"]}
                        fontWeight={"700"}
                        color={"white"}
                        lineHeight={"1.25"}
                        lineClamp={1}
                    >
                        {capitalizeFLetter(title)}
                    </Text>

                    {location && (
                        <Flex alignItems={"center"} gap={"1"} color={"whiteAlpha.900"}>
                            <FiMapPin size={"12px"} />
                            <Text
                                fontSize={"11px"}
                                fontWeight={"500"}
                                color={"rgba(255,255,255,0.88)"}
                                lineClamp={1}
                            >
                                {location}
                            </Text>
                        </Flex>
                    )}
                </Flex>
            </Box>

            {/* Card Body */}
            <Flex
                flexDir={"column"}
                justifyContent={"space-between"}
                flex={"1"}
                p={"4"}
                gap={"3"}
            >
                <Flex flexDir={"column"} gap={"2"}>
                    {/* Rating & Price Row */}
                    <Flex
                        justifyContent={"space-between"}
                        alignItems={"center"}
                        gap={"2"}
                    >
                        <Flex alignItems={"center"} gap={"1"}>
                            <Star1 size={"16"} color="#F59E0B" variant="Bold" />
                            <Text
                                fontSize={"13px"}
                                fontWeight={"700"}
                                color={headerTextColor}
                            >
                                {Number(rating || 0).toFixed(1)}
                            </Text>
                            {reviewCount !== undefined && (
                                <Text fontSize={"12px"} color={bodyTextColor}>
                                    ({reviewCount})
                                </Text>
                            )}
                        </Flex>

                        <Flex flexDir={"column"} alignItems={"flex-end"} gap={"0.5"}>
                            <Flex alignItems={"baseline"} gap={"1.5"}>
                                {originalPrice && Number(originalPrice) > Number(price) && (
                                    <Text
                                        fontSize={"11px"}
                                        color={bodyTextColor}
                                        textDecor={"line-through"}
                                    >
                                        {formatNumber(Number(originalPrice))}
                                    </Text>
                                )}
                                <Text
                                    fontSize={["15px", "16px", "17px"]}
                                    fontWeight={"800"}
                                    color={primaryColor}
                                >
                                    {formattedPrice}
                                    {priceSuffix && (
                                        <span
                                            style={{
                                                fontSize: "11px",
                                                fontWeight: 500,
                                                color: bodyTextColor,
                                            }}
                                        >
                                            {" "}
                                            / {priceSuffix}
                                        </span>
                                    )}
                                </Text>
                            </Flex>
                            {Number(secondaryPrice) > 0 && (
                                <Text
                                    fontSize={"12px"}
                                    fontWeight={"700"}
                                    color={headerTextColor}
                                >
                                    {formatNumber(Number(secondaryPrice))}
                                    {secondaryPriceSuffix && (
                                        <span
                                            style={{
                                                fontSize: "10px",
                                                fontWeight: 500,
                                                color: bodyTextColor,
                                            }}
                                        >
                                            {" "}
                                            / {secondaryPriceSuffix}
                                        </span>
                                    )}
                                </Text>
                            )}
                        </Flex>
                    </Flex>

                    {/* Description */}
                    <Text
                        fontSize={"13px"}
                        color={bodyTextColor}
                        lineHeight={"1.45"}
                        lineClamp={2}
                        minH={"38px"}
                    >
                        {description || "No description provided."}
                    </Text>
                </Flex>

                {/* Outline Pill CTA */}
                <Flex
                    w={"full"}
                    h={"42px"}
                    rounded={"full"}
                    borderWidth={"1.5px"}
                    borderColor={primaryColor}
                    color={primaryColor}
                    alignItems={"center"}
                    justifyContent={"center"}
                    gap={"2"}
                    fontSize={"13px"}
                    fontWeight={"600"}
                    transition={"all 0.2s ease"}
                    _hover={{
                        bgColor: primaryColor,
                        color: "white",
                    }}
                >
                    <Text>{ctaLabel}</Text>
                    <FiArrowRight size={"15px"} />
                </Flex>
            </Flex>
        </Flex>
    );
}
