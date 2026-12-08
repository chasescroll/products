"use client";
import React from "react";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { useRouter, useSearchParams } from "next/navigation";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import { LoadingAnimation } from "@/components/shared";
import useKioskStore from "@/store/useKioskStore";
import { useDetails } from "@/store/useUserDetails";
import { IRental } from "@/types/product";
import MarketplaceCard from "./marketplaceCard";
import { getRentalPriceDisplay } from "../utils";
import { API_ENDPOINTS, EXTERNAL_LINKS, ROUTES } from "@/constants/urls";

export default function GetRental({ myrental = false }: { myrental?: boolean }) {
    const router = useRouter();
    const query = useSearchParams();
    const frame = query?.get("frame");
    const { userId } = useDetails((state) => state);
    const { selectedFilter } = useKioskStore((state) => state);

    const { results, isLoading, ref, isRefetching } = useInfiniteScroller({
        url: API_ENDPOINTS.RENTALS.SEARCH,
        limit: 20,
        filter: "id",
        name: myrental ? "my-kiosk-rentals" : "all-kiosk-rentals",
        paramsObj: {
            name: selectedFilter.name || undefined,
            category: selectedFilter.category || undefined,
            state: selectedFilter.state || undefined,
            userId: myrental ? userId : undefined,
        },
    });

    const filteredResults: IRental[] = myrental
        ? results
        : results?.filter((item: IRental) => item?.creator?.userId !== userId);

    const handleCardClick = (item: IRental) => {
        if (myrental) {
            router.push(ROUTES.RENTAL.EDIT(item.id));
        } else if (frame) {
            window.location.href = EXTERNAL_LINKS.SHARE_RENTAL(item.id);
        } else {
            router.push(ROUTES.RENTAL.DETAIL(item.id));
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
                    {filteredResults?.map((item: IRental, i: number) => {
                        const isLast = filteredResults.length === i + 1;
                        const priceInfo = getRentalPriceDisplay(item);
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
                                    price={priceInfo.primaryPrice}
                                    priceSuffix={priceInfo.primarySuffix}
                                    secondaryPrice={priceInfo.secondaryPrice}
                                    secondaryPriceSuffix={priceInfo.secondarySuffix}
                                    rating={item.rating}
                                    ctaLabel={
                                        myrental
                                            ? "Edit Rental"
                                            : "See Rental Detail"
                                    }
                                    onClick={() => handleCardClick(item)}
                                    shareType="RENTAL"
                                    shareData={item}
                                    isOwner={myrental || item?.creator?.userId === userId}
                                    onEdit={() => router.push(ROUTES.RENTAL.EDIT(item.id))}
                                    deleteType="rental"
                                    hideActions={Boolean(frame)}
                                />
                            </GridItem>
                        );
                    })}
                </Grid>
            </LoadingAnimation>
        </Flex>
    );
}
