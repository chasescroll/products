import type {
    IAddress,
    IProduct,
    IRental,
    IReview,
    IService,
} from "@/types/product";

export const mockProductCategories = ["ELECTRONICS", "FASHION_WEAR", "HOME_DECOR"];
export const mockRentalCategories = ["EVENT_HALLS", "SOUND_EQUIPMENT"];
export const mockServiceCategories = ["PHOTOGRAPHY", "CATERING"];

export const mockProductDetail = {
    id: "prod-1",
    name: "Wireless Headphones",
    description: "Noise cancelling studio headphones",
    price: 45000,
    quantity: 10,
    category: "ELECTRONICS",
    images: ["headphones.jpg"],
    rating: 4.5,
    totalReviews: 12,
    location: {
        state: "Lagos",
        locationDetails: "Victoria Island, Lagos",
    },
    createdBy: {
        userId: "vendor-1",
        firstName: "Ada",
        lastName: "Okafor",
        username: "adaokafor",
    },
} as unknown as IProduct;

export const mockRentalDetail = {
    id: "rental-1",
    name: "PA Sound System",
    description: "Full concert PA system for outdoor events",
    price: 75000,
    frequency: "DAILY",
    maximiumNumberOfDays: 5,
    category: "SOUND_EQUIPMENT",
    images: ["pa-system.jpg"],
    rating: 4.8,
    location: {
        state: "Abuja",
        locationDetails: "Wuse II, Abuja",
    },
    createdBy: {
        userId: "vendor-2",
        firstName: "Chidi",
        lastName: "Nwosu",
        username: "chidi",
    },
} as unknown as IRental;

export const mockServiceDetail = {
    id: "service-1",
    name: "Event Photography",
    description: "Full-day event photography and highlight reel",
    price: 120000,
    category: "PHOTOGRAPHY",
    images: ["photo.jpg"],
    rating: 4.9,
    location: {
        state: "Lagos",
        locationDetails: "Lekki Phase 1",
    },
    vendor: {
        userId: "vendor-3",
        firstName: "Tunde",
        lastName: "Bello",
        username: "tundebello",
    },
} as unknown as IService;

export const mockReviewList = [
    {
        id: "rev-1",
        rating: 5,
        description: "Excellent quality and fast delivery",
        createdDate: 1768471200000,
        user: {
            userId: "user-1",
            firstName: "Amaka",
            lastName: "Eze",
            username: "amaka",
        },
    },
] as unknown as IReview[];

export const mockAddressList = [
    {
        id: "addr-1",
        state: "Lagos",
        lga: "Eti-Osa",
        phone: "08012345678",
        landmark: "Near Palms Mall",
        isDefault: true,
        location: {
            locationDetails: "14 Adeola Odeku St, Victoria Island",
        },
    },
] as unknown as IAddress[];
