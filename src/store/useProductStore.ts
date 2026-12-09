import { create } from "zustand";

export interface IProductDraft {
    name: string;
    description: string;
    category: string;
    price: number | string;
    quantity: number | string;
    hasDiscount: boolean;
    discountPrice: number | string;
    color: Array<{ label: string; color: string }>;
    size: Array<string>;
    images: string[];
    location: {
        link?: string;
        address?: string;
        country?: string;
        street?: string;
        city?: string;
        zipcode?: string;
        state?: string;
        locationDetails?: string;
        latlng?: string;
        placeIds?: string;
        toBeAnnounced?: boolean;
    };
}

export interface IRentalDraft {
    name: string;
    description: string;
    category: string;
    price: number | string;
    frequency: string;
    maximiumNumberOfDays: number | string;
    images: string[];
    location: {
        link?: string;
        address?: string;
        country?: string;
        street?: string;
        city?: string;
        zipcode?: string;
        state?: string;
        locationDetails?: string;
        latlng?: string;
        placeIds?: string;
        toBeAnnounced?: boolean;
    };
}

const defaultLocation = {
    link: "",
    address: "",
    country: "Nigeria",
    street: "",
    city: "",
    zipcode: "",
    state: "",
    locationDetails: "",
    latlng: "",
    placeIds: "",
    toBeAnnounced: false,
};

export const defaultProductData: IProductDraft = {
    name: "",
    description: "",
    category: "",
    price: "",
    quantity: "",
    hasDiscount: false,
    discountPrice: "",
    color: [],
    size: [],
    images: [],
    location: { ...defaultLocation },
};

export const defaultRentalData: IRentalDraft = {
    name: "",
    description: "",
    category: "",
    price: "",
    frequency: "DAILY",
    maximiumNumberOfDays: "",
    images: [],
    location: { ...defaultLocation },
};

type ProductStoreState = {
    productdata: IProductDraft;
    rentaldata: IRentalDraft;
    image: File[];
    imagePreview: string[];
    updateProduct: (data: Partial<IProductDraft>) => void;
    updateRental: (data: Partial<IRentalDraft>) => void;
    updateImage: (files: File[]) => void;
    updateImagePreview: (urls: string[]) => void;
    resetProductStore: () => void;
};

export const useProductStore = create<ProductStoreState>((set) => ({
    productdata: { ...defaultProductData, location: { ...defaultLocation } },
    rentaldata: { ...defaultRentalData, location: { ...defaultLocation } },
    image: [],
    imagePreview: [],
    updateProduct: (data) =>
        set((state) => ({
            productdata: { ...state.productdata, ...data },
        })),
    updateRental: (data) =>
        set((state) => ({
            rentaldata: { ...state.rentaldata, ...data },
        })),
    updateImage: (files) => set(() => ({ image: files })),
    updateImagePreview: (urls) => set(() => ({ imagePreview: urls })),
    resetProductStore: () =>
        set(() => ({
            productdata: { ...defaultProductData, location: { ...defaultLocation } },
            rentaldata: { ...defaultRentalData, location: { ...defaultLocation } },
            image: [],
            imagePreview: [],
        })),
}));

export default useProductStore;
