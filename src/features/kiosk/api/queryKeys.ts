export const kioskQueryKeys = {
    all: ["kiosk"] as const,
    productCategories: () => [...kioskQueryKeys.all, "product-categories"] as const,
    productAnalytics: () => [...kioskQueryKeys.all, "product-analytics"] as const,
    rentalCategories: () => [...kioskQueryKeys.all, "rental-categories"] as const,
    rentalAnalytics: () => [...kioskQueryKeys.all, "rental-analytics"] as const,
    serviceCategories: () => [...kioskQueryKeys.all, "service-categories"] as const,
    serviceAnalytics: () => [...kioskQueryKeys.all, "service-analytics"] as const,
    productDetail: (id: string) => [...kioskQueryKeys.all, "product", id] as const,
    rentalDetail: (id: string) => [...kioskQueryKeys.all, "rental", id] as const,
    serviceDetail: (id: string) => [...kioskQueryKeys.all, "service", id] as const,
    orderDetail: (id: string) => [...kioskQueryKeys.all, "order", id] as const,
    reviews: (typeId: string, reviewType: string) =>
        [...kioskQueryKeys.all, "reviews", reviewType, typeId] as const,
    addresses: (userId: string) => [...kioskQueryKeys.all, "addresses", userId] as const,
    bookings: (scope: string) => [...kioskQueryKeys.all, "bookings", scope] as const,
    receipts: (scope: string) => [...kioskQueryKeys.all, "receipts", scope] as const,
} as const;
