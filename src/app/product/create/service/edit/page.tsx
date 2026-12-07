"use client";
import { useSearchParams } from "next/navigation";
import ServiceForm from "@/features/kiosk/components/serviceForm";

export default function EditServicePage() {
    const query = useSearchParams();
    const id = query?.get("id") || "";
    return <ServiceForm editId={id} />;
}
