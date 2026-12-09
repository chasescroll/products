// src/constants/urls.ts
// Single source of truth for all base URLs, API endpoints, app routes, and external links.

// ── Base URLs (from env, validated once) ──
export const requiredEnv = (value: string | undefined, name: string): string => {
    if (!value) {
        throw new Error(`Missing env variable: ${name}`);
    }
    return value;
};

export const BASE_URLS = {
    API: process.env.NEXT_PUBLIC_BASE_URL || "",
    AWS_RESOURCE: process.env.NEXT_PUBLIC_AWS_BASE_URL || "",
    DASHBOARD: process.env.NEXT_PUBLIC_DASHBOARDPAGE_URL || "",
    EVENT_PAGE: process.env.NEXT_PUBLIC_EVENTPAGE_URL || "",
    IMAGE: process.env.NEXT_PUBLIC_RESOURCE_URL || "",
    LANDING: process.env.NEXT_PUBLIC_LANDINGPAGE_URL || "",
    SHARE: process.env.NEXT_PUBLIC_SHAREPAGE_URL || "",
    WEBSITE: process.env.NEXT_PUBLIC_WEBSITE_DOMAIN || "",
} as const;

// ── Helpers ──
export type QueryParams = Record<
    string,
    string | number | boolean | null | undefined
>;

export const buildUrl = (path: string, query?: QueryParams): string => {
    if (!query) return path;
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            params.set(key, String(value));
        }
    });
    const qs = params.toString();
    if (!qs) return path;
    return path.includes("?") ? `${path}&${qs}` : `${path}?${qs}`;
};

const getAuthToken = (): string | undefined => {
    if (typeof document === "undefined") return undefined;
    const match = document.cookie.match(/(?:^|;\s*)chase_token=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : undefined;
};

export const buildDashboardUrl = (
    path: string,
    query?: QueryParams
): string => {
    const token = query?.token ?? getAuthToken();
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return buildUrl(`${BASE_URLS.DASHBOARD}${normalizedPath}`, {
        ...query,
        token: token || undefined,
    });
};

export const assetUrl = (path: string): string => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    return `${BASE_URLS.IMAGE}${path}`;
};

// ── API endpoints (relative to BASE_URLS.API, grouped alphabetically) ──
export const API_ENDPOINTS = {
    ADDRESSES: {
        CREATE: "/addresses/create",
        DELETE: (id: string) => `/addresses/delete/${encodeURIComponent(id)}`,
        USER: (userId: string) => `/addresses/user/${encodeURIComponent(userId)}`,
    },
    AUTH: {
        BASE: "/auth",
        CHANGE_PASSWORD: "/auth/verification/reset-password",
        CHECK_ONLINE: "/auth/check-online",
        DELETE_ACCOUNT: "/auth/user",
        LOGIN: "/auth/signin",
        ONLINE_USERS: "/auth/check-connections-onlines",
        RESET_PASSWORD: "/auth/verification/change-password",
        SEND_VERIFICATION_EMAIL: "/auth/verification/send-email",
        SIGNIN_CREDENTIALS: "/auth/signinWithCredentials",
        SIGNUP: "/auth/signup",
        VERIFY_TOKEN: "/auth/verification/verify-token",
    },
    BOOKINGS: {
        ACCEPT_OR_DECLINE: "/booking/accept-or-decline",
        CANCEL: "/booking/cancel-booking",
        CREATE: "/booking/create",
        DELETE: (id: string) => `/booking/delete/${encodeURIComponent(id)}`,
        GET_PAYMENT_INFO: (bookingId: string) =>
            `/booking/get-payment-info/${encodeURIComponent(bookingId)}`,
        SEARCH: "/booking/search",
        UPDATE_PRICE: "/booking/update-price",
        USER_MARK_DONE: "/booking/user-mark-as-done",
        VENDOR_MARK_DONE: "/booking/vendor-mark-as-done",
    },
    BUSINESS: {
        BASE: "/business",
    },
    BUSINESS_SERVICE: {
        ANALYTICS: "/business-service/analytics",
        CATEGORIES: "/business-service/categories",
        CREATE: "/business-service/create",
        DELETE: (id: string) =>
            `/business-service/delete/${encodeURIComponent(id)}`,
        SEARCH: "/business-service/search",
        SINGLE: (id: string) =>
            `/business-service/single/${encodeURIComponent(id)}`,
        UPDATE: (id: string) =>
            `/business-service/edit/${encodeURIComponent(id)}`,
    },
    CHAT: {
        BASE: "/chat/chat",
        LEAVE: "/chat/leave-chat",
        MESSAGE: "/chat/message",
        NEW_MESSAGE_COUNT: "/chat/new_message_count",
    },
    EVENTS: {
        CREATE_DRAFT: "/events/create-draft",
        CREATE_FROM_DRAFT: "/events/create-event-from-draft",
        CREATE_TICKET: "/events/create-ticket",
        DELETE_DRAFT: (draftId: string) =>
            `/events/delete-draft/${encodeURIComponent(draftId)}`,
        DELETE_EVENT: (eventId: string) =>
            `/events/delete-event/${encodeURIComponent(eventId)}`,
        DRAFTS: "/events/drafts",
        JOINED: (userId?: string) =>
            userId
                ? `/events/joined-events/${encodeURIComponent(userId)}`
                : "/events/joined-events/",
        LIST: "/events/events",
        PAST: "/events/get-past-events",
        REMOVE_SAVED: "/events/remove-saved-event",
        SAVE: "/events/save-event",
        SAVED: "/events/get-saved-events",
        TICKETS: "/events/get-event-tickets",
        TYPES: "/events/get-event-types",
        UPDATE: "events/update-event",
        UPDATE_DRAFT: "/events/update-draft",
        USER_TICKETS: (userId: string) =>
            buildUrl("/events/get-users-tickets", { userID: userId }),
        VALIDATE_TICKET: (eventId: string, ticketId: string) =>
            buildUrl("/events/validate-ticket", {
                eventID: eventId,
                ticketID: ticketId,
            }),
    },
    FEED: {
        ADD_COMMENT: "/feed/add-comment",
        ADD_SUB_COMMENT: "/feed/add-sub-comment",
        CREATE_POST: "/feed/create-post",
        DELETE_COMMENT: "/feed/remove-comment/",
        DELETE_POST: "/feed/remove-post",
        DELETE_SUB_COMMENT: "/feed/remove-sub-comment",
        GET_ALL_COMMENTS: "/feed/get-all-comments/",
        GET_ALL_SUB_COMMENTS: "/feed/get-all-sub-comments",
        GET_GROUP_MESSAGES: "/feed/get-all-group-posts",
        GET_MEDIA_POSTS: (userId: string) =>
            buildUrl("/feed/get-users-media-posts", { userID: userId }),
        GET_POST: "/feed/get-post",
        GET_POST_LIKES: "/feed/post-likes",
        GET_POSTS: "/feed/get-user-and-friends-posts",
        GET_PUBLIC_POSTS: "/feed/get-public-posts",
        GET_SUB_COMMENT_COUNT: "/feed/get-sub-comment-count",
        GET_USER_FEED_DATA: "/feed/get-user-feed-data",
        LIKE_COMMENT: "/feed/like-comment",
        LIKE_POST: "/feed/like-post",
        LIKE_SUB_COMMENT: "/feed/like-sub-comment",
    },
    FUNDRAISING: {
        EDIT: (id: string) => `/fund-raiser/edit/${encodeURIComponent(id)}`,
        HAS_PINNED: (eventId: string) =>
            `/pinned-fundraisers/has-pinned/${encodeURIComponent(eventId)}`,
        PASSED: (userId: string) =>
            buildUrl("/fund-raiser/passed", { userID: userId }),
        SEARCH: "/fund-raiser/search",
        SINGLE: (id: string) => `/fund-raiser/single/${encodeURIComponent(id)}`,
        USER_LIST: "/fund-raiser/user-fund-raisers",
    },
    GROUPS: {
        BASE: "/group/group",
        CREATE: "/group/create-group",
        JOIN: "/group/join-group",
        JOINED: "/group/joined-groups",
        LEAVE: "/group/leave-group",
        MEMBERS: "/group/get-group-members",
        REQUESTS: "/group/get-requests",
        UPDATE: "/group/update-group",
    },
    MEDIA: {
        UPLOAD: "/resource-api/upload",
        UPLOAD_IMAGE: "/resource-api/upload-image",
        UPLOAD_IMAGE_FOR_USER: (userId: string) =>
            `/media-api/upload-image/${encodeURIComponent(userId)}`,
        UPLOAD_VIDEO: "/resource-api/upload-video",
    },
    NOTIFICATIONS: {
        LIST: "/notifications/notification",
        MARK_READ: "/notifications/read-notification",
    },
    ORDERS: {
        CHANGE_STATUS: (orderId: string, orderstatus: string) =>
            buildUrl(`/orders/changeStatus/${encodeURIComponent(orderId)}`, {
                orderstatus,
            }),
        CREATE: "/orders/create",
        MARK_AS_PAID: (id: string) =>
            `/orders/markAsPaid/${encodeURIComponent(id)}`,
        MARK_AS_RECEIVED: (orderId: string) =>
            `/orders/markAsReceived/${encodeURIComponent(orderId)}`,
        SEARCH: "/orders/search",
    },
    PAYMENTS: {
        CREATE_CUSTOM_ORDER: "/payments/createCustomOrder",
        FUND_WALLET: "/payments/api/wallet/fundWalletWeb",
        PAY_STRIPE: "/payments/payWithStripe",
        TICKET_ANALYTICS: "/payments/analytics/tickets",
        TRANSACTIONS: "/payments/transactions",
        WALLET_BALANCE: "/payments/api/wallet/balance",
    },
    PRODUCTS: {
        ANALYTICS: "/products/analytics",
        CATEGORIES: "/products/categories",
        CREATE: "/products/create",
        DELETE: (id: string) => `/products/${encodeURIComponent(id)}`,
        HAS_PINNED_ITEMS: (eventId: string) =>
            `/pin-item/hasPinnedItems/${encodeURIComponent(eventId)}`,
        SEARCH: "/products/search",
        UPDATE: (id: string) => `/products/${encodeURIComponent(id)}`,
    },
    RECEIPTS: {
        CREATE: "/reciept/create",
        MARK_AS_RECEIVED: (receiptId: string) =>
            `/reciept/markAsReceived/${encodeURIComponent(receiptId)}`,
        SEARCH: "/reciept/search",
        UPDATE_PRICE: (id: string, price: number) =>
            buildUrl(`/reciept/update-price/${encodeURIComponent(id)}`, {
                price,
            }),
        UPDATE_STATUS: (id: string, status: string) =>
            buildUrl(`/reciept/update/${encodeURIComponent(id)}`, { status }),
    },
    RENTALS: {
        ANALYTICS: "/rental/analytics",
        CATEGORIES: "/rental/categories",
        CREATE: "/rental/create",
        DELETE: (id: string) => `/rental/delete/${encodeURIComponent(id)}`,
        MARK_AS_DONE: (id: string) =>
            `/rental/markAsDone/${encodeURIComponent(id)}`,
        SEARCH: "/rental/search",
        UPDATE: (id: string) => `/rental/update/${encodeURIComponent(id)}`,
    },
    REPORTS: {
        CREATE: "/report/report",
    },
    REVIEWS: {
        CREATE: "/reviews/create",
        SEARCH: "/reviews/search",
    },
    SERVICES: {
        CREATE: "/service/create",
        SEARCH: "/service/search",
    },
    USERS: {
        ACCEPT_FRIEND: "/user/accept-friend-request",
        BLOCK: "/user/block",
        BLOCKLIST: "/user/blocklist",
        CONNECTIONS: (userId?: string) =>
            userId
                ? `/user/get-users-connections/${encodeURIComponent(userId)}`
                : "/user/get-users-connections",
        FRIEND_REQUESTS: "/user/friend-requests",
        PRIVATE_PROFILE: "/user/privateprofile",
        PUBLIC_PROFILE: "/user/publicprofile",
        REJECT_FRIEND: "/user/reject-friend-request",
        REMOVE_FRIEND: "/user/remove-friend/",
        SEARCH: "/user/search-users",
        SEND_FRIEND_REQUEST: "/user/send-friend-request",
        SUGGEST_CONNECTIONS: "/user/suggest-connections",
        UNBLOCK: "/user/delete-block",
        UPDATE_PROFILE: "/user/update-profile",
    },
    VENDORS: {
        CREATE: "/vendor/create",
        SEARCH: "/vendor/search",
    },
} as const;

// ── App routes (navigation + links) ──
export const ROUTES = {
    HOME: "/",
    PRODUCT: "/product",
    EVENTS: {
        CREATE: "/product/create/events",
        DETAIL: (id: string) => `/product/details/events/${encodeURIComponent(id)}`,
        DRAFT: (id: string) =>
            buildUrl("/product/create/events/draft", { id }),
        EDIT: (id: string, type?: string) =>
            buildUrl("/product/create/events/edit", { id, type }),
        LIST: "/product/events",
    },
    FUNDRAISING: {
        CREATE: "/product/create/fundraising",
        DETAIL: (id: string) =>
            `/product/details/fundraising/${encodeURIComponent(id)}`,
        EDIT: (id: string) =>
            buildUrl("/product/create/fundraising/edit", { id }),
        LIST: "/product/fundraising",
    },
    KIOSK: {
        CREATE: "/product/create/kiosk",
        DETAIL: (id: string) => `/product/details/kiosk/${encodeURIComponent(id)}`,
        DETAIL_ADDRESS: (id: string, query?: QueryParams) =>
            buildUrl(
                `/product/details/kiosk/${encodeURIComponent(id)}/address`,
                query
            ),
        EDIT: (id: string) => buildUrl("/product/create/kiosk/edit", { id }),
        HUB: (type?: string, query?: QueryParams) =>
            buildUrl("/product/kiosk", { type, ...query }),
        ORDER_DETAIL: (id: string) =>
            `/product/details/kiosk/order/${encodeURIComponent(id)}`,
    },
    RENTAL: {
        CREATE: "/product/create/rental",
        DETAIL: (id: string) => `/product/details/rental/${encodeURIComponent(id)}`,
        DETAIL_ADDRESS: (id: string, query?: QueryParams) =>
            buildUrl(
                `/product/details/rental/${encodeURIComponent(id)}/address`,
                query
            ),
        EDIT: (id: string) => buildUrl("/product/create/rental/edit", { id }),
    },
    SERVICE: {
        CREATE: "/product/create/service",
        DETAIL: (id: string) =>
            `/product/details/service/${encodeURIComponent(id)}`,
        EDIT: (id: string) => buildUrl("/product/create/service/edit", { id }),
    },
} as const;

// ── External & cross-app links ──
export const EXTERNAL_LINKS = {
    DASHBOARD_CHATS: (activeId: string, query?: QueryParams) =>
        buildDashboardUrl("/dashboard/chats", {
            activeID: activeId,
            ...query,
        }),
    DASHBOARD_EVENT_SETTINGS: (id: string, query?: QueryParams) =>
        buildDashboardUrl(
            `/dashboard/settings/event-dashboard/${encodeURIComponent(id)}`,
            query
        ),
    DASHBOARD_EVENT_DONATE: (id: string, query?: QueryParams) =>
        buildDashboardUrl(
            `/dashboard/settings/event-dashboard/${encodeURIComponent(id)}/donate`,
            query
        ),
    DASHBOARD_KIOSK_CREATE: (query?: QueryParams) =>
        buildDashboardUrl("/dashboard/kisok/create", query),
    DASHBOARD_KIOSK_DETAIL: (id: string, query?: QueryParams) =>
        buildDashboardUrl(
            `/dashboard/kisok/details/${encodeURIComponent(id)}`,
            query
        ),
    DASHBOARD_PAYMENT_DETAILS: (query?: QueryParams) =>
        buildDashboardUrl("/dashboard/settings/payment/details", query),
    DASHBOARD_PROFILE: (userId: string, query?: QueryParams) =>
        buildDashboardUrl(
            `/dashboard/profile/${encodeURIComponent(userId)}`,
            query
        ),
    DASHBOARD_PROFILE_KIOSK: (userId: string, query?: QueryParams) =>
        buildDashboardUrl(
            `/dashboard/profile/${encodeURIComponent(userId)}/kiosk`,
            query
        ),
    DASHBOARD_SERVICE_DETAIL: (id: string, query?: QueryParams) =>
        buildDashboardUrl(
            `/dashboard/kisok/service/${encodeURIComponent(id)}`,
            query
        ),
    GOOGLE_MAPS_DIRECTIONS: (
        originLat: number,
        originLng: number,
        destLat: string | number,
        destLng: string | number
    ) =>
        buildUrl("https://www.google.com/maps/dir/", {
            api: 1,
            origin: `${originLat},${originLng}`,
            destination: `${destLat},${destLng}`,
        }),
    LANDING_AUTH: (query?: QueryParams) =>
        buildUrl(`${BASE_URLS.LANDING}/auth`, query),
    LANDING_HOME: BASE_URLS.LANDING,
    SHARE_EVENT: (id: string) =>
        `${BASE_URLS.SHARE}/event/${encodeURIComponent(id)}`,
    SHARE_FUNDRAISER: (id: string) =>
        `${BASE_URLS.SHARE}/fundraiser/${encodeURIComponent(id)}`,
    SHARE_FUNDRAISER_QUERY: (id: string) =>
        buildUrl(`${BASE_URLS.SHARE}/fundraiser`, { id }),
    SHARE_PRODUCT: (id: string) =>
        buildUrl(`${BASE_URLS.SHARE}/product`, { id }),
    SHARE_RENTAL: (id: string) => buildUrl(`${BASE_URLS.SHARE}/rental`, { id }),
    SHARE_SERVICE: (id: string) =>
        buildUrl(`${BASE_URLS.SHARE}/service`, { id }),
} as const;
