"use client"
import { Flex, Text } from "@chakra-ui/react";
import { toaster } from '@/components/ui/toaster';
import useCustomTheme from '@/hooks/useTheme';
import { ClockIcon, DateCalendar, MultiSectionDigitalClock, TimeClock } from '@mui/x-date-pickers';
import { DigitalClock } from '@mui/x-date-pickers/DigitalClock';
import { useEffect, useState } from "react";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { useModal } from "@/store/useRootModalStore";
import CustomButton from "./customButton";
import { dateFormat, dateFormatDashboad, dateTimeFormat, timeFormat } from "@/utils/dateFormat";
import { CalendarIcon } from "@/svg";
import { useColorMode } from "@/components/ui/color-mode";

interface IProps {
    name: Array<string>;
    value: string | number;
    start?: string | number
    end?: string | number;
    setValue: (name: string, value: any) => void,
    errors?: any,
    touched?: any,
    label?: string,
    index?: number,
    disabled?: boolean
}

export default function CustomDatePicker(
    {
        value,
        name,
        label,
        start,
        touched,
        errors,
        end,
        setValue,
        index = 0,
        disabled = false
    }: IProps) {

    const {
        headerTextColor,
        secondaryBackgroundColor
    } = useCustomTheme()
    const [open, setOpen] = useState(false)
    const [time, setTime] = useState(false)
    const [currentView, setCurrentView] = useState<"year" | "month" | "day">("year");
    const [tempDate, setTempDate] = useState<Dayjs | null>();
    const { colorMode } = useColorMode();

    const changeHandler = (item: any) => {
        if (start) {
            if (new Date(item) < new Date(start)) {
                toaster.create({
                    title: "Please enter a valid end date",
                    type: "error",
                    closable: true
                })

                setValue(name[0], null)
                setValue(name[1], null)
            } else if (end) {
                if (new Date(item) > new Date(end)) {
                    toaster.create({
                        title: "Please ticket date can not be greater than event endDate",
                        type: "error",
                        closable: true
                    })
                } else {
                    setValue(name[0], Date.parse(new Date(item).toJSON()))
                    setValue(name[1], Date.parse(new Date(item).toJSON()))
                    setTempDate(dayjs(item))
                }
            } else {
                setValue(name[0], Date.parse(new Date(item).toJSON()))
                setValue(name[1], Date.parse(new Date(item).toJSON()))
                setTempDate(dayjs(item))
            }
        } if (end) {
            if (new Date(item) > new Date(end)) {
                toaster.create({
                    title: "Please ticket date can not be greater than event endDate",
                    type: "error",
                    closable: true
                })
            } else {
                setValue(name[0], Date.parse(new Date(item).toJSON()))
                setValue(name[1], Date.parse(new Date(item).toJSON()))
                setTempDate(dayjs(item))
            }
        } else {
            if (name[0] === "startDate" && name.length >= 4) {
                setValue(name[0], Date.parse(new Date(item).toJSON()))
                setValue(name[1], Date.parse(new Date(item).toJSON()))
                setValue(name[2], null)
                setValue(name[3], null)
                setTempDate(dayjs(item))
            } else { 
                name.forEach((itemname) => {
                    if (itemname) {
                        setValue(itemname, Date.parse(new Date(item).toJSON()))
                    }
                })
                setTempDate(dayjs(item))
            }
        }
    }

    useEffect(() => {
        if (value) {
            setTempDate(dayjs(value))
        } else {
            setTempDate(null)
        }
    }, [value])

    useModal({
        open: !disabled && open,
        width: "fit",
        title: "Select Date & Time",
        closeBtn: true,
        close: () => setOpen(false),
        children: (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Flex pos={"relative"} zIndex={"50"} flexDir={"column"} w={"full"} pb={"2"} >
                    <Flex w={"full"} >
                        <Flex borderBottomWidth={"1px"} >
                            <DateCalendar
                                minDate={start ? dayjs(start) : dayjs()}
                                value={dayjs(tempDate)}
                                onChange={(item) => changeHandler(item)}
                                reduceAnimations
                                sx={{
                                    color: headerTextColor,
                                    "& .MuiDayCalendar-weekDayLabel": {
                                        color: headerTextColor,
                                        fontWeight: "semibold"
                                    },
                                    "& .MuiPickersDay-root.Mui-disabled": {
                                        color: "gray",
                                        opacity: 1,
                                    },
                                    "& .MuiPickersArrowSwitcher-button": {
                                        color: headerTextColor,
                                    },
                                    "& .MuiPickersArrowSwitcher-button:disabled": {
                                        color: "gray",
                                        opacity: 1,
                                    },
                                    "&.Mui-disabled": {
                                        color: "red",
                                    },
                                    "& .MuiPickersCalendarHeader-switchViewIcon": {
                                        color: headerTextColor,
                                        fontSize: "1.5rem"
                                    },
                                }}
                                slotProps={{
                                    switchViewButton: {
                                        sx: {
                                            "& .MuiPickersCalendarHeader-switchViewButton": {
                                                pointerEvents: "auto",
                                            },
                                        },
                                    },
                                    day: {
                                        sx: {
                                            color: headerTextColor,
                                            "&.Mui-selected": {
                                                color: "white",
                                            },
                                            "&.Mui-disabled": {
                                                color: "red",
                                            },
                                        },
                                    },
                                    monthButton: {
                                        sx: {
                                            color: headerTextColor,
                                            "&.Mui-selected": {
                                                color: "white",
                                            },
                                        },
                                    },
                                    yearButton: {
                                        sx: {
                                            color: headerTextColor,
                                            "&.Mui-selected": {
                                                color: "white",
                                            },
                                        },
                                    },
                                }}
                            />
                        </Flex>
                        <Flex h={"full"} display={["none", "none", "flex"]}  >
                            <MultiSectionDigitalClock
                                value={dayjs(tempDate)}
                                onChange={(item) => changeHandler(item)}
                                sx={{
                                    height: 400,
                                    "& .MuiMultiSectionDigitalClockSection-root": {
                                        maxHeight: 400,
                                    },
                                    "&& .MuiMultiSectionDigitalClockSection-root:last-of-type": {
                                        maxHeight: "none",
                                        height: "auto",
                                        overflowY: "visible",
                                    },
                                    "&& .MuiMultiSectionDigitalClockSection-root:last-of-type ul": {
                                        maxHeight: "none",
                                        overflow: "visible",
                                    },
                                }}
                            />
                        </Flex>
                    </Flex>
                    <Flex w={"full"} justifyContent={"end"} pt={"2"} pr={"2"} >
                        <CustomButton onClick={() => setOpen(false)} fontSize={"xs"} px={"4"} height={"35px"} width={"fit-content"} borderRadius={"full"} text={"Done"} />
                    </Flex>
                </Flex>
            </LocalizationProvider>
        ),
    })

    useModal({
        open: !disabled && time,
        width: "fit",
        title: "Select Time",
        closeBtn: true,
        close: () => setTime(false),
        children: (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Flex flexDir={"column"} w={"full"} pb={"2"} >
                    <Flex w={"full"} >
                        <Flex h={"full"} >
                            <MultiSectionDigitalClock
                                value={dayjs(tempDate)}
                                onChange={(item) => changeHandler(item)}
                                sx={{
                                    height: 400,
                                    "& .MuiMultiSectionDigitalClockSection-root": {
                                        maxHeight: 400,
                                    },
                                    "&& .MuiMultiSectionDigitalClockSection-root:last-of-type": {
                                        maxHeight: "none",
                                        height: "auto",
                                        overflowY: "visible",
                                    },
                                    "&& .MuiMultiSectionDigitalClockSection-root:last-of-type ul": {
                                        maxHeight: "none",
                                        overflow: "visible",
                                    },
                                }}
                            />
                        </Flex>
                    </Flex>
                    <Flex w={"full"} justifyContent={"end"} pt={"2"} pr={"2"} >
                        <CustomButton onClick={() => setTime(false)} fontSize={"xs"} px={"4"} height={"35px"} width={"fit-content"} borderRadius={"full"} text={"Done"} />
                    </Flex>
                </Flex>
            </LocalizationProvider>
        ),
    })

    return (
        <Flex pos={"relative"} w={"full"} flexDir={"column"} gap={"0.5"} >
            <Text fontSize={"14px"} fontWeight={"medium"} >{label?.replace("*", "")}<span style={{ color: "red", fontSize: "16px" }} >{label?.includes("*") ? "*" : ""}</span></Text>
            <Flex flexDir={"column"} color={headerTextColor} gap={"1"} rounded={"full"} opacity={disabled ? 0.65 : 1} >
                <Flex rounded={"full"} display={["none", "none", "flex"]} cursor={disabled ? "not-allowed" : "pointer"} onClick={() => !disabled && setOpen(true)} borderWidth={"1px"} justifyContent={"space-between"} alignItems={"center"} px={"3"} fontSize={"14px"} h={"45px"} >
                    {!value ? "Select Date And Time" : dateTimeFormat(value)}
                    <CalendarIcon />
                </Flex>
                <Flex display={["flex", "flex", "none"]} gap={"3"} >
                    <Flex rounded={"full"} cursor={disabled ? "not-allowed" : "pointer"} w={"full"} onClick={() => !disabled && setOpen(true)} borderWidth={"1px"} justifyContent={"space-between"} alignItems={"center"} px={"3"} fontSize={"14px"} h={"45px"} >
                        {!value ? "Select Date" : dateFormatDashboad(value)}
                        <CalendarIcon />
                    </Flex>
                    <Flex rounded={"full"} gap={"2"} w={"full"} maxW={"120px"} cursor={disabled ? "not-allowed" : "pointer"} onClick={() => !disabled && setTime(true)} borderWidth={"1px"} justifyContent={"space-between"} alignItems={"center"} px={"3"} fontSize={"14px"} h={"45px"} >
                        {!value ? "00:00" : timeFormat(value)}
                        <ClockIcon />
                    </Flex>
                </Flex>
                {touched && (
                    <>
                        {(touched[name[0]] && errors[name[0]]) &&
                            <Flex>
                                <Text fontSize={"12px"} color={"red.600"} fontWeight={"medium"} ml={"2"} >{errors[name[0]]}</Text>
                            </Flex>
                        }
                    </>
                )}
                {errors && (
                    <>
                        {errors[index]?.endDate && (
                            <Flex>
                                <Text fontSize={"12px"} color={"red.600"} fontWeight={"medium"} ml={"2"} >{errors[index]?.endDate}</Text>
                            </Flex>
                        )}
                    </>
                )}
            </Flex>
        </Flex>
    )
}

