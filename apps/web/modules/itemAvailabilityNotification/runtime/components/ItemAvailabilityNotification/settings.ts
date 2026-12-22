import type { Block } from '@plentymarkets/shop-api';
import type { ConditionType, FixedPlacementType, NotificationSettings, PlacementType } from './types';

/**
 * Single source of truth for the default block settings.
 * Used by the block template (defaults.ts), the editor form, the block wrapper and the component.
 */
export const DEFAULT_SETTINGS: NotificationSettings = {
  placement: 'block',
  display: 'form',
  customClass: '',
  visibility: { field: 'availability', operator: 'eq', compareTo: 'value', value: 6 },
  comparison: { field: 'availability', operator: 'lt', compareTo: 'value', value: 2 },
  showPrivacyPolicy: true,
  readOnlyPrivacyPolicy: false,
};

/** Fresh copy of the defaults, safe to hand out as editable block content. */
export const createDefaultSettings = (): NotificationSettings => ({
  ...DEFAULT_SETTINGS,
  visibility: { ...DEFAULT_SETTINGS.visibility },
  comparison: { ...DEFAULT_SETTINGS.comparison },
});

const PLACEMENTS: PlacementType[] = ['block', 'buybox', 'cartButton'];

const OPERATORS: ConditionType['operator'][] = ['eq', 'lt', 'lte', 'gt', 'gte'];

/**
 * Normalizes a stored condition without mutating it.
 * - Older versions stored "current" as value -1 without compareTo, this is mapped back.
 * - The PWA has no stock data in the frontend: the visibility condition only supports availability,
 *   and a stock condition can only be compared to a fixed value.
 */
export const normalizeCondition = (
  raw: Partial<ConditionType> | undefined,
  fallback: ConditionType,
  allowStock: boolean,
): ConditionType => {
  const field: ConditionType['field'] = allowStock && raw?.field === 'stock' ? 'stock' : 'availability';
  const operator = raw?.operator && OPERATORS.includes(raw.operator) ? raw.operator : fallback.operator;

  let compareTo: ConditionType['compareTo'] =
    raw?.compareTo === 'current' || (raw?.compareTo === undefined && raw?.value === -1) ? 'current' : 'value';
  if (field === 'stock') {
    compareTo = 'value';
  }

  const parsed = Math.trunc(Number(raw?.value));
  const value = Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback.value;

  return { field, operator, compareTo, value };
};

/**
 * Accepts the block content in both shapes found in stored pages: `{ ...settings }` and `{ content: { ...settings } }`.
 */
export const normalizeSettings = (raw: unknown): NotificationSettings => {
  let source: Partial<NotificationSettings> = {};
  if (raw && typeof raw === 'object') {
    const nested = (raw as { content?: unknown }).content;
    source = (nested && typeof nested === 'object' ? nested : raw) as Partial<NotificationSettings>;
  }

  const placement =
    source.placement && PLACEMENTS.includes(source.placement) ? source.placement : DEFAULT_SETTINGS.placement;

  return {
    placement,
    display: source.display === 'overlay' ? 'overlay' : 'form',
    customClass: typeof source.customClass === 'string' ? source.customClass : DEFAULT_SETTINGS.customClass,
    visibility: normalizeCondition(source.visibility, DEFAULT_SETTINGS.visibility, false),
    comparison: normalizeCondition(source.comparison, DEFAULT_SETTINGS.comparison, true),
    showPrivacyPolicy: source.showPrivacyPolicy ?? DEFAULT_SETTINGS.showPrivacyPolicy,
    readOnlyPrivacyPolicy: source.readOnlyPrivacyPolicy ?? DEFAULT_SETTINGS.readOnlyPrivacyPolicy,
  };
};

/**
 * Returns the settings of the first visible notification block with the given placement.
 * Blocks can be nested in structure blocks (grid), blocks hidden in the editor (and everything inside) are ignored.
 */
export const findPlacedSettings = (blocks: Block[], placement: FixedPlacementType): NotificationSettings | null => {
  for (const block of blocks) {
    if (block.configuration?.visible === false) continue;

    if (block.name === 'ItemAvailabilityNotification') {
      const settings = normalizeSettings(block.content);
      if (settings.placement === placement) return settings;
    } else if (Array.isArray(block.content)) {
      const nested = findPlacedSettings(block.content as Block[], placement);
      if (nested) return nested;
    }
  }

  return null;
};

export const compare = (current: number, operator: ConditionType['operator'], expected: number): boolean => {
  switch (operator) {
    case 'lt':
      return current < expected;
    case 'lte':
      return current <= expected;
    case 'gt':
      return current > expected;
    case 'gte':
      return current >= expected;
    case 'eq':
    default:
      return current === expected;
  }
};
