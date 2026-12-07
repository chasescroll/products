"use client";
import React from "react";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { useRouter, useSearchParams } from "next/navigation";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import { LoadingAnimation } from "@/components/shared";
import useKioskStore from "@/store/useKioskStore";
import { useDetails } from "@/store/useUserDetails";
import { IService } from "@/types/product";
import MarketplaceCard from "./marketplaceCard";
import { API_ENDPOINTS, EXTERNAL_LINKS, ROUTES } from "@/constants/urls";

export default function GetServices({ myservice = false }: { myservice?: boolean }) {
    const router = useRouter();
    const query = useSearchParams();
    const frame = query?.get("frame");
    const { userId } = useDetails((state) => state);
    const { selectedFilter } = useKioskStore((state) => state);

    const { results, isLoading, ref, isRefetching } = useInfiniteScroller({
        url: API_ENDPOINTS.BUSINESS_SERVICE.SEARCH,
        limit: 20,
        filter: "id",
        name: myservice ? "my-kiosk-services" : "all-kiosk-services",
        paramsObj: {
            name: selectedFilter.name || undefined,
            category: selectedFilter.category || undefined,
            state: selectedFilter.state || undefined,
            vendorID: myservice ? userId : undefined,
        },
    });

    const filteredResults: IService[] = myservice
        ? results
        : results?.filter(
              (item: IService) =>
                  item?.vendor?.userId !== userId && item?.vendorID !== userId
          );

    const handleCardClick = (item: IService) => {
        if (myservice) {
            router.push(ROUTES.SERVICE.EDIT(item.id));
        } else if (frame) {
            window.location.href = EXTERNAL_LINKS.SHARE_SERVICE(item.id);
        } else {
            router.push(ROUTES.SERVICE.DETAIL(item.id));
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
                    {filteredResults?.map((item: IService, i: number) => {
                        const isLast = filteredResults.length === i + 1;
                        return (
                            <GridItem
                                key={item.id || i}
                                w={"full"}
                                ref={isLast ? ref : undefined}
                            >
                                <MarketplaceCard
                                    id={item.id}
                                    title={item.name}
                                    category={item.category || item?.service?.category}
                                    description={item.description}
                                    location={
                                        item?.state ||
                                        item?.location?.state ||
                                        item?.address ||
                                        (item?.isOnline ? "Online" : "Nigeria")
                                    }
                                    images={item.images}
                                    price={item.price}
                                    rating={item.rating}
                                    reviewCount={item.totalBooking}
                                    ctaLabel={
                                        myservice
                                            ? "Edit Service"
                                            : "See Service Detail"
                                    }
                                    onClick={() => handleCardClick(item)}
                                    shareType="SERVICE"
                                    shareData={item}
                                    isOwner={
                                        myservice ||
                                        item?.vendor?.userId === userId ||
                                        item?.vendorID === userId
                                    }
                                    onEdit={() => router.push(ROUTES.SERVICE.EDIT(item.id))}
                                    deleteType="service"
                                    hideActions={Boolean(frame)}
                                    badgeText={item.isOnline ? "Online" : undefined}
                                />
                            </GridItem>
                        );
                    })}
                </Grid>
            </LoadingAnimation>
        </Flex>
    );
}
