"use client";
import React, { useState } from "react";
import { Flex, Text } from "@chakra-ui/react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { IoIosArrowBack } from "react-icons/io";
import useCustomTheme from "@/hooks/useTheme";
import { useFetchData } from "@/hooks/useFetchData";
import { IAddress, IRental } from "@/types/product";
import { LoadingAnimation, ProductImageScroller } from "@/components/shared";
import { CustomButton, CustomInput } from "@/components/custom";
import AddressManager from "@/features/kiosk/components/addressManager";
import { API_ENDPOINTS, ROUTES } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { toaster } from "@/components/ui/toaster";
import { useDetails } from "@/store/useUserDetails";
import { formatNumber } from "@/utils/numberFormat";
import { capitalizeFLetter } from "@/utils/capitalLetter";

export default function RentalAddressPage() {
    const params = useParams();
    const slug = String(params?.slug || "");
    const query = useSearchParams();
    const router = useRouter();
    const frequency = Math.max(1, Number(query?.get("frequency") || 1));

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
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const { data, isLoading } = useFetchData<any>({
        name: `rental-address-item-${slug}`,
        endpoint: API_ENDPOINTS.RENTALS.SEARCH,
        params: { id: slug },
        enable: Boolean(slug),
    });

    const rental: IRental | undefined = data?.content?.[0] || data;
    const total = Number(rental?.price || 0) * frequency;

    const createReceipt = useMutation({
        mutationFn: () =>
            httpService.post(API_ENDPOINTS.RECEIPTS.CREATE, {
                userID: userId,
                rentalID: rental?.id,
                addressedId: selectedAddress?.id,
                frequency,
                quantity: 1,
                durationFrequency: rental?.frequency || "DAILY",
                price: total,
                startDate: startDate ? new Date(startDate).toISOString() : undefined,
                endDate: endDate ? new Date(endDate).toISOString() : undefined,
            }),
        onSuccess: () => {
            toaster.create({
                title: "Rental request sent!",
                type: "success",
                closable: true,
            });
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
                        Rental Schedule & Address
                    </Text>
                </Flex>

                <LoadingAnimation loading={isLoading}>
                    <Flex gap={"6"} flexDir={["column", "column", "row"]}>
                        <Flex flex={"1.3"} flexDir={"column"} gap={"5"}>
                            <Flex
                                p={"4"}
                                rounded={"20px"}
                                borderWidth={"1px"}
                                borderColor={borderColor}
                                bgColor={mainBackgroundColor}
                                gap={"3"}
                                flexDir={["column", "row"]}
                            >
                                <CustomInput
                                    label="Start Date *"
                                    type="datetime-local"
                                    value={startDate}
                                    onValueChange={setStartDate}
                                    height={"44px"}
                                />
                                <CustomInput
                                    label="End Date *"
                                    type="datetime-local"
                                    value={endDate}
                                    onValueChange={setEndDate}
                                    height={"44px"}
                                />
                            </Flex>

                            <AddressManager
                                selectedAddressId={selectedAddress?.id || ""}
                                onSelectAddress={setSelectedAddress}
                            />
                        </Flex>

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
                                <Text fontSize={"16px"} fontWeight={"700"}>
                                    Rental Summary
                                </Text>
                                <ProductImageScroller
                                    images={rental.images}
                                    height={"160px"}
                                    objectFit={"cover"}
                                    rounded={"16px"}
                                />
                                <Flex flexDir={"column"} gap={"1.5"} fontSize={"13px"}>
                                    <Text fontSize={"15px"} fontWeight={"700"}>
                                        {capitalizeFLetter(rental.name)}
                                    </Text>
                                    <Flex justifyContent={"space-between"}>
                                        <Text color={bodyTextColor}>Duration</Text>
                                        <Text fontWeight={"600"}>
                                            {frequency}{" "}
                                            {rental.frequency?.toLowerCase() === "hourly"
                                                ? "hour(s)"
                                                : "day(s)"}
                                        </Text>
                                    </Flex>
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
                                    disable={!selectedAddress || !startDate}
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
