import type { ItemAvailabilityNotificationConfirmParams } from '../composables/useItemAvailabilityNotification/types';

/**
 * Reads the confirmation link from the address bar, before the router changes it.
 * `to.query` must not be used for this: shop pages are cached (CloudFront) without regard to the query, and Nuxt starts
 * with the URL the page was rendered with. A customer would then confirm the subscription of the previous visitor.
 */
const readConfirmation = (): ItemAvailabilityNotificationConfirmParams | null => {
  const params = new URLSearchParams(window.location.search);
  const subscription = params.get('subscription');
  const hash = params.get('hash');

  return subscription && hash ? { subscription, hash } : null;
};

// Handled once per page load: the middleware can run twice right after hydration.
let confirmation = import.meta.client ? readConfirmation() : null;

export default defineNuxtRouteMiddleware(async (to) => {
  // addRouteMiddleware ignores the .client suffix, so skip the SSR run (otherwise confirm is called twice)
  if (import.meta.server) {
    return;
  }

  if (confirmation) {
    const params = confirmation;
    confirmation = null;

    const { confirm } = useItemAvailabilityNotification();
    const { send } = useNotification();

    const success = await confirm(params);

    send({
      message: t(
        success
          ? 'itemAvailabilityNotification.frontend.confirmationSucceed'
          : 'itemAvailabilityNotification.frontend.confirmationFailed',
      ),
      type: success ? 'positive' : 'negative',
      persist: success ? true : false,
    });
  }

  // remove the confirmation params from the address, including those of another visitor from a cached page
  const { subscription, hash, ...restQuery } = to.query;
  if (subscription && hash) {
    return navigateTo({ path: to.path, query: restQuery, hash: to.hash }, { replace: true });
  }
});
