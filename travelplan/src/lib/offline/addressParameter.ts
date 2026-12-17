/** Story 17.1. Takes a parameter meant for the service worker out of the address, so a reload acts normally. */
export const removeAddressParameter = (name: string): void => {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(name)) return;
  url.searchParams.delete(name);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
};
