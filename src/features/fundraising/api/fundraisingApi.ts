import httpService from "@/lib/httpService";
import { API_ENDPOINTS } from "@/constants/urls";

export const fundraisingApi = {
    getSingle: async (id: string) => {
        const res = await httpService.get(API_ENDPOINTS.FUNDRAISING.SINGLE(id));
        return res.data;
    },

    editFundraiser: async (id: string, payload: Record<string, unknown>) => {
        const res = await httpService.put(
            API_ENDPOINTS.FUNDRAISING.EDIT(id),
            payload
        );
        return res.data;
    },
};
