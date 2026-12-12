import { QueryClient } from "@tanstack/react-query";
import { assuranceError } from "@careroster/contracts";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Don't hammer the server for errors a retry can't fix (permissions, passkey checks).
        retry: (count, error) => !assuranceError(error as { code?: string }) && (error as { code?: string })?.code !== "42501" && count < 2,
      },
    },
  });
}
