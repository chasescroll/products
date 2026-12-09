"use client";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { LoadingAnimation } from "@/components/shared";
import { useDetails } from "@/store/useUserDetails";
import useSearchStore from "@/store/useSearchData";
import { API_ENDPOINTS, buildUrl } from "@/constants/urls";
import { IEventType } from "@/types/event";
import EventCard from "./cards/eventCard";

export default function SavedEvent() {
    const { search } = useSearchStore((state) => state);
    const { userId } = useDetails((state) => state);

    const { results, isLoading, ref, isRefetching } = useInfiniteScroller({
        url: buildUrl(API_ENDPOINTS.EVENTS.SAVED, { typeID: userId }),
        limit: 20,
        filter: "id",
        name: "savedevent",
        paramsObj: {
            searchText: search.toLowerCase(),
        },
    });

    return (
        <Flex justifyContent={"center"} gap={["4", "4", "6"]} w={"full"} h={"full"} flexDirection={"column"}>
            <LoadingAnimation loading={isLoading} length={results?.length} refeching={isRefetching}>
                <Grid
                    w={"full"}
                    templateColumns={["repeat(1, 1fr)", "repeat(2, 1fr)", "repeat(2, 1fr)", "repeat(3, 1fr)"]}
                    gap={["4", "5"]}
                    alignItems={"stretch"}
                >
                    {(results as IEventType[])?.map((event, i) => (
                        <GridItem
                            key={event?.id || i}
                            display={"flex"}
                            w={"full"}
                            h={"full"}
                            ref={results.length === i + 1 ? ref : undefined}
                        >
                            <EventCard event={event} />
                        </GridItem>
                    ))}
                </Grid>
            </LoadingAnimation>
        </Flex>
    );
}
