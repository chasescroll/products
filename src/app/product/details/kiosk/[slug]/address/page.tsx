"use client";
import React, { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { IoIosArrowBack } from "react-icons/io";
import useCustomTheme from "@/hooks/useTheme";
import { useFetchData } from "@/hooks/useFetchData";
import { IAddress, IProduct } from "@/types/product";
import { CustomButton, LoadingAnimation, ProductImageScroller } from "@/components/shared";
import AddressManager from "@/features/kiosk/components/addressManager";
import { API_ENDPOINTS, ROUTES } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { toaster } from "@/components/ui/toaster";
import usePaystackStore from "@/store/usePaystack";
import { useDetails } from "@/store/useUserDetails";
import { formatNumber } from "@/utils/numberFormat";
import { capitalizeFLetter } from "@/utils/capitalLetter";

const PAYSTACK_KEY = process.env.NEXT_PUBLIC_PAYSTACK_KEY as string;

export default function KioskProductCheckoutPage() {
    const params = useParams();
    const slug = String(params?.slug || "");
    const query = useSearchParams();
    const router = useRouter();

    const qty = Math.max(1, Number(query?.get("qty") || 1));
    const color = query?.get("color") || "";
    const size = query?.get("size") || "";

    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const { userId } = useDetails((state) => state);
    const { setPaystackConfig, setDataID, setMessage } = usePaystackStore(
        (state) => state
    );

    const [selectedAddress, setSelectedAddress] = useState<IAddress | null>(null);

    const { data, isLoading } = useFetchData<any>({
        name: `kiosk-checkout-product-${slug}`,
        endpoint: API_ENDPOINTS.PRODUCTS.SEARCH,
        params: { id: slug },
        enable: Boolean(slug),
    });

    const product: IProduct | undefined = data?.content?.[0] || data;
    const unitPrice =
        product?.hasDiscount && Number(product?.discountPrice) > 0
            ? Number(product.discountPrice)
            : Number(product?.price || 0);
    const total = unitPrice * qty;

    const checkoutMutation = useMutation({
        mutationFn: async () => {
            if (!product || !selectedAddress) throw new Error("Missing details");
            const orderRes = await httpService.post(API_ENDPOINTS.ORDERS.CREATE, {
                productId: product.id,
                userId,
                vendorId: product?.creator?.userId,
                quantity: qty,
                total,
                addressId: selectedAddress.id,
                state: selectedAddress.state,
                location: selectedAddress.location,
                color: color || undefined,
                size: size || undefined,
            });
            const createdOrder = orderRes?.data?.content || orderRes?.data;
            const orderId = createdOrder?.id || product.id;

            const payRes = await httpService.post(API_ENDPOINTS.PAYMENTS.CREATE_CUSTOM_ORDER, {
                seller: product?.creator?.userId,
                price: total,
                currency: "NGN",
                orderType: "PRODUCT",
                typeID: orderId,
            });

            return { orderId, payPayload: payRes?.data?.content };
        },
        onSuccess: ({ orderId, payPayload }) => {
            if (!payPayload?.orderCode || !payPayload?.email) {
                toaster.create({
                    title: "Order created!",
                    type: "success",
                    closable: true,
                });
                router.push(ROUTES.KIOSK.ORDER_DETAIL(orderId));
                return;
            }
            setDataID(orderId);
            setMessage({
                donation: false,
                booking: false,
                product: true,
                rental: false,
                service: false,
                event: false,
            });
            setPaystackConfig({
                email: payPayload.email,
                amount: Number(payPayload.orderTotal || total) * 100,
                reference: payPayload.orderCode,
                publicKey: PAYSTACK_KEY,
            });
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Checkout failed",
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
                        Checkout & Shipping Address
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

                        {product && (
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
                                    Order Summary
                                </Text>
                                <ProductImageScroller
                                    images={product.images}
                                    height={"160px"}
                                    objectFit={"cover"}
                                    rounded={"16px"}
                                />
                                <Flex flexDir={"column"} gap={"1.5"} fontSize={"13px"}>
                                    <Text fontSize={"15px"} fontWeight={"700"} color={headerTextColor}>
                                        {capitalizeFLetter(product.name)}
                                    </Text>
                                    <Flex justifyContent={"space-between"}>
                                        <Text color={bodyTextColor}>Quantity</Text>
                                        <Text fontWeight={"600"}>{qty}</Text>
                                    </Flex>
                                    {color && (
                                        <Flex justifyContent={"space-between"}>
                                            <Text color={bodyTextColor}>Color</Text>
                                            <Text fontWeight={"600"}>{color}</Text>
                                        </Flex>
                                    )}
                                    {size && (
                                        <Flex justifyContent={"space-between"}>
                                            <Text color={bodyTextColor}>Size</Text>
                                            <Text fontWeight={"600"}>{size}</Text>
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
                                            Total
                                        </Text>
                                        <Text fontSize={"18px"} fontWeight={"800"} color={primaryColor}>
                                            {formatNumber(total)}
                                        </Text>
                                    </Flex>
                                </Flex>

                                <CustomButton
                                    text={`Pay ${formatNumber(total)}`}
                                    height={"48px"}
                                    borderRadius={"full"}
                                    isLoading={checkoutMutation.isPending}
                                    disable={!selectedAddress}
                                    onClick={() => checkoutMutation.mutate()}
                                />
                            </Flex>
                        )}
                    </Flex>
                </LoadingAnimation>
            </Flex>
        </Flex>
    );
}
