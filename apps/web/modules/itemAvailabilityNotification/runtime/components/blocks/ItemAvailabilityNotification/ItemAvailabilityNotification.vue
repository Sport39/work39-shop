<template>
  <div v-if="settings.placement === 'block'" :class="settings.customClass">
    <NotificationForm
      :display="settings.display"
      :visibility="settings.visibility"
      :comparison="settings.comparison"
      :show-privacy-policy="settings.showPrivacyPolicy"
      :read-only-privacy-policy="settings.readOnlyPrivacyPolicy"
    />
  </div>
  <p v-else-if="isEditMode" class="border border-dashed border-neutral-400 p-4 text-sm text-neutral-700">
    {{
      settings.placement === 'cartButton'
        ? t('itemAvailabilityNotification.widget.placementCartButtonHint')
        : t('itemAvailabilityNotification.widget.placementBuyboxHint')
    }}
  </p>
  <div v-else class="item-availability-notification-in-buybox" hidden />
</template>

<script setup lang="ts">
import type { ItemAvailabilityNotificationBlockProps, ItemAvailabilityNotificationSettings } from './types';
import { normalizeSettings } from '../../ItemAvailabilityNotification/settings';
// Explicit import: the block itself is also named ItemAvailabilityNotification, so the tag would resolve to the block.
import NotificationForm from '../../ItemAvailabilityNotification/ItemAvailabilityNotification.vue';

const props = defineProps<ItemAvailabilityNotificationBlockProps>();

const { isEditMode } = useEditorState();

// Normalized copy, the stored block content is never mutated here.
const settings = computed<ItemAvailabilityNotificationSettings>(() => normalizeSettings(props.content));
</script>

<style>
/* The form is shown in or below the buy box: also remove the spacing plenty puts around the then empty block. */
[data-testid='block-wrapper']:has(> .block-wrapper > .item-availability-notification-in-buybox) {
  display: none;
}
</style>
