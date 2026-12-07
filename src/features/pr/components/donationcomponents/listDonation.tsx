"use client"
import { Flex } from '@chakra-ui/react'
import React, { useEffect, useState } from 'react'
import EventDonationPicker from './eventDonationPicker'
import InfiniteScrollerComponent from '@/hooks/useInfiniteScroller'
import usePr from '@/features/pr/hooks/usePr'
import { useRouter } from 'next/navigation'
import { toaster } from '@/components/ui/toaster'
import { CustomButton, LoadingAnimation } from '@/components/shared'
import { IDonationList } from '@/types/fundraising'
import httpService from '@/lib/httpService'
import { useMutation } from '@tanstack/react-query'
import { IEventType } from '@/types/event' 

export default function ListDonation({ item, setOpen }: { setSelectDonation: any, setSelectInitialDonation: any, selectDonation: string, initialDonation: string, item: IEventType, setOpen: any }) {


    const search = ""

    const router = useRouter()
    const [selectDonation, setSelectDonation] = useState("")
    const [selectDonationInitial, setSelectDonationInitial] = useState("")
    const { createFundraising } = usePr()
    const { results, isLoading: loadingList, ref, } = InfiniteScrollerComponent({ url: `/fund-raiser/user-fund-raisers${search ? `?name=${search}` : ``}`, limit: 20, filter: "id", name: "donationlist", search: search })



    const { mutate: fetchData, isPending: isLoading, data, isError } = useMutation({
        mutationKey: ['all-donation', item?.id],
        mutationFn: () =>
            httpService.get(`/pinned-fundraisers/get-pinned-event-fundraising/${item?.id}`, {
                params: {
                    id: item?.id
                },
            }),
        onSuccess: (data: any) => {
            try {
                if (data?.data?.length !== 0) {
                    setSelectDonation(data?.data[0]?.fundRaiser?.id + "")
                    setSelectDonationInitial(data?.data[0]?.fundRaiser?.id + "")
                }
            } catch (e) {
                console.error('Error in onSuccess handler:', e);
            }
        },
    });

    useEffect(() => {
        fetchData();
    }, [])

    const clickHander = () => {

        if (results?.length === 0) {
            router?.push(`/product/create/fundraising?event=${item?.id}`)
        } else if (!selectDonation) {

            toaster.create({
                title: "Select a Fundraising",
                type: "info",
                closable: true
            })
        } else if (selectDonation === selectDonationInitial) {

            toaster.create({
                title: "This Fundraising is Pinned",
                type: "info",
                closable: true
            })

        } else {
            if (selectDonation) {
                createFundraising?.mutate({
                    fundRaiserID: selectDonation,
                    eventID: item?.id,
                    userID: item?.createdBy?.userId
                })
                setOpen(false)
            }
        }
    }

    return (
        <Flex flexDirection={"column"} gap={"3"} >
            <LoadingAnimation loading={loadingList || isLoading} length={results?.length} >
                <Flex w={"full"} maxH={"60vh"} flexDir={"column"} overflowY={"auto"} gap={"3"} >
                    {results?.map((item: IDonationList, index: number) => {
                        return (
                            <Flex key={index} >
                                <EventDonationPicker items={item} selectDonation={selectDonation} setSelectDonation={setSelectDonation} />
                            </Flex>
                        )
                    })}
                </Flex>
            </LoadingAnimation>
            <Flex w={"full"} py={"1"} position={"sticky"} bottom={"-4px"} >
                <CustomButton onClick={clickHander} isLoading={createFundraising?.isPending} text={results?.length > 0 ? "Add" : "Create Fundraising"} width={"150px"} height={"40px"} fontSize={"14px"} borderRadius={"999px"} />
            </Flex>
        </Flex>
    )
}
