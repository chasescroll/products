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

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <Text fontSize={"12px"} fontWeight={"500"} color={"#DC2626"} mt={"1.5"}>
            {message}
        </Text>
    );
}

export function ProductForm({ editId }: ProductFormProps) {
    const {
        primaryColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        borderColor,
    } = useCustomTheme();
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
        colorCode,
        setColorCode,
        colorWarning,
        setColorWarning,
        sizeInput,
        setSizeInput,
        sizeWarning,
        setSizeWarning,
        defaultColors,
        defaultSizes,
        toggleDefaultColor,
        toggleDefaultSize,
        errors,
        clearFieldError,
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
                <Box data-field={"images"}>
                    <ProductImagePicker
                        files={image}
                        onFilesChange={(files) => {
                            updateImage(files);
                            if (files.length > 0) clearFieldError("images");
                        }}
                        existingImages={productdata.images}
                        onExistingImagesChange={(imgs) => {
                            updateProduct({ images: imgs });
                            if (imgs.length > 0) clearFieldError("images");
                        }}
                    />
                    <FieldError message={errors.images} />
                </Box>

                <Box data-field={"name"}>
                    <CustomInput
                        label={"Product Name *"}
                        value={productdata.name}
                        onValueChange={(val) => {
                            updateProduct({ name: val });
                            clearFieldError("name");
                        }}
                        placeholder={"e.g. Wireless Noise-Cancelling Headphones"}
                    />
                    <FieldError message={errors.name} />
                </Box>

                <Grid templateColumns={["1fr", "1fr 1fr"]} gap={"4"}>
                    <Box data-field={"category"}>
                        <CustomSelect
                            label={"Category *"}
                            value={productdata.category}
                            onChange={(val) => {
                                updateProduct({ category: val });
                                clearFieldError("category");
                            }}
                            options={categoryOptions}
                            placeholder={"Select category"}
                        />
                        <FieldError message={errors.category} />
                    </Box>
                    <Box data-field={"price"}>
                        <CustomInput
                            label={"Price (NGN) *"}
                            type={"number"}
                            value={productdata.price}
                            onValueChange={(val) => {
                                updateProduct({ price: val });
                                clearFieldError("price", "discountPrice");
                            }}
                            placeholder={"0"}
                        />
                        <FieldError message={errors.price} />
                    </Box>
                </Grid>

                <Box data-field={"quantity"}>
                    <CustomInput
                        label={"Stock Quantity *"}
                        type={"number"}
                        value={productdata.quantity}
                        onValueChange={(val) => {
                            updateProduct({ quantity: val });
                            clearFieldError("quantity");
                        }}
                        placeholder={"e.g. 10"}
                    />
                    <FieldError message={errors.quantity} />
                </Box>

                <Box data-field={"location"}>
                    <MapLocationPicker
                        label={"Pickup / Store Location *"}
                        value={productdata.location}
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
                            placeholder={"seller@example.com"}
                        />
                        <FieldError message={errors.email} />
                    </Box>
                </Grid>

                <CustomSwitch
                    label={"Enable Discount Price"}
                    checked={Boolean(productdata.hasDiscount)}
                    setChecked={(checked) => {
                        updateProduct({ hasDiscount: checked });
                        if (!checked) clearFieldError("discountPrice");
                    }}
                />

                {productdata.hasDiscount && (
                    <Box data-field={"discountPrice"}>
                        <CustomInput
                            label={"Discount Price (NGN) *"}
                            type={"number"}
                            value={productdata.discountPrice}
                            onValueChange={(val) => {
                                updateProduct({ discountPrice: val });
                                clearFieldError("discountPrice");
                            }}
                            placeholder={"0"}
                        />
                        <FieldError message={errors.discountPrice} />
                    </Box>
                )}

                {/* Colors & Sizes */}
                <Flex flexDir={"column"} gap={"5"}>
                    {/* Available Colors */}
                    <Flex flexDir={"column"} gap={"2.5"}>
                        <Text
                            fontSize={"13px"}
                            fontWeight={"600"}
                            color={headerTextColor}
                        >
                            Available Colors
                        </Text>

                        {/* Default Preset Colors */}
                        <Flex gap={"2"} flexWrap={"wrap"}>
                            {defaultColors.map((preset) => {
                                const isSelected = (productdata.color || []).some(
                                    (c) =>
                                        c.label.toLowerCase() ===
                                        preset.label.toLowerCase()
                                );
                                return (
                                    <Flex
                                        key={preset.label}
                                        as={"button"}
                                        onClick={() => toggleDefaultColor(preset)}
                                        alignItems={"center"}
                                        gap={"1.5"}
                                        px={"3"}
                                        py={"1.5"}
                                        rounded={"full"}
                                        borderWidth={"1.5px"}
                                        borderColor={
                                            isSelected ? primaryColor : borderColor
                                        }
                                        bgColor={
                                            isSelected
                                                ? secondaryBackgroundColor
                                                : "transparent"
                                        }
                                        color={headerTextColor}
                                        fontSize={"12px"}
                                        fontWeight={isSelected ? "700" : "500"}
                                        cursor={"pointer"}
                                        transition={"all 0.15s ease"}
                                    >
                                        <Box
                                            w={"12px"}
                                            h={"12px"}
                                            rounded={"full"}
                                            bgColor={preset.color}
                                            borderWidth={"1px"}
                                            borderColor={"rgba(0,0,0,0.2)"}
                                            flexShrink={0}
                                        />
                                        <Text>{preset.label}</Text>
                                    </Flex>
                                );
                            })}
                        </Flex>

                        {/* Add Custom Color + Hex Picker */}
                        <Flex gap={"2"} alignItems={"end"} flexWrap={"wrap"}>
                            <Box flex={"1"} minW={"160px"}>
                                <CustomInput
                                    label={"Add Custom Color"}
                                    value={colorInput}
                                    onValueChange={(val) => {
                                        setColorInput(val);
                                        if (colorWarning) setColorWarning("");
                                    }}
                                    placeholder={"e.g. Navy Blue"}
                                />
                            </Box>
                            <Flex
                                alignItems={"center"}
                                gap={"2"}
                                h={"46px"}
                                px={"2.5"}
                                rounded={"12px"}
                                borderWidth={"1px"}
                                borderColor={borderColor}
                                bgColor={secondaryBackgroundColor}
                            >
                                <input
                                    type="color"
                                    aria-label="Pick color code"
                                    value={
                                        /^#[0-9A-Fa-f]{6}$/.test(colorCode)
                                            ? colorCode
                                            : "#5D70F9"
                                    }
                                    onChange={(e) => {
                                        setColorCode(e.target.value.toUpperCase());
                                        if (colorWarning) setColorWarning("");
                                    }}
                                    style={{
                                        width: "28px",
                                        height: "28px",
                                        border: "none",
                                        background: "transparent",
                                        cursor: "pointer",
                                        padding: 0,
                                        flexShrink: 0,
                                    }}
                                />
                                <input
                                    type="text"
                                    aria-label="Color hex code"
                                    value={colorCode}
                                    maxLength={7}
                                    placeholder="#5D70F9"
                                    onChange={(e) => {
                                        let next = e.target.value
                                            .trim()
                                            .toUpperCase();
                                        if (next && !next.startsWith("#")) {
                                            next = `#${next}`;
                                        }
                                        setColorCode(next);
                                        if (colorWarning) setColorWarning("");
                                    }}
                                    style={{
                                        width: "76px",
                                        fontSize: "12px",
                                        fontFamily: "monospace",
                                        fontWeight: 600,
                                        color: headerTextColor,
                                        background: "transparent",
                                        border: "none",
                                        outline: "none",
                                    }}
                                />
                            </Flex>
                            <CustomButton
                                text={<FiPlus />}
                                width={"46px"}
                                height={"46px"}
                                onClick={() => addTag("color", colorInput, colorCode)}
                            />
                        </Flex>
                        {colorWarning && (
                            <Text
                                fontSize={"12px"}
                                fontWeight={"500"}
                                color={"#D97706"}
                            >
                                {colorWarning}
                            </Text>
                        )}

                        {/* Selected Colors List */}
                        {(productdata.color || []).length > 0 && (
                            <Flex gap={"2"} flexWrap={"wrap"} pt={"1"}>
                                {(productdata.color || []).map((c) => (
                                    <Flex
                                        key={c.label}
                                        alignItems={"center"}
                                        gap={"1.5"}
                                        px={"3"}
                                        py={"1"}
                                        rounded={"full"}
                                        bgColor={secondaryBackgroundColor}
                                        color={headerTextColor}
                                        fontSize={"12px"}
                                        fontWeight={"600"}
                                    >
                                        <Box
                                            w={"11px"}
                                            h={"11px"}
                                            rounded={"full"}
                                            bgColor={c.color}
                                            borderWidth={"1px"}
                                            borderColor={"rgba(0,0,0,0.2)"}
                                        />
                                        <Text>{c.label}</Text>
                                        <Text
                                            fontSize={"10px"}
                                            color={bodyTextColor}
                                            fontFamily={"mono"}
                                        >
                                            {c.color}
                                        </Text>
                                        <Box
                                            cursor={"pointer"}
                                            onClick={() => removeTag("color", c.label)}
                                        >
                                            <FiX size={12} />
                                        </Box>
                                    </Flex>
                                ))}
                            </Flex>
                        )}
                    </Flex>

                    {/* Available Sizes */}
                    <Flex flexDir={"column"} gap={"2.5"}>
                        <Text
                            fontSize={"13px"}
                            fontWeight={"600"}
                            color={headerTextColor}
                        >
                            Available Sizes
                        </Text>

                        {/* Default Preset Sizes */}
                        <Flex gap={"2"} flexWrap={"wrap"}>
                            {defaultSizes.map((sz) => {
                                const isSelected = (productdata.size || []).some(
                                    (s) => s.toLowerCase() === sz.toLowerCase()
                                );
                                return (
                                    <Flex
                                        key={sz}
                                        as={"button"}
                                        onClick={() => toggleDefaultSize(sz)}
                                        alignItems={"center"}
                                        px={"3.5"}
                                        py={"1.5"}
                                        rounded={"full"}
                                        borderWidth={"1.5px"}
                                        borderColor={
                                            isSelected ? primaryColor : borderColor
                                        }
                                        bgColor={
                                            isSelected
                                                ? secondaryBackgroundColor
                                                : "transparent"
                                        }
                                        color={
                                            isSelected
                                                ? primaryColor
                                                : headerTextColor
                                        }
                                        fontSize={"12px"}
                                        fontWeight={isSelected ? "700" : "500"}
                                        cursor={"pointer"}
                                        transition={"all 0.15s ease"}
                                    >
                                        {sz}
                                    </Flex>
                                );
                            })}
                        </Flex>

                        {/* Add Custom Size */}
                        <Flex gap={"2"} alignItems={"end"}>
                            <Box flex={"1"}>
                                <CustomInput
                                    label={"Add Custom Size"}
                                    value={sizeInput}
                                    onValueChange={(val) => {
                                        setSizeInput(val);
                                        if (sizeWarning) setSizeWarning("");
                                    }}
                                    placeholder={"e.g. 42, 3XL, 500ml"}
                                />
                            </Box>
                            <CustomButton
                                text={<FiPlus />}
                                width={"46px"}
                                height={"46px"}
                                onClick={() => addTag("size", sizeInput)}
                            />
                        </Flex>
                        {sizeWarning && (
                            <Text
                                fontSize={"12px"}
                                fontWeight={"500"}
                                color={"#D97706"}
                            >
                                {sizeWarning}
                            </Text>
                        )}

                        {/* Selected Sizes List */}
                        {(productdata.size || []).length > 0 && (
                            <Flex gap={"2"} flexWrap={"wrap"} pt={"1"}>
                                {(productdata.size || []).map((sz) => (
                                    <Flex
                                        key={sz}
                                        alignItems={"center"}
                                        gap={"1.5"}
                                        px={"3"}
                                        py={"1"}
                                        rounded={"full"}
                                        bgColor={secondaryBackgroundColor}
                                        color={headerTextColor}
                                        fontSize={"12px"}
                                        fontWeight={"600"}
                                    >
                                        <Text>{sz}</Text>
                                        <Box
                                            cursor={"pointer"}
                                            onClick={() => removeTag("size", sz)}
                                        >
                                            <FiX size={12} />
                                        </Box>
                                    </Flex>
                                ))}
                            </Flex>
                        )}
                    </Flex>
                </Flex>

                <Box data-field={"description"}>
                    <CustomInput
                        textarea
                        label={"Description *"}
                        value={productdata.description}
                        onValueChange={(val) => {
                            updateProduct({ description: val });
                            clearFieldError("description");
                        }}
                        placeholder={"Describe your product..."}
                    />
                    <FieldError message={errors.description} />
                </Box>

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
