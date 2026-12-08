"use client"
import { Provider } from '@/components/ui/provider';
import { ModalLayout } from '@/components/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { QueryClient } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
    },
  },
});

type Props = {
  children: React.ReactNode,
}

export default function Providers({
  children,
}: Props) {
  return (
    <QueryClientProvider client={queryClient}>
      <Provider>
        {children}
        <ModalLayout />
      </Provider>
    </QueryClientProvider>
  )
}
