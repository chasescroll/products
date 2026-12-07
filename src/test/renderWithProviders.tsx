import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import {
    render,
    renderHook,
    type RenderHookOptions,
    type RenderOptions,
} from "@testing-library/react";

export function createTestQueryClient(): QueryClient {
    return new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                gcTime: 0,
            },
            mutations: {
                retry: false,
            },
        },
    });
}

interface ProvidersProps {
    children: React.ReactNode;
    queryClient?: QueryClient;
}

export function TestProviders({ children, queryClient }: ProvidersProps) {
    const client = React.useMemo(
        () => queryClient ?? createTestQueryClient(),
        [queryClient]
    );
    return (
        <ChakraProvider value={defaultSystem}>
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        </ChakraProvider>
    );
}

export function renderWithProviders(
    ui: React.ReactElement,
    options?: Omit<RenderOptions, "wrapper"> & { queryClient?: QueryClient }
) {
    const { queryClient, ...renderOptions } = options ?? {};
    const client = queryClient ?? createTestQueryClient();
    return {
        queryClient: client,
        ...render(ui, {
            wrapper: ({ children }) => (
                <TestProviders queryClient={client}>{children}</TestProviders>
            ),
            ...renderOptions,
        }),
    };
}

export function renderHookWithProviders<Result, Props>(
    renderCallback: (initialProps: Props) => Result,
    options?: Omit<RenderHookOptions<Props>, "wrapper"> & {
        queryClient?: QueryClient;
    }
) {
    const { queryClient, ...hookOptions } = options ?? {};
    const client = queryClient ?? createTestQueryClient();
    return {
        queryClient: client,
        ...renderHook(renderCallback, {
            wrapper: ({ children }) => (
                <TestProviders queryClient={client}>{children}</TestProviders>
            ),
            ...hookOptions,
        }),
    };
}
