"use client";
import httpService from "@/lib/httpService";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { API_ENDPOINTS, ROUTES, buildUrl } from "@/constants/urls";
import { Flex, Menu, Portal, Text } from "@chakra-ui/react";
import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { IoChevronDown } from "react-icons/io5";

export default function SelectEventOption() {
    const [data, setData] = useState<Array<{ value: string; label: string }>>([]);

    const { mutate: fetchData } = useMutation({
        mutationKey: ["event-types"],
        mutationFn: () => httpService.get(API_ENDPOINTS.EVENTS.TYPES),
        onSuccess: (res: { data?: string[] }) => {
            const list = Array.isArray(res?.data) ? res.data : [];
            setData(
                list.map((flavor) => ({
                    value: flavor,
                    label:
                        flavor.charAt(0).toUpperCase() +
                        flavor.slice(1).split("_").join(" "),
                }))
            );
        },
    });

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const {
        borderColor,
        secondaryBackgroundColor,
        headerTextColor,
        mainBackgroundColor,
    } = useCustomTheme();
    const { colorMode } = useColorMode();
    const activeBg = colorMode === "dark" ? "white" : "#18181B";
    const activeColor = colorMode === "dark" ? "#18181B" : "white";

    const router = useRouter();
    const query = useSearchParams();
    const type = query?.get("category");

    return (
        <Menu.Root>
            <Menu.Trigger cursor={"pointer"} asChild>
                <Flex
                    w={"full"}
                    justifyContent={"space-between"}
                    gap={"3"}
                    borderWidth={"1px"}
                    bgColor={mainBackgroundColor}
                    borderColor={borderColor}
                    rounded={"12px"}
                    height={"40px"}
                    fontSize={"13px"}
                    px={"3.5"}
                    fontWeight={"500"}
                    alignItems={"center"}
                    color={headerTextColor}
                >
                    <Text fontWeight={"500"} fontSize={"13px"} color={headerTextColor} lineClamp={1}>
                        {type
                            ? type.charAt(0).toUpperCase() +
                              type.slice(1).split("_").join(" ")
                            : "All Categories"}
                    </Text>
                    <IoChevronDown size={14} color={headerTextColor} />
                </Flex>
            </Menu.Trigger>
            <Portal>
                <Menu.Positioner zIndex={6000}>
                    <Menu.Content
                        bgColor={mainBackgroundColor}
                        borderWidth={"1px"}
                        borderColor={borderColor}
                        rounded={"16px"}
                        shadow={"lg"}
                        p={"1.5"}
                        maxH={"260px"}
                        overflowY={"auto"}
                        display={"flex"}
                        flexDir={"column"}
                        gap={"1"}
                    >
                        <Menu.Item
                            value=""
                            borderWidth="0"
                            outline="none"
                            bg={!type ? activeBg : "transparent"}
                            color={!type ? activeColor : headerTextColor}
                            _hover={{ bg: !type ? activeBg : secondaryBackgroundColor }}
                            cursor={"pointer"}
                            w={"full"}
                            rounded={"10px"}
                            px={"3"}
                            h={"36px"}
                            fontSize={"13px"}
                            fontWeight={!type ? "600" : "500"}
                            onClick={() => router.push(ROUTES.EVENTS.LIST)}
                        >
                            All Categories
                        </Menu.Item>
                        {data.map((subitem) => {
                            const isSelected = type === subitem.value;
                            return (
                                <Menu.Item
                                    key={subitem.value}
                                    value={subitem.value}
                                    borderWidth="0"
                                    outline="none"
                                    bg={isSelected ? activeBg : "transparent"}
                                    color={isSelected ? activeColor : headerTextColor}
                                    _hover={{
                                        bg: isSelected ? activeBg : secondaryBackgroundColor,
                                    }}
                                    cursor={"pointer"}
                                    w={"full"}
                                    rounded={"10px"}
                                    px={"3"}
                                    h={"36px"}
                                    fontSize={"13px"}
                                    fontWeight={isSelected ? "600" : "500"}
                                    onClick={() =>
                                        router.push(
                                            buildUrl(ROUTES.EVENTS.LIST, {
                                                category: subitem.value,
                                            })
                                        )
                                    }
                                >
                                    {subitem.label}
                                </Menu.Item>
                            );
                        })}
                    </Menu.Content>
                </Menu.Positioner>
            </Portal>
        </Menu.Root>
    );
}
