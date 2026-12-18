/**
 * Story 17.1, 17.3. The live address of the offline page being shown: same page, same query, plus one parameter
 * for the worker or the live page. `/offline` itself is never shown by the live app, and offline `/` shows the trips
 * list where the live `/` is the start page (which would also keep the parameter): the counterpart of both is the
 * trips list.
 */
export const livePath = (): string => {
  const { pathname } = window.location;
  return pathname === "/offline" || pathname === "/" ? "/trips" : pathname;
};

export const liveAddress = (parameter: string, without: string[] = []): string => {
  const query = new URLSearchParams(window.location.search);
  for (const name of without) query.delete(name);
  query.set(parameter, "1");
  return `${livePath()}?${query}`;
};
