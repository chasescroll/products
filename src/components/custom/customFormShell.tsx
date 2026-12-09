"use client";
import React from "react";
import { Flex, Text } from "@chakra-ui/react";
import { IoIosArrowBack } from "react-icons/io";
import useCustomTheme from "@/hooks/useTheme";

export interface CustomFormShellProps {
    title: string;
    subtitle?: string;
    onBack?: () => void;
    onSubmit?: (e: React.FormEvent) => void;
    maxW?: string;
    children: React.ReactNode;
}

export default function CustomFormShell({
    title,
    subtitle,
    onBack,
    onSubmit,
    maxW = "820px",
    children,
}: CustomFormShellProps) {
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        borderColor,
    } = useCustomTheme();

    return (
        <Flex w={"full"} justifyContent={"center"} px={["4", "6", "8"]} py={"6"}>
            <Flex
                as={onSubmit ? "form" : "div"}
                onSubmit={onSubmit}
                w={"full"}
                maxW={maxW}
                flexDir={"column"}
                gap={"6"}
            >
                <Flex alignItems={"center"} gap={"3"}>
                    {onBack && (
                        <Flex
                            onClick={onBack}
                            w={"40px"}
                            h={"40px"}
                            rounded={"full"}
                            bgColor={secondaryBackgroundColor}
                            alignItems={"center"}
                            justifyContent={"center"}
                            cursor={"pointer"}
                            transition={"all 0.2s ease"}
                            _hover={{ opacity: 0.85 }}
                        >
                            <IoIosArrowBack size={"20px"} />
                        </Flex>
                    )}
                    <Flex flexDir={"column"}>
                        <Text
                            fontSize={["20px", "24px"]}
                            fontWeight={"700"}
                            color={headerTextColor}
                        >
                            {title}
                        </Text>
                        {subtitle && (
                            <Text fontSize={"13px"} color={bodyTextColor}>
                                {subtitle}
                            </Text>
                        )}
                    </Flex>
                </Flex>

                <Flex
                    flexDir={"column"}
                    gap={"5"}
                    p={["4", "6", "7"]}
                    rounded={"24px"}
                    borderWidth={"1px"}
                    borderColor={borderColor}
                    bgColor={mainBackgroundColor}
                    shadow={"sm"}
                >
                    {children}
                </Flex>
            </Flex>
        </Flex>
    );
}
