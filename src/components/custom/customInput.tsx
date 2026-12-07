"use client";
import React from "react";
import { Box, Flex, Input, Text, Textarea } from "@chakra-ui/react";
import { getIn, useFormikContext } from "formik";
import useCustomTheme from "@/hooks/useTheme";

export interface CustomInputProps {
    name?: string;
    value?: string | number;
    onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onValueChange?: (val: string) => void;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    label?: string;
    placeholder?: string;
    type?: React.HTMLInputTypeAttribute;
    height?: string;
    rounded?: string;
    borderRadius?: string;
    hasFrontIcon?: boolean;
    hasBackIcon?: boolean;
    icon?: React.ReactNode;
    iconback?: React.ReactNode;
    textarea?: boolean;
    rows?: number;
    disabled?: boolean;
    error?: string;
    min?: number | string;
    max?: number | string;
    bgColor?: string;
    border?: string;
    px?: string;
    fontSize?: string;
    editor?: boolean;
}

function useOptionalFormik() {
    try {
        return useFormikContext<Record<string, unknown>>();
    } catch {
        return null;
    }
}

export default function CustomInput({
    name,
    value: propValue,
    onChange,
    onValueChange,
    onKeyDown,
    label,
    placeholder,
    type = "text",
    height,
    rounded,
    borderRadius,
    hasFrontIcon,
    hasBackIcon,
    icon,
    iconback,
    textarea,
    rows = 4,
    disabled,
    error: propError,
    min,
    max,
    bgColor,
    border,
    px,
    fontSize = "14px",
}: CustomInputProps) {
    const {
        mainBackgroundColor,
        headerTextColor,
        borderColor,
        primaryColor,
    } = useCustomTheme();

    const formik = useOptionalFormik();
    const isFormikBound = Boolean(formik && name && propValue === undefined && !onChange && !onValueChange);

    const formikValue = isFormikBound && name ? getIn(formik!.values, name) : undefined;
    const formikError = isFormikBound && name ? getIn(formik!.errors, name) : undefined;
    const formikTouched = isFormikBound && name ? getIn(formik!.touched, name) : false;

    const rawValue = isFormikBound ? formikValue : propValue;
    const displayValue =
        rawValue === null || rawValue === undefined || rawValue === "null"
            ? ""
            : String(rawValue);

    const errorMessage = propError || (formikTouched && formikError ? String(formikError) : "");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const val = e.target.value;
        if (isFormikBound && name) {
            formik!.setFieldValue(name, val);
        }
        onChange?.(e);
        onValueChange?.(val);
    };

    const resolvedRadius = borderRadius || rounded || (textarea ? "16px" : "14px");

    return (
        <Flex w={"full"} flexDir={"column"} gap={"1.5"}>
            {label && (
                <Text fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                    {label.replace("*", "")}
                    {label.includes("*") && (
                        <span style={{ color: "#EF4444", marginLeft: "2px" }}>*</span>
                    )}
                </Text>
            )}

            {textarea ? (
                <Textarea
                    name={name}
                    value={displayValue}
                    disabled={disabled}
                    onChange={handleChange}
                    rows={rows}
                    w={"full"}
                    minH={height || "110px"}
                    px={px || "4"}
                    py={"3"}
                    fontSize={fontSize}
                    color={headerTextColor}
                    bgColor={bgColor || mainBackgroundColor}
                    borderRadius={resolvedRadius}
                    border={border || "1px solid"}
                    borderColor={errorMessage ? "red.500" : borderColor}
                    outline={"none"}
                    _placeholder={{ color: "gray.400" }}
                    _focus={{
                        borderColor: primaryColor,
                        boxShadow: `0 0 0 1px ${primaryColor}`,
                    }}
                    placeholder={placeholder}
                />
            ) : (
                <Flex pos={"relative"} alignItems={"center"} w={"full"} h={height || "46px"}>
                    {(hasFrontIcon || icon) && (
                        <Flex
                            pos={"absolute"}
                            left={"0"}
                            insetY={"0"}
                            w={"42px"}
                            justifyContent={"center"}
                            alignItems={"center"}
                            pointerEvents={"none"}
                            zIndex={"2"}
                            color={"gray.400"}
                        >
                            {icon}
                        </Flex>
                    )}

                    <Input
                        name={name}
                        type={type}
                        value={displayValue}
                        disabled={disabled}
                        min={min}
                        max={max}
                        onChange={handleChange}
                        onKeyDown={onKeyDown}
                        onWheel={
                            type === "number"
                                ? (e) => e.currentTarget.blur()
                                : undefined
                        }
                        w={"full"}
                        h={height || "46px"}
                        px={px || "4"}
                        pl={hasFrontIcon || icon ? "10" : px || "4"}
                        pr={hasBackIcon || iconback ? "10" : px || "4"}
                        fontSize={fontSize}
                        color={headerTextColor}
                        bgColor={bgColor || mainBackgroundColor}
                        borderRadius={resolvedRadius}
                        border={border || "1px solid"}
                        borderColor={errorMessage ? "red.500" : borderColor}
                        outline={"none"}
                        _placeholder={{ color: "gray.400" }}
                        _focus={
                            border === "none"
                                ? { boxShadow: "none", outline: "none" }
                                : {
                                      borderColor: primaryColor,
                                      boxShadow: `0 0 0 1px ${primaryColor}`,
                                  }
                        }
                        placeholder={placeholder}
                    />

                    {(hasBackIcon || iconback) && (
                        <Box
                            pos={"absolute"}
                            right={"3"}
                            zIndex={"2"}
                            display={"flex"}
                            alignItems={"center"}
                        >
                            {iconback}
                        </Box>
                    )}
                </Flex>
            )}

            {errorMessage && (
                <Text fontSize={"12px"} color={"red.500"} fontWeight={"500"} ml={"1"}>
                    {errorMessage}
                </Text>
            )}
        </Flex>
    );
}
