"use client";
import React from "react";
import { Flex, Grid, Text } from "@chakra-ui/react";
import { FiTrendingUp } from "react-icons/fi";
import useCustomTheme from "@/hooks/useTheme";

export interface KioskAnalyticsStat {
    label: string;
    value: string | number;
    caption: string;
    featured?: boolean;
}

export interface KioskAnalyticsRowProps {
    stats: KioskAnalyticsStat[];
}

export function KioskAnalyticsRow({ stats }: KioskAnalyticsRowProps) {
    const {
        mainBackgroundColor,
        headerTextColor,
        bodyTextColor,
        borderColor,
    } = useCustomTheme();

    return (
        <Grid
            w={"full"}
            templateColumns={[
                "repeat(2, 1fr)",
                "repeat(2, 1fr)",
                "repeat(4, 1fr)",
            ]}
            gap={["3", "4"]}
            mb={"5"}
        >
            {stats.map((stat, idx) =>
                stat.featured ? (
                    <Flex
                        key={stat.label || idx}
                        flexDir={"column"}
                        justifyContent={"space-between"}
                        p={["4", "5"]}
                        rounded={"20px"}
                        bg={"linear-gradient(135deg, #5D70F9 0%, #4E60E8 100%)"}
                        color={"white"}
                        shadow={"sm"}
                        minH={"108px"}
                    >
                        <Text
                            fontSize={"10px"}
                            fontWeight={"700"}
                            textTransform={"uppercase"}
                            letterSpacing={"0.6px"}
                            opacity={0.85}
                        >
                            {stat.label}
                        </Text>
                        <Text
                            fontSize={["20px", "22px", "24px"]}
                            fontWeight={"800"}
                            lineHeight={"1.2"}
                            my={"1"}
                        >
                            {stat.value}
                        </Text>
                        <Flex alignItems={"center"} gap={"1.5"} opacity={0.9}>
                            <FiTrendingUp size={12} />
                            <Text fontSize={"11px"} fontWeight={"500"}>
                                {stat.caption}
                            </Text>
                        </Flex>
                    </Flex>
                ) : (
                    <Flex
                        key={stat.label || idx}
                        flexDir={"column"}
                        justifyContent={"space-between"}
                        p={["4", "5"]}
                        rounded={"20px"}
                        bgColor={mainBackgroundColor}
                        borderWidth={"1px"}
                        borderColor={borderColor}
                        shadow={"xs"}
                        minH={"108px"}
                    >
                        <Text
                            fontSize={"10px"}
                            fontWeight={"700"}
                            textTransform={"uppercase"}
                            letterSpacing={"0.6px"}
                            color={bodyTextColor}
                        >
                            {stat.label}
                        </Text>
                        <Text
                            fontSize={["20px", "22px", "24px"]}
                            fontWeight={"800"}
                            color={headerTextColor}
                            lineHeight={"1.2"}
                            my={"1"}
                        >
                            {stat.value}
                        </Text>
                        <Text fontSize={"11px"} color={bodyTextColor}>
                            {stat.caption}
                        </Text>
                    </Flex>
                )
            )}
        </Grid>
    );
}

export default KioskAnalyticsRow;
