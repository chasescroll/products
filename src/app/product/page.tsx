import { Suspense } from "react";
import { LoginSpinner } from "@/components/shared";

export default function ProductIndexPage() {
    return (
        <Suspense fallback={null}>
            <LoginSpinner />
        </Suspense>
    );
}
