"use client";
import React, { useEffect, useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { FiMapPin } from "react-icons/fi";
import { MapView } from "@/features/map/components";
import { useModal } from "@/store/useRootModalStore";
import useCustomTheme from "@/hooks/useTheme";

export interface MapLocationValue {
    latlng?: string;
    locationDetails?: string;
    address?: string;
    state?: string;
    lga?: string;
    city?: string;
    street?: string;
    country?: string;
    zipcode?: string;
    placeIds?: string;
    toBeAnnounced?: boolean;
}

export interface MapLocationPickerProps {
    label?: string;
    value?: MapLocationValue;
    onChange: (next: MapLocationValue) => void;
    placeholder?: string;
}

export function MapLocationPicker({
    label = "Location *",
    value,
    onChange,
    placeholder = "Select location on map",
}: MapLocationPickerProps) {
    const {
        borderColor,
        mainBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
    } = useCustomTheme();

    const [open, setOpen] = useState(false);
    const [marker, setMarker] = useState<Record<string, unknown>>({});
    const latestValueRef = useRef<MapLocationValue>(value || {});

    useEffect(() => {
        latestValueRef.current = value || {};
    }, [value]);

    const mergeLocation = (patch: Partial<MapLocationValue>) => {
        const next: MapLocationValue = {
            ...latestValueRef.current,
            ...patch,
            toBeAnnounced: false,
        };
        latestValueRef.current = next;
        onChange(next);
    };

    const handleSelectMarker = (item: { lat?: number; lng?: number }) => {
        setMarker(item);
        const latlng =
            item?.lat !== undefined && item?.lng !== undefined
                ? `${item.lat} ${item.lng}`
                : latestValueRef.current?.latlng || "";
        mergeLocation({ latlng });
    };

    const handleSelectAddress = (address: string) => {
        mergeLocation({
            locationDetails: address,
            address,
        });
    };

    const handleSelectState = (stateOrPlace: string) => {
        mergeLocation({
            state: stateOrPlace,
            placeIds: stateOrPlace,
        });
    };

    useModal({
        size: "lg",
        open,
        title: "Select Location",
        closeBtn: true,
        close: () => setOpen(false),
        children: (
            <Box w={"full"} px={"3"} pb={"4"}>
                <MapView
                    setState={handleSelectState}
                    setAddress={handleSelectAddress}
                    marker={marker}
                    setMarker={handleSelectMarker}
                    onPlaceDetails={(details) => mergeLocation(details)}
                    onDone={() => setOpen(false)}
                    zoom={15}
                    latlng={value?.latlng || ""}
                    height={"55vh"}
                />
            </Box>
        ),
    });

    const displayAddress = value?.locationDetails || value?.address || "";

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
            <Flex
                onClick={() => setOpen(true)}
                cursor={"pointer"}
                w={"full"}
                minH={"46px"}
                px={"4"}
                py={"2.5"}
                gap={"2.5"}
                alignItems={"center"}
                bgColor={mainBackgroundColor}
                borderWidth={"1px"}
                borderColor={borderColor}
                rounded={"14px"}
                transition={"all 0.15s ease"}
                _hover={{ borderColor: primaryColor }}
            >
                <Box color={primaryColor} flexShrink={0}>
                    <FiMapPin size={16} />
                </Box>
                <Text
                    fontSize={"14px"}
                    color={displayAddress ? headerTextColor : bodyTextColor}
                    opacity={displayAddress ? 1 : 0.7}
                    lineClamp={1}
                    flex={"1"}
                >
                    {displayAddress || placeholder}
                </Text>
            </Flex>
        </Flex>
    );
}

export default MapLocationPicker;
