<template>
  <section class="grid-in-left-top @md:h-full">
    <UiPurchaseCard :product="currentProduct" :configuration="content" />
    <!-- Below the buy box, not inside: the buy box is a form itself and forms must not be nested. -->
    <ItemAvailabilityNotificationBuybox :product="currentProduct" class="mt-4 px-0 @md:px-4" />
  </section>
</template>

<script setup lang="ts">
import type { PriceCardProps } from '~/components/blocks/PriceCard/types';

defineProps<PriceCardProps>();
const { currentProduct } = useProducts();
</script>
