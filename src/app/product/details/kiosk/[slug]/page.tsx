"use client";
import React, { useState } from "react";
import { Badge, Box, Flex, Image, Text } from "@chakra-ui/react";
import { useParams, useRouter } from "next/navigation";
import { IoIosArrowBack } from "react-icons/io";
import { FiMapPin, FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import { Star1 } from "iconsax-react";
import useCustomTheme from "@/hooks/useTheme";
import { useFetchData } from "@/hooks/useFetchData";
import { API_ENDPOINTS, assetUrl, ROUTES } from "@/constants/urls";
import { IProduct } from "@/types/product";
import { useDetails } from "@/store/useUserDetails";
import {
    ChatBtn,
    CustomButton,
    LoadingAnimation,
    ShareLink,
    UserImage,
} from "@/components/shared";
import ReviewsSection from "@/features/kiosk/components/reviewsSection";
import { IMAGE_URL } from "@/lib/legacyUrls";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";

export default function KioskProductDetailPage() {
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
    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [qty, setQty] = useState(1);

    const { data, isLoading } = useFetchData<any>({
        name: `kiosk-product-detail-${slug}`,
        endpoint: API_ENDPOINTS.PRODUCTS.SEARCH,
        params: { id: slug },
        enable: Boolean(slug),
    });

    const product: IProduct | undefined = data?.content?.[0] || data;
    const isOwner = product?.creator?.userId === userId;
    const images = (product?.images || []).filter(Boolean);
    const unitPrice =
        product?.hasDiscount && Number(product?.discountPrice) > 0
            ? Number(product.discountPrice)
            : Number(product?.price || 0);

    const resolveSrc = (img?: string) => assetUrl(img || "");

    const handleBuyNow = () => {
        router.push(
            ROUTES.KIOSK.DETAIL_ADDRESS(slug, {
                qty,
                color: selectedColor || undefined,
                size: selectedSize || undefined,
            })
        );
    };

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
                        color={headerTextColor}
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
                        <Text>Back to Kiosk</Text>
                    </Flex>
                    {product && (
                        <ShareLink
                            data={product}
                            type="KIOSK"
                            id={product.id}
                            showText={false}
                        />
                    )}
                </Flex>

                <LoadingAnimation loading={isLoading}>
                    {product && (
                        <Flex flexDir={"column"} gap={"8"}>
                            <Flex gap={"8"} flexDir={["column", "column", "row"]}>
                                {/* Gallery */}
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
                                                    alt={product.name}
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

                                {/* Product Info & Purchase Card */}
                                <Flex flex={"1"} flexDir={"column"} gap={"4"}>
                                    <Flex alignItems={"center"} gap={"2"} flexWrap={"wrap"}>
                                        {product.category && (
                                            <Badge colorPalette={"blue"} rounded={"full"} px={"3"} py={"1"}>
                                                {capitalizeFLetter(
                                                    product.category.replaceAll("_", " ")
                                                )}
                                            </Badge>
                                        )}
                                        <Badge
                                            colorPalette={product.outOfStock ? "red" : "green"}
                                            rounded={"full"}
                                            px={"3"}
                                            py={"1"}
                                        >
                                            {product.outOfStock
                                                ? "Out of Stock"
                                                : `${product.quantity || 1} in stock`}
                                        </Badge>
                                    </Flex>

                                    <Text
                                        fontSize={["22px", "26px", "30px"]}
                                        fontWeight={"800"}
                                        color={headerTextColor}
                                        lineHeight={"1.2"}
                                    >
                                        {capitalizeFLetter(product.name)}
                                    </Text>

                                    <Flex alignItems={"center"} gap={"4"} flexWrap={"wrap"}>
                                        <Flex alignItems={"center"} gap={"1.5"}>
                                            <Star1 size={"18"} color="#F59E0B" variant="Bold" />
                                            <Text fontWeight={"700"} fontSize={"14px"}>
                                                {Number(product.rating || 0).toFixed(1)}
                                            </Text>
                                        </Flex>
                                        {product?.location?.state && (
                                            <Flex alignItems={"center"} gap={"1"} color={bodyTextColor} fontSize={"13px"}>
                                                <FiMapPin size={"14px"} />
                                                <Text>
                                                    {product.location.locationDetails ||
                                                        product.location.state}
                                                </Text>
                                            </Flex>
                                        )}
                                    </Flex>

                                    <Flex alignItems={"baseline"} gap={"3"}>
                                        <Text
                                            fontSize={["24px", "28px"]}
                                            fontWeight={"800"}
                                            color={primaryColor}
                                        >
                                            {formatNumber(unitPrice)}
                                        </Text>
                                        {product.hasDiscount &&
                                            Number(product.discountPrice) > 0 && (
                                                <Text
                                                    fontSize={"16px"}
                                                    color={bodyTextColor}
                                                    textDecor={"line-through"}
                                                >
                                                    {formatNumber(product.price)}
                                                </Text>
                                            )}
                                    </Flex>

                                    <Text fontSize={"14px"} color={bodyTextColor} lineHeight={"1.6"}>
                                        {product.description}
                                    </Text>

                                    {/* Color Picker */}
                                    {product.color?.length > 0 && (
                                        <Flex flexDir={"column"} gap={"2"}>
                                            <Text fontSize={"13px"} fontWeight={"600"}>
                                                Color
                                            </Text>
                                            <Flex gap={"2"} flexWrap={"wrap"}>
                                                {product.color.map((c, idx) => (
                                                    <Flex
                                                        key={idx}
                                                        as={"button"}
                                                        onClick={() => setSelectedColor(c.label)}
                                                        alignItems={"center"}
                                                        gap={"1.5"}
                                                        px={"3"}
                                                        py={"1.5"}
                                                        rounded={"full"}
                                                        borderWidth={"1.5px"}
                                                        borderColor={
                                                            selectedColor === c.label
                                                                ? primaryColor
                                                                : borderColor
                                                        }
                                                        fontSize={"12px"}
                                                        cursor={"pointer"}
                                                    >
                                                        <Box
                                                            w={"12px"}
                                                            h={"12px"}
                                                            rounded={"full"}
                                                            bgColor={c.color}
                                                            borderWidth={"1px"}
                                                            borderColor={"gray.300"}
                                                        />
                                                        <Text>{c.label}</Text>
                                                    </Flex>
                                                ))}
                                            </Flex>
                                        </Flex>
                                    )}

                                    {/* Size Picker */}
                                    {product.size?.length > 0 && (
                                        <Flex flexDir={"column"} gap={"2"}>
                                            <Text fontSize={"13px"} fontWeight={"600"}>
                                                Size
                                            </Text>
                                            <Flex gap={"2"} flexWrap={"wrap"}>
                                                {product.size.map((sz) => (
                                                    <Flex
                                                        key={sz}
                                                        as={"button"}
                                                        onClick={() => setSelectedSize(sz)}
                                                        px={"3.5"}
                                                        py={"1.5"}
                                                        rounded={"full"}
                                                        borderWidth={"1.5px"}
                                                        borderColor={
                                                            selectedSize === sz
                                                                ? primaryColor
                                                                : borderColor
                                                        }
                                                        bgColor={
                                                            selectedSize === sz
                                                                ? primaryColor
                                                                : "transparent"
                                                        }
                                                        color={
                                                            selectedSize === sz
                                                                ? "white"
                                                                : headerTextColor
                                                        }
                                                        fontSize={"12px"}
                                                        fontWeight={"600"}
                                                        cursor={"pointer"}
                                                    >
                                                        {sz}
                                                    </Flex>
                                                ))}
                                            </Flex>
                                        </Flex>
                                    )}

                                    {/* Quantity & Buy */}
                                    {!isOwner ? (
                                        <Flex
                                            gap={"3"}
                                            alignItems={"center"}
                                            pt={"2"}
                                            flexWrap={"wrap"}
                                        >
                                            <Flex
                                                alignItems={"center"}
                                                gap={"3"}
                                                borderWidth={"1px"}
                                                borderColor={borderColor}
                                                rounded={"full"}
                                                px={"3"}
                                                h={"46px"}
                                            >
                                                <Box
                                                    as={"button"}
                                                    cursor={"pointer"}
                                                    onClick={() =>
                                                        setQty((q) => Math.max(1, q - 1))
                                                    }
                                                >
                                                    <FiMinus />
                                                </Box>
                                                <Text fontWeight={"700"} minW={"24px"} textAlign={"center"}>
                                                    {qty}
                                                </Text>
                                                <Box
                                                    as={"button"}
                                                    cursor={"pointer"}
                                                    onClick={() =>
                                                        setQty((q) =>
                                                            Math.min(
                                                                product.quantity || 99,
                                                                q + 1
                                                            )
                                                        )
                                                    }
                                                >
                                                    <FiPlus />
                                                </Box>
                                            </Flex>

                                            <CustomButton
                                                flex={"1"}
                                                minW={"200px"}
                                                height={"48px"}
                                                borderRadius={"full"}
                                                disable={product.outOfStock}
                                                onClick={handleBuyNow}
                                                text={
                                                    <Flex alignItems={"center"} gap={"2"}>
                                                        <FiShoppingBag size={"16px"} />
                                                        <Text>
                                                            Buy Now •{" "}
                                                            {formatNumber(unitPrice * qty)}
                                                        </Text>
                                                    </Flex>
                                                }
                                            />
                                        </Flex>
                                    ) : (
                                        <CustomButton
                                            text={"Edit Product"}
                                            height={"46px"}
                                            borderRadius={"full"}
                                            onClick={() =>
                                                router.push(
                                                    `/product/create/kiosk/edit?id=${product.id}`
                                                )
                                            }
                                        />
                                    )}

                                    {/* Vendor Card */}
                                    {product.creator && (
                                        <Flex
                                            mt={"2"}
                                            p={"4"}
                                            rounded={"20px"}
                                            bgColor={secondaryBackgroundColor}
                                            justifyContent={"space-between"}
                                            alignItems={"center"}
                                        >
                                            <Flex alignItems={"center"} gap={"3"}>
                                                <UserImage
                                                    size={"sm"}
                                                    user={product.creator}
                                                />
                                                <Flex flexDir={"column"}>
                                                    <Text fontSize={"11px"} color={bodyTextColor}>
                                                        Seller
                                                    </Text>
                                                    <Text fontSize={"14px"} fontWeight={"700"} color={headerTextColor}>
                                                        {product.creator.firstName}{" "}
                                                        {product.creator.lastName}
                                                    </Text>
                                                </Flex>
                                            </Flex>
                                            {!isOwner && product.creator.userId && (
                                                <ChatBtn userId={product.creator.userId} />
                                            )}
                                        </Flex>
                                    )}
                                </Flex>
                            </Flex>

                            <ReviewsSection
                                typeID={product.id}
                                reviewType="PRODUCT"
                                canReview={Boolean(product.hasBought && !product.hasReviewed)}
                            />
                        </Flex>
                    )}
                </LoadingAnimation>
            </Flex>
        </Flex>
    );
}
