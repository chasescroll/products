"use client";
import React from "react";
import { Checkbox } from "@chakra-ui/react";
import useCustomTheme from "@/hooks/useTheme";

export interface CustomCheckboxProps {
    label?: string;
    checked: boolean;
    onChange?: (val: EventTarget | null) => void;
    disabled?: boolean;
}

export default function CustomCheckbox({
    label,
    checked,
    onChange,
    disabled,
}: CustomCheckboxProps) {
    const { headerTextColor, primaryColor } = useCustomTheme();

    return (
        <Checkbox.Root
            checked={checked}
            disabled={disabled}
            onChange={(item: React.FormEvent<HTMLLabelElement>) =>
                onChange?.(item.target)
            }
            colorPalette={"blue"}
        >
            <Checkbox.HiddenInput />
            <Checkbox.Control
                cursor={"pointer"}
                rounded={"md"}
                _checked={{ bg: primaryColor, borderColor: primaryColor }}
            />
            {label && (
                <Checkbox.Label fontSize={"13px"} fontWeight={"500"} color={headerTextColor}>
                    {label}
                </Checkbox.Label>
            )}
        </Checkbox.Root>
    );
}
