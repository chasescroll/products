"use client"
import { Flex, Image, Text } from '@chakra-ui/react';
import { AxiosError, AxiosResponse } from 'axios';
import { usePathname } from 'next/navigation';
import React, { useState } from 'react'
import { FiTrash2 } from 'react-icons/fi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useModal } from '@/store/useRootModalStore';
import httpService from '@/lib/httpService';
import { API_ENDPOINTS } from '@/constants/urls';
import { capitalizeFLetter } from '@/utils/capitalLetter';
import CustomButton from './customButton';
import useCustomTheme from '@/hooks/useTheme';
import { toaster } from '@/components/ui/toaster';
import { bus } from '@/lib/bus';

interface Props {
    isOrganizer: boolean,
    id: string,
    draft?: boolean,
    isEvent?: boolean,
    donation?: boolean,
    isProduct?: boolean,
    isRental?: boolean,
    isServices?: boolean,
    name: string,
    inline?: boolean,
}

function DeleteBtn(props: Props) {
    const {
        id,
        isOrganizer,
        isProduct,
        isRental,
        isServices,
        draft,
        isEvent,
        name,
        donation,
        inline = false,
    } = props

    const pathname = usePathname()
    // const toast = useToast()
    const queryClient = useQueryClient()

    const {
        primaryColor
    } = useCustomTheme()

    // detete event
    const deleteEvent = useMutation({
        mutationFn: () =>
            httpService.delete(
                draft
                    ? API_ENDPOINTS.EVENTS.DELETE_DRAFT(id)
                    : donation
                      ? `/fund-raiser/${id}?id=${id}`
                      : isEvent
                        ? API_ENDPOINTS.EVENTS.DELETE_EVENT(id)
                        : isServices
                          ? API_ENDPOINTS.BUSINESS_SERVICE.DELETE(id)
                          : isRental
                            ? API_ENDPOINTS.RENTALS.DELETE(id)
                            : isProduct
                              ? API_ENDPOINTS.PRODUCTS.DELETE(id)
                              : ""
            ),
        onError: (error: AxiosError<any, any>) => {
            toaster.create({
                title:
                    error?.response?.data?.message ||
                    "Failed to delete. Please try again.",
                type: "error",
                closable: true,
            });
        },
        onSuccess: (data: AxiosResponse<any>) => {
            queryClient.invalidateQueries({ queryKey: ["draftevent"], exact: false })
            queryClient.invalidateQueries({ queryKey: ["myevent"], exact: false })
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-products"], exact: false })
            queryClient.invalidateQueries({ queryKey: ["all-kiosk-products"], exact: false })
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-rentals"], exact: false })
            queryClient.invalidateQueries({ queryKey: ["all-kiosk-rentals"], exact: false })
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-services"], exact: false })
            queryClient.invalidateQueries({ queryKey: ["all-kiosk-services"], exact: false })

            bus.emit("REFRESH", "draftevent")
            bus.emit("REFRESH", "mydonationlist")
            bus.emit("REFRESH", "myevent")

            if (data?.data?.message === "Could not delete event") { 

                toaster.create({
                    title: "Event can't be deleted, someone has registered for this event.",
                    type: "error",
                    closable: true
                })
            } else {
                if (donation) {
                    toaster.create({
                        title: "Fundraiser Deleted",
                        type: "success",
                        closable: true
                    })
                } else if (isEvent) {
                    toaster.create({
                        title: "Event Deleted",
                        type: "success",
                        closable: true
                    })
                } else if (isServices) {
                    toaster.create({
                        title: "Business Deleted",
                        type: "success",
                        closable: true
                    })
                } else if (isProduct) {
                    toaster.create({
                        title: "Product Deleted",
                        type: "success",
                        closable: true
                    })
                } else if (isRental) {
                    toaster.create({
                        title: "Rental Deleted",
                        type: "success",
                        closable: true
                    })
                } else if (draft) {
                    toaster.create({
                        title: "Draft Deleted",
                        type: "success",
                        closable: true
                    })
                }
            }
            // queryClient.refetchQueries({ queryKey: [URLS.JOINED_EVENT + user_index]})
            setOpen(false)
        }
    });

    const [open, setOpen] = useState(false)

    const handleDelete = React.useCallback((e: any) => {
        e.stopPropagation();
        deleteEvent.mutate()
    }, [deleteEvent])

    const openHandler = (item: any) => {
        item.stopPropagation();
        setOpen(true)
    }

    const handler = (event: any) => {
        event.stopPropagation();
    };


    useModal({
        open,
        close: () => setOpen(false),
        size: "xs",
        children: (
            <Flex onClick={handler} flexDirection={"row"} flexDir={"column"} width='100%' justifyContent={'center'} p={"4"} height='100%' alignItems={'center'} gap={3}>
                <Image alt='delete' src='/images/deleteaccount.svg' />
                <Text fontWeight={"700"} textAlign={'center'} fontSize={'20px'}>Delete {pathname?.includes("mydonation") ? "Fundraising" : isServices ? "Business" : isProduct ? "Product" : isRental ? "Rental" : "Event"}</Text>
                <Text textAlign={'center'} fontSize={'14px'} >Are you sure you want to delete <span style={{ fontWeight: "bold" }} >{capitalizeFLetter(name)}</span>, this action cannot be undone.</Text>
                <CustomButton borderRadius={"999px"} disabled={deleteEvent.isPending} onClick={handleDelete} isLoading={deleteEvent.isPending} fontSize={"14px"} width='100%' height='42px' backgroundColor='red' color="white" text={"Delete"} />
                <CustomButton borderRadius={"999px"} onClick={() => setOpen(false)} backgroundColor={"white"} width='100%' height='42px' borderWidth={'1px'} color={primaryColor} borderColor={primaryColor} text={"Cancel"} />
            </Flex>
        ),
    })

    return inline ? (
        <Flex
            as={"button"}
            aria-label={"Delete"}
            w={"24px"}
            h={"24px"}
            onClick={openHandler}
            justifyContent={"center"}
            alignItems={"center"}
            color={"#FCA5A5"}
            rounded={"full"}
            cursor={"pointer"}
            transition={"color 0.15s ease"}
            _hover={{ color: "#EF4444" }}
        >
            <FiTrash2 size={"14px"} />
        </Flex>
    ) : (
        <Flex
            as={"button"}
            aria-label={"Delete"}
            w={"6"}
            h={"6"}
            onClick={openHandler}
            justifyContent={"center"}
            alignItems={"center"}
            pos={"absolute"}
            top={"-14px"}
            right={"-8px"}
            zIndex={"50"}
            bg={"#F2A09B66"}
            color={"#F50A0A"}
            rounded={"full"}
            cursor={"pointer"}
        >
            <FiTrash2 size={"13px"} />
        </Flex>
    )
}

export default DeleteBtn
