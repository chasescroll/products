"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
    createListCollection,
    Flex,
    Portal,
    Select,
    Text,
} from "@chakra-ui/react";
import { getIn, useFormikContext } from "formik";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

export interface CustomSelectOption {
    value: string;
    label: string;
}

export interface CustomSelectProps {
    name?: string;
    value?: string;
    onChange?: (value: string) => void;
    data?: Array<{ value?: string; label?: string }>;
    options?: CustomSelectOption[];
    label?: string;
    placeholder?: string;
    variant?: "outline" | "subtle";
    size?: "xs" | "sm" | "md" | "lg";
    height?: string;
    rounded?: string;
    bgColor?: string;
    color?: string;
    borderColor?: string;
    borderWidth?: string;
    px?: string;
    error?: string;
    disabled?: boolean;
    includeEmptyOption?: string;
}

function useOptionalFormik() {
    try {
        return useFormikContext<Record<string, unknown>>();
    } catch {
        return null;
    }
}

export default function CustomSelect({
    name,
    value: propValue,
    onChange,
    data,
    options,
    label,
    placeholder = "Select an option",
    variant = "outline",
    size = "md",
    height = "46px",
    rounded = "14px",
    bgColor,
    color,
    borderColor: propBorderColor,
    borderWidth,
    px = "3.5",
    error: propError,
    disabled,
    includeEmptyOption,
}: CustomSelectProps) {
    const {
        headerTextColor,
        mainBackgroundColor,
        secondaryBackgroundColor,
        borderColor,
        primaryColor,
    } = useCustomTheme();
    const { colorMode } = useColorMode();
    const activeItemBg = colorMode === "dark" ? "white" : "#18181B";
    const activeItemColor = colorMode === "dark" ? "#18181B" : "white";

    const formik = useOptionalFormik();
    const isFormikBound = Boolean(formik && name && propValue === undefined && !onChange);

    const formikValue = isFormikBound && name ? getIn(formik!.values, name) : undefined;
    const formikError = isFormikBound && name ? getIn(formik!.errors, name) : undefined;
    const formikTouched = isFormikBound && name ? getIn(formik!.touched, name) : false;

    const currentValue = isFormikBound
        ? formikValue !== undefined && formikValue !== null
            ? String(formikValue)
            : ""
        : propValue ?? "";

    const items = useMemo(() => {
        const source = options || data || [];
        const normalized = source
            .filter((item) => item?.value !== undefined)
            .map((item) => ({
                value: String(item.value),
                label: String(item.label ?? item.value),
            }));
        if (includeEmptyOption) {
            return [{ value: "__ALL__", label: includeEmptyOption }, ...normalized];
        }
        return normalized;
    }, [options, data, includeEmptyOption]);

    const collection = useMemo(
        () => createListCollection({ items }),
        [items]
    );

    const [selectedArr, setSelectedArr] = useState<string[]>(
        currentValue ? [currentValue] : includeEmptyOption ? ["__ALL__"] : []
    );

    useEffect(() => {
        if (currentValue) {
            setSelectedArr([currentValue]);
        } else if (includeEmptyOption) {
            setSelectedArr(["__ALL__"]);
        } else {
            setSelectedArr([]);
        }
    }, [currentValue, includeEmptyOption]);

    const handleValueChange = (vals: string[]) => {
        const raw = vals[0] ?? "";
        const resolved = raw === "__ALL__" ? "" : raw;
        setSelectedArr(vals);

        if (isFormikBound && name) {
            formik!.setFieldValue(
                name,
                resolved === "true"
                    ? true
                    : resolved === "false"
                      ? false
                      : resolved
            );
        }
        onChange?.(resolved);
    };

    const errorMessage =
        propError || (formikTouched && formikError ? String(formikError) : "");

    return (
        <Flex w={"full"} flexDir={"column"} gap={"1.5"}>
            <Select.Root
                w={"full"}
                value={selectedArr}
                collection={collection}
                variant={variant}
                size={size}
                disabled={disabled}
                onValueChange={(details) => handleValueChange(details.value)}
            >
                <Select.HiddenSelect />
                {label && (
                    <Select.Label fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                        {label.replace("*", "")}
                        {label.includes("*") && (
                            <span style={{ color: "#EF4444", marginLeft: "2px" }}>*</span>
                        )}
                    </Select.Label>
                )}
                <Select.Control>
                    <Select.Trigger
                        h={height}
                        px={px}
                        rounded={rounded}
                        bgColor={bgColor || mainBackgroundColor}
                        color={color || headerTextColor}
                        borderWidth={borderWidth ?? "1px"}
                        borderColor={
                            errorMessage
                                ? "red.500"
                                : propBorderColor || borderColor
                        }
                        cursor={"pointer"}
                        _focus={
                            borderWidth === "0px"
                                ? { boxShadow: "none", outline: "none" }
                                : {
                                      borderColor: primaryColor,
                                      boxShadow: `0 0 0 1px ${primaryColor}`,
                                  }
                        }
                    >
                        <Select.ValueText
                            fontSize={"13px"}
                            fontWeight={"500"}
                            placeholder={placeholder}
                        />
                    </Select.Trigger>
                    <Select.IndicatorGroup mr={"3"}>
                        <Select.Indicator />
                    </Select.IndicatorGroup>
                </Select.Control>
                <Portal>
                    <Select.Positioner zIndex={6000}>
                        <Select.Content
                            bgColor={mainBackgroundColor}
                            borderWidth={"1px"}
                            borderColor={borderColor}
                            rounded={"16px"}
                            shadow={"lg"}
                            maxH={"260px"}
                            overflowY={"auto"}
                            p={"1.5"}
                            display={"flex"}
                            flexDir={"column"}
                            gap={"1"}
                        >
                            {collection.items.map((item) => {
                                const isSelected = selectedArr.includes(item.value);
                                return (
                                    <Select.Item
                                        key={item.value}
                                        item={item}
                                        fontSize={"13px"}
                                        fontWeight={isSelected ? "600" : "500"}
                                        bgColor={
                                            isSelected ? activeItemBg : "transparent"
                                        }
                                        color={
                                            isSelected
                                                ? activeItemColor
                                                : headerTextColor
                                        }
                                        px={"3"}
                                        py={"2"}
                                        rounded={"10px"}
                                        cursor={"pointer"}
                                        _hover={{
                                            bgColor: isSelected
                                                ? activeItemBg
                                                : secondaryBackgroundColor,
                                        }}
                                    >
                                        {item.label}
                                    </Select.Item>
                                );
                            })}
                        </Select.Content>
                    </Select.Positioner>
                </Portal>
            </Select.Root>

            {errorMessage && (
                <Text fontSize={"12px"} color={"red.500"} fontWeight={"500"} ml={"1"}>
                    {errorMessage}
                </Text>
            )}
        </Flex>
    );
}
