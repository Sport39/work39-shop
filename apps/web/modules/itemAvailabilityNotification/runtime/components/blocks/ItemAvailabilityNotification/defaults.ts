import { v4 as uuid } from 'uuid';
import type { BlocksList, BlockTemplateVariation } from '~/composables/useBlocksList/types';
import type { ItemAvailabilityNotificationSettings } from './types';
import { createDefaultSettings } from '../../ItemAvailabilityNotification/settings';

export const createDefault = (_index: number): { content: ItemAvailabilityNotificationSettings } => ({
  content: createDefaultSettings(),
});

export const getBlocksList = (): BlocksList => ({
  item_availability_notification: {
    category: 'item_availability_notification',
    accessControl: ['product'],
    title: 'Cyt - Item Availability Notification',
    blockName: 'ItemAvailabilityNotification',
    variations: [
      {
        title: 'Cyt - Item Availability Notification',
        image: 'https://placehold.co/300x175',
        template: {
          en: {
            type: 'content',
            name: 'ItemAvailabilityNotification',
            meta: {
              uuid: uuid(),
              isGlobalTemplate: false,
            },
            ...createDefault(0),
          },
          de: {
            type: 'content',
            name: 'ItemAvailabilityNotification',
            meta: {
              uuid: uuid(),
              isGlobalTemplate: false,
            },
            ...createDefault(0),
          },
        },
        // Older PlentyONE Shop versions expect a preview image, newer ones no longer know the field.
      } as BlockTemplateVariation,
    ],
  },
});
