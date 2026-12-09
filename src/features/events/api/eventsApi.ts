import httpService from "@/lib/httpService";
import { API_ENDPOINTS } from "@/constants/urls";

export const eventsApi = {
    getEventTypes: async () => {
        const res = await httpService.get(API_ENDPOINTS.EVENTS.TYPES);
        return res.data;
    },

    getEventById: async (id: string) => {
        const res = await httpService.get(API_ENDPOINTS.EVENTS.LIST, {
            params: { id },
        });
        return res.data;
    },

    getDraftById: async (id: string) => {
        const res = await httpService.get(API_ENDPOINTS.EVENTS.DRAFTS, {
            params: { id },
        });
        return res.data;
    },

    saveEvent: async (payload: { eventID: string; typeID: string }) => {
        const res = await httpService.post(API_ENDPOINTS.EVENTS.SAVE, payload);
        return res.data;
    },

    removeSavedEvent: async (payload: { eventID: string; typeID: string }) => {
        const res = await httpService.post(
            API_ENDPOINTS.EVENTS.REMOVE_SAVED,
            payload
        );
        return res.data;
    },
};
