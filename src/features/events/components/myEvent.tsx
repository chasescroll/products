"use client";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { LoadingAnimation } from "@/components/shared";
import { useDetails } from "@/store/useUserDetails";
import useSearchStore from "@/store/useSearchData";
import { API_ENDPOINTS } from "@/constants/urls";
import { IEventType } from "@/types/event";
import EventCard from "./cards/eventCard";

export default function MyEvent() {
    const { userId } = useDetails((state) => state);
    const { search } = useSearchStore((state) => state);

    const { results, isLoading, ref, isRefetching } = useInfiniteScroller({
        url: API_ENDPOINTS.EVENTS.JOINED(userId),
        limit: 20,
        filter: "id",
        name: "myevent",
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
                            <EventCard event={event} isMyEvent />
                        </GridItem>
                    ))}
                </Grid>
            </LoadingAnimation>
        </Flex>
    );
}
