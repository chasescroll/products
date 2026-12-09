"use client";
import React from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { IoSearchOutline } from "react-icons/io5";
import { FiPlus } from "react-icons/fi";
import { IoIosArrowBack } from "react-icons/io";
import {
    GlassIcon,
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
        setSelectedFilter,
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

    const activeViewValue = isKioskHub ? currentKioskType : type || "all";
    const activeDarkBg = colorMode === "dark" ? "white" : "#18181B";
    const activeDarkColor = colorMode === "dark" ? "#18181B" : "white";
    const mobileStatusOptions = statusOptions.map((opt) => ({
        value: opt.value,
        label: `${opt.label} (${opt.value === "ALL"
            ? listSummary.total
            : listSummary.counts[opt.value] ?? 0
            })`,
    }));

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

            {/* Mobile Header & Compact Pill Filters (matches mobile reference design) */}
            <Flex
                display={["flex", "flex", "none"]}
                w={"full"}
                flexDir={"column"}
                gap={"3.5"}
            >
                <Flex
                    w={"full"}
                    justifyContent={"center"}
                    alignItems={"end"}
                    fontSize={"20px"}
                    fontWeight={"700"}
                    color={headerTextColor}
                >
                    what are you l
                    <Flex mb={"1"} mx={"0.5"}>
                        <GlassIcon size="18" />
                    </Flex>
                    king for?
                </Flex>

                {/* Mobile 5-Tab Pill Bar */}
                <Flex
                    w={"full"}
                    justifyContent={"space-between"}
                    alignItems={"center"}
                    bgColor={secondaryBackgroundColor}
                    p={"5px"}
                    rounded={"full"}
                    overflowX={"auto"}
                    className="hide-scrollbar"
                    gap={"1"}
                >
                    {tabs.map(({ key, label, active }) => (
                        <Flex
                            key={key}
                            onClick={() => navigateToTab(key)}
                            cursor={"pointer"}
                            alignItems={"center"}
                            justifyContent={"center"}
                            px={"3.5"}
                            h={"36px"}
                            rounded={"full"}
                            bgColor={active ? "#5D70F9" : "transparent"}
                            color={active ? "white" : headerTextColor}
                            fontWeight={"600"}
                            fontSize={"12px"}
                            whiteSpace={"nowrap"}
                            flexShrink={0}
                            transition={"all 0.15s ease"}
                        >
                            {label}
                        </Flex>
                    ))}
                </Flex>

                {/* Mobile Full-Width Search Input */}
                {(!isKioskHub || !isManagementView) && (
                    <CustomInput
                        value={isKioskHub ? initialFilter.name : search}
                        onValueChange={(val) => {
                            if (isKioskHub) {
                                setInitialFilter({ name: val });
                            } else {
                                setSearchValue(val);
                            }
                        }}
                        onKeyDown={(e) => {
                            if (isKioskHub && e.key === "Enter") {
                                handleSearchSubmit();
                            }
                        }}
                        type={"search"}
                        height={"46px"}
                        rounded={"full"}
                        fontSize={"13px"}
                        icon={<IoSearchOutline size={"18px"} />}
                        placeholder={
                            isKioskHub
                                ? searchPlaceholder
                                : `Search for ${pathname.includes("event") ? "event" : "fundraising"}`
                        }
                    />
                )}

                {/* Mobile Contextual Filter Dropdown Row */}
                {!isKioskHub && pathname.includes("event") && (
                    <Flex w={"full"} gap={"2.5"} alignItems={"center"}>
                        {!frame && (
                            <Box flex={"1"} minW={"0"}>
                                <CustomSelect
                                    value={activeViewValue}
                                    onChange={navigateToSubView}
                                    options={subViewOptions}
                                    height={"40px"}
                                    rounded={"12px"}
                                    bgColor={mainBackgroundColor}
                                    color={headerTextColor}
                                    borderColor={borderColor}
                                />
                            </Box>
                        )}
                    </Flex>
                )}

                {!isKioskHub && pathname.includes("fundraising") && !frame && (
                    <Flex w={"full"} gap={"2"} >
                        <CustomSelect
                            value={activeViewValue}
                            onChange={navigateToSubView}
                            options={subViewOptions}
                            height={"40px"}
                            rounded={"12px"}
                            bgColor={mainBackgroundColor}
                            color={headerTextColor}
                            borderColor={borderColor}
                        />
                        <Flex w={"full"} >
                            {(!frame) && (
                                <CustomButton
                                    onClick={handlePrimaryCta}
                                    text={createCtaLabel}
                                    width={"full"}
                                    px={"5"}
                                    height={"40px"}
                                    fontSize={"13px"}
                                    borderRadius={"12px"}
                                    backgroundColor={"#5D70F9"}
                                    color={"white"}
                                />)}
                        </Flex>
                    </Flex>
                )}

                {isKioskHub && !isManagementView && (
                    <Flex w={"full"} gap={"2.5"} alignItems={"center"}>
                        {!frame && (
                            <Box flex={"1"} minW={"0"}>
                                <CustomSelect
                                    value={activeViewValue || "kiosk"}
                                    onChange={navigateToSubView}
                                    options={subViewOptions}
                                    height={"40px"}
                                    rounded={"12px"}
                                    bgColor={mainBackgroundColor}
                                    color={headerTextColor}
                                    borderColor={borderColor}
                                />
                            </Box>
                        )}
                    </Flex>
                )}

                {isManagementView && mobileStatusOptions.length > 0 && (
                    <Flex w={"full"} flexDir={"column"} gap={"2.5"}>
                        {!frame && (
                            <Box w={"full"}>
                                <CustomSelect
                                    value={activeViewValue || "kiosk"}
                                    onChange={navigateToSubView}
                                    options={subViewOptions}
                                    height={"40px"}
                                    rounded={"12px"}
                                    bgColor={mainBackgroundColor}
                                    color={headerTextColor}
                                    borderColor={borderColor}
                                />
                            </Box>
                        )}
                        <Flex w={"full"} gap={"2.5"} alignItems={"center"}>
                            <Box flex={"1"} minW={"0"}>
                                <CustomSelect
                                    value={statusFilter}
                                    onChange={(val) => setStatusFilter(val || "ALL")}
                                    options={mobileStatusOptions}
                                    height={"40px"}
                                    rounded={"12px"}
                                    bgColor={mainBackgroundColor}
                                    color={headerTextColor}
                                    borderColor={borderColor}
                                />
                            </Box>
                            <Box flex={"1"} minW={"0"}>
                                <CustomSelect
                                    value={sortBy}
                                    onChange={(val) =>
                                        setSortBy((val || "newest") as KioskSortOption)
                                    }
                                    options={SORT_OPTIONS}
                                    height={"40px"}
                                    rounded={"12px"}
                                    bgColor={mainBackgroundColor}
                                    color={headerTextColor}
                                    borderColor={borderColor}
                                />
                            </Box>
                        </Flex>
                    </Flex>
                )}

                {/* Mobile View Switcher Pill + Create CTA Row */}
                <Flex w={"full"} alignItems={"center"} gap={"2.5"}>
                    {(!type && !isKioskHub && pathname.includes("event")) && (
                        <Box flex={"1"} minW={"0"}>
                            <SelectEventType />
                        </Box>
                    )}
                    {(isKioskHub && !isManagementView) && (
                        <Box flex={"1"} minW={"0"}>
                            <CustomSelect
                                value={initialFilter.category}
                                onChange={(val) => {
                                    setInitialFilter({ category: val });
                                    setSelectedFilter({ ...initialFilter, category: val });
                                }}
                                options={categoryOptions}
                                includeEmptyOption={"All Categories"}
                                height={"40px"}
                                rounded={"12px"}
                                bgColor={mainBackgroundColor}
                                color={headerTextColor}
                                borderColor={borderColor}
                            />
                        </Box>
                    )}
                    {(!frame && !pathname.includes("fundraising")) && (
                        <Flex flex={"1"} >
                            <CustomButton
                                onClick={handlePrimaryCta}
                                text={createCtaLabel}
                                width={"full"}
                                px={"5"}
                                height={"40px"}
                                fontSize={"13px"}
                                borderRadius={"12px"}
                                backgroundColor={"#5D70F9"}
                                color={"white"}
                            />
                        </Flex>
                    )}
                </Flex>
            </Flex>

            {/* Desktop Top Header Row: Title + Subtitle on Left, 5 Category Pills on Right */}
            <Flex
                display={["none", "none", "flex"]}
                w={"full"}
                justifyContent={"space-between"}
                alignItems={"center"}
                flexDir={"row"}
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
                {/* Desktop Left Filter Sidebar Card */}
                <Flex
                    display={["none", "none", "flex"]}
                    w={"240px"}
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
