import type { SaveFailure } from "@/lib/offline/copySync";

/** Story 17.1. The message for each reason why something could not be saved. */
export const FAILURE_KEYS: Record<SaveFailure, string> = {
  network: "offline.saveErrorNetwork",
  storage: "offline.saveErrorStorage",
  unauthorized: "errors.unauthorized",
  server: "errors.server",
};
