import type {
  ItemAvailabilityNotificationConfirmParams,
  ItemAvailabilityNotificationEndpoints,
  ItemAvailabilityNotificationParams,
  ItemAvailabilityNotificationResponse,
} from './types';

/**
 * Interprets the answer of POST /rest/cyt/item_availability.
 * - LTS plugin from 1.7.4: `{ result: true }`, rejections come as `{ result: false, reason }` with an error status.
 * - LTS plugin up to 1.7.3: the stored subscription object on success, an empty body when rejected
 *   (captcha, honeypot). plenty also answers 200 with an empty body if the route does not exist (plugin missing).
 */
export const isSubscriptionSuccessful = (data: ItemAvailabilityNotificationResponse['data']): boolean => {
  if (!data || typeof data !== 'object') {
    return false;
  }

  if ('result' in data) {
    return data.result === true;
  }

  return 'id' in data && Number(data.id) > 0;
};

export const useItemAvailabilityNotification = () => {
  const subscribe = async (
    params: ItemAvailabilityNotificationParams,
  ): Promise<{ success: boolean; error: unknown }> => {
    const sdk = useSdk().plentysystems as unknown as ItemAvailabilityNotificationEndpoints;
    try {
      const response = await sdk.subscribeItemAvailabilityNotification(params);
      return { success: isSubscriptionSuccessful(response.data), error: null };
    } catch (error) {
      return { success: false, error };
    }
  };

  const confirm = async (params: ItemAvailabilityNotificationConfirmParams): Promise<boolean> => {
    const sdk = useSdk().plentysystems as unknown as ItemAvailabilityNotificationEndpoints;
    try {
      const response = await sdk.confirmItemAvailabilityNotification(params);
      return !!response.data?.result;
    } catch {
      return false;
    }
  };

  return { subscribe, confirm };
};
