import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { API_ENDPOINTS, BASE_URLS } from "@/constants/urls";
import { server } from "@/test/mocks/server";
import {
    mockAddressList,
    mockProductCategories,
    mockProductDetail,
    mockRentalDetail,
    mockReviewList,
    mockServiceDetail,
} from "@/test/fixtures/kioskFixtures";
import { kioskApi } from "./kioskApi";

describe("kioskApi", () => {
    it("fetches product, rental, and service categories", async () => {
        const categories = await kioskApi.getProductCategories();
        expect(categories).toEqual(mockProductCategories);

        const rentalCats = await kioskApi.getRentalCategories();
        expect(Array.isArray(rentalCats)).toBe(true);

        const serviceCats = await kioskApi.getServiceCategories();
        expect(Array.isArray(serviceCats)).toBe(true);
    });

    it("fetches product, rental, and service details by id", async () => {
        expect(await kioskApi.getProductById("prod-1")).toEqual(mockProductDetail);
        expect(await kioskApi.getRentalById("rental-1")).toEqual(mockRentalDetail);
        expect(await kioskApi.getServiceById("service-1")).toEqual(mockServiceDetail);
    });

    it("creates and updates a product using the right HTTP methods", async () => {
        const created = await kioskApi.saveProduct({ name: "Speaker", price: 15000 });
        expect(created).toMatchObject({ id: "prod-new", name: "Speaker" });

        const updated = await kioskApi.saveProduct(
            { name: "Speaker Pro" },
            "prod-1"
        );
        expect(updated).toMatchObject({ id: "prod-1", name: "Speaker Pro" });
    });

    it("creates and updates rentals and services using the right HTTP methods", async () => {
        const rental = await kioskApi.saveRental({ name: "Stage Lights" });
        expect(rental).toMatchObject({ id: "rental-new", name: "Stage Lights" });

        const updatedRental = await kioskApi.saveRental(
            { name: "Stage Lights Pro" },
            "rental-1"
        );
        expect(updatedRental).toMatchObject({
            id: "rental-1",
            name: "Stage Lights Pro",
        });

        const service = await kioskApi.saveService({ name: "DJ Service" });
        expect(service).toMatchObject({ id: "service-new", name: "DJ Service" });

        const updatedService = await kioskApi.saveService(
            { name: "DJ Service VIP" },
            "service-1"
        );
        expect(updatedService).toMatchObject({
            id: "service-1",
            name: "DJ Service VIP",
        });
    });

    it("fetches and creates reviews", async () => {
        const reviews = await kioskApi.getReviews("prod-1");
        expect(reviews).toEqual(mockReviewList);

        const created = await kioskApi.createReview({
            userId: "user-1",
            typeId: "prod-1",
            reviewType: "PRODUCT",
            rating: 5,
            description: "Great item",
        });
        expect(created).toMatchObject({ id: "rev-new", rating: 5 });
    });

    it("fetches, creates, and deletes user addresses", async () => {
        const list = await kioskApi.getAddresses("user-1");
        expect(list).toEqual(mockAddressList);

        const created = await kioskApi.createAddress({
            userId: "user-1",
            state: "Lagos",
            lga: "Ikeja",
            phone: "08011112222",
            landmark: "Allen",
            isDefault: false,
            location: { locationDetails: "10 Allen Ave" },
        });
        expect(created).toMatchObject({ id: "addr-new", state: "Lagos" });

        const deleted = await kioskApi.deleteAddress("addr-1");
        expect(deleted).toEqual({ deleted: true });
    });

    it("uploads images array via resource-api/upload endpoint", async () => {
        const file1 = new File(["img1"], "a.png", { type: "image/png" });
        const file2 = new File(["img2"], "b.png", { type: "image/png" });
        const urls = await kioskApi.uploadImages("user-1", [file1, file2]);
        expect(urls).toEqual(["uploaded-img-1.png", "uploaded-img-2.png"]);
    });

    it("fetches vendor service, rental, and product analytics", async () => {
        const analytics = await kioskApi.getServiceAnalytics();
        expect(analytics).toMatchObject({
            totalSales: 250000,
            totalBookings: 12,
            totalCompletedBookings: 7,
            totalListings: 4,
        });

        const rentalAnalytics = await kioskApi.getRentalAnalytics();
        expect(rentalAnalytics).toMatchObject({
            totalSales: 180000,
            totalReceipts: 10,
            totalPaidReceipts: 6,
            totalListings: 3,
        });

        const productAnalytics = await kioskApi.getProductAnalytics();
        expect(productAnalytics).toMatchObject({
            totalSales: 420000,
            totalOrders: 18,
            totalCompletedOrders: 14,
            totalListings: 6,
        });
    });

    it("sends booking and receipt status updates to centralized endpoints", async () => {
        server.use(
            http.put(`${BASE_URLS.API}${API_ENDPOINTS.BOOKINGS.CANCEL}`, () =>
                HttpResponse.json({ status: "CANCELLED" })
            ),
            http.put(`${BASE_URLS.API}/reciept/update/:id`, () =>
                HttpResponse.json({ status: "ACCEPTED" })
            )
        );

        expect(await kioskApi.cancelBooking("bk-1", "user-1")).toEqual({
            status: "CANCELLED",
        });
        expect(await kioskApi.updateReceiptStatus("rcp-1", "ACCEPTED")).toEqual({
            status: "ACCEPTED",
        });
    });

    it("covers orders, receipts, bookings, deletes, and custom order payment", async () => {
        server.use(
            http.delete(`${BASE_URLS.API}/products/:id`, () =>
                HttpResponse.json({ ok: true })
            ),
            http.delete(`${BASE_URLS.API}/rental/delete/:id`, () =>
                HttpResponse.json({ ok: true })
            ),
            http.delete(`${BASE_URLS.API}/business-service/delete/:id`, () =>
                HttpResponse.json({ ok: true })
            ),
            http.get(`${BASE_URLS.API}${API_ENDPOINTS.ORDERS.SEARCH}`, () =>
                HttpResponse.json({ content: [{ id: "ord-1" }] })
            ),
            http.post(`${BASE_URLS.API}${API_ENDPOINTS.ORDERS.CREATE}`, () =>
                HttpResponse.json({ id: "ord-new" })
            ),
            http.put(`${BASE_URLS.API}/orders/changeStatus/:orderId`, () =>
                HttpResponse.json({ status: "DELIVERED" })
            ),
            http.post(`${BASE_URLS.API}/orders/markAsReceived/:orderId`, () =>
                HttpResponse.json({ received: true })
            ),
            http.post(`${BASE_URLS.API}${API_ENDPOINTS.RECEIPTS.CREATE}`, () =>
                HttpResponse.json({ id: "rcp-new" })
            ),
            http.put(`${BASE_URLS.API}/reciept/update-price/:id`, () =>
                HttpResponse.json({ price: 9000 })
            ),
            http.post(`${BASE_URLS.API}/reciept/markAsReceived/:receiptId`, () =>
                HttpResponse.json({ received: true })
            ),
            http.post(`${BASE_URLS.API}${API_ENDPOINTS.BOOKINGS.CREATE}`, () =>
                HttpResponse.json({ id: "bk-new" })
            ),
            http.put(`${BASE_URLS.API}${API_ENDPOINTS.BOOKINGS.UPDATE_PRICE}`, () =>
                HttpResponse.json({ price: 12000 })
            ),
            http.put(
                `${BASE_URLS.API}${API_ENDPOINTS.BOOKINGS.ACCEPT_OR_DECLINE}`,
                () => HttpResponse.json({ accepted: true })
            ),
            http.put(`${BASE_URLS.API}${API_ENDPOINTS.BOOKINGS.VENDOR_MARK_DONE}`, () =>
                HttpResponse.json({ done: true })
            ),
            http.put(`${BASE_URLS.API}${API_ENDPOINTS.BOOKINGS.USER_MARK_DONE}`, () =>
                HttpResponse.json({ done: true })
            ),
            http.delete(`${BASE_URLS.API}/booking/delete/:id`, () =>
                HttpResponse.json({ deleted: true })
            ),
            http.post(
                `${BASE_URLS.API}${API_ENDPOINTS.PAYMENTS.CREATE_CUSTOM_ORDER}`,
                () => HttpResponse.json({ reference: "ref-1" })
            )
        );

        expect(await kioskApi.deleteProduct("p-1")).toEqual({ ok: true });
        expect(await kioskApi.deleteRental("r-1")).toEqual({ ok: true });
        expect(await kioskApi.deleteService("s-1")).toEqual({ ok: true });
        expect(await kioskApi.getOrderById("ord-1")).toEqual({ id: "ord-1" });
        expect(
            await kioskApi.createOrder({
                productId: "p-1",
                userId: "u-1",
                quantity: 1,
                addressId: "a-1",
                total: 5000,
            })
        ).toEqual({ id: "ord-new" });
        expect(await kioskApi.changeOrderStatus("ord-1", "DELIVERED")).toEqual({
            status: "DELIVERED",
        });
        expect(await kioskApi.markOrderAsReceived("ord-1")).toEqual({
            received: true,
        });
        expect(
            await kioskApi.createReceipt({
                userID: "u-1",
                rentalID: "r-1",
                startDate: "2026-05-01",
                endDate: "2026-05-02",
                frequency: 1,
                addressedId: "a-1",
                price: 5000,
            })
        ).toEqual({ id: "rcp-new" });
        expect(await kioskApi.updateReceiptPrice("rcp-1", 9000)).toEqual({
            price: 9000,
        });
        expect(await kioskApi.markReceiptAsReceived("rcp-1")).toEqual({
            received: true,
        });
        expect(
            await kioskApi.createBooking({
                userID: "u-1",
                serviceID: "s-1",
                date: "2026-05-01",
                description: "Event shoot",
                price: 10000,
            })
        ).toEqual({ id: "bk-new" });
        expect(await kioskApi.updateBookingPrice("bk-1", 12000, true)).toEqual({
            price: 12000,
        });
        expect(await kioskApi.respondToBooking("bk-1", true)).toEqual({
            accepted: true,
        });
        expect(await kioskApi.markBookingDoneVendor("bk-1", "v-1")).toEqual({
            done: true,
        });
        expect(await kioskApi.markBookingDoneUser("bk-1", "u-1", false)).toEqual({
            done: true,
        });
        expect(await kioskApi.deleteBooking("bk-1")).toEqual({ deleted: true });
        expect(
            await kioskApi.createCustomOrderPayment({
                seller: "v-1",
                price: 5000,
                currency: "NGN",
                orderType: "ORDERS",
                typeID: "ord-1",
            })
        ).toEqual({ reference: "ref-1" });
    });
});
