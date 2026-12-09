"use client"
import { Flex } from "@chakra-ui/react";
import { LoadingAnimation } from "@/components/shared";
import { FunraisingDetails } from "@/features/fundraisingDetails/components";
import { IDonationList } from "@/types/fundraising";
import { useFetchData } from "@/hooks/useFetchData";
import { PaginatedResponse } from "@/types/paginatedResponse";

export default function FundraisingDetails (
    {
        id
    } : {
        id: string
    }
) { 

    const { data, isLoading } = useFetchData<IDonationList>({name: "all-donation-details", endpoint: `/fund-raiser/single/${id}`, id: id }); 

    return (
        <LoadingAnimation loading={isLoading} >
            <Flex w={"full"} >
                <FunraisingDetails item={data as any} />
            </Flex>
        </LoadingAnimation>
    )
}