"use client";
import React, { useEffect, useState } from "react";
import { Badge, Box, Flex, Image, Text } from "@chakra-ui/react";
import { useParams, useRouter } from "next/navigation";
import { IoIosArrowBack } from "react-icons/io";
import { FiCalendar, FiMapPin, FiMinus, FiPlus } from "react-icons/fi";
import { Star1 } from "iconsax-react";
import useCustomTheme from "@/hooks/useTheme";
import { useFetchData } from "@/hooks/useFetchData";
import { API_ENDPOINTS, ROUTES } from "@/constants/urls";
import { IRental } from "@/types/product";
import { useDetails } from "@/store/useUserDetails";
import {
    ChatBtn,
    CustomButton,
    LoadingAnimation,
    ShareLink,
    UserImage,
} from "@/components/shared";
import ReviewsSection from "@/features/kiosk/components/reviewsSection";
import RentalRequestModalContent from "@/features/kiosk/components/rentalRequestModalContent";
import { getRentalPriceDisplay } from "@/features/kiosk/utils";
import { useModal } from "@/store/useRootModalStore";
import { IMAGE_URL } from "@/lib/legacyUrls";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";

export default function RentalDetailPage() {
    const params = useParams();
    const slug = String(params?.slug || "");
    const router = useRouter();
    const { userId } = useDetails((state) => state);
    const {
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const [activeImg, setActiveImg] = useState(0);
    const [duration, setDuration] = useState(1);
    const [requestModalOpen, setRequestModalOpen] = useState(false);

    const { data, isLoading } = useFetchData<any>({
        name: `kiosk-rental-detail-${slug}`,
        endpoint: API_ENDPOINTS.RENTALS.SEARCH,
        params: { id: slug },
        enable: Boolean(slug),
    });

    const rental: IRental | undefined = data?.content?.[0] || data;
    const isOwner = rental?.creator?.userId === userId;

    useEffect(() => {
        if (slug) {
            router.prefetch(ROUTES.RENTAL.DETAIL_ADDRESS(slug));
        }
    }, [slug, router]);
    const images = (rental?.images || []).filter(Boolean);
    const priceInfo = getRentalPriceDisplay(rental);
    const unitLabel = priceInfo.primarySuffix === "hr" ? "hour" : "day";
    const maxDuration = Math.max(1, Number(rental?.maximiumNumberOfDays || 30));

    useModal({
        open: requestModalOpen && Boolean(rental),
        size: "lg",
        title: "Request Rental",
        closeBtn: true,
        close: () => setRequestModalOpen(false),
        children: rental ? (
            <RentalRequestModalContent
                rental={rental}
                initialDuration={duration}
                initialFrequency={priceInfo.primarySuffix === "hr" ? "HOURLY" : "DAILY"}
                onClose={() => setRequestModalOpen(false)}
            />
        ) : null,
    });

    const resolveSrc = (img?: string) =>
        !img ? "" : img.startsWith("http") ? img : `${IMAGE_URL}${img}`;

    return (
        <Flex w={"full"} justifyContent={"center"} px={["4", "6", "8"]} py={"6"}>
            <Flex w={"full"} maxW={"1140px"} flexDir={"column"} gap={"6"}>
                <Flex alignItems={"center"} justifyContent={"space-between"}>
                    <Flex
                        as={"button"}
                        onClick={() => router.back()}
                        alignItems={"center"}
                        gap={"2"}
                        cursor={"pointer"}
                        fontWeight={"600"}
                        fontSize={"14px"}
                    >
                        <Flex
                            w={"38px"}
                            h={"38px"}
                            rounded={"full"}
                            bgColor={secondaryBackgroundColor}
                            alignItems={"center"}
                            justifyContent={"center"}
                        >
                            <IoIosArrowBack size={"18px"} />
                        </Flex>
                        <Text>Back to Rentals</Text>
                    </Flex>
                    {rental && (
                        <ShareLink
                            data={rental}
                            type="RENTAL"
                            id={rental.id}
                            showText={false}
                        />
                    )}
                </Flex>

                <LoadingAnimation loading={isLoading}>
                    {rental && (
                        <Flex flexDir={"column"} gap={"8"}>
                            <Flex gap={"8"} flexDir={["column", "column", "row"]}>
                                <Flex flex={"1.1"} flexDir={"column"} gap={"3"}>
                                    <Box
                                        pos={"relative"}
                                        w={"full"}
                                        h={["300px", "380px", "460px"]}
                                        rounded={"24px"}
                                        overflow={"hidden"}
                                        bgColor={secondaryBackgroundColor}
                                        borderWidth={"1px"}
                                        borderColor={borderColor}
                                        display={"flex"}
                                        alignItems={"center"}
                                        justifyContent={"center"}
                                    >
                                        {images[activeImg] && (
                                            <>
                                                <Image
                                                    src={resolveSrc(images[activeImg])}
                                                    alt={""}
                                                    aria-hidden={true}
                                                    pos={"absolute"}
                                                    inset={"0"}
                                                    w={"full"}
                                                    h={"full"}
                                                    objectFit={"cover"}
                                                    filter={"blur(24px)"}
                                                    transform={"scale(1.1)"}
                                                    opacity={0.28}
                                                />
                                                <Image
                                                    src={resolveSrc(images[activeImg])}
                                                    alt={rental.name}
                                                    pos={"relative"}
                                                    zIndex={1}
                                                    w={"full"}
                                                    h={"full"}
                                                    objectFit={"contain"}
                                                />
                                            </>
                                        )}
                                    </Box>
                                    {images.length > 1 && (
                                        <Flex gap={"2.5"} overflowX={"auto"}>
                                            {images.map((img, i) => (
                                                <Box
                                                    key={i}
                                                    onClick={() => setActiveImg(i)}
                                                    w={"76px"}
                                                    h={"76px"}
                                                    rounded={"14px"}
                                                    overflow={"hidden"}
                                                    borderWidth={"2px"}
                                                    borderColor={
                                                        activeImg === i
                                                            ? primaryColor
                                                            : "transparent"
                                                    }
                                                    cursor={"pointer"}
                                                    flexShrink={0}
                                                >
                                                    <Image
                                                        src={resolveSrc(img)}
                                                        alt={`thumb-${i}`}
                                                        w={"full"}
                                                        h={"full"}
                                                        objectFit={"cover"}
                                                    />
                                                </Box>
                                            ))}
                                        </Flex>
                                    )}
                                </Flex>

                                <Flex flex={"1"} flexDir={"column"} gap={"4"}>
                                    <Flex gap={"2"} flexWrap={"wrap"}>
                                        {rental.category && (
                                            <Badge colorPalette={"purple"} rounded={"full"} px={"3"} py={"1"}>
                                                {capitalizeFLetter(
                                                    rental.category.replaceAll("_", " ")
                                                )}
                                            </Badge>
                                        )}
                                        <Badge colorPalette={"blue"} rounded={"full"} px={"3"} py={"1"}>
                                            Max {maxDuration} {unitLabel}(s)
                                        </Badge>
                                    </Flex>

                                    <Text
                                        fontSize={["22px", "26px", "30px"]}
                                        fontWeight={"800"}
                                        color={headerTextColor}
                                        lineHeight={"1.2"}
                                    >
                                        {capitalizeFLetter(rental.name)}
                                    </Text>

                                    <Flex alignItems={"center"} gap={"4"} flexWrap={"wrap"}>
                                        <Flex alignItems={"center"} gap={"1.5"}>
                                            <Star1 size={"18"} color="#F59E0B" variant="Bold" />
                                            <Text fontWeight={"700"} fontSize={"14px"}>
                                                {Number(rental.rating || 0).toFixed(1)}
                                            </Text>
                                        </Flex>
                                        {rental?.location?.state && (
                                            <Flex alignItems={"center"} gap={"1"} color={bodyTextColor} fontSize={"13px"}>
                                                <FiMapPin size={"14px"} />
                                                <Text>
                                                    {rental.location.locationDetails ||
                                                        rental.location.state}
                                                </Text>
                                            </Flex>
                                        )}
                                    </Flex>

                                    <Flex gap={"4"} alignItems={"baseline"} flexWrap={"wrap"}>
                                        <Text fontSize={["24px", "28px"]} fontWeight={"800"} color={primaryColor}>
                                            {formatNumber(priceInfo.primaryPrice)}
                                            <span style={{ fontSize: "14px", fontWeight: 500, color: bodyTextColor }}>
                                                {" "}
                                                / {priceInfo.primarySuffix}
                                            </span>
                                        </Text>
                                        {priceInfo.secondaryPrice && priceInfo.secondaryPrice > 0 && (
                                            <Text fontSize={["18px", "20px"]} fontWeight={"700"} color={headerTextColor}>
                                                {formatNumber(priceInfo.secondaryPrice)}
                                                <span style={{ fontSize: "13px", fontWeight: 500, color: bodyTextColor }}>
                                                    {" "}
                                                    / {priceInfo.secondarySuffix}
                                                </span>
                                            </Text>
                                        )}
                                    </Flex>

                                    <Text fontSize={"14px"} color={bodyTextColor} lineHeight={"1.6"}>
                                        {rental.description}
                                    </Text>

                                    {!isOwner ? (
                                        <Flex gap={"3"} pt={"2"} flexDir={["column", "row", "row"]} h={"full"} >
                                            {/* <Flex
                                                alignItems={"center"}
                                                gap={"3"}
                                                borderWidth={"1px"}
                                                borderColor={borderColor}
                                                rounded={"full"}
                                                px={"3.5"}
                                                w={"fit-content"}
                                                h={"46px"}
                                            >
                                                <Box
                                                    as={"button"}
                                                    cursor={"pointer"}
                                                    onClick={() =>
                                                        setDuration((d) => Math.max(1, d - 1))
                                                    }
                                                >
                                                    <FiMinus />
                                                </Box>
                                                <Text fontWeight={"700"} fontSize={"13px"}>
                                                    {duration} {unitLabel}(s)
                                                </Text>
                                                <Box
                                                    as={"button"}
                                                    cursor={"pointer"}
                                                    onClick={() =>
                                                        setDuration((d) =>
                                                            Math.min(maxDuration, d + 1)
                                                        )
                                                    }
                                                >
                                                    <FiPlus />
                                                </Box>
                                            </Flex> */}
                                            <Flex h={"48px"} >

                                                <CustomButton
                                                    flex={"1"}
                                                    minW={"fit-content"}
                                                    px={"3"}
                                                    height={"48px"}
                                                    borderRadius={"full"}
                                                    onClick={() => setRequestModalOpen(true)}
                                                    text={
                                                        <Flex alignItems={"center"} gap={"2"}>
                                                            <FiCalendar size={"16px"} />
                                                            <Text>
                                                                Request Rental
                                                            </Text>
                                                        </Flex>
                                                    }
                                                />
                                            </Flex>
                                        </Flex>
                                    ) : (
                                        <CustomButton
                                            text={"Edit Rental"}
                                            height={"46px"}
                                            borderRadius={"full"}
                                            onClick={() =>
                                                router.push(
                                                    `/product/create/rental/edit?id=${rental.id}`
                                                )
                                            }
                                        />
                                    )}

                                    {rental.creator && (
                                        <Flex
                                            mt={"2"}
                                            p={"4"}
                                            rounded={"20px"}
                                            bgColor={secondaryBackgroundColor}
                                            justifyContent={"space-between"}
                                            alignItems={"center"}
                                        >
                                            <Flex alignItems={"center"} gap={"3"}>
                                                <UserImage size={"sm"} user={rental.creator} />
                                                <Flex flexDir={"column"}>
                                                    <Text fontSize={"11px"} color={bodyTextColor}>
                                                        Rental Owner
                                                    </Text>
                                                    <Text fontSize={"14px"} fontWeight={"700"}>
                                                        {rental.creator.firstName}{" "}
                                                        {rental.creator.lastName}
                                                    </Text>
                                                </Flex>
                                            </Flex>
                                            {!isOwner && rental.creator.userId && (
                                                <ChatBtn userId={rental.creator.userId} />
                                            )}
                                        </Flex>
                                    )}
                                </Flex>
                            </Flex>

                            <ReviewsSection
                                typeID={rental.id}
                                reviewType="RENTAL"
                                canReview={Boolean(rental.hasBought && !rental.hasReviewed)}
                            />
                        </Flex>
                    )}
                </LoadingAnimation>
            </Flex>
        </Flex>
    );
}
