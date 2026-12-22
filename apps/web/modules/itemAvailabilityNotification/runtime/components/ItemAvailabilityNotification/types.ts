export type ConditionType = {
  field: 'availability' | 'stock';
  operator: 'eq' | 'gt' | 'gte' | 'lt' | 'lte';
  value: number;
  compareTo?: 'value' | 'current';
};

/** Fixed places rendered by ItemAvailabilityNotificationBuybox: below the buy box or below the add to cart button. */
export type FixedPlacementType = 'buybox' | 'cartButton';

/** Where the form is rendered: at the position of the block or at one of the fixed places. */
export type PlacementType = 'block' | FixedPlacementType;

/** Form directly on the page, or a button that opens the form in an overlay. */
export type DisplayType = 'form' | 'overlay';

export interface NotificationSettings {
  placement: PlacementType;
  display: DisplayType;
  customClass: string;
  visibility: ConditionType;
  comparison: ConditionType;
  showPrivacyPolicy: boolean;
  readOnlyPrivacyPolicy: boolean;
}
