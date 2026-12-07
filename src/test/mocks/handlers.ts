import { http, HttpResponse } from "msw";
import { API_ENDPOINTS, BASE_URLS } from "@/constants/urls";
import {
    mockAddressList,
    mockProductCategories,
    mockProductDetail,
    mockRentalCategories,
    mockRentalDetail,
    mockReviewList,
    mockServiceCategories,
    mockServiceDetail,
} from "../fixtures/kioskFixtures";

const api = (endpoint: string) => `${BASE_URLS.API}${endpoint}`;

export const handlers = [
    http.get(api(API_ENDPOINTS.PRODUCTS.CATEGORIES), () =>
        HttpResponse.json(mockProductCategories)
    ),
    http.get(api(API_ENDPOINTS.RENTALS.CATEGORIES), () =>
        HttpResponse.json(mockRentalCategories)
    ),
    http.get(api(API_ENDPOINTS.BUSINESS_SERVICE.CATEGORIES), () =>
        HttpResponse.json(mockServiceCategories)
    ),
    http.get(api(API_ENDPOINTS.PRODUCTS.SEARCH), () =>
        HttpResponse.json({
            content: [mockProductDetail],
            totalElements: 1,
            last: true,
        })
    ),
    http.post(api(API_ENDPOINTS.PRODUCTS.CREATE), async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "prod-new", ...body }, { status: 201 });
    }),
    http.patch(api("/products/:id"), async ({ params, request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: params.id, ...body });
    }),
    http.get(api(API_ENDPOINTS.RENTALS.SEARCH), () =>
        HttpResponse.json({
            content: [mockRentalDetail],
            totalElements: 1,
            last: true,
        })
    ),
    http.post(api(API_ENDPOINTS.RENTALS.CREATE), async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "rental-new", ...body }, { status: 201 });
    }),
    http.get(api(API_ENDPOINTS.BUSINESS_SERVICE.SEARCH), () =>
        HttpResponse.json({
            content: [mockServiceDetail],
            totalElements: 1,
            last: true,
        })
    ),
    http.post(api(API_ENDPOINTS.BUSINESS_SERVICE.CREATE), async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "service-new", ...body }, { status: 201 });
    }),
    http.get(api(API_ENDPOINTS.REVIEWS.SEARCH), () =>
        HttpResponse.json({ content: mockReviewList })
    ),
    http.post(api(API_ENDPOINTS.REVIEWS.CREATE), async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "rev-new", ...body }, { status: 201 });
    }),
    http.get(api("/addresses/user/:userId"), () =>
        HttpResponse.json(mockAddressList)
    ),
    http.post(api(API_ENDPOINTS.ADDRESSES.CREATE), async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "addr-new", ...body }, { status: 201 });
    }),
    http.delete(api("/addresses/delete/:id"), () =>
        HttpResponse.json({ deleted: true })
    ),
];
