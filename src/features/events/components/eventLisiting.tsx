"use client";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { LoadingAnimation } from "@/components/shared";
import { useSearchParams } from "next/navigation";
import useSearchStore from "@/store/useSearchData";
import { API_ENDPOINTS } from "@/constants/urls";
import { IEventType } from "@/types/event";
import EventCard from "./cards/eventCard";

export default function EventLisiting() {
    const query = useSearchParams();
    const category = query?.get("category");
    const { search } = useSearchStore((state) => state);

    const { results, isLoading, ref, isRefetching } = useInfiniteScroller({
        url: API_ENDPOINTS.EVENTS.LIST,
        limit: 20,
        filter: "id",
        name: "listofevent",
        paramsObj: {
            eventType: category,
            eventName: search,
        },
    });

    return (
        <Flex w={"full"} h={"full"} flexDirection={"column"}>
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
