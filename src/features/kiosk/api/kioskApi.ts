import httpService from "@/lib/httpService";
import { API_ENDPOINTS } from "@/constants/urls";
import { uploadMarketplaceImages } from "./uploadImages";
import type {
    IAddress,
    IBooking,
    IOrder,
    IProduct,
    IProductAnalytics,
    IReceipt,
    IRental,
    IRentalAnalytics,
    IReview,
    IService,
    IServiceAnalytics,
} from "@/types/product";

export interface CreateOrderPayload {
    productId: string;
    quantity: number;
    total: number;
    addressId: string;
    userId: string;
    vendorId?: string;
    state?: string;
    location?: Record<string, unknown>;
    color?: string;
    size?: string;
}

export interface CreateReceiptPayload {
    userID: string;
    rentalID: string;
    startDate?: number | string;
    endDate?: number | string;
    frequency: number;
    quantity?: number;
    durationFrequency?: "HOURLY" | "DAILY" | "BOTH" | string;
    approvalStatus?: "PENDING" | "ACCEPTED" | "CANCELLED";
    addressedId: string;
    price: number;
}

export interface CreateBookingPayload {
    userID: string;
    serviceID: string;
    date: string;
    description: string;
    price: number;
    state?: string;
    location?: Record<string, unknown>;
}

export interface CreateReviewPayload {
    userId: string;
    typeId: string;
    reviewType: "PRODUCT" | "RENTAL" | "SERVICE";
    rating: number;
    description: string;
}

export interface CreateAddressPayload {
    userId: string;
    state: string;
    lga: string;
    phone: string;
    landmark: string;
    isDefault: boolean;
    location: {
        link?: string;
        address?: string;
        country?: string;
        street?: string;
        city?: string;
        zipcode?: string;
        state?: string;
        locationDetails: string;
        latlng?: string;
        placeIds?: string;
        toBeAnnounced?: boolean;
    };
}

export interface CustomOrderPaymentPayload {
    seller: string;
    price: number;
    currency: string;
    orderType:
        | "EVENT_TICKET"
        | "EVENT_DONATION"
        | "PR_EVENT_TICKET"
        | "BOOKING"
        | "RECEIPT"
        | "DONATION"
        | "ORDERS";
    typeID: string;
}

export const kioskApi = {
    getProductCategories: async (): Promise<unknown> => {
        const res = await httpService.get(API_ENDPOINTS.PRODUCTS.CATEGORIES);
        return res.data;
    },

    getProductAnalytics: async (): Promise<IProductAnalytics> => {
        const res = await httpService.get(API_ENDPOINTS.PRODUCTS.ANALYTICS);
        return res.data;
    },

    getRentalCategories: async (): Promise<unknown> => {
        const res = await httpService.get(API_ENDPOINTS.RENTALS.CATEGORIES);
        return res.data;
    },

    getRentalAnalytics: async (): Promise<IRentalAnalytics> => {
        const res = await httpService.get(API_ENDPOINTS.RENTALS.ANALYTICS);
        return res.data;
    },

    getServiceCategories: async (): Promise<unknown> => {
        const res = await httpService.get(
            API_ENDPOINTS.BUSINESS_SERVICE.CATEGORIES
        );
        return res.data;
    },

    getServiceAnalytics: async (): Promise<IServiceAnalytics> => {
        const res = await httpService.get(
            API_ENDPOINTS.BUSINESS_SERVICE.ANALYTICS
        );
        return res.data;
    },

    getProductById: async (id: string): Promise<IProduct | undefined> => {
        const res = await httpService.get(API_ENDPOINTS.PRODUCTS.SEARCH, {
            params: { id },
        });
        const list = res.data?.content ?? res.data;
        return Array.isArray(list) ? list[0] : list;
    },

    saveProduct: async (
        payload: Record<string, unknown>,
        editId?: string | null
    ) => {
        const res = editId
            ? await httpService.patch(API_ENDPOINTS.PRODUCTS.UPDATE(editId), payload)
            : await httpService.post(API_ENDPOINTS.PRODUCTS.CREATE, payload);
        return res.data;
    },

    deleteProduct: async (id: string) => {
        const res = await httpService.delete(API_ENDPOINTS.PRODUCTS.DELETE(id));
        return res.data;
    },

    getRentalById: async (id: string): Promise<IRental | undefined> => {
        const res = await httpService.get(API_ENDPOINTS.RENTALS.SEARCH, {
            params: { id },
        });
        const list = res.data?.content ?? res.data;
        return Array.isArray(list) ? list[0] : list;
    },

    saveRental: async (
        payload: Record<string, unknown>,
        editId?: string | null
    ) => {
        const res = editId
            ? await httpService.put(API_ENDPOINTS.RENTALS.UPDATE(editId), payload)
            : await httpService.post(API_ENDPOINTS.RENTALS.CREATE, payload);
        return res.data;
    },

    deleteRental: async (id: string) => {
        const res = await httpService.delete(API_ENDPOINTS.RENTALS.DELETE(id));
        return res.data;
    },

    markRentalAsDone: async (id: string) => {
        const res = await httpService.post(API_ENDPOINTS.RENTALS.MARK_AS_DONE(id));
        return res.data;
    },

    getServiceById: async (id: string): Promise<IService | undefined> => {
        const res = await httpService.get(API_ENDPOINTS.BUSINESS_SERVICE.SINGLE(id));
        const data = res.data?.content ?? res.data;
        return Array.isArray(data) ? data[0] : data;
    },

    saveService: async (
        payload: Record<string, unknown>,
        editId?: string | null
    ) => {
        const res = editId
            ? await httpService.put(
                  API_ENDPOINTS.BUSINESS_SERVICE.UPDATE(editId),
                  payload
              )
            : await httpService.post(API_ENDPOINTS.BUSINESS_SERVICE.CREATE, payload);
        return res.data;
    },

    deleteService: async (id: string) => {
        const res = await httpService.delete(
            API_ENDPOINTS.BUSINESS_SERVICE.DELETE(id)
        );
        return res.data;
    },

    getOrderById: async (id: string): Promise<IOrder | undefined> => {
        const res = await httpService.get(API_ENDPOINTS.ORDERS.SEARCH, {
            params: { id },
        });
        const list = res.data?.content ?? res.data;
        return Array.isArray(list) ? list[0] : list;
    },

    createOrder: async (payload: CreateOrderPayload) => {
        const res = await httpService.post(API_ENDPOINTS.ORDERS.CREATE, payload);
        return res.data;
    },

    changeOrderStatus: async (orderId: string, orderstatus: string) => {
        const res = await httpService.put(
            API_ENDPOINTS.ORDERS.CHANGE_STATUS(orderId, orderstatus)
        );
        return res.data;
    },

    markOrderAsReceived: async (orderId: string) => {
        const res = await httpService.post(
            API_ENDPOINTS.ORDERS.MARK_AS_RECEIVED(orderId)
        );
        return res.data;
    },

    getReceiptById: async (id: string): Promise<IReceipt | undefined> => {
        const res = await httpService.get(API_ENDPOINTS.RECEIPTS.SEARCH, {
            params: { id },
        });
        const list = res.data?.content ?? res.data;
        return Array.isArray(list) ? list[0] : list;
    },

    createReceipt: async (payload: CreateReceiptPayload) => {
        const res = await httpService.post(API_ENDPOINTS.RECEIPTS.CREATE, payload);
        return res.data;
    },

    updateReceiptStatus: async (id: string, status: string) => {
        const res = await httpService.put(
            API_ENDPOINTS.RECEIPTS.UPDATE_STATUS(id, status)
        );
        return res.data;
    },

    updateReceiptPrice: async (id: string, price: number) => {
        const res = await httpService.put(
            API_ENDPOINTS.RECEIPTS.UPDATE_PRICE(id, price)
        );
        return res.data;
    },

    markReceiptAsReceived: async (receiptId: string) => {
        const res = await httpService.post(
            API_ENDPOINTS.RECEIPTS.MARK_AS_RECEIVED(receiptId)
        );
        return res.data;
    },

    getBookingById: async (id: string): Promise<IBooking | undefined> => {
        const res = await httpService.get(API_ENDPOINTS.BOOKINGS.SEARCH, {
            params: { id },
        });
        const list = res.data?.content ?? res.data;
        return Array.isArray(list) ? list[0] : list;
    },

    createBooking: async (payload: CreateBookingPayload) => {
        const res = await httpService.post(API_ENDPOINTS.BOOKINGS.CREATE, payload);
        return res.data;
    },

    updateBookingPrice: async (
        bookingID: string,
        newPrice: number,
        isVendor: boolean
    ) => {
        const res = await httpService.put(API_ENDPOINTS.BOOKINGS.UPDATE_PRICE, {
            bookingID,
            newPrice,
            isVendor,
        });
        return res.data;
    },

    respondToBooking: async (bookingID: string, accepted: boolean) => {
        const res = await httpService.put(API_ENDPOINTS.BOOKINGS.ACCEPT_OR_DECLINE, {
            bookingID,
            accepted,
        });
        return res.data;
    },

    markBookingDoneVendor: async (bookingID: string, vendorID: string) => {
        const res = await httpService.put(API_ENDPOINTS.BOOKINGS.VENDOR_MARK_DONE, {
            bookingID,
            vendorID,
        });
        return res.data;
    },

    markBookingDoneUser: async (
        bookingID: string,
        userID: string,
        completedWithIssues = false
    ) => {
        const res = await httpService.put(API_ENDPOINTS.BOOKINGS.USER_MARK_DONE, {
            bookingID,
            userID,
            completedWithIssues,
        });
        return res.data;
    },

    cancelBooking: async (bookingID: string, userID: string) => {
        const res = await httpService.put(API_ENDPOINTS.BOOKINGS.CANCEL, {
            bookingID,
            userID,
        });
        return res.data;
    },

    deleteBooking: async (id: string) => {
        const res = await httpService.delete(API_ENDPOINTS.BOOKINGS.DELETE(id));
        return res.data;
    },

    getReviews: async (typeId: string): Promise<IReview[]> => {
        const res = await httpService.get(API_ENDPOINTS.REVIEWS.SEARCH, {
            params: { typeId },
        });
        const list = res.data?.content ?? res.data;
        return Array.isArray(list) ? list : [];
    },

    createReview: async (payload: CreateReviewPayload) => {
        const res = await httpService.post(API_ENDPOINTS.REVIEWS.CREATE, payload);
        return res.data;
    },

    getAddresses: async (userId: string): Promise<IAddress[]> => {
        const res = await httpService.get(API_ENDPOINTS.ADDRESSES.USER(userId));
        const list = res.data?.content ?? res.data;
        return Array.isArray(list) ? list : [];
    },

    createAddress: async (payload: CreateAddressPayload) => {
        const res = await httpService.post(API_ENDPOINTS.ADDRESSES.CREATE, payload);
        return res.data;
    },

    deleteAddress: async (id: string) => {
        const res = await httpService.delete(API_ENDPOINTS.ADDRESSES.DELETE(id));
        return res.data;
    },

    createCustomOrderPayment: async (payload: CustomOrderPaymentPayload) => {
        const res = await httpService.post(
            API_ENDPOINTS.PAYMENTS.CREATE_CUSTOM_ORDER,
            payload
        );
        return res.data;
    },

    uploadImages: async (userId: string, files: File[]): Promise<string[]> =>
        uploadMarketplaceImages(userId, files),

    uploadImage: async (userId: string, file: File): Promise<string | null> => {
        const urls = await uploadMarketplaceImages(userId, [file]);
        return urls[0] ?? null;
    },
};

export type { IBooking };
