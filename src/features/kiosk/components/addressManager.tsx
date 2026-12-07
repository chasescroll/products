"use client";
import React from "react";
import { Box, Flex, Grid, Spinner, Text } from "@chakra-ui/react";
import { FiMapPin, FiPlus, FiTrash2 } from "react-icons/fi";
import useCustomTheme from "@/hooks/useTheme";
import type { IAddress } from "@/types/product";
import {
    CustomButton,
    CustomInput,
    CustomSelect,
} from "@/components/custom";
import { useAddressManager } from "../hooks/useAddressManager";

export interface AddressManagerProps {
    userId?: string;
    selectedAddressId?: string;
    onSelectAddress?: (address: IAddress | null) => void;
}

export function AddressManager({
    userId,
    selectedAddressId,
    onSelectAddress,
}: AddressManagerProps) {
    const {
        headerTextColor,
        bodyTextColor,
        borderColor,
        secondaryBackgroundColor,
        primaryColor,
    } = useCustomTheme();

    const {
        addresses,
        isLoading,
        showForm,
        setShowForm,
        stateName,
        setStateName,
        lga,
        setLga,
        phone,
        setPhone,
        landmark,
        setLandmark,
        locationDetails,
        setLocationDetails,
        stateOptions,
        isSaving,
        handleSaveAddress,
        handleDeleteAddress,
    } = useAddressManager({ userId, selectedAddressId, onSelectAddress });

    return (
        <Flex flexDir={"column"} gap={"4"} w={"full"}>
            <Flex justifyContent={"space-between"} alignItems={"center"}>
                <Text fontSize={"16px"} fontWeight={"700"} color={headerTextColor}>
                    Delivery Address
                </Text>
                <CustomButton
                    text={
                        <Flex alignItems={"center"} gap={"1.5"}>
                            <FiPlus size={14} />
                            <Text>{showForm ? "Cancel" : "Add Address"}</Text>
                        </Flex>
                    }
                    onClick={() => setShowForm(!showForm)}
                    width={"135px"}
                    height={"36px"}
                    fontSize={"12px"}
                    borderRadius={"full"}
                    backgroundColor={secondaryBackgroundColor}
                    color={headerTextColor}
                />
            </Flex>

            {showForm && (
                <Flex
                    flexDir={"column"}
                    gap={"3"}
                    p={"4"}
                    rounded={"20px"}
                    borderWidth={"1px"}
                    borderColor={borderColor}
                    bgColor={secondaryBackgroundColor}
                >
                    <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"3"}>
                        <CustomSelect
                            label={"State *"}
                            value={stateName}
                            onChange={setStateName}
                            options={stateOptions}
                            placeholder={"Select state"}
                        />
                        <CustomInput
                            label={"LGA / Area"}
                            value={lga}
                            onValueChange={setLga}
                            placeholder={"e.g. Eti-Osa"}
                        />
                    </Grid>
                    <CustomInput
                        label={"Street Address *"}
                        value={locationDetails}
                        onValueChange={setLocationDetails}
                        placeholder={"House number, street name"}
                    />
                    <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"3"}>
                        <CustomInput
                            label={"Phone Number *"}
                            value={phone}
                            onValueChange={setPhone}
                            placeholder={"080..."}
                        />
                        <CustomInput
                            label={"Landmark"}
                            value={landmark}
                            onValueChange={setLandmark}
                            placeholder={"Nearest landmark"}
                        />
                    </Grid>
                    <CustomButton
                        text={"Save Address"}
                        onClick={handleSaveAddress}
                        isLoading={isSaving}
                        height={"42px"}
                        borderRadius={"full"}
                        backgroundColor={primaryColor}
                    />
                </Flex>
            )}

            {isLoading ? (
                <Flex justifyContent={"center"} py={"6"}>
                    <Spinner color={primaryColor} />
                </Flex>
            ) : addresses.length === 0 ? (
                <Text fontSize={"13px"} color={bodyTextColor}>
                    No saved addresses yet. Add one above to continue.
                </Text>
            ) : (
                <Flex flexDir={"column"} gap={"3"}>
                    {addresses.map((addr) => {
                        const isSelected = selectedAddressId === addr.id;
                        return (
                            <Flex
                                key={addr.id}
                                p={"4"}
                                rounded={"16px"}
                                borderWidth={"2px"}
                                borderColor={isSelected ? primaryColor : borderColor}
                                justifyContent={"space-between"}
                                alignItems={"center"}
                                cursor={"pointer"}
                                onClick={() => onSelectAddress?.(addr)}
                            >
                                <Flex gap={"3"} alignItems={"start"}>
                                    <Box mt={"1"} color={primaryColor}>
                                        <FiMapPin size={16} />
                                    </Box>
                                    <Flex flexDir={"column"} gap={"0.5"}>
                                        <Text
                                            fontSize={"14px"}
                                            fontWeight={"600"}
                                            color={headerTextColor}
                                        >
                                            {addr.location?.locationDetails || addr.landmark}
                                        </Text>
                                        <Text fontSize={"12px"} color={bodyTextColor}>
                                            {[addr.lga, addr.state].filter(Boolean).join(", ")}
                                            {addr.phone ? ` • ${addr.phone}` : ""}
                                        </Text>
                                    </Flex>
                                </Flex>
                                <Box
                                    as={"button"}
                                    aria-label={"Delete address"}
                                    p={"2"}
                                    color={"red.500"}
                                    cursor={"pointer"}
                                    onClick={(e: React.MouseEvent) => {
                                        e.stopPropagation();
                                        handleDeleteAddress(addr.id);
                                    }}
                                >
                                    <FiTrash2 size={16} />
                                </Box>
                            </Flex>
                        );
                    })}
                </Flex>
            )}
        </Flex>
    );
}

export default AddressManager;
