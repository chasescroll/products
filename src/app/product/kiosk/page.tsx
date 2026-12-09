"use client";
import React from "react";
import { Flex } from "@chakra-ui/react";
import { useSearchParams } from "next/navigation";
import GetProduce from "@/features/kiosk/components/getProduce";
import GetOrders from "@/features/kiosk/components/getOrders";
import GetRental from "@/features/kiosk/components/getRental";
import GetReceipt from "@/features/kiosk/components/getReceipt";
import GetServices from "@/features/kiosk/components/getServices";
import GetBookings from "@/features/kiosk/components/getBookings";

export default function KioskHubPage() {
    const query = useSearchParams();
    const type = query?.get("type") || "kiosk";

    return (
        <Flex w={"full"} pos={"relative"} flexDir={"column"}>
            {type === "kiosk" && <GetProduce myproduct={false} />}
            {type === "mykiosk" && <GetProduce myproduct={true} />}
            {type === "myorder" && <GetOrders vendor={false} />}
            {type === "mysales" && <GetOrders vendor={true} />}

            {type === "rental" && <GetRental myrental={false} />}
            {type === "myrental" && <GetRental myrental={true} />}
            {type === "myreciept" && <GetReceipt vendor={false} />}
            {type === "vendorreciept" && <GetReceipt vendor={true} />}

            {type === "service" && <GetServices myservice={false} />}
            {type === "myservice" && <GetServices myservice={true} />}
            {type === "mybooking" && <GetBookings vendor={false} />}
            {type === "myrequest" && <GetBookings vendor={true} />}
        </Flex>
    );
}
