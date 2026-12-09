"use client";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { API_ENDPOINTS, EXTERNAL_LINKS, ROUTES, buildUrl } from "@/constants/urls";
import useSearchStore from "@/store/useSearchData";
import useKioskStore from "@/store/useKioskStore";
import useProductStore from "@/store/useProductStore";
import usePaystackStore from "@/store/usePaystack";
import { useFetchData } from "@/hooks/useFetchData";
import { NIGERIAN_STATES } from "@/utils/nigerianStates";
import { useColorMode } from "@/components/ui/color-mode";
import { normalizeCategoryList, toCategoryOptions } from "../utils";

const RENTAL_TYPES = ["rental", "myrental", "myreciept", "vendorreciept"];
const SERVICE_TYPES = ["service", "myservice", "mybooking", "myrequest"];
const MANAGEMENT_TYPES = [
    "myorder",
    "mysales",
    "myreciept",
    "vendorreciept",
    "mybooking",
    "myrequest",
];

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
    kiosk: {
        title: "All Products",
        subtitle: "Browse products from verified kiosk vendors.",
    },
    mykiosk: {
        title: "My Products",
        subtitle: "Manage and edit items listed in your kiosk.",
    },
    myorder: {
        title: "My Orders",
        subtitle: "Track your kiosk purchases and delivery status.",
    },
    mysales: {
        title: "My Sales",
        subtitle: "Orders placed on your kiosk items.",
    },
    rental: {
        title: "All Rentals",
        subtitle: "Discover equipment and venues available to rent.",
    },
    myrental: {
        title: "My Rentals",
        subtitle: "Manage your listed rental equipment and spaces.",
    },
    myreciept: {
        title: "My Receipts",
        subtitle: "Rental requests and receipts you have placed.",
    },
    vendorreciept: {
        title: "My Requests",
        subtitle: "Incoming rental requests from customers.",
    },
    service: {
        title: "All Services",
        subtitle: "Find trusted service providers for your events.",
    },
    myservice: {
        title: "My Services",
        subtitle: "Manage your listed business services.",
    },
    mybooking: {
        title: "My Bookings",
        subtitle: "Track your service bookings and negotiations.",
    },
    myrequest: {
        title: "My Requests",
        subtitle: "Incoming service booking requests from clients.",
    },
};

export function useProductTab() {
    const pathname = usePathname();
    const query = useSearchParams();
    const frame = query?.get("frame");
    const type = query?.get("type") || "";
    const router = useRouter();
    const { search, setSearchValue } = useSearchStore((s) => s);
    const { colorMode } = useColorMode();

    const {
        initialFilter,
        setInitialFilter,
        setSelectedFilter,
        statusFilter,
        setStatusFilter,
        sortBy,
        setSortBy,
        listSummary,
        resetFilters,
    } = useKioskStore((s) => s);
    const { resetProductStore } = useProductStore((s) => s);
    const paystack = usePaystackStore((s) => s);

    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    const isKioskHub =
        Boolean(pathname?.includes("/product/kiosk")) &&
        !pathname?.includes("create") &&
        !pathname?.includes("details");

    const activeVertical: "kiosk" | "rental" | "service" | null = useMemo(() => {
        if (!isKioskHub) return null;
        if (RENTAL_TYPES.includes(type)) return "rental";
        if (SERVICE_TYPES.includes(type)) return "service";
        return "kiosk";
    }, [isKioskHub, type]);

    const currentKioskType = type || activeVertical || "kiosk";
    const isManagementView = isKioskHub && MANAGEMENT_TYPES.includes(currentKioskType);

    const categoryEndpoint = useMemo(() => {
        if (activeVertical === "rental") return API_ENDPOINTS.RENTALS.CATEGORIES;
        if (activeVertical === "service")
            return API_ENDPOINTS.BUSINESS_SERVICE.CATEGORIES;
        return API_ENDPOINTS.PRODUCTS.CATEGORIES;
    }, [activeVertical]);

    const { data: rawCategories } = useFetchData<unknown>({
        name: `categories-${activeVertical || "kiosk"}`,
        endpoint: categoryEndpoint,
        enable: isKioskHub && !isManagementView,
    });

    const categoryOptions = useMemo(
        () => toCategoryOptions(normalizeCategoryList(rawCategories)),
        [rawCategories]
    );

    const stateOptions = useMemo(
        () => NIGERIAN_STATES.map((st) => ({ value: st, label: st })),
        []
    );

    useEffect(() => {
        resetFilters();
    }, [type, pathname, resetFilters]);

    const sharedParams = {
        frame: frame ? "true" : undefined,
        theme: colorMode || undefined,
    };

    const navigateToTab = (item: string) => {
        if (item === "donation") {
            router.push(buildUrl(ROUTES.FUNDRAISING.LIST, sharedParams));
        } else if (item === "event") {
            router.push(buildUrl(ROUTES.EVENTS.LIST, sharedParams));
        } else {
            router.push(ROUTES.KIOSK.HUB(item, sharedParams));
        }
    };

    const navigateToSubView = (subView: string) => {
        const resolvedType = subView === "all" || !subView ? undefined : subView;
        if (pathname?.includes("/product/events")) {
            router.push(
                buildUrl(ROUTES.EVENTS.LIST, {
                    type: resolvedType,
                    ...sharedParams,
                })
            );
            return;
        }
        if (pathname?.includes("/product/fundraising")) {
            router.push(
                buildUrl(ROUTES.FUNDRAISING.LIST, {
                    type: resolvedType,
                    ...sharedParams,
                })
            );
            return;
        }
        router.push(ROUTES.KIOSK.HUB(subView, sharedParams));
    };

    const navigateBackToLanding = () => {
        if (window.top) window.top.location.href = EXTERNAL_LINKS.LANDING_HOME;
    };

    const createEvent = () => {
        if (frame && window.top) {
            window.top.location.href = EXTERNAL_LINKS.LANDING_AUTH({
                create: "event",
            });
            return;
        }
        router.push(ROUTES.EVENTS.CREATE);
    };

    const createDonation = () => {
        if (frame && window.top) {
            window.top.location.href = EXTERNAL_LINKS.LANDING_AUTH({
                create: "fundraiser",
            });
            return;
        }
        router.push(ROUTES.FUNDRAISING.CREATE);
    };

    const createMarketplaceItem = () => {
        resetProductStore();
        if (frame && window.top) {
            window.top.location.href = EXTERNAL_LINKS.LANDING_AUTH();
            return;
        }
        if (activeVertical === "rental") router.push(ROUTES.RENTAL.CREATE);
        else if (activeVertical === "service") router.push(ROUTES.SERVICE.CREATE);
        else router.push(ROUTES.KIOSK.CREATE);
    };

    const handlePrimaryCta = () => {
        if (pathname?.includes("/product/events")) {
            createEvent();
        } else if (pathname?.includes("/product/fundraising")) {
            createDonation();
        } else {
            createMarketplaceItem();
        }
    };

    const handleSearchSubmit = () => {
        setSelectedFilter({ ...initialFilter });
        setMobileFilterOpen(false);
    };

    const handleClearFilters = () => {
        resetFilters();
        setMobileFilterOpen(false);
    };

    const subViewOptions = useMemo(() => {
        if (pathname?.includes("/product/events")) {
            return [
                { label: "All events", value: "all" },
                { label: "My events", value: "my_event" },
                { label: "Saved events", value: "saved_event" },
                { label: "Past events", value: "past_event" },
                { label: "Drafts", value: "draft" },
            ];
        }
        if (pathname?.includes("/product/fundraising")) {
            return [
                { label: "All fundraising", value: "all" },
                { label: "My fundraising", value: "my_fundraising" },
                { label: "Past fundraising", value: "past_fundraising" },
            ];
        }
        if (activeVertical === "rental") {
            return [
                { label: "All rentals", value: "rental" },
                { label: "My rental", value: "myrental" },
                { label: "My receipt", value: "myreciept" },
                { label: "My request", value: "vendorreciept" },
            ];
        }
        if (activeVertical === "service") {
            return [
                { label: "All services", value: "service" },
                { label: "My services", value: "myservice" },
                { label: "My booking", value: "mybooking" },
                { label: "My request", value: "myrequest" },
            ];
        }
        return [
            { label: "All products", value: "kiosk" },
            { label: "My products", value: "mykiosk" },
            { label: "My orders", value: "myorder" },
            { label: "My sales", value: "mysales" },
        ];
    }, [activeVertical, pathname]);

    const statusOptions = useMemo(() => {
        if (currentKioskType === "myorder" || currentKioskType === "mysales") {
            return [
                { value: "ALL", label: "All" },
                { value: "PENDING", label: "New order" },
                { value: "SHIPPED", label: "Shipped" },
                { value: "DELIVERED", label: "Delivered" },
            ];
        }
        if (currentKioskType === "myreciept" || currentKioskType === "vendorreciept") {
            return [
                { value: "ALL", label: "All" },
                { value: "PENDING", label: "Pending" },
                { value: "ACCEPTED", label: "Accepted" },
                { value: "CANCELLED", label: "Cancelled" },
            ];
        }
        if (currentKioskType === "mybooking" || currentKioskType === "myrequest") {
            return [
                { value: "ALL", label: "All" },
                { value: "PENDING", label: "Pending" },
                { value: "IN_PROGRESS", label: "In progress" },
                { value: "COMPLETED", label: "Completed" },
                { value: "CANCELLED", label: "Cancelled" },
            ];
        }
        return [];
    }, [currentKioskType]);

    const pageHeader = useMemo(() => {
        if (pathname?.includes("/product/events")) {
            return {
                title:
                    type === "my_event"
                        ? "My Events"
                        : type === "saved_event"
                          ? "Saved Events"
                          : type === "past_event"
                            ? "Past Events"
                            : type === "draft"
                              ? "Draft Events"
                              : "Events",
                subtitle: "Discover, create, and manage events around you.",
            };
        }
        if (pathname?.includes("/product/fundraising")) {
            return {
                title:
                    type === "my_fundraising"
                        ? "My Fundraising"
                        : type === "past_fundraising"
                          ? "Past Fundraising"
                          : "Fundraising",
                subtitle: "Support and manage fundraising campaigns.",
            };
        }
        return PAGE_META[currentKioskType] || PAGE_META.kiosk;
    }, [pathname, type, currentKioskType]);

    const createCtaLabel = pathname?.includes("/product/events")
        ? "Create Event"
        : pathname?.includes("/product/fundraising")
          ? "Create Fundraising"
          : activeVertical === "rental"
            ? "Create Rental"
            : activeVertical === "service"
              ? "Create Service"
              : "Create Item";

    return {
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
        mobileFilterOpen,
        setMobileFilterOpen,
        isKioskHub,
        isManagementView,
        activeVertical,
        categoryOptions,
        stateOptions,
        subViewOptions,
        statusOptions,
        pageHeader,
        createCtaLabel,
        searchPlaceholder:
            activeVertical === "service"
                ? "Search business name"
                : activeVertical === "rental"
                  ? "Search rental name"
                  : "Search product name",
        isEventActive: pathname === ROUTES.EVENTS.LIST,
        isServiceActive: activeVertical === "service",
        isRentalActive: activeVertical === "rental",
        isKioskActive: activeVertical === "kiosk",
        isFundraisingActive: Boolean(pathname?.includes(ROUTES.FUNDRAISING.LIST)),
        showHeader: !pathname?.includes("create") && !pathname?.includes("details"),
        navigateToTab,
        navigateToSubView,
        navigateBackToLanding,
        createEvent,
        createDonation,
        createMarketplaceItem,
        handlePrimaryCta,
        handleSearchSubmit,
        handleClearFilters,
    };
}
