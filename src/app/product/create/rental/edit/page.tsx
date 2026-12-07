"use client";
import { useSearchParams } from "next/navigation";
import RentalForm from "@/features/kiosk/components/rentalForm";

export default function EditRentalPage() {
    const query = useSearchParams();
    const id = query?.get("id") || "";
    return <RentalForm editId={id} />;
}
