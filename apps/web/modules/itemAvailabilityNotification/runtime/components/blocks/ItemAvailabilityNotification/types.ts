import type { NotificationSettings } from '../../ItemAvailabilityNotification/types';

export type ItemAvailabilityNotificationSettings = NotificationSettings;

export type ItemAvailabilityNotificationContent = ItemAvailabilityNotificationSettings;

export interface ItemAvailabilityNotificationLegacyContent {
  content: Partial<ItemAvailabilityNotificationSettings>;
}

export type ItemAvailabilityNotificationBlockPayload = Partial<ItemAvailabilityNotificationSettings>;

export interface ItemAvailabilityNotificationBlockProps {
  content: Record<string, unknown>;
}

export interface ItemAvailabilityNotificationFormProps {
  uuid?: string;
}
