"use client";
import { IEventType } from "@/types/event";
import { Flex, Text } from "@chakra-ui/react";
import BreadCrumbs from "./breadcrumbs";
import EventCreator from "./eventCreator";
import InterestedUsers from "@/features/events/components/interestedUser";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import PrBtn from "@/features/pr/components/prBtn";
import useCustomTheme from "@/hooks/useTheme";
import OrganizeBtn from "./organizeBtn";
import { usePathname } from "next/navigation";
import VolunteerBtn from "./volunteerBtn";
import EventLocation from "./eventLocation";
import EventMesh from "./eventMesh";
import EventDonation from "./eventDonation";
import ViewRequest from "./viewRequest";
import {
    DescriptionCard,
    EventMap,
    ProductImageScroller,
    ShareLink,
} from "@/components/shared";
import EventDate from "./eventDate";
import ViewTicket from "./viewTicket";
import SelectTicketBtn from "./selectTicketBtn";
import SaveEventBtn from "./saveEventBtn";

export default function DetailsPage(props: IEventType | any) {

    const {
        isOrganizer,
        eventMemberRole,
        eventName,
        eventDescription,
        location,
        id,
    } = props;

    const { mainBackgroundColor } = useCustomTheme();

    const isAdmin =
        isOrganizer ||
        eventMemberRole === "ADMIN" ||
        eventMemberRole === "COLLABORATOR";

    const pathname = usePathname();

    const eventEndRef = props?.endDate || props?.startDate;
    const isPastEvent = Boolean(
        pathname?.includes("past") ||
            (eventEndRef ? new Date(eventEndRef).getTime() < Date.now() : false)
    );

    return (
        <Flex
            w={"full"}
            bgColor={mainBackgroundColor}
            flexDir={"column"}
            gap={"4"}
            px={["4", "4", "6"]}
            pb={["400px", "400px", "6"]}
            py={"6"}
        >
            <BreadCrumbs {...props} />
            <Flex w={"full"} gap={"4"} flexDir={["column", "column", "row"]}>
                <Flex flexDir={"column"} w={"full"} gap={"4"}>
                    <Flex w={"full"} pos={"relative"}>
                        <ProductImageScroller
                            rounded={"8px"}
                            height={["340px", "340px", "520px"]}
                            images={
                                props?.picUrls?.length > 0
                                    ? props?.picUrls
                                    : [props?.currentPicUrl]
                            }
                        />
                        {!isPastEvent && (
                            <Flex
                                pos={"absolute"}
                                bottom={"4"}
                                right={"4"}
                                gap={"4"}
                            >
                                <ShareLink
                                    data={props}
                                    type="EVENT"
                                    // size="18px"
                                    affiliateID={props?.affiliateID}
                                    showText={false}
                                    id={id}
                                />
                                <SaveEventBtn event={props} />
                            </Flex>
                        )}
                    </Flex>
                    <Flex
                        w={"full"}
                        alignItems={"center"}
                        my={"auto"}
                        display={["none", "none", "flex"]}
                    >
                        <EventLocation showLink={true} data={props} />
                    </Flex>
                </Flex>
                <Flex w={"full"} flexDir={"column"} gap={"3"}>
                    <Text
                        fontWeight={"700"}
                        fontSize={["16px", "16px", "24px"]}
                    >
                        {capitalizeFLetter(eventName)}
                    </Text>
                    <Flex
                        w={"full"}
                        flexDir={["column-reverse", "column-reverse", "column"]}
                        gap={"2"}
                    >
                        <Flex display={["none", "none", "flex"]}>
                            <DescriptionCard
                                limit={1000}
                                label="About This Event"
                                description={eventDescription}
                            />
                        </Flex>
                        <Flex display={["flex", "flex", "none"]}>
                            <DescriptionCard
                                limit={750}
                                label="About This Event"
                                description={eventDescription}
                            />
                        </Flex>
                        <Flex
                            flexDir={isAdmin ? "column" : "row"}
                            gap={"2"}
                            w={"full"}
                        >
                            <Flex
                                w={[
                                    isAdmin ? "full" : "fit-content",
                                    isAdmin ? "full" : "full",
                                    "full",
                                ]}
                                alignItems={["start", "start", "center"]}
                                flexDir={["column", "column", "row"]}
                                justifyContent={[
                                    "start",
                                    "start",
                                    "space-between",
                                ]}
                                gap={"3"}
                            >
                                <Flex
                                    gap={"3"}
                                    w={[
                                        isAdmin ? "full" : "fit-content",
                                        isAdmin ? "full" : "full",
                                        "full",
                                    ]}
                                    alignItems={[
                                        isAdmin ? "center" : "start",
                                        isAdmin ? "center" : "start",
                                        "center",
                                    ]}
                                    flexDir={[
                                        isAdmin ? "row" : "column",
                                        isAdmin ? "row" : "column",
                                        "row",
                                    ]}
                                    justifyContent={[
                                        isAdmin ? "space-between" : "start",
                                        isAdmin ? "space-between" : "start",
                                        "space-between",
                                    ]}
                                >
                                    <EventCreator {...props} />
                                    <Flex
                                        display={["flex", "flex", "none"]}
                                        w={"full"}
                                        flexDir={"column"}
                                        gap={"2"}
                                        mr={isAdmin ? "auto" : "0px"}
                                    >
                                        {/* {attendeesVisibility && ( */}
                                        <InterestedUsers event={props} />
                                        {/* )} */}

                                        {!isOrganizer &&
                                            eventMemberRole !== "ADMIN" &&
                                            eventMemberRole !==
                                            "COLLABORATOR" && (
                                                <PrBtn data={props} />
                                            )}
                                    </Flex>
                                </Flex>
                            </Flex>
                            <Flex
                                display={["flex", "flex", "none"]}
                                maxW={[
                                    "full",
                                    "full",
                                    "full",
                                    "430px",
                                    "430px",
                                ]}
                                flexDir={"column"}
                                gap={"2"}
                                w={"full"}
                            >
                                {eventMemberRole !== "COLLABORATOR" &&
                                    !isOrganizer &&
                                    eventMemberRole !== "ADMIN" && (
                                        <Flex
                                            bg={mainBackgroundColor}
                                            bottom={"0px"}
                                            w={"full"}
                                            flexDir={"column"}
                                            rounded={"16px"}
                                            gap={"3"}
                                            p={"3"}
                                            borderWidth={
                                                isPastEvent && !isOrganizer
                                                    ? "0px"
                                                    : "1px"
                                            }
                                            borderColor={"#DEDEDE"}
                                            style={{
                                                boxShadow:
                                                    "0px 20px 70px 0px #C2C2C21A",
                                            }}
                                        >
                                            {!isOrganizer &&
                                                eventMemberRole !== "ADMIN" &&
                                                eventMemberRole !==
                                                "COLLABORATOR" &&
                                                !isPastEvent && (
                                                    <SelectTicketBtn
                                                        {...props}
                                                    />
                                                )}
                                            <ViewTicket data={props} />
                                        </Flex>
                                    )}
                                {isAdmin && <OrganizeBtn {...props} />}
                                {isOrganizer && <VolunteerBtn {...props} />}
                            </Flex>
                        </Flex>
                    </Flex>
                    <Flex w={"full"} display={["flex", "flex", "none"]}>
                        <EventLocation showLink={true} data={props} />
                    </Flex>
                    <EventDate {...props} />
                    <Flex w={"full"} justifyContent={"space-between"} gap={"4"}>
                        <Flex
                            display={["none", "none", "flex"]}
                            w={"full"}
                            flexDir={"column"}
                            gap={"6"}
                        >
                            <Flex
                                maxW={[
                                    "full",
                                    "full",
                                    "full",
                                    "317px",
                                    "317px",
                                ]}
                                flexDir={"column"}
                                gap={"6"}
                                w={"full"}
                            >
                                {eventMemberRole !== "COLLABORATOR" &&
                                    !isOrganizer &&
                                    eventMemberRole !== "ADMIN" && (
                                        <Flex
                                            bg={mainBackgroundColor}
                                            pos={["relative"]}
                                            bottom={"0px"}
                                            w={"full"}
                                            flexDir={"column"}
                                            rounded={"16px"}
                                            gap={"3"}
                                            p={"5"}
                                            borderWidth={
                                                isPastEvent && !isOrganizer
                                                    ? "0px"
                                                    : "1px"
                                            }
                                            borderColor={"#DEDEDE"}
                                            style={{
                                                boxShadow:
                                                    "0px 20px 70px 0px #C2C2C21A",
                                            }}
                                        >
                                            {!isOrganizer &&
                                                eventMemberRole !== "ADMIN" &&
                                                eventMemberRole !==
                                                "COLLABORATOR" &&
                                                !isPastEvent && (
                                                    <SelectTicketBtn
                                                        {...props}
                                                    />
                                                )}
                                            <ViewTicket data={props} />
                                        </Flex>
                                    )}
                                {isAdmin && <OrganizeBtn {...props} />}
                            </Flex>
                            {isOrganizer && <VolunteerBtn {...props} />}
                            {!isOrganizer &&
                                eventMemberRole !== "ADMIN" &&
                                eventMemberRole !== "COLLABORATOR" && (
                                    <Flex w={"fit-content"}>
                                        <PrBtn data={props} />
                                    </Flex>
                                )}
                        </Flex>
                    </Flex>
                </Flex>
            </Flex>

            <Flex w={"full"} gap={"4"} flexDir={["column", "column", "row"]}>
                <Flex w={"full"} flexDir={"column"} gap={"3"}>
                    {/* <EventLocation showLink={true} data={props} /> */}
                    <Flex
                        w={"full"}
                        maxW={"500px"}
                        gap={"2"}
                        flexDir={[
                            "column",
                            "column",
                            "column",
                            "column",
                            "column",
                        ]}
                    >
                        <Flex w={"full"} display={["flex", "flex", "none"]}>
                            <EventMesh data={props} />
                        </Flex>
                        <EventDonation item={props} />
                        {isOrganizer && (
                            <Flex
                                w={"fit-content"}
                                mt={"auto"}
                                height={["auto", "auto", "fit-content"]}
                            >
                                <ViewRequest {...props} />
                            </Flex>
                        )}
                    </Flex>
                    <Flex w={"full"} flexDir={"column"} gap={"2"}>
                        {/* <EventLocation {...props} /> */}
                        {location?.latlng && (
                            <Flex flexDir={"column"} gap={"2"}>
                                <Text fontSize={"14px"} fontWeight={"bold"}>
                                    Location and surroundings
                                </Text>
                                <EventMap
                                    height={"212px"}
                                    latlng={location?.latlng ?? ""}
                                />
                            </Flex>
                        )}
                    </Flex>
                </Flex>
                <Flex
                    maxW={"50%"}
                    w={"full"}
                    display={["none", "none", "flex"]}
                    flexDir={"column"}
                >
                    <EventMesh data={props} />
                    <Flex w={"full"} h={"8"} />
                </Flex>
            </Flex>
        </Flex>
    );
}
