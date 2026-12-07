"use client";
import React from "react";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { useRouter, useSearchParams } from "next/navigation";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import { LoadingAnimation } from "@/components/shared";
import useKioskStore from "@/store/useKioskStore";
import { useDetails } from "@/store/useUserDetails";
import { IProduct } from "@/types/product";
import MarketplaceCard from "./marketplaceCard";
import { API_ENDPOINTS, EXTERNAL_LINKS, ROUTES } from "@/constants/urls";

export default function GetProduce({ myproduct = false }: { myproduct?: boolean }) {
    const router = useRouter();
    const query = useSearchParams();
    const frame = query?.get("frame");
    const { userId } = useDetails((state) => state);
    const { selectedFilter } = useKioskStore((state) => state);

    const { results, isLoading, ref, isRefetching } = useInfiniteScroller({
        url: API_ENDPOINTS.PRODUCTS.SEARCH,
        limit: 20,
        filter: "id",
        name: myproduct ? "my-kiosk-products" : "all-kiosk-products",
        paramsObj: {
            name: selectedFilter.name || undefined,
            category: selectedFilter.category || undefined,
            state: selectedFilter.state || undefined,
            creatorID: myproduct ? userId : undefined,
        },
    });

    const filteredResults: IProduct[] = myproduct
        ? results
        : results?.filter((item: IProduct) => item?.creator?.userId !== userId);

    const handleCardClick = (item: IProduct) => {
        if (myproduct) {
            router.push(ROUTES.KIOSK.EDIT(item.id));
        } else if (frame) {
            window.location.href = EXTERNAL_LINKS.SHARE_PRODUCT(item.id);
        } else {
            router.push(ROUTES.KIOSK.DETAIL(item.id));
        }
    };

    return (
        <Flex w={"full"} flexDir={"column"} pt={["2", "2", "4"]}>
            <LoadingAnimation
                loading={isLoading}
                length={filteredResults?.length}
                refeching={isRefetching}
            >
                <Grid
                    w={"full"}
                    templateColumns={[
                        "repeat(1, 1fr)",
                        "repeat(2, 1fr)",
                        "repeat(3, 1fr)",
                    ]}
                    gap={["4", "5", "6"]}
                >
                    {filteredResults?.map((item: IProduct, i: number) => {
                        const isLast = filteredResults.length === i + 1;
                        const displayPrice =
                            item?.hasDiscount && Number(item?.discountPrice) > 0
                                ? item.discountPrice
                                : item?.price;
                        const origPrice =
                            item?.hasDiscount && Number(item?.discountPrice) > 0
                                ? item.price
                                : undefined;

                        return (
                            <GridItem
                                key={item.id || i}
                                w={"full"}
                                ref={isLast ? ref : undefined}
                            >
                                <MarketplaceCard
                                    id={item.id}
                                    title={item.name}
                                    category={item.category}
                                    description={item.description}
                                    location={
                                        item?.location?.state ||
                                        item?.location?.locationDetails ||
                                        "Nigeria"
                                    }
                                    images={item.images}
                                    price={displayPrice}
                                    originalPrice={origPrice}
                                    rating={item.rating}
                                    ctaLabel={
                                        myproduct
                                            ? "Edit Product"
                                            : "See Product Detail"
                                    }
                                    onClick={() => handleCardClick(item)}
                                    shareType="KIOSK"
                                    shareData={item}
                                    isOwner={myproduct || item?.creator?.userId === userId}
                                    onEdit={() => router.push(ROUTES.KIOSK.EDIT(item.id))}
                                    deleteType="product"
                                    hideActions={Boolean(frame)}
                                    badgeText={
                                        item.outOfStock
                                            ? "Out of Stock"
                                            : item.hasDiscount
                                              ? "Discount"
                                              : undefined
                                    }
                                />
                            </GridItem>
                        );
                    })}
                </Grid>
            </LoadingAnimation>
        </Flex>
    );
}
