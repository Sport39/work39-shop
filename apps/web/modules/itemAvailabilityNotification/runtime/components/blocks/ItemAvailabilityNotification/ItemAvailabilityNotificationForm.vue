<template>
  <EditorFormPanel
    :title="t('itemAvailabilityNotification.widget.widgetLabel')"
    data-testid="item-availability-notification-label"
  >
    <div class="mb-4">
      <UiFormLabel class="mb-2">{{ t('itemAvailabilityNotification.widget.placementLabel') }}</UiFormLabel>
      <SfSelect v-model="itemAvailabilityNotificationSettings.placement">
        <option value="block">{{ t('itemAvailabilityNotification.widget.placementBlock') }}</option>
        <option value="buybox">{{ t('itemAvailabilityNotification.widget.placementBuybox') }}</option>
        <option value="cartButton">{{ t('itemAvailabilityNotification.widget.placementCartButton') }}</option>
      </SfSelect>
    </div>

    <div class="mb-4">
      <UiFormLabel class="mb-2">{{ t('itemAvailabilityNotification.widget.displayLabel') }}</UiFormLabel>
      <p v-if="itemAvailabilityNotificationSettings.placement === 'cartButton'" class="text-sm text-neutral-700">
        {{ t('itemAvailabilityNotification.widget.displayOverlayOnly') }}
      </p>
      <SfSelect v-else v-model="itemAvailabilityNotificationSettings.display">
        <option value="form">{{ t('itemAvailabilityNotification.widget.displayForm') }}</option>
        <option value="overlay">{{ t('itemAvailabilityNotification.widget.displayOverlay') }}</option>
      </SfSelect>
    </div>

    <div class="mb-4">
      <UiFormLabel class="mb-2">{{ t('itemAvailabilityNotification.widget.customClass') }}</UiFormLabel>
      <SfInput v-model="itemAvailabilityNotificationSettings.customClass" type="text" placeholder="Eigene Klasse" />
    </div>

    <hr class="my-4" />
    <p class="text-sm font-semibold mb-3">{{ t('itemAvailabilityNotification.widget.formVisibilityTypeLabel') }}</p>

    <!-- No choice: the shop frontend only knows the availability, not the stock. -->
    <p class="mb-4 text-sm">{{ t('itemAvailabilityNotification.widget.conditionTypeAvailability') }}</p>

    <div class="mb-4">
      <SfSelect v-model="itemAvailabilityNotificationSettings.visibility.operator">
        <option value="eq">{{ t('itemAvailabilityNotification.widget.conditionComparisonEQ') }}</option>
        <option value="gt">{{ t('itemAvailabilityNotification.widget.conditionComparisonGT') }}</option>
        <option value="gte">{{ t('itemAvailabilityNotification.widget.conditionComparisonGTE') }}</option>
        <option value="lt">{{ t('itemAvailabilityNotification.widget.conditionComparisonLT') }}</option>
        <option value="lte">{{ t('itemAvailabilityNotification.widget.conditionComparisonLTE') }}</option>
      </SfSelect>
    </div>

    <div class="mb-4">
      <SfSelect v-model="itemAvailabilityNotificationSettings.visibility.compareTo">
        <option value="value">{{ t('itemAvailabilityNotification.widget.conditionCompareToValueLabel') }}</option>
        <option value="current">{{ t('itemAvailabilityNotification.widget.conditionCompareToCurrentLabel') }}</option>
      </SfSelect>
    </div>

    <div v-if="itemAvailabilityNotificationSettings.visibility.compareTo === 'value'" class="mb-4">
      <UiFormLabel class="mb-2">{{ t('itemAvailabilityNotification.widget.conditionCompareToLabel') }}</UiFormLabel>
      <SfInput
        v-model.number="itemAvailabilityNotificationSettings.visibility.value"
        type="number"
        min="0"
        placeholder="2"
      />
    </div>

    <hr class="my-4" />
    <p class="text-sm font-semibold mb-3">{{ t('itemAvailabilityNotification.widget.sendMailTypeLabel') }}</p>

    <div class="mb-4">
      <SfSelect v-model="itemAvailabilityNotificationSettings.comparison.field">
        <option value="availability">{{ t('itemAvailabilityNotification.widget.conditionTypeAvailability') }}</option>
        <option value="stock">{{ t('itemAvailabilityNotification.widget.conditionTypeStock') }}</option>
      </SfSelect>
    </div>

    <div class="mb-4">
      <SfSelect v-model="itemAvailabilityNotificationSettings.comparison.operator">
        <option value="eq">{{ t('itemAvailabilityNotification.widget.conditionComparisonEQ') }}</option>
        <option value="gt">{{ t('itemAvailabilityNotification.widget.conditionComparisonGT') }}</option>
        <option value="gte">{{ t('itemAvailabilityNotification.widget.conditionComparisonGTE') }}</option>
        <option value="lt">{{ t('itemAvailabilityNotification.widget.conditionComparisonLT') }}</option>
        <option value="lte">{{ t('itemAvailabilityNotification.widget.conditionComparisonLTE') }}</option>
      </SfSelect>
    </div>

    <div v-if="itemAvailabilityNotificationSettings.comparison.field !== 'stock'" class="mb-4">
      <SfSelect v-model="itemAvailabilityNotificationSettings.comparison.compareTo">
        <option value="value">{{ t('itemAvailabilityNotification.widget.conditionCompareToValueLabel') }}</option>
        <option value="current">{{ t('itemAvailabilityNotification.widget.conditionCompareToCurrentLabel') }}</option>
      </SfSelect>
    </div>

    <div v-if="itemAvailabilityNotificationSettings.comparison.compareTo === 'value'" class="mb-4">
      <UiFormLabel class="mb-2">{{ t('itemAvailabilityNotification.widget.conditionCompareToLabel') }}</UiFormLabel>
      <SfInput
        v-model.number="itemAvailabilityNotificationSettings.comparison.value"
        type="number"
        min="0"
        placeholder="2"
      />
    </div>

    <hr class="my-4" />

    <div class="py-2 flex items-center justify-between gap-3">
      <UiFormLabel for="show-privacy-policy" class="m-0">
        {{ t('itemAvailabilityNotification.widget.showPrivacyHintLabel') }}
      </UiFormLabel>
      <SfSwitch id="show-privacy-policy" v-model="itemAvailabilityNotificationSettings.showPrivacyPolicy" />
    </div>

    <div
      v-if="itemAvailabilityNotificationSettings.showPrivacyPolicy"
      class="py-2 flex items-center justify-between gap-3"
    >
      <UiFormLabel for="require-privacy-consent" class="m-0">
        {{ t('itemAvailabilityNotification.widget.requirePrivacyHintLabel') }}
      </UiFormLabel>
      <SfSwitch id="require-privacy-consent" v-model="requirePrivacyConsent" />
    </div>
  </EditorFormPanel>
</template>
<script setup lang="ts">
import { SfInput, SfSelect, SfSwitch } from '@storefront-ui/vue';
import type { ItemAvailabilityNotificationFormProps, ItemAvailabilityNotificationSettings } from './types';
import { createDefaultSettings, normalizeSettings } from '../../ItemAvailabilityNotification/settings';

const props = defineProps<ItemAvailabilityNotificationFormProps>();

const { allBlocks: data } = useBlocks();

const { blockUuid } = useSiteConfiguration();
const { findOrDeleteBlockByUuid } = useBlockManager();

const itemAvailabilityNotificationSettings = computed<ItemAvailabilityNotificationSettings>(() => {
  const block = findOrDeleteBlockByUuid(data.value, props.uuid || blockUuid.value);
  if (!block) {
    return createDefaultSettings();
  }

  // The editor binds directly to block.content. It is only replaced when normalizing changes something
  // (legacy shape, stock combined with "current"), so the computed does not keep writing its own dependency.
  const normalized = normalizeSettings(block.content);
  if (JSON.stringify(normalized) !== JSON.stringify(block.content)) {
    block.content = normalized;
  }

  return block.content as ItemAvailabilityNotificationSettings;
});

// The label asks for consent by checkbox, the stored setting means the opposite (hint text without checkbox).
const requirePrivacyConsent = computed({
  get: () => !itemAvailabilityNotificationSettings.value.readOnlyPrivacyPolicy,
  set: (required: boolean) => {
    itemAvailabilityNotificationSettings.value.readOnlyPrivacyPolicy = !required;
  },
});
</script>
