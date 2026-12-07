"use client";
import React from "react";
import { Flex, Grid, Spinner } from "@chakra-ui/react";
import useCustomTheme from "@/hooks/useTheme";
import {
    CustomButton,
    CustomFormShell,
    CustomInput,
    CustomSelect,
} from "@/components/custom";
import ProductImagePicker from "@/features/kiosk/components/productImagePicker";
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
        categoryOptions,
        stateOptions,
        frequencyOptions,
        loadingEdit,
        isSubmitting,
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
                <ProductImagePicker files={image} onFilesChange={updateImage} />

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

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomInput
                        label={"Price (NGN) *"}
                        type={"number"}
                        value={rentaldata.price}
                        onValueChange={(val) => updateRental({ price: val })}
                        placeholder={"0"}
                    />
                    <CustomInput
                        label={"Max Rental Days"}
                        type={"number"}
                        value={rentaldata.maximiumNumberOfDays}
                        onValueChange={(val) =>
                            updateRental({ maximiumNumberOfDays: Number(val) || 1 })
                        }
                    />
                </Grid>

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomSelect
                        label={"State"}
                        value={rentaldata.location?.state || ""}
                        onChange={(val) =>
                            updateRental({
                                location: { ...rentaldata.location, state: val },
                            })
                        }
                        options={stateOptions}
                        placeholder={"Select state"}
                    />
                    <CustomInput
                        label={"Location Address"}
                        value={rentaldata.location?.locationDetails || ""}
                        onValueChange={(val) =>
                            updateRental({
                                location: { ...rentaldata.location, locationDetails: val },
                            })
                        }
                        placeholder={"Street address"}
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
