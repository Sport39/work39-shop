import { productGetters, type Product } from '@plentymarkets/shop-api';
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
  const { attributes, itemId, getCombination } = useProductAttributes();

  /**
   * False while the selected attributes don't lead to a variation. The shop clears the other attributes if a value is
   * selected that doesn't exist in this combination, but keeps the product data of the variation shown before.
   * Without this check that variation would be subscribed instead of the one the customer is looking for.
   */
  const isVariationSelected = (product: Product): boolean => {
    const belongsToProduct = Number(itemId.value) === Number(productGetters.getItemId(product));
    return !belongsToProduct || attributes.value.length === 0 || getCombination() !== null;
  };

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

  return { subscribe, confirm, isVariationSelected };
};
