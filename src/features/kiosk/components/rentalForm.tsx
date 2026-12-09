"use client";
import React from "react";
import { Box, Flex, Grid, Spinner, Text } from "@chakra-ui/react";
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

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <Text fontSize={"12px"} fontWeight={"500"} color={"#DC2626"} mt={"1.5"}>
            {message}
        </Text>
    );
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
        errors,
        clearFieldError,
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
                <Box data-field={"images"}>
                    <ProductImagePicker
                        files={image}
                        onFilesChange={(files) => {
                            updateImage(files);
                            if (files.length > 0) clearFieldError("images");
                        }}
                        existingImages={rentaldata.images}
                        onExistingImagesChange={(imgs) => {
                            updateRental({ images: imgs });
                            if (imgs.length > 0) clearFieldError("images");
                        }}
                    />
                    <FieldError message={errors.images} />
                </Box>

                <Box data-field={"name"}>
                    <CustomInput
                        label={"Rental Name *"}
                        value={rentaldata.name}
                        onValueChange={(val) => {
                            updateRental({ name: val });
                            clearFieldError("name");
                        }}
                        placeholder={"e.g. Full PA Concert Sound System"}
                    />
                    <FieldError message={errors.name} />
                </Box>

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <Box data-field={"category"}>
                        <CustomSelect
                            label={"Category *"}
                            value={rentaldata.category}
                            onChange={(val) => {
                                updateRental({ category: val });
                                clearFieldError("category");
                            }}
                            options={categoryOptions}
                            placeholder={"Select category"}
                        />
                        <FieldError message={errors.category} />
                    </Box>
                    <Box data-field={"frequency"}>
                        <CustomSelect
                            label={"Billing Frequency *"}
                            value={rentaldata.frequency}
                            onChange={(val) => {
                                updateRental({ frequency: val });
                                clearFieldError(
                                    "frequency",
                                    "dailyPrice",
                                    "hourlyPrice"
                                );
                            }}
                            options={frequencyOptions}
                        />
                        <FieldError message={errors.frequency} />
                    </Box>
                </Grid>

                <Grid
                    templateColumns={
                        rentaldata.frequency === "BOTH"
                            ? ["1fr", "1fr 1fr"]
                            : "1fr"
                    }
                    gap={"4"}
                >
                    {(rentaldata.frequency === "BOTH" ||
                        rentaldata.frequency === "DAILY") && (
                        <Box data-field={"dailyPrice"} w={"full"}>
                            <CustomInput
                                label={"Daily Price (NGN) *"}
                                type={"number"}
                                value={dailyPrice}
                                onValueChange={(val) => {
                                    setDailyPrice(val);
                                    clearFieldError("dailyPrice");
                                }}
                                placeholder={"0"}
                            />
                            <FieldError message={errors.dailyPrice} />
                        </Box>
                    )}
                    {(rentaldata.frequency === "BOTH" ||
                        rentaldata.frequency === "HOURLY") && (
                        <Box data-field={"hourlyPrice"} w={"full"}>
                            <CustomInput
                                label={"Hourly Price (NGN) *"}
                                type={"number"}
                                value={hourlyPrice}
                                onValueChange={(val) => {
                                    setHourlyPrice(val);
                                    clearFieldError("hourlyPrice");
                                }}
                                placeholder={"0"}
                            />
                            <FieldError message={errors.hourlyPrice} />
                        </Box>
                    )}
                </Grid>

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <Box data-field={"maximiumNumberOfDays"}>
                        <CustomInput
                            label={"Max Rental Days *"}
                            type={"number"}
                            value={rentaldata.maximiumNumberOfDays}
                            onValueChange={(val) => {
                                updateRental({ maximiumNumberOfDays: val });
                                clearFieldError("maximiumNumberOfDays");
                            }}
                            placeholder={"e.g. 7"}
                        />
                        <FieldError message={errors.maximiumNumberOfDays} />
                    </Box>
                    <Box data-field={"quantity"}>
                        <CustomInput
                            label={"Quantity"}
                            type={"number"}
                            value={quantity}
                            onValueChange={(val) => {
                                setQuantity(val);
                                clearFieldError("quantity");
                            }}
                            placeholder={"e.g. 1"}
                        />
                        <FieldError message={errors.quantity} />
                    </Box>
                </Grid>

                <CustomSwitch
                    label={"Negotiable Price"}
                    checked={isNegotiable}
                    setChecked={setIsNegotiable}
                />

                <Box data-field={"location"}>
                    <MapLocationPicker
                        label={"Rental Location *"}
                        value={rentaldata.location}
                        onChange={handleLocationChange}
                    />
                    <FieldError message={errors.location} />
                </Box>

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <Box data-field={"phone"}>
                        <CustomInput
                            label={"Phone"}
                            value={phone}
                            onValueChange={(val) => {
                                setPhone(val);
                                clearFieldError("phone");
                            }}
                            placeholder={"080..."}
                        />
                        <FieldError message={errors.phone} />
                    </Box>
                    <Box data-field={"email"}>
                        <CustomInput
                            label={"Email"}
                            type={"email"}
                            value={email}
                            onValueChange={(val) => {
                                setEmail(val);
                                clearFieldError("email");
                            }}
                            placeholder={"rental@example.com"}
                        />
                        <FieldError message={errors.email} />
                    </Box>
                </Grid>

                <Box data-field={"description"}>
                    <CustomInput
                        textarea
                        label={"Description & Terms *"}
                        value={rentaldata.description}
                        onValueChange={(val) => {
                            updateRental({ description: val });
                            clearFieldError("description");
                        }}
                        placeholder={"Describe condition, pickup terms, and inclusions..."}
                    />
                    <FieldError message={errors.description} />
                </Box>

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
