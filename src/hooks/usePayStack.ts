import { toaster } from "@/components/ui/toaster";
import { API_ENDPOINTS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useRef, useState } from "react";
import { usePaystackPayment } from "react-paystack";

const PAYSTACK_KEY = process.env.NEXT_PUBLIC_PAYSTACK_KEY;

export interface UsePayStackOptions {
    onSuccess?: () => void;
}

const usePayStack = (options?: UsePayStackOptions) => {

    const [open, setOpen] = useState(false); 
    const [openMobile, setOpenMobile] = useState(false); 
    const queryClient = useQueryClient() 
    const [value, setValue] = useState("")
    const onSuccessRef = useRef(options?.onSuccess);
    onSuccessRef.current = options?.onSuccess;


    const payForTicket = useMutation({
        mutationFn: (data: any) => httpService.post("/events/create-multi-ticket", data),
        onSuccess: (res: any) => {
            const payload = res?.data?.content;
            if(payload?.orderTotal === 0){ 

                queryClient.invalidateQueries({ queryKey: ['all-events-details']}) 
                queryClient.invalidateQueries({ queryKey: ['donation-user']})  
                queryClient.invalidateQueries({ queryKey: ['all-donation-details']})  
                queryClient.invalidateQueries({ queryKey: ['donationlist']})  
                queryClient.invalidateQueries({ queryKey: ['mydonationlist']})  
                queryClient.invalidateQueries({ queryKey: ["event-ticket"]}) 
                queryClient.invalidateQueries({ queryKey: ["all-donation"]}) 
                
                toaster.create({
                    title: "Registration verified",
                    type: "success",
                    closable: true
                })
                setOpen(false);
                setOpenMobile(false)

            } else if (!payload?.email || !payload?.orderTotal || !payload?.orderCode) {
                toaster.create({
                    title: "Invalid response from server",
                    type: "error",
                    closable: true,
                });
                return;
            }

            handlePayment({
                publicKey: PAYSTACK_KEY,
                email: payload.email,
                amount: Number(payload.orderTotal) * 100, // Convert to kobo
                reference: payload.orderCode,
            }) 
 
            setOpen(false);
            setOpenMobile(false)
        },
        onError: () => {
            toaster.create({
                title: "Error Creating Ticket",
                type: "error",
                closable: true,
            });
        },
    }); 

    const payForDonation = useMutation({
        mutationFn: (data: any) =>
            httpService.post(API_ENDPOINTS.PAYMENTS.CREATE_CUSTOM_ORDER, data),
        onSuccess: (res: any) => {
            const payload = res?.data?.content;

            if (!payload?.email || !payload?.orderTotal || !payload?.orderCode) {
                toaster.create({
                    title: "Invalid response from server",
                    type: "error",
                    closable: true,
                });
                return;
            }

            handlePayment({
                publicKey: PAYSTACK_KEY,
                email: payload.email,
                amount: Number(payload.orderTotal) * 100, // Convert to kobo
                reference: payload.orderCode,
            }) 
 
            setOpen(false);
            setOpenMobile(false)
        },
        onError: (err: any) => {
            toaster.create({
                title: err?.response?.data?.message || "Could not initialize payment",
                type: "error",
                closable: true,
            });
        },
    }); 

    const handlePayment = React.useCallback((config: any) => {

        const initializePayment = usePaystackPayment(config);
        const onSuccess = (reference: any) => {
            payStackMutation.mutate(reference.reference)
            console.log(`PAYSTACK REFRENCE`, reference);
        };
        // you can call this function anything
        const onClose = () => { 

            console.log('closed')
        }
        // console.log(paystackConfig);
        if (config.amount > 0) {
            initializePayment({
                onSuccess,
                onClose
            })
        } 

    }, [])



    const payStackMutation = useMutation({
        mutationFn: (data: any) => httpService.post(`/payments/verifyWebPaystackTx?orderCode=${data}`),
        onSuccess: () => {

            queryClient.invalidateQueries({ queryKey: ['all-events-details']}) 
            queryClient.invalidateQueries({ queryKey: ['donation-user']})  
            queryClient.invalidateQueries({ queryKey: ['all-donation-details']})  
            queryClient.invalidateQueries({ queryKey: ['donationlist']})  
            queryClient.invalidateQueries({ queryKey: ['mydonationlist']})  
            queryClient.invalidateQueries({ queryKey: ["event-ticket"]}) 
            queryClient.invalidateQueries({ queryKey: ["all-donation"]}) 
            queryClient.invalidateQueries({ queryKey: ["my-service-bookings"] })
            queryClient.invalidateQueries({ queryKey: ["vendor-service-bookings"] })
            queryClient.invalidateQueries({ queryKey: ["my-rental-receipts"] })
            queryClient.invalidateQueries({ queryKey: ["vendor-rental-receipts"] })
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-orders"] })
            queryClient.invalidateQueries({ queryKey: ["my-kiosk-sales"] })
            queryClient.invalidateQueries({ queryKey: ["kiosk", "service-analytics"] })
            queryClient.invalidateQueries({ queryKey: ["kiosk", "rental-analytics"] })
            queryClient.invalidateQueries({ queryKey: ["kiosk", "product-analytics"] })
            setValue("")
            
            toaster.create({
                title: "Payment verified",
                type: "success",
                closable: true
            })

            onSuccessRef.current?.();
 
        },
        onError: () => {

            toaster.create({
                title: "Error Occurred",
                type: "error",
                closable: true
            })
        },
    });

    return {
        payForTicket,
        payForDonation,
        open,
        setOpen,
        openMobile,
        setOpenMobile,
        setValue,
        value
    };
};

export default usePayStack;
