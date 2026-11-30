"use client";
import { Box, CloseButton, Dialog, Flex, Portal, Text } from "@chakra-ui/react";
import React, { useState } from "react";
import useRootModalStore, { ModalSize, useModal } from "@/helpers/store/useRootModalStore";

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

    if (!modal || !modal.open) return null;

    const baseZIndex = 5000 + index * 10;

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
                p={"2"}
                overflow={"hidden"}
            >
                <Dialog.Content
                    w={modal.width ? modal.width : "full"}
                    maxW={modal.maxW ? modal.maxW : "auto"}
                    rounded={"2xl"}
                    overflow={"hidden"}
                    minH={["fit-content", "fit-content", "fit-content"]}
                >
                    <Dialog.CloseTrigger />
                    {(modal.title || modal.closeBtn) && (
                        <Dialog.Header pl={"4"} textAlign={"center"}>
                            <Dialog.Title>
                                <Text fontWeight={"semibold"}>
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
                    <Dialog.Body>
                        <Flex w={"full"} overflowY={"hidden"}>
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