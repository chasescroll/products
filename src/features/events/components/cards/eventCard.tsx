"use client";
import React from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { useRouter, useSearchParams } from "next/navigation";
import moment from "moment";
import Cookies from "js-cookie";
import {
    FiArrowRight,
    FiChevronRight,
    FiEdit2,
    FiHeart,
    FiMapPin,
    FiShoppingBag,
    FiTag,
    FiUsers,
} from "react-icons/fi";
import { BsShieldFillCheck } from "react-icons/bs";
import { IEventType } from "@/types/event";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { DeleteBtn, UserImage } from "@/components/shared";
import { useDetails } from "@/store/useUserDetails";
import { SaveEventBtn } from "@/features/eventDetails/components";
import { assetUrl, EXTERNAL_LINKS, ROUTES } from "@/constants/urls";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";
import {
    EventHighlightKind,
    useEventCardHighlights,
} from "../../hooks/useEventCardHighlights";

export interface EventCardProps {
    event: IEventType;
    draft?: boolean;
    isMyEvent?: boolean;
}

function HighlightIcon({ kind }: { kind: EventHighlightKind }) {
    if (kind === "product") return <FiShoppingBag size={14} color="white" />;
    if (kind === "pr") return <FiUsers size={14} color="white" />;
    return <FiHeart size={14} color="white" fill="white" />;
}

export default function EventCard({
    event,
    draft = false,
    isMyEvent = false,
}: EventCardProps) {
    const router = useRouter();
    const { userId } = useDetails((state) => state);
    const {
        primaryColor,
        mainBackgroundColor,
        secondaryBackgroundColor,
        headerTextColor,
        bodyTextColor,
        borderColor,
    } = useCustomTheme();
    const { colorMode } = useColorMode();
    const isDark = colorMode === "dark";
    const query = useSearchParams();
    const frame = query?.get("frame");
    const token = Cookies.get("chase_token");

    const {
        highlights,
        currentHighlight,
        activeIndex,
        setActiveIndex,
        hasCarousel,
    } = useEventCardHighlights(event, draft);

    const clickHandler = () => {
        if (draft) {
            router.push(ROUTES.EVENTS.DRAFT(event?.id));
            return;
        }
        if (frame) {
            window.location.href = EXTERNAL_LINKS.SHARE_EVENT(event?.id);
        } else {
            router.push(ROUTES.EVENTS.DETAIL(event?.id));
        }
    };

    const profileClickHandler = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!frame && event?.createdBy?.userId) {
            window.location.href = EXTERNAL_LINKS.DASHBOARD_PROFILE(
                event.createdBy.userId,
                { token, theme: colorMode }
            );
        }
    };

    const coverImage = assetUrl(
        event?.currentPicUrl || event?.picUrls?.[0] || ""
    );

    const isFree =
        event?.isFree ||
        (Number(event?.minPrice || 0) === 0 && Number(event?.maxPrice || 0) === 0);
    const currencySymbol = event?.currency === "USD" ? "$" : "₦";
    const formattedPrice = isFree
        ? "Free"
        : formatNumber(event?.minPrice || event?.maxPrice || 0, currencySymbol);

    const creatorName =
        `${event?.createdBy?.firstName || ""} ${event?.createdBy?.lastName || ""}`.trim() ||
        event?.createdBy?.username ||
        "Organizer";

    const locationLabel = event?.location?.toBeAnnounced
        ? "To Be Announced"
        : event?.location?.locationDetails ||
        event?.location?.address ||
        event?.locationType ||
        "Online";

    const attendees = event?.interestedUsers || [];
    const totalGoing = event?.memberCount || attendees.length;
    const extraGoing = Math.max(0, totalGoing - Math.min(attendees.length, 3));
    const avatarTones = [
        { bg: "#FDE8D7", color: "#9A3412" },
        { bg: "#D1FAE5", color: "#065F46" },
        { bg: "#E0E7FF", color: "#3730A3" },
    ];

    const startMoment = event?.startDate ? moment(event.startDate) : null;
    const eventEndRef = event?.endDate || event?.startDate;
    const isPastEvent = Boolean(
        eventEndRef ? new Date(eventEndRef).getTime() < Date.now() : false
    );

    return (
        <Flex
            onClick={clickHandler}
            flexDir={"column"}
            justifyContent={"space-between"}
            h={"full"}
            w={"full"}
            bgColor={mainBackgroundColor}
            borderWidth={"1px"}
            borderColor={borderColor}
            rounded={"26px"}
            p={"3"}
            shadow={"xs"}
            cursor={"pointer"}
            transition={"all 0.2s ease"}
            _hover={{
                transform: "translateY(-2px)",
                shadow: "md",
                borderColor: primaryColor,
            }}
        >
            {/* Top Rounded Image Container */}
            <Box
                pos={"relative"}
                w={"full"}
                h={["185px", "200px", "210px"]}
                rounded={"20px"}
                overflow={"hidden"}
                bgColor={secondaryBackgroundColor}
            >
                {coverImage ? (
                    <Image
                        src={coverImage}
                        alt={event?.eventName || "Event"}
                        w={"full"}
                        h={"full"}
                        objectFit={"cover"}
                    />
                ) : (
                    <Flex
                        w={"full"}
                        h={"full"}
                        alignItems={"center"}
                        justifyContent={"center"}
                        bg={"linear-gradient(135deg, #334155 0%, #1E293B 100%)"}
                        color={"white"}
                        fontWeight={"700"}
                        fontSize={"14px"}
                    >
                        {capitalizeFLetter(event?.eventType || "Event")}
                    </Flex>
                )}

                {/* Top-Left White Category Pill */}
                {event?.eventType && (
                    <Box
                        pos={"absolute"}
                        top={"12px"}
                        left={"12px"}
                        zIndex={"2"}
                        bgColor={"rgba(255, 255, 255, 0.92)"}
                        backdropFilter={"blur(6px)"}
                        px={"3.5"}
                        py={"1"}
                        rounded={"full"}
                        shadow={"xs"}
                    >
                        <Text
                            fontSize={"12px"}
                            fontWeight={"600"}
                            color={"#111827"}
                            lineHeight={"1.2"}
                        >
                            {capitalizeFLetter(
                                event.eventType.replaceAll("_", " ")
                            )}
                        </Text>
                    </Box>
                )}

                {/* Top-Right Owner Actions (Edit + Trash Bin) for My Events & Drafts */}
                {!frame &&
                    (draft ||
                        (isMyEvent &&
                            (event?.isOrganizer ||
                                event?.createdBy?.userId === userId))) && (
                        <Flex
                            pos={"absolute"}
                            top={"12px"}
                            right={"12px"}
                            zIndex={"3"}
                            gap={"2"}
                            alignItems={"center"}
                            bgColor={"rgba(0,0,0,0.55)"}
                            backdropFilter={"blur(8px)"}
                            px={"2.5"}
                            py={"1.5"}
                            rounded={"full"}
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        >
                            <Flex
                                as={"button"}
                                aria-label={draft ? "Edit draft" : "Edit event"}
                                onClick={() =>
                                    router.push(
                                        draft
                                            ? ROUTES.EVENTS.DRAFT(event?.id)
                                            : ROUTES.EVENTS.EDIT(event?.id)
                                    )
                                }
                                w={"24px"}
                                h={"24px"}
                                alignItems={"center"}
                                justifyContent={"center"}
                                color={"white"}
                                cursor={"pointer"}
                                _hover={{ color: primaryColor }}
                            >
                                <FiEdit2 size={"14px"} />
                            </Flex>
                            <DeleteBtn
                                id={event?.id}
                                name={event?.eventName || "Event"}
                                isOrganizer={true}
                                draft={draft}
                                isEvent={!draft}
                                inline
                            />
                        </Flex>
                    )}

                {/* Top-Right Bookmark Button */}
                {!draft &&
                    !frame &&
                    !isPastEvent &&
                    !(
                        isMyEvent &&
                        (event?.isOrganizer ||
                            event?.createdBy?.userId === userId)
                    ) && (
                        <Flex
                            pos={"absolute"}
                            top={"12px"}
                            right={"12px"}
                            zIndex={"2"}
                            w={"36px"}
                            h={"36px"}
                            rounded={"full"}
                            bgColor={"rgba(255, 255, 255, 0.92)"}
                            backdropFilter={"blur(6px)"}
                            alignItems={"center"}
                            justifyContent={"center"}
                            shadow={"xs"}
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        >
                            <SaveEventBtn event={event} size={"17"} color={"#111827"} />
                        </Flex>
                    )}

                {/* Bottom-Left White Date Card */}
                {startMoment && startMoment.isValid() && (
                    <Flex
                        pos={"absolute"}
                        bottom={"12px"}
                        left={"12px"}
                        zIndex={"2"}
                        bgColor={"white"}
                        rounded={"14px"}
                        px={"3"}
                        py={"1.5"}
                        flexDir={"column"}
                        alignItems={"center"}
                        minW={"50px"}
                        shadow={"sm"}
                    >
                        <Text
                            fontSize={"10px"}
                            fontWeight={"700"}
                            color={"#5D70F9"}
                            textTransform={"uppercase"}
                            lineHeight={"1.1"}
                        >
                            {startMoment.format("MMM")}
                        </Text>
                        <Text
                            fontSize={"18px"}
                            fontWeight={"800"}
                            color={"#111827"}
                            lineHeight={"1.15"}
                        >
                            {startMoment.format("D")}
                        </Text>
                    </Flex>
                )}

                {/* Bottom-Right Attendees Pill */}
                {totalGoing > 0 && (
                    <Flex
                        pos={"absolute"}
                        bottom={"12px"}
                        right={"12px"}
                        zIndex={"2"}
                        bgColor={"rgba(15, 23, 42, 0.72)"}
                        backdropFilter={"blur(6px)"}
                        px={"2.5"}
                        py={"1.5"}
                        rounded={"full"}
                        alignItems={"center"}
                        gap={"2"}
                    >
                        <Flex alignItems={"center"}>
                            {attendees.slice(0, 3).map((u, idx) => {
                                const initials = `${(u?.firstName || "U")[0]}${(u?.lastName || "")[0] || ""}`.toUpperCase();
                                const tone = avatarTones[idx % avatarTones.length];
                                return (
                                    <Flex
                                        key={u?.userId || idx}
                                        w={"24px"}
                                        h={"24px"}
                                        rounded={"full"}
                                        bgColor={tone.bg}
                                        color={tone.color}
                                        borderWidth={"2px"}
                                        borderColor={"white"}
                                        ml={idx === 0 ? "0" : "-8px"}
                                        alignItems={"center"}
                                        justifyContent={"center"}
                                        fontSize={"9px"}
                                        fontWeight={"700"}
                                    >
                                        {initials}
                                    </Flex>
                                );
                            })}
                        </Flex>
                        <Text fontSize={"11px"} fontWeight={"600"} color={"white"}>
                            {extraGoing > 0 ? `+${extraGoing}` : totalGoing} going
                        </Text>
                    </Flex>
                )}
            </Box>

            {/* Card Body */}
            <Flex flexDir={"column"} flex={"1"} px={"1.5"} pt={"3.5"} pb={"1"} gap={"3"}>
                <Flex flexDir={"column"} gap={"1.5"}>
                    <Text
                        fontSize={["17px", "18px", "20px"]}
                        fontWeight={"800"}
                        color={headerTextColor}
                        lineHeight={"1.2"}
                        lineClamp={1}
                    >
                        {capitalizeFLetter(event?.eventName || "Untitled Event")}
                    </Text>

                    <Flex alignItems={"center"} gap={"1.5"} color={bodyTextColor}>
                        <Box flexShrink={0}>
                            <FiMapPin size={14} />
                        </Box>
                        <Text fontSize={"13px"} fontWeight={"500"} lineClamp={1}>
                            {locationLabel}
                        </Text>
                    </Flex>
                </Flex>

                {/* Organizer + Escrow Verified */}
                <Flex
                    alignItems={"center"}
                    gap={"2.5"}
                    onClick={profileClickHandler}
                    cursor={"pointer"}
                >
                    <UserImage user={event?.createdBy} size={"sm"} />
                    <Flex flexDir={"column"} minW={"0"}>
                        <Text
                            fontSize={"14px"}
                            fontWeight={"600"}
                            color={headerTextColor}
                            lineClamp={1}
                            lineHeight={"1.25"}
                        >
                            {creatorName}
                        </Text>
                        <Flex alignItems={"center"} gap={"1"} color={"#16A34A"}>
                            <BsShieldFillCheck size={12} />
                            <Text fontSize={"12px"} fontWeight={"600"}>
                                Escrow Verified
                            </Text>
                        </Flex>
                    </Flex>
                </Flex>

                {/* Tickets from + Price + Buy Ticket Pill */}
                {!isPastEvent && (
                    <Flex
                        w={"full"}
                        justifyContent={"space-between"}
                        alignItems={"center"}
                        pt={"3"}
                        borderTopWidth={"1px"}
                        borderColor={borderColor}
                        gap={"2"}
                    >
                        <Flex flexDir={"column"}>
                            <Text fontSize={"11px"} fontWeight={"500"} color={bodyTextColor}>
                                Tickets from
                            </Text>
                            <Text
                                fontSize={["17px", "18px", "20px"]}
                                fontWeight={"800"}
                                color={headerTextColor}
                                lineHeight={"1.15"}
                            >
                                {formattedPrice}
                            </Text>
                        </Flex>

                        <Flex
                            bgColor={"#5D70F9"}
                            color={"white"}
                            px={"4"}
                            h={"40px"}
                            rounded={"full"}
                            alignItems={"center"}
                            justifyContent={"center"}
                            gap={"1.5"}
                            fontSize={"13px"}
                            fontWeight={"600"}
                            flexShrink={0}
                            transition={"opacity 0.15s ease"}
                            _hover={{ opacity: 0.92 }}
                        >
                            <Text>{draft ? "Edit Draft" : "Buy Ticket"}</Text>
                            <FiArrowRight size={14} />
                        </Flex>
                    </Flex>
                )}

                {/* Highlight Banner / Carousel (Last element on card, with empty state) */}
                <Flex flexDir={"column"} gap={"1.5"} mt={"auto"} pt={"1"}>
                    {currentHighlight ? (
                        <>
                            <Flex
                                alignItems={"center"}
                                justifyContent={"space-between"}
                                gap={"2.5"}
                                px={"3"}
                                py={"2.5"}
                                minH={"56px"}
                                rounded={"16px"}
                                bgColor={
                                    isDark ? currentHighlight.darkBg : currentHighlight.bg
                                }
                                borderWidth={"1px"}
                                borderColor={
                                    isDark
                                        ? currentHighlight.darkBorder
                                        : currentHighlight.border
                                }
                                transition={"all 0.25s ease"}
                            >
                                <Flex alignItems={"center"} gap={"2.5"} minW={"0"} flex={"1"}>
                                    <Flex
                                        w={"32px"}
                                        h={"32px"}
                                        rounded={"full"}
                                        bgColor={currentHighlight.iconBg}
                                        alignItems={"center"}
                                        justifyContent={"center"}
                                        flexShrink={0}
                                    >
                                        <HighlightIcon kind={currentHighlight.kind} />
                                    </Flex>
                                    <Flex flexDir={"column"} minW={"0"}>
                                        <Text
                                            fontSize={"13px"}
                                            fontWeight={"700"}
                                            color={
                                                isDark
                                                    ? currentHighlight.darkTitleColor
                                                    : currentHighlight.titleColor
                                            }
                                            lineClamp={1}
                                            lineHeight={"1.2"}
                                        >
                                            {currentHighlight.title}
                                        </Text>
                                        <Text
                                            fontSize={"11px"}
                                            fontWeight={"500"}
                                            color={
                                                isDark
                                                    ? currentHighlight.darkSubtextColor
                                                    : currentHighlight.subtextColor
                                            }
                                            lineClamp={1}
                                        >
                                            {currentHighlight.subtext}
                                        </Text>
                                    </Flex>
                                </Flex>

                                <Flex
                                    alignItems={"center"}
                                    gap={"0.5"}
                                    flexShrink={0}
                                    color={
                                        isDark
                                            ? currentHighlight.darkCtaColor
                                            : currentHighlight.ctaColor
                                    }
                                    fontSize={"12px"}
                                    fontWeight={"700"}
                                >
                                    <Text>{currentHighlight.ctaLabel}</Text>
                                    <FiChevronRight size={14} />
                                </Flex>
                            </Flex>

                            {hasCarousel && (
                                <Flex
                                    justifyContent={"center"}
                                    alignItems={"center"}
                                    gap={"1.5"}
                                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                                >
                                    {highlights.map((item, idx) => (
                                        <Box
                                            key={item.kind}
                                            as={"button"}
                                            aria-label={`Show ${item.title}`}
                                            h={"5px"}
                                            w={idx === activeIndex ? "16px" : "6px"}
                                            rounded={"full"}
                                            bgColor={
                                                idx === activeIndex
                                                    ? item.iconBg
                                                    : borderColor
                                            }
                                            transition={"all 0.2s ease"}
                                            cursor={"pointer"}
                                            onClick={() => setActiveIndex(idx)}
                                        />
                                    ))}
                                </Flex>
                            )}
                        </>
                    ) : (
                        <Flex
                            alignItems={"center"}
                            gap={"2.5"}
                            px={"3"}
                            py={"2.5"}
                            minH={"56px"}
                            rounded={"16px"}
                            bgColor={secondaryBackgroundColor}
                            borderWidth={"1px"}
                            borderStyle={"dashed"}
                            borderColor={borderColor}
                        >
                            <Flex
                                w={"32px"}
                                h={"32px"}
                                rounded={"full"}
                                bgColor={mainBackgroundColor}
                                borderWidth={"1px"}
                                borderColor={borderColor}
                                alignItems={"center"}
                                justifyContent={"center"}
                                flexShrink={0}
                                color={bodyTextColor}
                            >
                                <FiTag size={14} />
                            </Flex>
                            <Flex flexDir={"column"} minW={"0"}>
                                <Text
                                    fontSize={"12px"}
                                    fontWeight={"600"}
                                    color={bodyTextColor}
                                    lineClamp={1}
                                    lineHeight={"1.2"}
                                >
                                    No add-ons available
                                </Text>
                                <Text
                                    fontSize={"11px"}
                                    color={bodyTextColor}
                                    opacity={0.75}
                                    lineClamp={1}
                                >
                                    Fundraising, products & PR will appear here
                                </Text>
                            </Flex>
                        </Flex>
                    )}
                </Flex>
            </Flex>
        </Flex>
    );
}
