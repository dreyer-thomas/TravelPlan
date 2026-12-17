/** Its own module so component tests can replace it: jsdom does not implement navigation. */
export const reloadPage = () => {
  window.location.reload();
};
