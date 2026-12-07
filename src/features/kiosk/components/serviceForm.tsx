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
import { useServiceForm } from "../hooks/useServiceForm";

export interface ServiceFormProps {
    editId?: string | null;
}

export function ServiceForm({ editId }: ServiceFormProps) {
    const { primaryColor } = useCustomTheme();
    const {
        image,
        updateImage,
        name,
        setName,
        category,
        setCategory,
        price,
        setPrice,
        description,
        setDescription,
        phone,
        setPhone,
        email,
        setEmail,
        website,
        setWebsite,
        stateName,
        setStateName,
        locationDetails,
        setLocationDetails,
        hasFixedPrice,
        setHasFixedPrice,
        categoryOptions,
        stateOptions,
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
                <ProductImagePicker files={image} onFilesChange={updateImage} />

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

                <CustomSwitch
                    label={"Fixed Price"}
                    checked={hasFixedPrice}
                    setChecked={setHasFixedPrice}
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

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomSelect
                        label={"State"}
                        value={stateName}
                        onChange={setStateName}
                        options={stateOptions}
                        placeholder={"Select state"}
                    />
                    <CustomInput
                        label={"Office / Service Address"}
                        value={locationDetails}
                        onValueChange={setLocationDetails}
                        placeholder={"Street address"}
                    />
                </Grid>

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
