"use client";
import { Box, CloseButton, Dialog, Flex, Portal, Text } from "@chakra-ui/react";
import React, { useState } from "react";
import useCustomTheme from "@/hooks/useTheme";
import useRootModalStore, { ModalSize, useModal } from "@/store/useRootModalStore";

interface IProps {
    children?: React.ReactNode;
    button?: React.ReactNode;
    footer?: React.ReactNode;
    trigger?: boolean;
    open?: boolean;
    title?: string;
    placement?: "top" | "center" | "bottom";
    closeBtn?: boolean;
    width?: string;
    maxW?: string;
    close?: () => void;
    size?: ModalSize;
}

export const RootModalItem = React.memo(function RootModalItem({
    id,
    index,
}: {
    id: string;
    index: number;
}) {
    const modal = useRootModalStore((state) => state.modals[id]);
    const removeModal = useRootModalStore((state) => state.removeModal);
    const { headerTextColor, borderColor } = useCustomTheme();

    if (!modal || !modal.open) return null;

    const baseZIndex = 5000 + index * 10;
    const isDrawer = modal.variant === "drawer";

    const resolveDesktopMaxW = () => {
        if (modal.maxW) return modal.maxW;
        if (isDrawer) return "460px";
        const sizeKey = Array.isArray(modal.size)
            ? modal.size[modal.size.length - 1]
            : modal.size || "md";
        switch (sizeKey) {
            case "xs":
                return "360px";
            case "sm":
                return "420px";
            case "lg":
                return "680px";
            case "xl":
                return "840px";
            case "cover":
            case "full":
                return "92vw";
            default:
                return "520px";
        }
    };

    const desktopMaxW = resolveDesktopMaxW();

    return (
        <Dialog.Root
            placement={modal.placement ?? "center"}
            size={modal.size ?? "md"}
            open={modal.open}
            onOpenChange={(details) => {
                if (!details.open) {
                    if (modal.close) {
                        modal.close(false);
                    } else {
                        removeModal(id);
                    }
                }
            }}
        >
            <Dialog.Backdrop zIndex={baseZIndex} />
            <Dialog.Positioner
                zIndex={baseZIndex + 1}
                p={isDrawer ? "0" : ["0", "0", "4"]}
                alignItems={
                    isDrawer
                        ? ["flex-end", "flex-end", "stretch"]
                        : ["flex-end", "flex-end", "center"]
                }
                justifyContent={
                    isDrawer ? ["center", "center", "flex-end"] : "center"
                }
                overflow={"hidden"}
            >
                <Dialog.Content
                    display={"flex"}
                    flexDir={"column"}
                    w={[
                        "full",
                        "full",
                        isDrawer
                            ? modal.width || "460px"
                            : modal.width || "full",
                    ]}
                    maxW={["100%", "100%", desktopMaxW]}
                    h={isDrawer ? ["auto", "auto", "100dvh"] : "auto"}
                    m={isDrawer ? "0" : ["0", "0", "auto"]}
                    roundedTop={isDrawer ? ["24px", "24px", "0px"] : "24px"}
                    roundedBottom={isDrawer ? "0px" : ["0px", "0px", "24px"]}
                    roundedLeft={isDrawer ? ["24px", "24px", "24px"] : undefined}
                    overflow={"hidden"}
                    maxH={isDrawer ? ["90dvh", "90dvh", "100dvh"] : ["90dvh", "90dvh", "90vh"]}
                    minH={"0"}
                    pb={["env(safe-area-inset-bottom)", "env(safe-area-inset-bottom)", "0px"]}
                >
                    {/* Mobile Bottom Sheet Handle */}
                    <Box
                        display={["block", "block", "none"]}
                        w={"40px"}
                        h={"4px"}
                        rounded={"full"}
                        bgColor={"gray.300"}
                        mx={"auto"}
                        mt={"2.5"}
                        mb={"1"}
                        flexShrink={0}
                    />
                    <Dialog.CloseTrigger />
                    {(modal.title || modal.closeBtn) && (
                        <Dialog.Header
                            px={"5"}
                            py={"4"}
                            borderBottomWidth={modal.title ? "1px" : "0px"}
                            borderColor={borderColor}
                            display={"flex"}
                            alignItems={"center"}
                            justifyContent={"space-between"}
                            flexShrink={0}
                        >
                            <Dialog.Title flex={"1"} textAlign={"left"} pr={"8"}>
                                <Text
                                    fontSize={["17px", "18px"]}
                                    fontWeight={"800"}
                                    letterSpacing={"-0.2px"}
                                    color={headerTextColor}
                                >
                                    {modal.title}
                                </Text>
                            </Dialog.Title>
                            {modal.closeBtn && (
                                <Dialog.CloseTrigger
                                    zIndex={"30"}
                                    asChild
                                >
                                    <CloseButton size="sm" />
                                </Dialog.CloseTrigger>
                            )}
                        </Dialog.Header>
                    )}
                    <Dialog.Body
                        flex={"1"}
                        minH={"0"}
                        overflowY={"auto"}
                        overflowX={"hidden"}
                        p={isDrawer ? "0" : undefined}
                        pt={modal.title ? "4" : isDrawer ? "0" : undefined}
                        style={{ WebkitOverflowScrolling: "touch" }}
                    >
                        <Flex w={"full"} minH={isDrawer ? ["auto", "auto", "full"] : undefined}>
                            {modal.children}
                        </Flex>
                    </Dialog.Body>
                    {modal.footer && (
                        <Dialog.Footer>
                            {modal.footer}
                        </Dialog.Footer>
                    )}
                </Dialog.Content>
            </Dialog.Positioner>
        </Dialog.Root>
    );
});

export function RootModalHost() {
    const modalOrder = useRootModalStore((state) => state.modalOrder);

    if (modalOrder.length === 0) return null;

    return (
        <Portal>
            {modalOrder.map((id, index) => (
                <RootModalItem key={id} id={id} index={index} />
            ))}
        </Portal>
    );
}

function SyncedModal({
    children,
    button,
    footer,
    trigger,
    open,
    title,
    close,
    closeBtn,
    width,
    maxW,
    placement = "center",
    size,
}: IProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = Boolean(trigger) || open !== undefined;
    const isOpen = isControlled ? Boolean(open) : internalOpen;

    const handleClose = () => {
        if (isControlled) {
            close?.();
        } else {
            setInternalOpen(false);
            close?.();
        }
    };

    useModal({
        open: isOpen,
        children,
        footer,
        title,
        placement,
        closeBtn,
        width,
        maxW,
        size,
        close: handleClose,
    });

    if (!isControlled && button) {
        return (
            <Box
                display={"inline-flex"}
                w={"fit-content"}
                onClick={() => setInternalOpen(true)}
            >
                {button}
            </Box>
        );
    }

    return null;
}

export default function ModalLayout(props: IProps) {
    // When rendered at the root with no children/open/button props (<ModalLayout />), act as the root modal host
    if (
        props.children === undefined &&
        props.open === undefined &&
        props.button === undefined
    ) {
        return <RootModalHost />;
    }

    return <SyncedModal {...props} />;
}