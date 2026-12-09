"use client"
import { Information, SuccessModal, Theme, Ticket } from "@/features/createEvent/components";
import { LoadingAnimation } from "@/components/shared";
import { IEventType } from "@/types/event";
import { PaginatedResponse } from "@/types/paginatedResponse";
import { IUser } from "@/types/user";
import httpService from "@/lib/httpService";
import { URLS } from "@/lib/legacyUrls";
import useEvent from "@/features/createEvent/hooks/useEvent";
import { Flex } from "@chakra-ui/react";
import { useMutation } from "@tanstack/react-query";
import { FormikProvider } from "formik";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function DraftEventPage() {

    const query = useSearchParams();
    const type = query?.get('type');
    const id = query?.get('id');

    const { formik, uploadImage, createDraft, saveToDraft, createEventFromDraft, open, setOpen, updateUserEvent } = useEvent()

    const { mutate: fetchData, isPending: isLoading } = useMutation({
        mutationKey: ['draft', id],
        mutationFn: () =>
            httpService.get("/events/drafts" + "?id=" + id),
        onSuccess: (data: any) => {
            try {
                const item: PaginatedResponse<any> = data.data;

                const admin: Array<string> = []
                const collaborator: Array<string> = []

                item.content[0]?.admins?.map((item: IUser) => {
                    return admin.push(item?.userId)
                })
                item.content[0]?.collaborators?.map((item: IUser) => {
                    return collaborator.push(item?.userId)
                })

                // setData(item.content[0]); 
                formik.setValues({
                    picUrls: item.content[0].picUrls,
                    eventType: item.content[0].eventType,
                    eventName: item.content[0].eventName,
                    eventDescription: item.content[0].eventDescription,
                    isPublic: item.content[0].isPublic,
                    currentPicUrl: item.content[0].currentPicUrl,
                    eventFunnelGroupID: item.content[0].eventFunnelGroupID,
                    attendeesVisibility: item.content[0].attendeesVisibility,
                    startTime: item.content[0].startTime,
                    endTime: item.content[0].endTime,
                    startDate: item.content[0].startDate,
                    endDate: item.content[0].endDate,
                    locationType: item.content[0].locationType,
                    currency: item.content[0].currency,
                    location: item.content[0].location,
                    productTypeData: item.content[0].productTypeData,
                    affiliates: item.content[0].affiliates,
                    collaborators: collaborator,
                    admins: admin,
                    additionalMessage: item.content[0].additionalMessage
                })
            } catch (e) {
                console.error('Error in onSuccess handler:', e);
            }
        },
    });

    useEffect(() => {
        fetchData();
    }, [])


    return (
        <FormikProvider value={formik}>
            <LoadingAnimation loading={isLoading} >
                <Flex w={"full"} justifyContent={"center"} py={"8"} >
                    <Flex maxW={"569px"} w={"full"} >
                        {!type && (
                            <Theme formik={formik} isLoading={uploadImage.isPending || createDraft.isPending || saveToDraft?.isPending} />
                        )}
                        {type === "info" && (
                            <Information formik={formik} isLoading={uploadImage.isPending || saveToDraft?.isPending} />
                        )}
                        {type === "ticket" && (
                            <Ticket formik={formik} isLoading={uploadImage.isPending || createEventFromDraft?.isPending || updateUserEvent?.isPending} />
                        )}
                    </Flex>
                    <SuccessModal open={open} setOpen={setOpen} />
                </Flex>
            </LoadingAnimation>
        </FormikProvider>
    )
}