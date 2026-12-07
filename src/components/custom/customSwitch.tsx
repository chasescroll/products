"use client";
import React from "react";
import { Flex, Switch, Text } from "@chakra-ui/react";
import useCustomTheme from "@/hooks/useTheme";

export interface CustomSwitchProps {
    checked?: boolean;
    setChecked?: (checked: boolean) => void;
    onChange?: (checked: boolean) => void;
    label?: string;
    description?: string;
    card?: boolean;
    activeColor?: string;
    disabled?: boolean;
}

export default function CustomSwitch({
    checked = false,
    setChecked,
    onChange,
    label,
    description,
    card = false,
    activeColor,
    disabled,
}: CustomSwitchProps) {
    const {
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
    } = useCustomTheme();

    const handleToggle = (val: boolean) => {
        setChecked?.(val);
        onChange?.(val);
    };

    const switchEl = (
        <Switch.Root
            checked={checked}
            disabled={disabled}
            onCheckedChange={({ checked: next }) => handleToggle(next)}
        >
            <Switch.HiddenInput />
            <Switch.Control
                cursor={"pointer"}
                _checked={{
                    bg: activeColor || primaryColor,
                }}
            />
            {!card && label && (
                <Switch.Label fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                    {label}
                </Switch.Label>
            )}
        </Switch.Root>
    );

    if (!card) return switchEl;

    return (
        <Flex
            w={"full"}
            p={"3.5"}
            rounded={"16px"}
            bgColor={secondaryBackgroundColor}
            justifyContent={"space-between"}
            alignItems={"center"}
            gap={"3"}
        >
            <Flex flexDir={"column"} gap={"0.5"}>
                {label && (
                    <Text fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                        {label}
                    </Text>
                )}
                {description && (
                    <Text fontSize={"11px"} color={bodyTextColor}>
                        {description}
                    </Text>
                )}
            </Flex>
            {switchEl}
        </Flex>
    );
}
