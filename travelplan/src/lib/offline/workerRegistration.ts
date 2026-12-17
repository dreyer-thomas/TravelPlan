import { OFFLINE_SHELL_CACHE_PREFIX, OFFLINE_WORKER_URL } from "@/lib/offline/config";

/** Story 17.1. Registering and removing the service worker. A device without a saved trip never runs it. */

export type WorkerFailure = "network" | "storage";

export class OfflineWorkerError extends Error {
  constructor(readonly reason: WorkerFailure) {
    super(`The offline worker could not be prepared: ${reason}`);
    this.name = "OfflineWorkerError";
  }
}

const WORKER_TIMEOUT_MS = 60_000;

type ShellMessage = { type?: string; ok?: boolean; reason?: WorkerFailure };

const withTimeout = async <T>(work: Promise<T>): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new OfflineWorkerError("network")), WORKER_TIMEOUT_MS);
  });
  try {
    return await Promise.race([work, limit]);
  } finally {
    clearTimeout(timer);
  }
};

/** Resolves with the active worker. The install stores the shell, so "active" means it was complete then. */
const waitUntilActive = (registration: ServiceWorkerRegistration): Promise<ServiceWorker> =>
  new Promise((resolve, reject) => {
    if (registration.active) {
      resolve(registration.active);
      return;
    }
    const worker = registration.installing ?? registration.waiting;
    if (!worker) {
      reject(new OfflineWorkerError("network"));
      return;
    }
    let reason: WorkerFailure = "network";
    // The worker says why its install failed just before it fails.
    const onMessage = (event: MessageEvent<ShellMessage>) => {
      if (event.data?.type === "offline-shell-failed" && event.data.reason) reason = event.data.reason;
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    const onStateChange = () => {
      if (worker.state !== "activated" && worker.state !== "redundant") return;
      worker.removeEventListener("statechange", onStateChange);
      navigator.serviceWorker.removeEventListener("message", onMessage);
      if (worker.state === "activated") resolve(worker);
      else reject(new OfflineWorkerError(reason));
    };
    worker.addEventListener("statechange", onStateChange);
    onStateChange();
  });

/** An active worker may have lost its shell (cleared storage): ask it to check, and to store it again. */
const ensureShell = (worker: ServiceWorker): Promise<void> =>
  new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = (event: MessageEvent<ShellMessage>) => {
      channel.port1.close();
      if (event.data?.ok) resolve();
      else reject(new OfflineWorkerError(event.data?.reason ?? "network"));
    };
    worker.postMessage({ type: "ensure-offline-shell" }, [channel.port2]);
  });

/** Registers the worker if needed and resolves once it is active with a complete shell. */
export const ensureWorker = async (): Promise<void> => {
  const work = (async () => {
    let registration: ServiceWorkerRegistration;
    try {
      registration = await navigator.serviceWorker.register(OFFLINE_WORKER_URL, { scope: "/", updateViaCache: "none" });
    } catch {
      throw new OfflineWorkerError("network");
    }
    await ensureShell(await waitUntilActive(registration));
  })();
  await withTimeout(work);
};

export const removeWorker = async (): Promise<void> => {
  if (typeof navigator !== "undefined" && navigator.serviceWorker) {
    const registration = await navigator.serviceWorker.getRegistration("/");
    await registration?.unregister();
  }
  if (typeof caches !== "undefined") {
    for (const name of await caches.keys()) {
      if (name.startsWith(OFFLINE_SHELL_CACHE_PREFIX)) await caches.delete(name);
    }
  }
};
