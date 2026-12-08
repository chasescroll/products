"use client";
import React from "react";
import { Flex, Grid, Spinner } from "@chakra-ui/react";
import useCustomTheme from "@/hooks/useTheme";
import {
    CustomButton,
    CustomFormShell,
    CustomInput,
    CustomSelect,
    CustomSwitch,
} from "@/components/custom";
import ProductImagePicker from "@/features/kiosk/components/productImagePicker";
import MapLocationPicker from "./mapLocationPicker";
import { useRentalForm } from "../hooks/useRentalForm";

export interface RentalFormProps {
    editId?: string | null;
}

export function RentalForm({ editId }: RentalFormProps) {
    const { primaryColor } = useCustomTheme();
    const {
        rentaldata,
        image,
        updateRental,
        updateImage,
        quantity,
        setQuantity,
        phone,
        setPhone,
        email,
        setEmail,
        isNegotiable,
        setIsNegotiable,
        dailyPrice,
        setDailyPrice,
        hourlyPrice,
        setHourlyPrice,
        categoryOptions,
        frequencyOptions,
        loadingEdit,
        isSubmitting,
        handleLocationChange,
        handleSubmit,
        handleBack,
    } = useRentalForm(editId);

    if (loadingEdit) {
        return (
            <Flex justifyContent={"center"} py={"20"}>
                <Spinner size={"lg"} color={primaryColor} />
            </Flex>
        );
    }

    return (
        <CustomFormShell
            title={editId ? "Edit Rental" : "Create Rental"}
            subtitle={"List equipment, venues, or items available for rent."}
            onBack={handleBack}
        >
            <Flex flexDir={"column"} gap={"5"}>
                <ProductImagePicker
                    files={image}
                    onFilesChange={updateImage}
                    existingImages={rentaldata.images}
                    onExistingImagesChange={(imgs) => updateRental({ images: imgs })}
                />

                <CustomInput
                    label={"Rental Name *"}
                    value={rentaldata.name}
                    onValueChange={(val) => updateRental({ name: val })}
                    placeholder={"e.g. Full PA Concert Sound System"}
                />

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomSelect
                        label={"Category *"}
                        value={rentaldata.category}
                        onChange={(val) => updateRental({ category: val })}
                        options={categoryOptions}
                        placeholder={"Select category"}
                    />
                    <CustomSelect
                        label={"Billing Frequency"}
                        value={rentaldata.frequency}
                        onChange={(val) => updateRental({ frequency: val })}
                        options={frequencyOptions}
                    />
                </Grid>


                <Flex flexDir={"row"} gap={"4"}>
                    {(rentaldata.frequency === "BOTH" || rentaldata.frequency === "DAILY") && (
                        <Flex w={"full"} >
                            <CustomInput
                                label={"Daily Price (NGN)"}
                                type={"number"}
                                value={dailyPrice}
                                onValueChange={setDailyPrice}
                                placeholder={"0"}
                            />
                        </Flex>
                    )}
                    {(rentaldata.frequency === "BOTH" || rentaldata.frequency === "HOURLY") && (
                        <Flex w={"full"} >
                            <CustomInput
                                label={"Hourly Price (NGN)"}
                                type={"number"}
                                value={hourlyPrice}
                                onValueChange={setHourlyPrice}
                                placeholder={"0"}
                            />
                        </Flex>
                    )}
                </Flex>
                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomInput
                        label={"Max Rental Days"}
                        type={"number"}
                        value={rentaldata.maximiumNumberOfDays}
                        onValueChange={(val) =>
                            updateRental({ maximiumNumberOfDays: val })
                        }
                        placeholder={"e.g. 7"}
                    />
                    <CustomInput
                        label={"Quantity"}
                        type={"number"}
                        value={quantity}
                        onValueChange={setQuantity}
                        placeholder={"e.g. 1"}
                    />
                </Grid>

                <CustomSwitch
                    label={"Negotiable Price"}
                    checked={isNegotiable}
                    setChecked={setIsNegotiable}
                />

                <MapLocationPicker
                    label={"Rental Location *"}
                    value={rentaldata.location}
                    onChange={handleLocationChange}
                />

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomInput
                        label={"Phone"}
                        value={phone}
                        onValueChange={setPhone}
                        placeholder={"080..."}
                    />
                    <CustomInput
                        label={"Email"}
                        type={"email"}
                        value={email}
                        onValueChange={setEmail}
                        placeholder={"rental@example.com"}
                    />
                </Grid>

                <CustomInput
                    textarea
                    label={"Description & Terms"}
                    value={rentaldata.description}
                    onValueChange={(val) => updateRental({ description: val })}
                    placeholder={"Describe condition, pickup terms, and inclusions..."}
                />

                <CustomButton
                    text={editId ? "Update Rental" : "Publish Rental"}
                    onClick={handleSubmit}
                    isLoading={isSubmitting}
                    height={"48px"}
                    borderRadius={"full"}
                    backgroundColor={primaryColor}
                />
            </Flex>
        </CustomFormShell>
    );
}

export default RentalForm;
