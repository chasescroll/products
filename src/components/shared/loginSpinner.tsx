"use client"
import { Box, Flex, Image, Spinner, Text } from "@chakra-ui/react";
import { useEffect, useRef } from "react";
import Cookies from "js-cookie"
import useCustomTheme from "@/hooks/useTheme";
import { useRouter, useSearchParams } from "next/navigation";
import { useColorMode } from "@/components/ui/color-mode";


export default function LogInSpinner() {

    const query = useSearchParams();
    const token = query?.get('token');
    const eventId = query?.get('eventId');
    const productId = query?.get('productId');
    const serviceId = query?.get('serviceId');
    const rentalId = query?.get('rentalId');
    const fundraisingId = query?.get('fundraisingId');
    const create = query?.get('create');
    const theme: any = query?.get('theme');

    const router = useRouter()
    const hasRedirectedRef = useRef(false)
    const { primaryColor, mainBackgroundColor, bodyTextColor } = useCustomTheme()
    const { setColorMode } = useColorMode()

    useEffect(() => {
        if (theme) {
            setColorMode(theme)
        }
    }, [theme, setColorMode])

    useEffect(() => {
        if (hasRedirectedRef.current) return;
        if (typeof token === "string" && token && token !== "null" && token !== "undefined") {
            // Store token in cookie
            Cookies.set("chase_token", token, {
                path: "/",
                secure: typeof window !== "undefined" && window.location.protocol === "https:",
                sameSite: "Lax",
            });
        }

        const themeQuery = theme ? `?theme=${theme}` : "";

        const timer = setTimeout(() => {
            if (hasRedirectedRef.current) return;
            hasRedirectedRef.current = true;
            if (eventId && eventId !== null && eventId !== "null") {
                router.replace(`/product/details/events/${eventId}${themeQuery}`)
            } else if (rentalId && rentalId !== null && rentalId !== "null") {
                router.replace(`/product/details/rental/${rentalId}${themeQuery}`)
            } else if (serviceId && serviceId !== null && serviceId !== "null") {
                router.replace(`/product/details/service/${serviceId}${themeQuery}`)
            } else if (productId && productId !== null && productId !== "null") {
                router.replace(`/product/details/kiosk/${productId}${themeQuery}`)
            } else if (fundraisingId && fundraisingId !== null && fundraisingId !== "null") {
                router.replace(`/product/details/fundraising/${fundraisingId}${themeQuery}`)
            } else if (create === "rental") {
                router.replace(`/product/create/rental${themeQuery}`)
            } else if (create === "service") {
                router.replace(`/product/create/service${themeQuery}`)
            } else if (create === "kiosk") {
                router.replace(`/product/create/kiosk${themeQuery}`)
            } else if (create === "event") {
                router.replace(`/product/create/events${themeQuery}`)
            } else if (create === "fundraiser") {
                router.replace(`/product/create/fundraising${themeQuery}`)
            } else {
                router.replace(`/product/events${themeQuery}`)
            }
        }, 1000);

        return () => clearTimeout(timer);
    }, [token, eventId, create, theme]);

    return (
        <Flex w={"full"} h={"full"} bgColor={mainBackgroundColor} justifyContent={"center"} alignItems={"center"} flexDir={"column"} gap={"3"} >
            <Box position={"relative"} w={"76px"} h={"76px"} display={"flex"} alignItems={"center"} justifyContent={"center"} >
                <Spinner
                    size={"xl"}
                    color={primaryColor}
                    borderWidth={"3px"}
                    w={"76px"}
                    h={"76px"}
                    position={"absolute"}
                />
                <Image alt='logo' src='/images/logo.png' w={"40px"} h={"40px"} objectFit={"contain"} />
            </Box>
            <Text fontSize={"sm"} fontWeight={"500"} color={bodyTextColor} letterSpacing={"0.5px"} >
                Loading...
            </Text>
        </Flex>
    )
}