"use client";
import React from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { IoSearchOutline } from "react-icons/io5";
import { FiPlus } from "react-icons/fi";
import { IoIosArrowBack } from "react-icons/io";
import {
    NewEventIcon,
    ServiceIcon,
    RentalIcon,
    StoreIcon,
    NewDonationIcon,
} from "@/svg";
import useCustomTheme from "@/hooks/useTheme";
import { SelectEventType } from "@/features/events/components";
import { Fundpaystack } from "../shared";
import { CustomButton, CustomInput, CustomSelect } from "@/components/custom";
import { useProductTab } from "@/features/kiosk/hooks/useProductTab";
import type { KioskSortOption } from "@/store/useKioskStore";

const SORT_OPTIONS = [
    { value: "newest", label: "Sort: Newest" },
    { value: "oldest", label: "Sort: Oldest" },
    { value: "price_high", label: "Sort: Price High" },
    { value: "price_low", label: "Sort: Price Low" },
];

export default function ProductTab({ children }: { children: React.ReactNode }) {
    const {
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
        mainBackgroundColor,
    } = useCustomTheme();

    const {
        pathname,
        frame,
        type,
        currentKioskType,
        colorMode,
        search,
        setSearchValue,
        initialFilter,
        setInitialFilter,
        statusFilter,
        setStatusFilter,
        sortBy,
        setSortBy,
        listSummary,
        paystack,
        isKioskHub,
        isManagementView,
        categoryOptions,
        stateOptions,
        subViewOptions,
        statusOptions,
        pageHeader,
        createCtaLabel,
        searchPlaceholder,
        isEventActive,
        isServiceActive,
        isRentalActive,
        isKioskActive,
        isFundraisingActive,
        showHeader,
        navigateToTab,
        navigateToSubView,
        navigateBackToLanding,
        handlePrimaryCta,
        handleSearchSubmit,
        handleClearFilters,
    } = useProductTab();

    const tabs = [
        { key: "event", label: "Event", active: isEventActive, icon: NewEventIcon },
        { key: "service", label: "Service", active: isServiceActive, icon: ServiceIcon },
        { key: "rental", label: "Rental", active: isRentalActive, icon: RentalIcon },
        { key: "kiosk", label: "Kiosk", active: isKioskActive, icon: StoreIcon },
        {
            key: "donation",
            label: "Fundraising",
            active: isFundraisingActive,
            icon: NewDonationIcon,
        },
    ];

    const activeViewValue = isKioskHub ? currentKioskType : type;
    const activeDarkBg = colorMode === "dark" ? "white" : "#18181B";
    const activeDarkColor = colorMode === "dark" ? "#18181B" : "white";

    if (!showHeader) {
        return (
            <Flex pos={"relative"} w={"full"} flexDir={"column"} overflowY={"auto"}>
                {children}
                <Fundpaystack
                    config={paystack.configPaystack}
                    setConfig={paystack.setPaystackConfig}
                    id={paystack.dataID}
                    message={paystack.message}
                    amount={paystack.amount}
                    setAmount={paystack.setAmount}
                />
            </Flex>
        );
    }

    return (
        <Flex
            pos={"relative"}
            w={"full"}
            px={["3", "4", "7"]}
            pt={["4", "6", "7"]}
            pb={"12"}
            flexDir={"column"}
            overflowY={"auto"}
            gap={"6"}
        >
            {frame && (
                <Flex
                    onClick={navigateBackToLanding}
                    cursor={"pointer"}
                    color={primaryColor}
                    gap={"2"}
                    alignItems={"center"}
                >
                    <IoIosArrowBack size={"20px"} />
                    <Text fontWeight={"semibold"} fontSize={"14px"}>
                        Back To Home
                    </Text>
                </Flex>
            )}

            {/* Top Header Row: Title + Subtitle on Left, 5 Category Pills on Right */}
            <Flex
                w={"full"}
                justifyContent={"space-between"}
                alignItems={["start", "start", "center"]}
                flexDir={["column", "column", "row"]}
                gap={"4"}
            >
                <Flex flexDir={"column"} gap={"1"}>
                    <Text
                        fontSize={["24px", "28px", "32px"]}
                        fontWeight={"800"}
                        color={headerTextColor}
                        lineHeight={"1.15"}
                    >
                        {pageHeader.title}
                    </Text>
                    <Text fontSize={"13px"} color={bodyTextColor}>
                        {pageHeader.subtitle}
                    </Text>
                </Flex>

                <Flex
                    w={["full", "fit-content", "fit-content"]}
                    gap={"1"}
                    alignItems={"center"}
                    bgColor={mainBackgroundColor}
                    borderWidth={"1px"}
                    borderColor={borderColor}
                    p={"5px"}
                    rounded={"full"}
                    shadow={"xs"}
                    overflowX={"auto"}
                    className="hide-scrollbar"
                >
                    {tabs.map(({ key, label, active, icon: Icon }) => (
                        <Flex
                            key={key}
                            onClick={() => navigateToTab(key)}
                            cursor={"pointer"}
                            alignItems={"center"}
                            justifyContent={"center"}
                            gap={"2"}
                            px={["3", "4", "4"]}
                            h={["34px", "38px", "38px"]}
                            rounded={"full"}
                            bgColor={active ? "#5D70F9" : "transparent"}
                            color={active ? "white" : headerTextColor}
                            fontWeight={"600"}
                            fontSize={["12px", "13px", "13px"]}
                            whiteSpace={"nowrap"}
                            transition={"all 0.15s ease"}
                            _hover={{
                                bgColor: active ? "#4E60E8" : secondaryBackgroundColor,
                            }}
                        >
                            <Flex display={["none", "flex", "flex"]}>
                                <Icon color={active ? "white" : headerTextColor} />
                            </Flex>
                            <Text>{label}</Text>
                        </Flex>
                    ))}
                </Flex>
            </Flex>

            {/* 2-Column Main Layout: Left Sidebar Filter Card + Right Content */}
            <Flex
                w={"full"}
                flexDir={["column", "column", "row"]}
                gap={"6"}
                alignItems={"start"}
            >
                {/* Left Filter Sidebar Card */}
                <Flex
                    w={["full", "full", "240px"]}
                    flexShrink={0}
                    flexDir={"column"}
                    gap={"5"}
                    bgColor={mainBackgroundColor}
                    borderWidth={"1px"}
                    borderColor={borderColor}
                    rounded={"24px"}
                    p={"4"}
                    shadow={"xs"}
                    position={{ md: "sticky" }}
                    top={{ md: "16px" }}
                >
                    {/* Create CTA */}
                    {!frame && (
                        <CustomButton
                            onClick={handlePrimaryCta}
                            text={
                                <Flex alignItems={"center"} gap={"1.5"}>
                                    <FiPlus size={"15px"} />
                                    <Text>{createCtaLabel}</Text>
                                </Flex>
                            }
                            width={"full"}
                            height={"42px"}
                            fontSize={"13px"}
                            borderRadius={"full"}
                            backgroundColor={"#5D70F9"}
                            color={"white"}
                        />
                    )}

                    {/* Browse Filters (for All/My Products, Rentals, Services) */}
                    {isKioskHub && !isManagementView && (
                        <Flex flexDir={"column"} gap={"2.5"}>
                            <Text
                                fontSize={"10px"}
                                fontWeight={"700"}
                                color={bodyTextColor}
                                textTransform={"uppercase"}
                                letterSpacing={"0.7px"}
                                px={"1"}
                            >
                                Filter
                            </Text>
                            <CustomInput
                                value={initialFilter.name}
                                onValueChange={(val) => setInitialFilter({ name: val })}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleSearchSubmit();
                                }}
                                placeholder={searchPlaceholder}
                                height={"38px"}
                                rounded={"12px"}
                                fontSize={"12px"}
                                icon={<IoSearchOutline size={"15px"} />}
                            />
                            <CustomSelect
                                value={initialFilter.category}
                                onChange={(val) => setInitialFilter({ category: val })}
                                options={categoryOptions}
                                includeEmptyOption={"All Categories"}
                                height={"38px"}
                                rounded={"12px"}
                            />
                            <CustomSelect
                                value={initialFilter.state}
                                onChange={(val) => setInitialFilter({ state: val })}
                                options={stateOptions}
                                includeEmptyOption={"All States"}
                                height={"38px"}
                                rounded={"12px"}
                            />
                            <Flex gap={"2"} pt={"1"} flexDir={"column"} >
                                <CustomButton
                                    onClick={handleClearFilters}
                                    text={"Reset"}
                                    height={"36px"}
                                    fontSize={"12px"}
                                    borderRadius={"12px"}
                                    backgroundColor={secondaryBackgroundColor}
                                    color={headerTextColor}
                                />
                                <CustomButton
                                    onClick={handleSearchSubmit}
                                    text={"Apply"}
                                    height={"36px"}
                                    fontSize={"12px"}
                                    borderRadius={"12px"}
                                    backgroundColor={"#5D70F9"}
                                    color={"white"}
                                />
                            </Flex>
                        </Flex>
                    )}

                    {/* Search Filter for Events & Fundraising */}
                    {!isKioskHub && (
                        <Flex flexDir={"column"} gap={"2.5"}>
                            <Text
                                fontSize={"10px"}
                                fontWeight={"700"}
                                color={bodyTextColor}
                                textTransform={"uppercase"}
                                letterSpacing={"0.7px"}
                                px={"1"}
                            >
                                Filter
                            </Text>
                            <CustomInput
                                value={search}
                                onValueChange={setSearchValue}
                                type="search"
                                height={"38px"}
                                rounded={"12px"}
                                fontSize={"12px"}
                                icon={<IoSearchOutline size={"15px"} />}
                                placeholder={`Search ${pathname.includes("event") ? "events" : "fundraising"}`}
                            />
                            {pathname.includes("event") && !type && <SelectEventType />}
                        </Flex>
                    )}


                    {/* VIEW Switcher */}
                    {!frame && (
                        <Flex flexDir={"column"} gap={"2"}>
                            <Text
                                fontSize={"10px"}
                                fontWeight={"700"}
                                color={bodyTextColor}
                                textTransform={"uppercase"}
                                letterSpacing={"0.7px"}
                                px={"1"}
                            >
                                View
                            </Text>
                            <Flex flexDir={"column"} gap={"1.5"}>
                                {subViewOptions.map((opt) => {
                                    const isActive = activeViewValue === opt.value;
                                    return (
                                        <Flex
                                            key={opt.value || "all"}
                                            onClick={() => navigateToSubView(opt.value)}
                                            cursor={"pointer"}
                                            alignItems={"center"}
                                            px={"3.5"}
                                            h={"38px"}
                                            rounded={"12px"}
                                            fontSize={"13px"}
                                            fontWeight={isActive ? "600" : "500"}
                                            bgColor={
                                                isActive ? activeDarkBg : mainBackgroundColor
                                            }
                                            color={
                                                isActive ? activeDarkColor : headerTextColor
                                            }
                                            borderWidth={"1px"}
                                            borderColor={
                                                isActive ? activeDarkBg : borderColor
                                            }
                                            transition={"all 0.15s ease"}
                                            _hover={{
                                                borderColor: isActive
                                                    ? activeDarkBg
                                                    : primaryColor,
                                            }}
                                        >
                                            {opt.label}
                                        </Flex>
                                    );
                                })}
                            </Flex>
                        </Flex>
                    )}

                    {/* STATUS Section (for My Orders, My Sales, My Receipt, My Booking, My Request) */}
                    {isManagementView && statusOptions.length > 0 && (
                        <Flex flexDir={"column"} gap={"2"}>
                            <Text
                                fontSize={"10px"}
                                fontWeight={"700"}
                                color={bodyTextColor}
                                textTransform={"uppercase"}
                                letterSpacing={"0.7px"}
                                px={"1"}
                            >
                                Status
                            </Text>
                            <Flex flexDir={"column"} gap={"1.5"}>
                                {statusOptions.map((opt) => {
                                    const isActive = statusFilter === opt.value;
                                    const count =
                                        opt.value === "ALL"
                                            ? listSummary.total
                                            : listSummary.counts[opt.value] ?? 0;
                                    return (
                                        <Flex
                                            key={opt.value}
                                            onClick={() => setStatusFilter(opt.value)}
                                            cursor={"pointer"}
                                            alignItems={"center"}
                                            justifyContent={"space-between"}
                                            px={"3.5"}
                                            h={"38px"}
                                            rounded={"12px"}
                                            fontSize={"13px"}
                                            fontWeight={isActive ? "600" : "500"}
                                            bgColor={
                                                isActive ? activeDarkBg : mainBackgroundColor
                                            }
                                            color={
                                                isActive ? activeDarkColor : headerTextColor
                                            }
                                            borderWidth={"1px"}
                                            borderColor={
                                                isActive ? activeDarkBg : borderColor
                                            }
                                            transition={"all 0.15s ease"}
                                        >
                                            <Text>{opt.label}</Text>
                                            <Text
                                                fontSize={"11px"}
                                                opacity={isActive ? 0.85 : 0.65}
                                            >
                                                {count}
                                            </Text>
                                        </Flex>
                                    );
                                })}
                            </Flex>

                            <Box pt={"2"} borderTopWidth={"1px"} borderColor={borderColor}>
                                <Text fontSize={"11px"} color={bodyTextColor} mb={"2"} px={"1"}>
                                    {listSummary.total} {listSummary.label}
                                </Text>
                                <CustomSelect
                                    value={sortBy}
                                    onChange={(val) =>
                                        setSortBy((val || "newest") as KioskSortOption)
                                    }
                                    options={SORT_OPTIONS}
                                    height={"36px"}
                                    rounded={"12px"}
                                />
                            </Box>
                        </Flex>
                    )}
                </Flex>

                {/* Right Main Content */}
                <Flex flex={"1"} minW={"0"} w={"full"} flexDir={"column"}>
                    {children}
                </Flex>
            </Flex>

            <Fundpaystack
                config={paystack.configPaystack}
                setConfig={paystack.setPaystackConfig}
                id={paystack.dataID}
                message={paystack.message}
                amount={paystack.amount}
                setAmount={paystack.setAmount}
            />
        </Flex>
    );
}
