import type { Endpoints } from '@plentymarkets/shop-api';

export type ItemAvailabilityNotificationParams = {
  mail: string;
  articleId: number | string;
  variationId: number | string;
  name: string;
  image: string;
  comparisonField: string;
  comparisonType: string;
  comparisonValue: number | string;
  /** Cloudflare Turnstile token, verified by the LTS plugin from 1.7.4 if a Turnstile secret key is configured there. */
  turnstileToken?: string;
};

export type ItemAvailabilityNotificationConfirmParams = {
  subscription: string;
  hash: string;
};

/** Answer of the LTS plugin from 1.7.4. */
export type ItemAvailabilityNotificationResult = {
  result: boolean;
  reason?: string;
};

/** Answer of the LTS plugin up to 1.7.3: the stored subscription (or an empty body if rejected). */
export type ItemAvailabilityNotificationRecord = {
  id: number;
  hash: string;
  variationId: number;
  variationNumber: string;
  articleId: number;
  name: string;
  image: string;
  mail: string;
  lang: string;
  plentyId: number;
  props: string;
  comparisonField: string;
  comparisonType: string;
  comparisonValue: number;
  createdAt: string;
  expiresAt: string;
};

export type ItemAvailabilityNotificationResponse = {
  data?: ItemAvailabilityNotificationResult | ItemAvailabilityNotificationRecord | '' | null;
};

export type ItemAvailabilityNotificationConfirmResponse = {
  data?: { result: boolean };
};

export interface ItemAvailabilityNotificationEndpoints extends Endpoints {
  subscribeItemAvailabilityNotification: (
    params: ItemAvailabilityNotificationParams,
  ) => Promise<ItemAvailabilityNotificationResponse>;
  confirmItemAvailabilityNotification: (
    params: ItemAvailabilityNotificationConfirmParams,
  ) => Promise<ItemAvailabilityNotificationConfirmResponse>;
}
