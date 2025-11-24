import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { createContext, useState } from "react";

const queryClient = new QueryClient();

interface RootContextType {
  notificationPanelOpen: boolean;
  setNotificationPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const RootContext = createContext<RootContextType>({
  notificationPanelOpen: false,
  setNotificationPanelOpen: () => {},
});

const RootProvider = ({ children }: { children: React.ReactNode }) => {
  const [notificationPanelOpen, setNotificationPanelOpen] =
    useState<boolean>(false);

  return (
    <RootContext.Provider
      value={{ notificationPanelOpen, setNotificationPanelOpen }}
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
      <Toaster />
    </RootContext.Provider>
  );
};

export default RootProvider;
