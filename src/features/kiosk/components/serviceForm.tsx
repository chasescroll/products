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
import { useServiceForm } from "../hooks/useServiceForm";

export interface ServiceFormProps {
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
        errors,
        clearFieldError,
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
                <Box data-field={"images"}>
                    <ProductImagePicker
                        files={image}
                        onFilesChange={(files) => {
                            updateImage(files);
                            if (files.length > 0) clearFieldError("images");
                        }}
                        existingImages={existingImages}
                        onExistingImagesChange={(imgs) => {
                            setExistingImages(imgs);
                            if (imgs.length > 0) clearFieldError("images");
                        }}
                    />
                    <FieldError message={errors.images} />
                </Box>

                <Box data-field={"name"}>
                    <CustomInput
                        label={"Service / Business Name *"}
                        value={name}
                        onValueChange={(val) => {
                            setName(val);
                            clearFieldError("name");
                        }}
                        placeholder={"e.g. Studio Luxe Event Photography"}
                    />
                    <FieldError message={errors.name} />
                </Box>

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <Box data-field={"category"}>
                        <CustomSelect
                            label={"Category *"}
                            value={category}
                            onChange={(val) => {
                                setCategory(val);
                                clearFieldError("category");
                            }}
                            options={categoryOptions}
                            placeholder={"Select category"}
                        />
                        <FieldError message={errors.category} />
                    </Box>
                    <Box data-field={"price"}>
                        <CustomInput
                            label={"Starting Price (NGN) *"}
                            type={"number"}
                            value={price}
                            onValueChange={(val) => {
                                setPrice(val);
                                clearFieldError("price");
                            }}
                            placeholder={"0"}
                        />
                        <FieldError message={errors.price} />
                    </Box>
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
                        setChecked={(checked) => {
                            setIsOnline(checked);
                            if (checked) clearFieldError("location");
                        }}
                    />
                </Grid>

                <Box data-field={"discount"}>
                    <CustomInput
                        label={"Discount (%)"}
                        type={"number"}
                        value={discount}
                        onValueChange={(val) => {
                            setDiscount(val);
                            clearFieldError("discount");
                        }}
                        placeholder={"0"}
                    />
                    <FieldError message={errors.discount} />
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
                            placeholder={"business@example.com"}
                        />
                        <FieldError message={errors.email} />
                    </Box>
                </Grid>

                <CustomInput
                    label={"Website / Portfolio"}
                    value={website}
                    onValueChange={setWebsite}
                    placeholder={"your-website.com"}
                />

                <Box data-field={"location"}>
                    <MapLocationPicker
                        label={isOnline ? "Service Location" : "Service Location *"}
                        value={location}
                        onChange={(loc) => {
                            setLocation(loc);
                            clearFieldError("location");
                        }}
                    />
                    <FieldError message={errors.location} />
                </Box>

                <Box data-field={"description"}>
                    <CustomInput
                        textarea
                        label={"Service Description *"}
                        value={description}
                        onValueChange={(val) => {
                            setDescription(val);
                            clearFieldError("description");
                        }}
                        placeholder={"Describe your packages, experience, and hours..."}
                    />
                    <FieldError message={errors.description} />
                </Box>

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
