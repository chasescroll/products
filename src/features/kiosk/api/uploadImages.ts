import httpService from "@/lib/httpService";
import { API_ENDPOINTS } from "@/constants/urls";

export async function uploadMarketplaceImages(
    userId: string,
    files: File[]
): Promise<string[]> {
    if (!files || files.length === 0) return [];
    const formData = new FormData();
    files.forEach((file) => {
        formData.append("files[]", file);
    });

    const res = await httpService.post(
        `${API_ENDPOINTS.MEDIA.UPLOAD}/${encodeURIComponent(userId)}`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

    const payload = res?.data;
    if (Array.isArray(payload)) return payload.filter(Boolean).map(String);
    if (payload && typeof payload === "object") {
        return Object.values(payload).filter(Boolean).map(String);
    }
    return [];
}
