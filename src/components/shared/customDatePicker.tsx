"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
    FiCalendar,
    FiChevronLeft,
    FiChevronRight,
    FiClock,
} from "react-icons/fi";
import dayjs, { Dayjs } from "dayjs";
import { toaster } from "@/components/ui/toaster";
import useCustomTheme from "@/hooks/useTheme";
import { useModal } from "@/store/useRootModalStore";
import { dateTimeFormat } from "@/utils/dateFormat";
import CustomButton from "./customButton";

interface IProps {
    name: Array<string>;
    value: string | number;
    start?: string | number;
    end?: string | number;
    setValue: (name: string, value: any) => void;
    errors?: any;
    touched?: any;
    label?: string;
    index?: number;
    disabled?: boolean;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

function toValidDayjs(val?: string | number | null): Dayjs | null {
    if (val === undefined || val === null || val === "") return null;
    const numeric = typeof val === "string" && /^\d+$/.test(val) ? Number(val) : val;
    const parsed = dayjs(numeric);
    return parsed.isValid() ? parsed : null;
}

function getDefaultDraft(
    value?: string | number,
    start?: string | number
): Dayjs {
    const existing = toValidDayjs(value);
    if (existing) return existing;
    const minRef = toValidDayjs(start) || dayjs();
    const base = minRef.isAfter(dayjs()) ? minRef : dayjs();
    const roundedMin = Math.ceil(base.minute() / 5) * 5;
    return base.minute(roundedMin >= 60 ? 0 : roundedMin).second(0).millisecond(0);
}

export default function CustomDatePicker({
    value,
    name,
    label,
    start,
    touched,
    errors,
    end,
    setValue,
    index = 0,
    disabled = false,
}: IProps) {
    const {
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        primaryColor,
        borderColor,
    } = useCustomTheme();

    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState<Dayjs>(() => getDefaultDraft(value, start));
    const [viewMonth, setViewMonth] = useState<Dayjs>(() =>
        getDefaultDraft(value, start).startOf("month")
    );

    useEffect(() => {
        if (open) {
            const next = getDefaultDraft(value, start);
            setDraft(next);
            setViewMonth(next.startOf("month"));
        }
    }, [open, value, start]);

    const minDate = useMemo(
        () => (toValidDayjs(start) || dayjs()).startOf("day"),
        [start]
    );
    const maxDate = useMemo(
        () => (toValidDayjs(end) ? toValidDayjs(end)!.endOf("day") : null),
        [end]
    );

    const calendarDays = useMemo(() => {
        const startOfMonth = viewMonth.startOf("month");
        const startDayOfWeek = startOfMonth.day();
        const daysInMonth = viewMonth.daysInMonth();
        const cells: Array<Dayjs | null> = [];
        for (let i = 0; i < startDayOfWeek; i++) cells.push(null);
        for (let d = 1; d <= daysInMonth; d++) {
            cells.push(startOfMonth.date(d));
        }
        return cells;
    }, [viewMonth]);

    const isDayDisabled = (day: Dayjs) => {
        if (day.isBefore(minDate, "day")) return true;
        if (maxDate && day.isAfter(maxDate, "day")) return true;
        return false;
    };

    const handleSelectDay = (day: Dayjs) => {
        if (isDayDisabled(day)) return;
        setDraft((prev) =>
            day
                .hour(prev.hour())
                .minute(prev.minute())
                .second(0)
                .millisecond(0)
        );
    };

    const hour24 = draft.hour();
    const isPM = hour24 >= 12;
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const minute = draft.minute();

    const handleSelectHour12 = (h12: number) => {
        const next24 = isPM ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
        setDraft((prev) => prev.hour(next24));
    };

    const handleSelectMinute = (m: number) => {
        setDraft((prev) => prev.minute(m));
    };

    const handleTogglePeriod = (pm: boolean) => {
        if (pm === isPM) return;
        const next24 = pm ? (hour24 + 12) % 24 : (hour24 - 12 + 24) % 24;
        setDraft((prev) => prev.hour(next24));
    };

    const commitValue = () => {
        const startBound = toValidDayjs(start);
        const endBound = toValidDayjs(end);

        if (startBound && draft.isBefore(startBound)) {
            toaster.create({
                title: "Please select a date & time after the start date",
                type: "error",
                closable: true,
            });
            return;
        }
        if (endBound && draft.isAfter(endBound)) {
            toaster.create({
                title: "Selected date cannot be after the end date",
                type: "error",
                closable: true,
            });
            return;
        }

        const timestamp = draft.valueOf();
        if (name[0] === "startDate" && name.length >= 4) {
            setValue(name[0], timestamp);
            setValue(name[1], timestamp);
            setValue(name[2], null);
            setValue(name[3], null);
        } else {
            name.forEach((fieldName) => {
                if (fieldName) {
                    setValue(fieldName, timestamp);
                }
            });
        }
        setOpen(false);
    };

    const modalTitle = label
        ? label.replace("*", "").trim()
        : "Select Date & Time";

    useModal({
        open: !disabled && open,
        size: "md",
        title: modalTitle,
        closeBtn: true,
        close: () => setOpen(false),
        children: (
            <Flex
                flexDir={"column"}
                w={"full"}
                px={"5"}
                pb={"5"}
                pt={"1"}
                gap={"4"}
            >
                {/* Selected Preview Pill */}
                <Flex
                    alignItems={"center"}
                    justifyContent={"space-between"}
                    px={"3.5"}
                    py={"2.5"}
                    rounded={"14px"}
                    bgColor={secondaryBackgroundColor}
                    borderWidth={"1px"}
                    borderColor={borderColor}
                >
                    <Flex alignItems={"center"} gap={"2"}>
                        <Box color={primaryColor}>
                            <FiCalendar size={15} />
                        </Box>
                        <Text
                            fontSize={"13px"}
                            fontWeight={"700"}
                            color={headerTextColor}
                        >
                            {draft.format("ddd, MMM D, YYYY")}
                        </Text>
                    </Flex>
                    <Flex alignItems={"center"} gap={"1.5"}>
                        <Box color={primaryColor}>
                            <FiClock size={14} />
                        </Box>
                        <Text
                            fontSize={"13px"}
                            fontWeight={"700"}
                            color={primaryColor}
                        >
                            {draft.format("h:mm A")}
                        </Text>
                    </Flex>
                </Flex>

                {/* Month Navigation */}
                <Flex alignItems={"center"} justifyContent={"space-between"}>
                    <Flex
                        as={"button"}
                        aria-label={"Previous month"}
                        onClick={() =>
                            setViewMonth((m) => m.subtract(1, "month"))
                        }
                        w={"34px"}
                        h={"34px"}
                        rounded={"full"}
                        bgColor={secondaryBackgroundColor}
                        alignItems={"center"}
                        justifyContent={"center"}
                        color={headerTextColor}
                        cursor={"pointer"}
                        _hover={{ opacity: 0.85 }}
                    >
                        <FiChevronLeft size={16} />
                    </Flex>
                    <Text
                        fontSize={"15px"}
                        fontWeight={"700"}
                        color={headerTextColor}
                    >
                        {viewMonth.format("MMMM YYYY")}
                    </Text>
                    <Flex
                        as={"button"}
                        aria-label={"Next month"}
                        onClick={() => setViewMonth((m) => m.add(1, "month"))}
                        w={"34px"}
                        h={"34px"}
                        rounded={"full"}
                        bgColor={secondaryBackgroundColor}
                        alignItems={"center"}
                        justifyContent={"center"}
                        color={headerTextColor}
                        cursor={"pointer"}
                        _hover={{ opacity: 0.85 }}
                    >
                        <FiChevronRight size={16} />
                    </Flex>
                </Flex>

                {/* Weekday Headers */}
                <Grid templateColumns={"repeat(7, 1fr)"} gap={"1"} textAlign={"center"}>
                    {WEEKDAYS.map((wd) => (
                        <Text
                            key={wd}
                            fontSize={"11px"}
                            fontWeight={"700"}
                            color={bodyTextColor}
                            py={"1"}
                        >
                            {wd}
                        </Text>
                    ))}
                </Grid>

                {/* Calendar Days Grid */}
                <Grid templateColumns={"repeat(7, 1fr)"} gap={"1"}>
                    {calendarDays.map((day, idx) => {
                        if (!day) return <Box key={`empty-${idx}`} h={"36px"} />;
                        const dayDisabled = isDayDisabled(day);
                        const isSelected = day.isSame(draft, "day");
                        const isToday = day.isSame(dayjs(), "day");
                        return (
                            <Flex
                                key={day.format("YYYY-MM-DD")}
                                as={"button"}
                                onClick={() => handleSelectDay(day)}
                                h={"36px"}
                                rounded={"full"}
                                alignItems={"center"}
                                justifyContent={"center"}
                                fontSize={"13px"}
                                fontWeight={isSelected ? "700" : "500"}
                                bgColor={
                                    isSelected ? primaryColor : "transparent"
                                }
                                color={
                                    isSelected
                                        ? "white"
                                        : dayDisabled
                                          ? bodyTextColor
                                          : headerTextColor
                                }
                                opacity={dayDisabled ? 0.35 : 1}
                                borderWidth={
                                    isToday && !isSelected ? "1.5px" : "0px"
                                }
                                borderColor={primaryColor}
                                cursor={dayDisabled ? "not-allowed" : "pointer"}
                                _hover={
                                    dayDisabled || isSelected
                                        ? undefined
                                        : { bgColor: secondaryBackgroundColor }
                                }
                            >
                                {day.date()}
                            </Flex>
                        );
                    })}
                </Grid>

                {/* Time Picker Section */}
                <Flex
                    flexDir={"column"}
                    gap={"2"}
                    pt={"3"}
                    borderTopWidth={"1px"}
                    borderColor={borderColor}
                >
                    <Flex
                        justifyContent={"space-between"}
                        alignItems={"center"}
                    >
                        <Text
                            fontSize={"12px"}
                            fontWeight={"700"}
                            color={headerTextColor}
                        >
                            Time
                        </Text>
                        <Flex
                            gap={"1"}
                            p={"0.5"}
                            rounded={"full"}
                            bgColor={secondaryBackgroundColor}
                        >
                            {(["AM", "PM"] as const).map((period) => {
                                const active = period === "PM" ? isPM : !isPM;
                                return (
                                    <Flex
                                        key={period}
                                        as={"button"}
                                        onClick={() =>
                                            handleTogglePeriod(period === "PM")
                                        }
                                        px={"3"}
                                        py={"1"}
                                        rounded={"full"}
                                        fontSize={"11px"}
                                        fontWeight={"700"}
                                        bgColor={
                                            active
                                                ? primaryColor
                                                : "transparent"
                                        }
                                        color={
                                            active ? "white" : headerTextColor
                                        }
                                        cursor={"pointer"}
                                    >
                                        {period}
                                    </Flex>
                                );
                            })}
                        </Flex>
                    </Flex>

                    <Grid templateColumns={"1fr 1fr"} gap={"2.5"}>
                        <Flex flexDir={"column"} gap={"1"}>
                            <Text fontSize={"11px"} color={bodyTextColor}>
                                Hour
                            </Text>
                            <Grid
                                templateColumns={"repeat(4, 1fr)"}
                                gap={"1"}
                            >
                                {HOURS_12.map((h) => {
                                    const active = hour12 === h;
                                    return (
                                        <Flex
                                            key={h}
                                            as={"button"}
                                            onClick={() =>
                                                handleSelectHour12(h)
                                            }
                                            h={"30px"}
                                            rounded={"8px"}
                                            alignItems={"center"}
                                            justifyContent={"center"}
                                            fontSize={"12px"}
                                            fontWeight={active ? "700" : "500"}
                                            bgColor={
                                                active
                                                    ? primaryColor
                                                    : secondaryBackgroundColor
                                            }
                                            color={
                                                active
                                                    ? "white"
                                                    : headerTextColor
                                            }
                                            cursor={"pointer"}
                                        >
                                            {String(h).padStart(2, "0")}
                                        </Flex>
                                    );
                                })}
                            </Grid>
                        </Flex>

                        <Flex flexDir={"column"} gap={"1"}>
                            <Text fontSize={"11px"} color={bodyTextColor}>
                                Minute
                            </Text>
                            <Grid
                                templateColumns={"repeat(4, 1fr)"}
                                gap={"1"}
                            >
                                {MINUTES.map((m) => {
                                    const active = minute === m;
                                    return (
                                        <Flex
                                            key={m}
                                            as={"button"}
                                            onClick={() =>
                                                handleSelectMinute(m)
                                            }
                                            h={"30px"}
                                            rounded={"8px"}
                                            alignItems={"center"}
                                            justifyContent={"center"}
                                            fontSize={"12px"}
                                            fontWeight={active ? "700" : "500"}
                                            bgColor={
                                                active
                                                    ? primaryColor
                                                    : secondaryBackgroundColor
                                            }
                                            color={
                                                active
                                                    ? "white"
                                                    : headerTextColor
                                            }
                                            cursor={"pointer"}
                                        >
                                            {String(m).padStart(2, "0")}
                                        </Flex>
                                    );
                                })}
                            </Grid>
                        </Flex>
                    </Grid>
                </Flex>

                {/* Footer Buttons */}
                <Grid templateColumns={"1fr 1.5fr"} gap={"2.5"} pt={"1"}>
                    <CustomButton
                        onClick={() => setOpen(false)}
                        fontSize={"13px"}
                        height={"42px"}
                        width={"full"}
                        borderRadius={"full"}
                        backgroundColor={secondaryBackgroundColor}
                        color={headerTextColor}
                        text={"Cancel"}
                    />
                    <CustomButton
                        onClick={commitValue}
                        fontSize={"13px"}
                        height={"42px"}
                        width={"full"}
                        borderRadius={"full"}
                        backgroundColor={primaryColor}
                        color={"white"}
                        text={"Save Date & Time"}
                    />
                </Grid>
            </Flex>
        ),
    });

    const parsedValue = toValidDayjs(value);
    const displayLabel = parsedValue
        ? parsedValue.format("MMM D, YYYY · h:mm A")
        : value
          ? dateTimeFormat(value)
          : "";

    return (
        <Flex pos={"relative"} w={"full"} flexDir={"column"} gap={"1.5"}>
            {label && (
                <Text fontSize={"13px"} fontWeight={"600"} color={headerTextColor}>
                    {label.replace("*", "")}
                    {label.includes("*") && (
                        <span style={{ color: "#EF4444", marginLeft: "2px" }}>
                            *
                        </span>
                    )}
                </Text>
            )}
            <Flex
                onClick={() => !disabled && setOpen(true)}
                cursor={disabled ? "not-allowed" : "pointer"}
                w={"full"}
                h={"46px"}
                px={"3.5"}
                rounded={"14px"}
                borderWidth={"1px"}
                borderColor={borderColor}
                bgColor={mainBackgroundColor}
                opacity={disabled ? 0.65 : 1}
                alignItems={"center"}
                justifyContent={"space-between"}
                gap={"2"}
                transition={"all 0.15s ease"}
                _hover={disabled ? undefined : { borderColor: primaryColor }}
            >
                <Text
                    fontSize={"13px"}
                    fontWeight={displayLabel ? "600" : "400"}
                    color={displayLabel ? headerTextColor : bodyTextColor}
                    opacity={displayLabel ? 1 : 0.7}
                    lineClamp={1}
                >
                    {displayLabel || "Select date & time"}
                </Text>
                <Box color={primaryColor} flexShrink={0}>
                    <FiCalendar size={16} />
                </Box>
            </Flex>

            {touched && touched[name[0]] && errors?.[name[0]] && (
                <Text fontSize={"12px"} color={"red.500"} fontWeight={"500"} ml={"1"}>
                    {errors[name[0]]}
                </Text>
            )}
            {errors?.[index]?.endDate && (
                <Text fontSize={"12px"} color={"red.500"} fontWeight={"500"} ml={"1"}>
                    {errors[index].endDate}
                </Text>
            )}
        </Flex>
    );
}
