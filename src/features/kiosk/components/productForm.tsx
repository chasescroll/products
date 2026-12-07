"use client";
import React from "react";
import { Box, Flex, Grid, Spinner, Text } from "@chakra-ui/react";
import { FiPlus, FiX } from "react-icons/fi";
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
import { useProductForm } from "../hooks/useProductForm";

export interface ProductFormProps {
    editId?: string | null;
}

export function ProductForm({ editId }: ProductFormProps) {
    const { primaryColor, secondaryBackgroundColor, headerTextColor } =
        useCustomTheme();
    const {
        productdata,
        image,
        updateProduct,
        updateImage,
        phone,
        setPhone,
        email,
        setEmail,
        colorInput,
        setColorInput,
        sizeInput,
        setSizeInput,
        categoryOptions,
        loadingEdit,
        isSubmitting,
        handleLocationChange,
        addTag,
        removeTag,
        handleSubmit,
        handleBack,
    } = useProductForm(editId);

    if (loadingEdit) {
        return (
            <Flex justifyContent={"center"} py={"20"}>
                <Spinner size={"lg"} color={primaryColor} />
            </Flex>
        );
    }

    return (
        <CustomFormShell
            title={editId ? "Edit Product" : "Create Product"}
            subtitle={"List your item in the Chasescroll Kiosk marketplace."}
            onBack={handleBack}
        >
            <Flex flexDir={"column"} gap={"5"}>
                <ProductImagePicker
                    files={image}
                    onFilesChange={updateImage}
                    existingImages={productdata.images}
                    onExistingImagesChange={(imgs) => updateProduct({ images: imgs })}
                />

                <CustomInput
                    label={"Product Name *"}
                    value={productdata.name}
                    onValueChange={(val) => updateProduct({ name: val })}
                    placeholder={"e.g. Wireless Noise-Cancelling Headphones"}
                />

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <CustomSelect
                        label={"Category *"}
                        value={productdata.category}
                        onChange={(val) => updateProduct({ category: val })}
                        options={categoryOptions}
                        placeholder={"Select category"}
                    />
                    <CustomInput
                        label={"Price (NGN) *"}
                        type={"number"}
                        value={productdata.price}
                        onValueChange={(val) => updateProduct({ price: val })}
                        placeholder={"0"}
                    />
                </Grid>

                <CustomInput
                    label={"Stock Quantity"}
                    type={"number"}
                    value={productdata.quantity}
                    onValueChange={(val) =>
                        updateProduct({ quantity: Number(val) || 1 })
                    }
                />

                <MapLocationPicker
                    label={"Pickup / Store Location *"}
                    value={productdata.location}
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
                        placeholder={"seller@example.com"}
                    />
                </Grid>

                <CustomSwitch
                    label={"Enable Discount Price"}
                    checked={Boolean(productdata.hasDiscount)}
                    setChecked={(checked) => updateProduct({ hasDiscount: checked })}
                />

                {productdata.hasDiscount && (
                    <CustomInput
                        label={"Discount Price (NGN)"}
                        type={"number"}
                        value={productdata.discountPrice}
                        onValueChange={(val) => updateProduct({ discountPrice: val })}
                        placeholder={"0"}
                    />
                )}

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <Flex flexDir={"column"} gap={"2"}>
                        <Flex gap={"2"} alignItems={"end"}>
                            <CustomInput
                                label={"Available Colors"}
                                value={colorInput}
                                onValueChange={setColorInput}
                                placeholder={"e.g. Black"}
                            />
                            <CustomButton
                                text={<FiPlus />}
                                width={"46px"}
                                height={"46px"}
                                onClick={() => addTag("color", colorInput)}
                            />
                        </Flex>
                        <Flex gap={"2"} flexWrap={"wrap"}>
                            {(productdata.color || []).map((c) => (
                                <Flex
                                    key={c.label}
                                    alignItems={"center"}
                                    gap={"1"}
                                    px={"3"}
                                    py={"1"}
                                    rounded={"full"}
                                    bgColor={secondaryBackgroundColor}
                                    color={headerTextColor}
                                    fontSize={"12px"}
                                >
                                    <Text>{c.label}</Text>
                                    <Box cursor={"pointer"} onClick={() => removeTag("color", c.label)}>
                                        <FiX size={12} />
                                    </Box>
                                </Flex>
                            ))}
                        </Flex>
                    </Flex>

                    <Flex flexDir={"column"} gap={"2"}>
                        <Flex gap={"2"} alignItems={"end"}>
                            <CustomInput
                                label={"Available Sizes"}
                                value={sizeInput}
                                onValueChange={setSizeInput}
                                placeholder={"e.g. Medium"}
                            />
                            <CustomButton
                                text={<FiPlus />}
                                width={"46px"}
                                height={"46px"}
                                onClick={() => addTag("size", sizeInput)}
                            />
                        </Flex>
                        <Flex gap={"2"} flexWrap={"wrap"}>
                            {(productdata.size || []).map((sz) => (
                                <Flex
                                    key={sz}
                                    alignItems={"center"}
                                    gap={"1"}
                                    px={"3"}
                                    py={"1"}
                                    rounded={"full"}
                                    bgColor={secondaryBackgroundColor}
                                    color={headerTextColor}
                                    fontSize={"12px"}
                                >
                                    <Text>{sz}</Text>
                                    <Box cursor={"pointer"} onClick={() => removeTag("size", sz)}>
                                        <FiX size={12} />
                                    </Box>
                                </Flex>
                            ))}
                        </Flex>
                    </Flex>
                </Grid>

                <CustomInput
                    textarea
                    label={"Description"}
                    value={productdata.description}
                    onValueChange={(val) => updateProduct({ description: val })}
                    placeholder={"Describe your product..."}
                />

                <CustomButton
                    text={editId ? "Update Product" : "Publish Product"}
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

export default ProductForm;
