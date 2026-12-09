"use client";
import { useSearchParams } from "next/navigation";
import ProductForm from "@/features/kiosk/components/productForm";

export default function EditKioskProductPage() {
    const query = useSearchParams();
    const id = query?.get("id") || "";
    return <ProductForm editId={id} />;
}
