"use client";
import React, { ReactNode } from "react";
import { ButtonProps, Button as ChakraButton, Box } from "@chakra-ui/react";

export interface CustomButtonProps extends Omit<ButtonProps, "variant"> {
    type?: "button" | "submit";
    text: ReactNode;
    backgroundColor?: string | Array<string>;
    color?: string | Array<string>;
    borderRadius?: string;
    width?: ButtonProps["width"];
    fontSize?: ButtonProps["fontSize"];
    borderTopRadius?: ButtonProps["borderTopRadius"];
    borderBottomLeftRadius?: ButtonProps["borderBottomLeftRadius"];
    borderBottomRightRadius?: ButtonProps["borderBottomRightRadius"];
    borderBottomRightRadiusborderBottomRightRadius?: ButtonProps["borderBottomRightRadius"];
    height?: ButtonProps["height"];
    shadow?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "none";
    isLoading?: boolean;
    variant?: ButtonProps["variant"] | "link";
    icon?: ReactNode;
    disable?: boolean;
}

export default function CustomButton({
    type = "button",
    text,
    backgroundColor,
    color = "white",
    borderRadius = "14px",
    borderTopRadius,
    borderBottomLeftRadius,
    borderBottomRightRadius,
    width = "full",
    height = "45px",
    shadow = "none",
    fontSize = "md",
    isLoading = false,
    icon = undefined,
    variant = "solid",
    disable = false,
    ...rest
}: CustomButtonProps) {
    return (
        <ChakraButton
            {...rest}
            disabled={isLoading || disable}
            loadingText="Loading"
            width={width}
            height={height ?? "45px"}
            color={color}
            fontSize={fontSize}
            fontWeight={"semibold"}
            cursor={"pointer"}
            borderTopRadius={borderTopRadius ? borderTopRadius : borderRadius}
            borderBottomLeftRadius={
                borderBottomLeftRadius ? borderBottomLeftRadius : borderRadius
            }
            borderBottomRightRadius={
                borderBottomRightRadius ? borderBottomRightRadius : borderRadius
            }
            type={type}
            loading={isLoading}
            shadow={shadow}
            variant={variant === "link" ? "plain" : variant}
            bgColor={backgroundColor ? backgroundColor : "#5D70F9"}
            transition={"all 0.2s ease"}
            _hover={{
                backgroundColor: backgroundColor || "#4C5FE8",
                opacity: 0.94,
            }}
        >
            {icon && (
                <>
                    {icon}
                    <Box width={"12px"} />
                </>
            )}
            {text}
        </ChakraButton>
    );
}
