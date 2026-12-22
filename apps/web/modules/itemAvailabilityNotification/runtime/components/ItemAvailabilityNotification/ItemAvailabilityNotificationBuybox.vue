<template>
  <NotificationForm
    v-if="settings"
    :class="settings.customClass"
    :display="display"
    :product="product"
    :visibility="settings.visibility"
    :comparison="settings.comparison"
    :show-privacy-policy="settings.showPrivacyPolicy"
    :read-only-privacy-policy="settings.readOnlyPrivacyPolicy"
  />
</template>

<script setup lang="ts">
import type { Product } from '@plentymarkets/shop-api';
import NotificationForm from './ItemAvailabilityNotification.vue';
import { findPlacedSettings } from './settings';
import type { FixedPlacementType } from './types';

/**
 * Form or button for a fixed place in or below the buy box. The settings come from the ItemAvailabilityNotification
 * block of the current page with the same placement. Without such a block nothing is rendered.
 */
const props = withDefaults(defineProps<{ product?: Product; placement?: FixedPlacementType }>(), {
  product: undefined,
  placement: 'buybox',
});

const { pageBlocks } = useBlocks();
const settings = computed(() => findPlacedSettings(pageBlocks.value, props.placement));

// Inside the buy box only the overlay is possible: the buy box is a form itself and forms must not be nested.
const display = computed(() => (props.placement === 'cartButton' ? 'overlay' : settings.value?.display));
</script>
