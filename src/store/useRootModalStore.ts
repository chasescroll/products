"use client";
import React, { useEffect, useId, useRef } from "react";
import { create } from "zustand";

export type ModalSize =
    | "xs"
    | "sm"
    | "md"
    | "lg"
    | "xl"
    | "cover"
    | "full"
    | Array<"xs" | "sm" | "md" | "lg" | "xl" | "cover" | "full">;

export interface ModalOptions {
    id?: string;
    open: boolean;
    children: React.ReactNode;
    footer?: React.ReactNode;
    title?: string;
    placement?: "top" | "center" | "bottom";
    closeBtn?: boolean;
    width?: string;
    maxW?: string;
    size?: ModalSize;
    variant?: "modal" | "drawer";
    close?: (open?: any) => void;
}

interface RootModalState {
    modals: Record<string, ModalOptions>;
    modalOrder: string[];
    upsertModal: (id: string, options: ModalOptions) => void;
    removeModal: (id: string) => void;
    openModal: (options: Omit<ModalOptions, "open"> & { id?: string }) => string;
    closeModal: (id?: string) => void;
    updateModalOptions: (id: string, options: Partial<ModalOptions>) => void;
}

export const useRootModalStore = create<RootModalState>((set, get) => ({
    modals: {},
    modalOrder: [],

    upsertModal: (id, options) =>
        set((state) => {
            if (!options.open) {
                if (!state.modals[id]) return state;
                const nextModals = { ...state.modals };
                delete nextModals[id];
                return {
                    modals: nextModals,
                    modalOrder: state.modalOrder.filter((item) => item !== id),
                };
            }

            const current = state.modals[id];
            if (
                current &&
                current.open === options.open &&
                current.children === options.children &&
                current.footer === options.footer &&
                current.title === options.title &&
                current.placement === options.placement &&
                current.closeBtn === options.closeBtn &&
                current.width === options.width &&
                current.maxW === options.maxW &&
                current.size === options.size &&
                current.close === options.close
            ) {
                return state;
            }

            const exists = Boolean(current);
            return {
                modals: {
                    ...state.modals,
                    [id]: { ...options, id },
                },
                modalOrder: exists
                    ? state.modalOrder
                    : [...state.modalOrder, id],
            };
        }),

    removeModal: (id) =>
        set((state) => {
            if (!state.modals[id]) return state;
            const nextModals = { ...state.modals };
            delete nextModals[id];
            return {
                modals: nextModals,
                modalOrder: state.modalOrder.filter((item) => item !== id),
            };
        }),

    openModal: (options) => {
        const id =
            options.id ||
            `modal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        get().upsertModal(id, {
            ...options,
            id,
            open: true,
        });
        return id;
    },

    closeModal: (id) => {
        const state = get();
        const targetId = id || state.modalOrder[state.modalOrder.length - 1];
        if (!targetId) return;
        const modal = state.modals[targetId];
        modal?.close?.(false);
        state.removeModal(targetId);
    },

    updateModalOptions: (id, options) =>
        set((state) => {
            const current = state.modals[id];
            if (!current) return state;
            return {
                modals: {
                    ...state.modals,
                    [id]: { ...current, ...options },
                },
            };
        }),
}));

export function useModal(options: ModalOptions) {
    const generatedId = useId();
    const modalId = options.id || generatedId;
    const upsertModal = useRootModalStore((state) => state.upsertModal);
    const removeModal = useRootModalStore((state) => state.removeModal);
    const wasOpenRef = useRef(false);

    useEffect(() => {
        if (options.open) {
            wasOpenRef.current = true;
            upsertModal(modalId, {
                ...options,
                id: modalId,
            });
        } else if (wasOpenRef.current) {
            wasOpenRef.current = false;
            removeModal(modalId);
        }
    });

    useEffect(() => {
        return () => {
            if (wasOpenRef.current) {
                wasOpenRef.current = false;
                removeModal(modalId);
            }
        };
    }, [modalId, removeModal]);
}

export default useRootModalStore;
