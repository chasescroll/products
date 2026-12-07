export const eventsQueryKeys = {
    all: ["events"] as const,
    list: (filters?: Record<string, unknown>) =>
        [...eventsQueryKeys.all, "list", filters ?? {}] as const,
    types: () => [...eventsQueryKeys.all, "types"] as const,
    saved: (userId: string) => [...eventsQueryKeys.all, "saved", userId] as const,
    joined: (userId: string) => [...eventsQueryKeys.all, "joined", userId] as const,
    drafts: () => [...eventsQueryKeys.all, "drafts"] as const,
    past: () => [...eventsQueryKeys.all, "past"] as const,
    detail: (id: string) => [...eventsQueryKeys.all, "detail", id] as const,
} as const;
