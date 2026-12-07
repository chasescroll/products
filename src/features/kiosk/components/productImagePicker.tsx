"use client";
import React, { useRef, useState } from "react";
import { Box, Flex, Image, Spinner, Text } from "@chakra-ui/react";
import { FiUploadCloud, FiPlus, FiX } from "react-icons/fi";
import useCustomTheme from "@/hooks/useTheme";
import { convertAndCompressToPng } from "@/lib/convertImage";
import { IMAGE_URL } from "@/lib/legacyUrls";
import { toaster } from "@/components/ui/toaster";

interface ProductImagePickerProps {
    files: File[];
    onFilesChange: (files: File[]) => void;
    existingImages?: string[];
    onExistingImagesChange?: (images: string[]) => void;
    maxImages?: number;
}

export default function ProductImagePicker({
    files,
    onFilesChange,
    existingImages = [],
    onExistingImagesChange,
    maxImages = 5,
}: ProductImagePickerProps) {
    const {
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
        bodyTextColor,
        headerTextColor,
    } = useCustomTheme();

    const inputRef = useRef<HTMLInputElement | null>(null);
    const [progressMsg, setProgressMsg] = useState("");
    const [isDragging, setIsDragging] = useState(false);

    const totalCount = existingImages.length + files.length;

    const processFiles = async (selectedList: FileList | File[]) => {
        const incoming = Array.from(selectedList);
        if (!incoming.length) return;

        if (totalCount + incoming.length > maxImages) {
            toaster.create({
                title: `You can upload at most ${maxImages} images`,
                type: "error",
                closable: true,
            });
            return;
        }

        const compressed: File[] = [];
        try {
            for (let i = 0; i < incoming.length; i++) {
                const file = incoming[i];
                const prefix = `Image ${i + 1}/${incoming.length}: `;
                const out = await convertAndCompressToPng(
                    file,
                    800,
                    1920,
                    1080,
                    0.85,
                    (msg) => setProgressMsg(msg ? `${prefix}${msg}` : "")
                );
                compressed.push(out);
            }
            onFilesChange([...files, ...compressed]);
        } catch (err) {
            toaster.create({
                title: "Image processing failed",
                description: String(err),
                type: "error",
                closable: true,
            });
        } finally {
            setProgressMsg("");
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.length) {
            processFiles(e.dataTransfer.files);
        }
    };

    const removeNewFile = (idx: number) => {
        onFilesChange(files.filter((_, i) => i !== idx));
    };

    const removeExisting = (idx: number) => {
        onExistingImagesChange?.(existingImages.filter((_, i) => i !== idx));
    };

    const resolveSrc = (img: string) =>
        img?.startsWith("http") ? img : `${IMAGE_URL}${img}`;

    return (
        <Flex flexDir={"column"} gap={"3"} w={"full"}>
            <Flex justifyContent={"space-between"} alignItems={"center"}>
                <Text fontSize={"14px"} fontWeight={"600"} color={headerTextColor}>
                    Images
                </Text>
                <Text fontSize={"12px"} color={bodyTextColor}>
                    {totalCount}/{maxImages} uploaded
                </Text>
            </Flex>

            <input
                ref={inputRef}
                type="file"
                multiple
                accept="image/*,.heic,.HEIC,.heif,.HEIF"
                style={{ display: "none" }}
                onChange={(e) => {
                    if (e.target.files) processFiles(e.target.files);
                }}
            />

            <Flex
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                w={"full"}
                minH={"190px"}
                rounded={"20px"}
                borderWidth={"1.5px"}
                borderStyle={"dashed"}
                borderColor={isDragging ? primaryColor : borderColor}
                bgColor={secondaryBackgroundColor}
                p={"4"}
                alignItems={"center"}
                justifyContent={totalCount === 0 || progressMsg ? "center" : "flex-start"}
                overflowX={"auto"}
                transition={"all 0.2s ease"}
            >
                {progressMsg ? (
                    <Flex flexDir={"column"} alignItems={"center"} gap={"3"} py={"6"}>
                        <Spinner size={"lg"} color={primaryColor} />
                        <Text fontSize={"13px"} fontWeight={"500"} color={headerTextColor}>
                            {progressMsg}
                        </Text>
                    </Flex>
                ) : totalCount === 0 ? (
                    <Flex
                        onClick={() => inputRef.current?.click()}
                        cursor={"pointer"}
                        flexDir={"column"}
                        alignItems={"center"}
                        justifyContent={"center"}
                        gap={"2"}
                        w={"full"}
                        py={"4"}
                        textAlign={"center"}
                    >
                        <Flex
                            w={"48px"}
                            h={"48px"}
                            rounded={"full"}
                            bgColor={mainBackgroundColor}
                            alignItems={"center"}
                            justifyContent={"center"}
                            color={primaryColor}
                            shadow={"xs"}
                        >
                            <FiUploadCloud size={"22px"} />
                        </Flex>
                        <Text fontSize={"14px"} fontWeight={"600"} color={headerTextColor}>
                            Drag & drop images here, or{" "}
                            <span style={{ color: primaryColor, textDecoration: "underline" }}>
                                browse
                            </span>
                        </Text>
                        <Text fontSize={"12px"} color={bodyTextColor}>
                            Supports JPG, PNG, WebP, HEIC (auto-compressed &le; 800 KB, up to {maxImages} images)
                        </Text>
                    </Flex>
                ) : (
                    <Flex gap={"3"} alignItems={"center"} w={"fit-content"}>
                        {existingImages.map((img, idx) => (
                            <Box
                                key={`existing-${idx}`}
                                pos={"relative"}
                                w={"150px"}
                                h={"150px"}
                                rounded={"16px"}
                                overflow={"hidden"}
                                flexShrink={0}
                                borderWidth={"1px"}
                                borderColor={borderColor}
                                bgColor={mainBackgroundColor}
                            >
                                <Image
                                    src={resolveSrc(img)}
                                    alt={`existing-${idx}`}
                                    w={"full"}
                                    h={"full"}
                                    objectFit={"cover"}
                                />
                                <Flex
                                    onClick={() => removeExisting(idx)}
                                    pos={"absolute"}
                                    top={"2"}
                                    right={"2"}
                                    w={"26px"}
                                    h={"26px"}
                                    rounded={"full"}
                                    bgColor={"rgba(0,0,0,0.65)"}
                                    color={"white"}
                                    alignItems={"center"}
                                    justifyContent={"center"}
                                    cursor={"pointer"}
                                    _hover={{ bgColor: "red.500" }}
                                >
                                    <FiX size={"14px"} />
                                </Flex>
                            </Box>
                        ))}
                        {files.map((file, idx) => (
                            <Box
                                key={`file-${idx}`}
                                pos={"relative"}
                                w={"150px"}
                                h={"150px"}
                                rounded={"16px"}
                                overflow={"hidden"}
                                flexShrink={0}
                                borderWidth={"1px"}
                                borderColor={borderColor}
                                bgColor={mainBackgroundColor}
                            >
                                <Image
                                    src={URL.createObjectURL(file)}
                                    alt={`upload-${idx}`}
                                    w={"full"}
                                    h={"full"}
                                    objectFit={"cover"}
                                />
                                <Flex
                                    onClick={() => removeNewFile(idx)}
                                    pos={"absolute"}
                                    top={"2"}
                                    right={"2"}
                                    w={"26px"}
                                    h={"26px"}
                                    rounded={"full"}
                                    bgColor={"rgba(0,0,0,0.65)"}
                                    color={"white"}
                                    alignItems={"center"}
                                    justifyContent={"center"}
                                    cursor={"pointer"}
                                    _hover={{ bgColor: "red.500" }}
                                >
                                    <FiX size={"14px"} />
                                </Flex>
                            </Box>
                        ))}
                        {totalCount < maxImages && (
                            <Flex
                                onClick={() => inputRef.current?.click()}
                                cursor={"pointer"}
                                w={"150px"}
                                h={"150px"}
                                rounded={"16px"}
                                borderWidth={"1.5px"}
                                borderStyle={"dashed"}
                                borderColor={borderColor}
                                bgColor={mainBackgroundColor}
                                flexDir={"column"}
                                alignItems={"center"}
                                justifyContent={"center"}
                                gap={"1.5"}
                                flexShrink={0}
                                color={primaryColor}
                                _hover={{ borderColor: primaryColor }}
                            >
                                <FiPlus size={"26px"} />
                                <Text fontSize={"12px"} fontWeight={"600"}>
                                    Add more
                                </Text>
                            </Flex>
                        )}
                    </Flex>
                )}
            </Flex>
        </Flex>
    );
}
