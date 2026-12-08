import { describe, expect, it } from "vitest";
import {
    API_ENDPOINTS,
    assetUrl,
    BASE_URLS,
    buildUrl,
    EXTERNAL_LINKS,
    requiredEnv,
    ROUTES,
} from "./urls";

describe("urls.ts", () => {
    describe("requiredEnv", () => {
        it("returns the value when present", () => {
            expect(requiredEnv("https://example.com", "TEST_URL")).toBe(
                "https://example.com"
            );
        });

        it("throws a descriptive error when missing or empty", () => {
            expect(() => requiredEnv(undefined, "NEXT_PUBLIC_API_URL")).toThrow(
                "Missing env variable: NEXT_PUBLIC_API_URL"
            );
            expect(() => requiredEnv("", "NEXT_PUBLIC_API_URL")).toThrow(
                "Missing env variable: NEXT_PUBLIC_API_URL"
            );
        });
    });

    describe("buildUrl", () => {
        it("returns path unchanged when query is omitted or empty", () => {
            expect(buildUrl("/products/search")).toBe("/products/search");
            expect(buildUrl("/products/search", {})).toBe("/products/search");
        });

        it("appends query params and skips undefined, null, and empty values", () => {
            expect(
                buildUrl("/products/search", {
                    category: "ELECTRONICS",
                    page: 2,
                    active: true,
                    empty: "",
                    missing: undefined,
                    nullable: null,
                })
            ).toBe("/products/search?category=ELECTRONICS&page=2&active=true");
        });

        it("appends with & when path already contains a query string", () => {
            expect(buildUrl("/products/search?sort=asc", { page: 1 })).toBe(
                "/products/search?sort=asc&page=1"
            );
        });
    });

    describe("assetUrl", () => {
        it("returns empty string for empty input", () => {
            expect(assetUrl("")).toBe("");
        });

        it("returns absolute URLs unchanged", () => {
            expect(assetUrl("https://cdn.other.com/img.png")).toBe(
                "https://cdn.other.com/img.png"
            );
        });

        it("prefixes relative asset paths with BASE_URLS.IMAGE", () => {
            expect(assetUrl("banner.jpg")).toBe(`${BASE_URLS.IMAGE}banner.jpg`);
        });
    });

    describe("API_ENDPOINTS dynamic builders", () => {
        it("encodes dynamic path parameters safely", () => {
            expect(API_ENDPOINTS.PRODUCTS.UPDATE("prod/1 2")).toBe(
                "/products/prod%2F1%202"
            );
            expect(API_ENDPOINTS.RENTALS.DELETE("r#1")).toBe(
                "/rental/delete/r%231"
            );
            expect(API_ENDPOINTS.ADDRESSES.USER("user/42")).toBe(
                "/addresses/user/user%2F42"
            );
            expect(API_ENDPOINTS.BOOKINGS.GET_PAYMENT_INFO("bk 9")).toBe(
                "/booking/get-payment-info/bk%209"
            );
            expect(API_ENDPOINTS.BUSINESS_SERVICE.UPDATE("svc/1")).toBe(
                "/business-service/edit/svc%2F1"
            );
            expect(API_ENDPOINTS.BUSINESS_SERVICE.SINGLE("svc/1")).toBe(
                "/business-service/single/svc%2F1"
            );
            expect(API_ENDPOINTS.ORDERS.CHANGE_STATUS("ord-1", "DELIVERED")).toBe(
                "/orders/changeStatus/ord-1?orderstatus=DELIVERED"
            );
            expect(API_ENDPOINTS.ORDERS.MARK_AS_RECEIVED("ord-1")).toBe(
                "/orders/markAsReceived/ord-1"
            );
            expect(API_ENDPOINTS.RECEIPTS.MARK_AS_RECEIVED("rcp-1")).toBe(
                "/reciept/markAsReceived/rcp-1"
            );
        });

        it("builds receipt status and price endpoints with query params", () => {
            expect(API_ENDPOINTS.RECEIPTS.UPDATE_STATUS("rcp-1", "ACCEPTED")).toBe(
                "/reciept/update/rcp-1?status=ACCEPTED"
            );
            expect(API_ENDPOINTS.RECEIPTS.UPDATE_PRICE("rcp-1", 5000)).toBe(
                "/reciept/update-price/rcp-1?price=5000"
            );
        });

        it("builds ticket validation and joined event endpoints", () => {
            expect(API_ENDPOINTS.EVENTS.VALIDATE_TICKET("evt 1", "tkt/2")).toBe(
                "/events/validate-ticket?eventID=evt+1&ticketID=tkt%2F2"
            );
            expect(API_ENDPOINTS.EVENTS.JOINED("usr-1")).toBe(
                "/events/joined-events/usr-1"
            );
            expect(API_ENDPOINTS.EVENTS.JOINED()).toBe("/events/joined-events/");
        });
    });

    describe("ROUTES dynamic builders", () => {
        it("builds kiosk, rental, service, event, and fundraising routes", () => {
            expect(ROUTES.KIOSK.HUB("mykiosk")).toBe("/product/kiosk?type=mykiosk");
            expect(ROUTES.KIOSK.DETAIL("p/1")).toBe("/product/details/kiosk/p%2F1");
            expect(
                ROUTES.KIOSK.DETAIL_ADDRESS("p-1", { qty: 2, color: "Red" })
            ).toBe("/product/details/kiosk/p-1/address?qty=2&color=Red");
            expect(ROUTES.KIOSK.EDIT("p-1")).toBe("/product/create/kiosk/edit?id=p-1");
            expect(ROUTES.KIOSK.ORDER_DETAIL("ord-1")).toBe(
                "/product/details/kiosk/order/ord-1"
            );
            expect(ROUTES.RENTAL.DETAIL("r-1")).toBe("/product/details/rental/r-1");
            expect(ROUTES.SERVICE.DETAIL("s-1")).toBe("/product/details/service/s-1");
            expect(ROUTES.EVENTS.DETAIL("e-1")).toBe("/product/details/events/e-1");
            expect(ROUTES.EVENTS.EDIT("e-1", "ticket")).toBe(
                "/product/create/events/edit?id=e-1&type=ticket"
            );
            expect(ROUTES.FUNDRAISING.DETAIL("f-1")).toBe(
                "/product/details/fundraising/f-1"
            );
        });
    });

    describe("EXTERNAL_LINKS", () => {
        it("automatically appends chase_token cookie to dashboard URLs", () => {
            document.cookie = "chase_token=abc-token-123; path=/";
            expect(EXTERNAL_LINKS.DASHBOARD_CHATS("c-1")).toBe(
                `${BASE_URLS.DASHBOARD}/dashboard/chats?activeID=c-1&token=abc-token-123`
            );
            expect(EXTERNAL_LINKS.DASHBOARD_PROFILE("u-1", { theme: "dark" })).toBe(
                `${BASE_URLS.DASHBOARD}/dashboard/profile/u-1?theme=dark&token=abc-token-123`
            );
            document.cookie = "chase_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
        });

        it("builds share, dashboard, and google maps URLs from BASE_URLS", () => {
            expect(EXTERNAL_LINKS.SHARE_PRODUCT("prod-1")).toBe(
                `${BASE_URLS.SHARE}/product?id=prod-1`
            );
            expect(EXTERNAL_LINKS.DASHBOARD_PROFILE("u-1", { theme: "dark" })).toBe(
                `${BASE_URLS.DASHBOARD}/dashboard/profile/u-1?theme=dark`
            );
            expect(
                EXTERNAL_LINKS.GOOGLE_MAPS_DIRECTIONS(6.5, 3.4, "6.6", "3.5")
            ).toBe(
                "https://www.google.com/maps/dir/?api=1&origin=6.5%2C3.4&destination=6.6%2C3.5"
            );
            expect(EXTERNAL_LINKS.DASHBOARD_CHATS("c-1")).toContain("activeID=c-1");
            expect(EXTERNAL_LINKS.DASHBOARD_EVENT_SETTINGS("e-1")).toContain("e-1");
            expect(EXTERNAL_LINKS.DASHBOARD_EVENT_DONATE("e-1")).toContain("/donate");
            expect(EXTERNAL_LINKS.DASHBOARD_KIOSK_CREATE({ event: "e-1" })).toContain(
                "event=e-1"
            );
            expect(EXTERNAL_LINKS.DASHBOARD_KIOSK_DETAIL("p-1")).toContain("p-1");
            expect(EXTERNAL_LINKS.DASHBOARD_PAYMENT_DETAILS()).toContain("payment");
            expect(EXTERNAL_LINKS.DASHBOARD_PROFILE_KIOSK("u-1")).toContain("/kiosk");
            expect(EXTERNAL_LINKS.DASHBOARD_SERVICE_DETAIL("s-1")).toContain("s-1");
            expect(EXTERNAL_LINKS.LANDING_AUTH({ create: "event" })).toContain(
                "create=event"
            );
            expect(EXTERNAL_LINKS.SHARE_EVENT("e-1")).toContain("/event/e-1");
            expect(EXTERNAL_LINKS.SHARE_FUNDRAISER("f-1")).toContain("/fundraiser/f-1");
            expect(EXTERNAL_LINKS.SHARE_FUNDRAISER_QUERY("f-1")).toContain("id=f-1");
            expect(EXTERNAL_LINKS.SHARE_RENTAL("r-1")).toContain("id=r-1");
            expect(EXTERNAL_LINKS.SHARE_SERVICE("s-1")).toContain("id=s-1");
        });

        it("covers remaining dynamic endpoint and route builders", () => {
            expect(API_ENDPOINTS.ADDRESSES.DELETE("a-1")).toBe("/addresses/delete/a-1");
            expect(API_ENDPOINTS.BOOKINGS.DELETE("b-1")).toBe("/booking/delete/b-1");
            expect(API_ENDPOINTS.ORDERS.MARK_AS_PAID("ord-1")).toBe(
                "/orders/markAsPaid/ord-1"
            );
            expect(API_ENDPOINTS.BUSINESS_SERVICE.DELETE("s-1")).toBe(
                "/business-service/delete/s-1"
            );
            expect(API_ENDPOINTS.EVENTS.USER_TICKETS("u-1")).toContain("userID=u-1");
            expect(API_ENDPOINTS.FEED.GET_MEDIA_POSTS("u-1")).toContain("userID=u-1");
            expect(API_ENDPOINTS.FUNDRAISING.EDIT("f-1")).toBe("/fund-raiser/edit/f-1");
            expect(API_ENDPOINTS.FUNDRAISING.HAS_PINNED("evt-1")).toBe(
                "/pinned-fundraisers/has-pinned/evt-1"
            );
            expect(API_ENDPOINTS.PRODUCTS.HAS_PINNED_ITEMS("evt-1")).toBe(
                "/pin-item/hasPinnedItems/evt-1"
            );
            expect(API_ENDPOINTS.FUNDRAISING.PASSED("u-1")).toContain("userID=u-1");
            expect(API_ENDPOINTS.FUNDRAISING.SINGLE("f-1")).toBe(
                "/fund-raiser/single/f-1"
            );
            expect(API_ENDPOINTS.MEDIA.UPLOAD_IMAGE_FOR_USER("u-1")).toBe(
                "/media-api/upload-image/u-1"
            );
            expect(API_ENDPOINTS.PRODUCTS.DELETE("p-1")).toBe("/products/p-1");
            expect(API_ENDPOINTS.RENTALS.UPDATE("r-1")).toBe("/rental/update/r-1");
            expect(API_ENDPOINTS.USERS.CONNECTIONS("u-1")).toBe(
                "/user/get-users-connections/u-1"
            );
            expect(API_ENDPOINTS.USERS.CONNECTIONS()).toBe(
                "/user/get-users-connections"
            );
            expect(ROUTES.EVENTS.DRAFT("e-1")).toBe(
                "/product/create/events/draft?id=e-1"
            );
            expect(ROUTES.FUNDRAISING.EDIT("f-1")).toBe(
                "/product/create/fundraising/edit?id=f-1"
            );
            expect(ROUTES.RENTAL.DETAIL_ADDRESS("r-1")).toBe(
                "/product/details/rental/r-1/address"
            );
            expect(ROUTES.RENTAL.EDIT("r-1")).toBe(
                "/product/create/rental/edit?id=r-1"
            );
            expect(ROUTES.SERVICE.EDIT("s-1")).toBe(
                "/product/create/service/edit?id=s-1"
            );
        });
    });
});
