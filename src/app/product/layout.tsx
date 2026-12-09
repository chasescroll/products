import { Suspense } from "react";
import { DashboardLayout, ProductTab } from "@/components/dashboardLayout";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <Suspense fallback={null}>
            <DashboardLayout>
                <ProductTab>
                    {children}
                </ProductTab>
            </DashboardLayout>
        </Suspense>
    );
}
