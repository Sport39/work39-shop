/**
 * Theme-specific block layout rules
 * Extends the core BLOCK_LAYOUT_RULES with custom block configurations
 */

import * as blockLayoutConfig from '~/configuration/block-layout.config';
import type { BlockLayoutRule } from '~/configuration/block-layout.config';

/**
 * Theme-specific block layout rules
 * These will be merged with the core rules at runtime
 */
export const THEME_BLOCK_LAYOUT_RULES: Record<string, BlockLayoutRule> = {
  ItemAvailabilityNotification: { defaultFullWidth: false, padding: true },
};

/**
 * Merge theme rules with core rules
 * This runs once when the configuration is imported.
 * The check keeps the shop working if the core does not provide the rules, e.g. in unit tests that mock this file.
 */
if ('BLOCK_LAYOUT_RULES' in blockLayoutConfig) {
  Object.assign(blockLayoutConfig.BLOCK_LAYOUT_RULES, THEME_BLOCK_LAYOUT_RULES);
}
