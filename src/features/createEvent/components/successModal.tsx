"use client"
import useCustomTheme from "@/hooks/useTheme"
import { ThumbsUpIcon } from "@/svg"
import { Flex, Text } from "@chakra-ui/react"
import { CustomButton } from "@/components/shared"
import { useModal } from "@/store/useRootModalStore"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

export default function SuccessModal(
    {
        open,
        setOpen
    }: {
        open: boolean;
        setOpen: (item: boolean) => void
    }
) {

    const {
        mainBackgroundColor,
        headerTextColor,
        bodyTextColor
    } = useCustomTheme()

    const pathname = usePathname()
    const router = useRouter()

    const query = useSearchParams();
    const id = query?.get('id');

    useModal({
        open,
        size: "sm",
        close: () => setOpen(true),
        children: (
           <Flex w={"full"} justifyContent={"center"} >
           <Flex maxW={"300px"} flexDir={"column"} alignItems={"center"} py={"8"}>
                <ThumbsUpIcon />
                <Text fontSize={"22px"} color={headerTextColor} lineHeight={"26.4px"} textAlign={"center"} fontWeight={"700"} mt={"4"} >Event {pathname?.includes("edit") ? "Updated" : "Created"} Successfully</Text>
                <Text fontSize={"14px"} color={bodyTextColor} fontWeight={"500"} maxW={"300px"} textAlign={"center"} mt={"2"} mb={"6"} lineHeight={"16.8px"} >Your event is now live. You may proceed to My Events to view it.</Text>
                <CustomButton borderWidth={"0px"}
                    onClick={() => router.push(`/product/details/events/${id}?edit=true`)} 
                    color={"white"} text='Proceed to My Event' w={"full"} borderRadius={"999px"} />
            </Flex>
           </Flex>
        ),
    })

    return null
}