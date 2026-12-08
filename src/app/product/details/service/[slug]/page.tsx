"use client";
import React, { useState } from "react";
import { Badge, Box, Flex, Image, Text } from "@chakra-ui/react";
import { useParams, useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { IoIosArrowBack } from "react-icons/io";
import { FiCalendar, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { Star1 } from "iconsax-react";
import useCustomTheme from "@/hooks/useTheme";
import { useFetchData } from "@/hooks/useFetchData";
import { IService } from "@/types/product";
import { useDetails } from "@/store/useUserDetails";
import {
    ChatBtn,
    CustomDatePicker,
    LoadingAnimation,
    ShareLink,
    UserImage,
} from "@/components/shared";
import { CustomButton, CustomInput } from "@/components/custom";
import ReviewsSection from "@/features/kiosk/components/reviewsSection";
import { IMAGE_URL } from "@/lib/legacyUrls";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";
import { API_ENDPOINTS, ROUTES } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { toaster } from "@/components/ui/toaster";

export default function ServiceDetailPage() {
    const params = useParams();
    const slug = String(params?.slug || "");
    const router = useRouter();
    const { userId } = useDetails((state) => state);
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const [activeImg, setActiveImg] = useState(0);
    const [bookingDate, setBookingDate] = useState<number | "">("");
    const [notes, setNotes] = useState("");

    const { data, isLoading } = useFetchData<any>({
        name: `kiosk-service-detail-${slug}`,
        endpoint: API_ENDPOINTS.BUSINESS_SERVICE.SINGLE(slug),
        enable: Boolean(slug),
    });

    const service: IService | undefined = data?.content?.[0] || data;
    const isOwner =
        service?.vendor?.userId === userId || service?.vendorID === userId;
    const images = (service?.images || []).filter(Boolean);

    const resolveSrc = (img?: string) =>
        !img ? "" : img.startsWith("http") ? img : `${IMAGE_URL}${img}`;

    const bookService = useMutation({
        mutationFn: () =>
            httpService.post(API_ENDPOINTS.BOOKINGS.CREATE, {
                serviceID: service?.id,
                userID: userId,
                price: Number(service?.price || 0),
                description: notes.trim() || "Service booking",
                date: bookingDate ? new Date(bookingDate).toISOString() : new Date().toISOString(),
                state: service?.state || service?.location?.state,
                location: service?.location,
            }),
        onSuccess: () => {
            toaster.create({
                title: "Booking request submitted!",
                type: "success",
                closable: true,
            });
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
                        <Text>Back to Services</Text>
                    </Flex>
                    {service && (
                        <ShareLink
                            data={service}
                            type="SERVICE"
                            id={service.id}
                            showText={false}
                        />
                    )}
                </Flex>

                <LoadingAnimation loading={isLoading}>
                    {service && (
                        <Flex flexDir={"column"} gap={"8"}>
                            <Flex gap={"8"} flexDir={["column", "column", "row"]}>
                                <Flex flex={"1.1"} flexDir={"column"} gap={"3"}>
                                    <Box
                                        w={"full"}
                                        h={["280px", "360px", "440px"]}
                                        rounded={"24px"}
                                        overflow={"hidden"}
                                        bgColor={secondaryBackgroundColor}
                                        borderWidth={"1px"}
                                        borderColor={borderColor}
                                    >
                                        {images[activeImg] && (
                                            <Image
                                                src={resolveSrc(images[activeImg])}
                                                alt={service.name}
                                                w={"full"}
                                                h={"full"}
                                                objectFit={"cover"}
                                            />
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
                                        {(service.category || service.service?.category) && (
                                            <Badge colorPalette={"blue"} rounded={"full"} px={"3"} py={"1"}>
                                                {capitalizeFLetter(
                                                    (service.category || service.service?.category).replaceAll("_", " ")
                                                )}
                                            </Badge>
                                        )}
                                        <Badge colorPalette={service.hasFixedPrice ? "green" : "orange"} rounded={"full"} px={"3"} py={"1"}>
                                            {service.hasFixedPrice ? "Fixed Price" : "Negotiable"}
                                        </Badge>
                                        {service.isOnline && (
                                            <Badge colorPalette={"purple"} rounded={"full"} px={"3"} py={"1"}>
                                                Online
                                            </Badge>
                                        )}
                                    </Flex>

                                    <Text
                                        fontSize={["22px", "26px", "30px"]}
                                        fontWeight={"800"}
                                        color={headerTextColor}
                                        lineHeight={"1.2"}
                                    >
                                        {capitalizeFLetter(service.name)}
                                    </Text>

                                    <Flex alignItems={"center"} gap={"4"} flexWrap={"wrap"}>
                                        <Flex alignItems={"center"} gap={"1.5"}>
                                            <Star1 size={"18"} color="#F59E0B" variant="Bold" />
                                            <Text fontWeight={"700"} fontSize={"14px"}>
                                                {Number(service.rating || 0).toFixed(1)}
                                            </Text>
                                            <Text fontSize={"12px"} color={bodyTextColor}>
                                                ({service.totalBooking || 0} bookings)
                                            </Text>
                                        </Flex>
                                        {(service.state || service.address) && (
                                            <Flex alignItems={"center"} gap={"1"} color={bodyTextColor} fontSize={"13px"}>
                                                <FiMapPin size={"14px"} />
                                                <Text>{service.address || service.state}</Text>
                                            </Flex>
                                        )}
                                    </Flex>

                                    <Text fontSize={["24px", "28px"]} fontWeight={"800"} color={primaryColor}>
                                        {formatNumber(service.price || 0)}
                                    </Text>

                                    <Text fontSize={"14px"} color={bodyTextColor} lineHeight={"1.6"}>
                                        {service.description}
                                    </Text>

                                    {(service.email || service.phone) && (
                                        <Flex gap={"4"} flexWrap={"wrap"} fontSize={"13px"} color={bodyTextColor}>
                                            {service.phone && (
                                                <Flex alignItems={"center"} gap={"1.5"}>
                                                    <FiPhone size={"14px"} />
                                                    <Text>{service.phone}</Text>
                                                </Flex>
                                            )}
                                            {service.email && (
                                                <Flex alignItems={"center"} gap={"1.5"}>
                                                    <FiMail size={"14px"} />
                                                    <Text>{service.email}</Text>
                                                </Flex>
                                            )}
                                        </Flex>
                                    )}

                                    {/* Booking Box */}
                                    {!isOwner ? (
                                        <Flex
                                            flexDir={"column"}
                                            gap={"3"}
                                            p={"4"}
                                            rounded={"20px"}
                                            borderWidth={"1px"}
                                            borderColor={borderColor}
                                            bgColor={mainBackgroundColor}
                                        >
                                            <Text fontSize={"14px"} fontWeight={"700"}>
                                                Book this Service
                                            </Text>
                                            <CustomDatePicker
                                                label="Preferred Date *"
                                                name={["bookingDate"]}
                                                value={bookingDate}
                                                setValue={(_name, val) =>
                                                    setBookingDate(val ? Number(val) : "")
                                                }
                                            />
                                            <CustomInput
                                                textarea
                                                label="Notes / Requirements"
                                                value={notes}
                                                onValueChange={setNotes}
                                                placeholder="Tell the vendor about your event or requirements..."
                                                rows={3}
                                            />
                                            <CustomButton
                                                height={"46px"}
                                                borderRadius={"full"}
                                                isLoading={bookService.isPending}
                                                disable={!bookingDate}
                                                onClick={() => bookService.mutate()}
                                                text={
                                                    <Flex alignItems={"center"} gap={"2"}>
                                                        <FiCalendar size={"16px"} />
                                                        <Text>
                                                            Request Booking •{" "}
                                                            {formatNumber(service.price || 0)}
                                                        </Text>
                                                    </Flex>
                                                }
                                            />
                                        </Flex>
                                    ) : (
                                        <CustomButton
                                            text={"Edit Service"}
                                            height={"46px"}
                                            borderRadius={"full"}
                                            onClick={() =>
                                                router.push(
                                                    `/product/create/service/edit?id=${service.id}`
                                                )
                                            }
                                        />
                                    )}

                                    {service.vendor && (
                                        <Flex
                                            p={"4"}
                                            rounded={"20px"}
                                            bgColor={secondaryBackgroundColor}
                                            justifyContent={"space-between"}
                                            alignItems={"center"}
                                        >
                                            <Flex alignItems={"center"} gap={"3"}>
                                                <UserImage size={"sm"} user={service.vendor} />
                                                <Flex flexDir={"column"}>
                                                    <Text fontSize={"11px"} color={bodyTextColor}>
                                                        Service Provider
                                                    </Text>
                                                    <Text fontSize={"14px"} fontWeight={"700"}>
                                                        {service.vendor.firstName}{" "}
                                                        {service.vendor.lastName}
                                                    </Text>
                                                </Flex>
                                            </Flex>
                                            {!isOwner && service.vendor.userId && (
                                                <ChatBtn userId={service.vendor.userId} />
                                            )}
                                        </Flex>
                                    )}
                                </Flex>
                            </Flex>

                            <ReviewsSection
                                typeID={service.id}
                                reviewType="SERVICE"
                                canReview={Boolean(service.hasBought && !service.hasReviewed)}
                            />
                        </Flex>
                    )}
                </LoadingAnimation>
            </Flex>
        </Flex>
    );
}
