export const fundraisingQueryKeys = {
    all: ["fundraising"] as const,
    list: (search?: string) =>
        [...fundraisingQueryKeys.all, "list", search ?? ""] as const,
    userList: (userId?: string) =>
        [...fundraisingQueryKeys.all, "user-list", userId ?? ""] as const,
    detail: (id: string) => [...fundraisingQueryKeys.all, "detail", id] as const,
} as const;
