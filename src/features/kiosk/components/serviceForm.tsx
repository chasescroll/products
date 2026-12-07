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
import { useServiceForm } from "../hooks/useServiceForm";

export interface ServiceFormProps {
    editId?: string | null;
}

export function ServiceForm({ editId }: ServiceFormProps) {
    const { primaryColor } = useCustomTheme();
    const {
        image,
        updateImage,
        existingImages,
        setExistingImages,
        name,
        setName,
        category,
        setCategory,
        price,
        setPrice,
        discount,
        setDiscount,
        description,
        setDescription,
        phone,
        setPhone,
        email,
        setEmail,
        website,
        setWebsite,
        isOnline,
        setIsOnline,
        location,
        setLocation,
        hasFixedPrice,
        setHasFixedPrice,
        categoryOptions,
        loadingEdit,
        isSubmitting,
        handleSubmit,
        handleBack,
    } = useServiceForm(editId);

    if (loadingEdit) {
        return (
            <Flex justifyContent={"center"} py={"20"}>
                <Spinner size={"lg"} color={primaryColor} />
            </Flex>
        );
    }

    return (
        <CustomFormShell
            title={editId ? "Edit Service" : "Create Business Service"}
            subtitle={"Offer your professional services for events and clients."}
            onBack={handleBack}
        >
            <Flex flexDir={"column"} gap={"5"}>
                <ProductImagePicker
                    files={image}
                    onFilesChange={updateImage}
                    existingImages={existingImages}
                    onExistingImagesChange={setExistingImages}
                />

                <CustomInput
                    label={"Service / Business Name *"}
                    value={name}
                    onValueChange={setName}
                    placeholder={"e.g. Studio Luxe Event Photography"}
                />

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomSelect
                        label={"Category *"}
                        value={category}
                        onChange={setCategory}
                        options={categoryOptions}
                        placeholder={"Select category"}
                    />
                    <CustomInput
                        label={"Starting Price (NGN) *"}
                        type={"number"}
                        value={price}
                        onValueChange={setPrice}
                        placeholder={"0"}
                    />
                </Grid>

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomSwitch
                        label={"Fixed Price"}
                        checked={hasFixedPrice}
                        setChecked={setHasFixedPrice}
                    />
                    <CustomSwitch
                        label={"Online Service"}
                        checked={isOnline}
                        setChecked={setIsOnline}
                    />
                </Grid>

                <CustomInput
                    label={"Discount (%)"}
                    type={"number"}
                    value={discount}
                    onValueChange={setDiscount}
                    placeholder={"0"}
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
                        placeholder={"business@example.com"}
                    />
                </Grid>

                <CustomInput
                    label={"Website / Portfolio"}
                    value={website}
                    onValueChange={setWebsite}
                    placeholder={"your-website.com"}
                />

                <MapLocationPicker
                    label={isOnline ? "Service Location" : "Service Location *"}
                    value={location}
                    onChange={setLocation}
                />

                <CustomInput
                    textarea
                    label={"Service Description"}
                    value={description}
                    onValueChange={setDescription}
                    placeholder={"Describe your packages, experience, and hours..."}
                />

                <CustomButton
                    text={editId ? "Update Service" : "Publish Service"}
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

export default ServiceForm;
