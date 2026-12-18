"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useOfflineState, useTripReader } from "@/components/features/offline/TripReadProvider";
import { isAppStart, markAppStartHandled } from "@/lib/browser/appStart";
import { OFFLINE_TIMEOUT_MS } from "@/lib/offline/config";
import { isRunningOn } from "@/lib/trips/tripStatus";

/**
 * Story 17.4 (FR63). At the start of the home-screen app, with exactly one trip of the list running today (the
 * device's date), the trips list opens today's day of that trip. Live and in the offline shell, where the list
 * holds the saved trips and the reader answers from the copy.
 */

type RunningTripCandidate = { id: string; startDate: string; endDate: string };

type TripDetailEnvelope = {
  data: { days?: { id: string; date: string }[] } | null;
  error: unknown;
};

type Decision = { state: "pending" } | { state: "stayed" } | { state: "jump"; href: string };

/**
 * Decides where the start goes. Inert everywhere else (browser tab, every later visit of the list): no read,
 * nothing hidden. On a start, `deciding` keeps the list in its loading state until the decision is made, and after
 * a decision to jump until the list is gone, so the list never flashes up first. Never throws: anything it cannot
 * read leaves the user on the list.
 */
export const useStartOnToday = (
  trips: RunningTripCandidate[],
  fetching: boolean,
  todayUtc: Date,
): { deciding: boolean; jumpTo: string | null } => {
  const read = useTripReader();
  const [decision, setDecision] = useState<Decision>(() => ({ state: isAppStart() ? "pending" : "stayed" }));
  const pending = decision.state === "pending";

  useEffect(() => {
    if (!pending || fetching) return;
    let active = true;
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const decide = async (): Promise<string | null> => {
      const running = trips.filter((trip) => isRunningOn(trip, todayUtc));
      if (running.length !== 1) return null;
      const [trip] = running;
      try {
        const response = await read(`/api/trips/${encodeURIComponent(trip.id)}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        if (!response.ok) return null;
        const body = (await response.json()) as TripDetailEnvelope;
        if (body.error) return null;
        const day = body.data?.days?.find((entry) => new Date(entry.date).getTime() === todayUtc.getTime());
        return day ? `/trips/${encodeURIComponent(trip.id)}/days/${encodeURIComponent(day.id)}` : null;
      } catch {
        return null;
      }
    };

    // A start on a weak connection must not hold the list back for as long as the browser waits: after the
    // offline copy's own limit the user gets the list.
    const deadline = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), OFFLINE_TIMEOUT_MS);
    });

    void Promise.race([decide(), deadline]).then((href) => {
      clearTimeout(timer);
      if (!active) return;
      settled = true;
      markAppStartHandled();
      setDecision(href ? { state: "jump", href } : { state: "stayed" });
    });

    return () => {
      active = false;
      clearTimeout(timer);
      // The list left before deciding (or the inputs changed): this document's start is spent all the same, so a
      // later mount of the list never jumps. A rerun of this effect keeps deciding, from the `pending` state.
      if (!settled) markAppStartHandled();
    };
  }, [fetching, pending, read, todayUtc, trips]);

  return { deciding: decision.state !== "stayed", jumpTo: decision.state === "jump" ? decision.href : null };
};

/** Live: the router; it is only mounted for a jump, so the list itself never needs one. */
function LiveJump({ href }: { href: string }) {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    router.push(href);
  }, [href, router]);
  return null;
}

/** The offline shell moves on without the router, which would ask the network (see `OfflineShell`). */
function OfflineJump({ href }: { href: string }) {
  const done = useRef(false);
  useEffect(() => {
    // Once, also under StrictMode's second effect run, or the day would be in the history twice.
    if (done.current) return;
    done.current = true;
    window.history.pushState(null, "", href);
    window.scrollTo(0, 0);
  }, [href]);
  return null;
}

/**
 * Performs the jump. Push, not replace: back from the day returns to the list, which then stays (the start is
 * handled).
 */
export default function StartOnTodayJump({ href }: { href: string }) {
  const { offline } = useOfflineState();
  return offline ? <OfflineJump href={href} /> : <LiveJump href={href} />;
}
