import httpService from "@/lib/httpService";
import { URLS } from "@/lib/legacyUrls";

export async function uploadMarketplaceImages(
    userId: string,
    files: File[]
): Promise<string[]> {
    if (!files || files.length === 0) return [];
    const formData = new FormData();
    files.forEach((file) => {
        formData.append("files", file);
    });

    const res = await httpService.post(
        `${URLS.UPLOAD_IMAGE_ARRAY}/${userId}`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

    const payload = res?.data;
    if (Array.isArray(payload)) return payload.map(String);
    if (payload && typeof payload === "object") {
        return Object.values(payload).map(String);
    }
    return [];
}
