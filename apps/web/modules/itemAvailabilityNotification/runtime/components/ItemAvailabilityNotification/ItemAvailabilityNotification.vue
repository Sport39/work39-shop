<template>
  <div v-if="isVisible && display === 'overlay'">
    <UiButton
      ref="openButton"
      type="button"
      size="lg"
      variant="secondary"
      class="w-full"
      aria-haspopup="dialog"
      data-testid="item-availability-notification-open"
      @click="openOverlay"
    >
      <template #prefix>
        <SfIconEmail size="sm" aria-hidden="true" />
      </template>
      {{ t('itemAvailabilityNotification.frontend.openButton') }}
    </UiButton>

    <!-- Teleported out of the buy box: the buy box is a form itself and forms must not be nested. -->
    <Teleport v-if="isOpen" to="#app-container">
      <UiModal
        v-model="isOpen"
        tag="section"
        role="dialog"
        class="h-full w-full overflow-auto @md:w-[600px] @md:h-fit z-max"
        :aria-labelledby="titleId"
        data-testid="item-availability-notification-modal"
      >
        <UiButton
          type="button"
          square
          variant="tertiary"
          class="absolute right-2 top-2"
          :aria-label="t('itemAvailabilityNotification.frontend.closeButton')"
          data-testid="item-availability-notification-close"
          @click="close"
        >
          <SfIconClose aria-hidden="true" />
        </UiButton>
        <p :id="titleId" ref="title" tabindex="-1" class="mb-4 pr-10 text-lg font-semibold outline-none">
          {{ t('itemAvailabilityNotification.frontend.formHintText') }}
        </p>
        <NotificationFields v-bind="fieldProps" @success="close" />
      </UiModal>
    </Teleport>
  </div>

  <div v-else-if="isVisible" class="mb-5 rounded-lg p-3">
    <p class="font-semibold mb-3">{{ t('itemAvailabilityNotification.frontend.formHintText') }}</p>
    <NotificationFields v-bind="fieldProps" />
  </div>
</template>

<script setup lang="ts">
import { SfIconClose, SfIconEmail, useDisclosure } from '@storefront-ui/vue';
import { productGetters, type Product } from '@plentymarkets/shop-api';
import type { ConditionType, DisplayType } from './types';
import { DEFAULT_SETTINGS, compare } from './settings';
import NotificationFields from './ItemAvailabilityNotificationFields.vue';

const props = withDefaults(
  defineProps<{
    display?: DisplayType;
    visibility?: ConditionType;
    comparison?: ConditionType;
    showPrivacyPolicy?: boolean;
    readOnlyPrivacyPolicy?: boolean;
    product?: Product;
  }>(),
  {
    display: DEFAULT_SETTINGS.display,
    visibility: () => ({ ...DEFAULT_SETTINGS.visibility }),
    comparison: () => ({ ...DEFAULT_SETTINGS.comparison }),
    showPrivacyPolicy: DEFAULT_SETTINGS.showPrivacyPolicy,
    readOnlyPrivacyPolicy: DEFAULT_SETTINGS.readOnlyPrivacyPolicy,
    product: undefined,
  },
);

const { currentProduct } = useProducts();
const { isEditMode } = useEditorState();
const { isOpen, open, close } = useDisclosure();
const titleId = useId();
const title = ref<HTMLElement | null>(null);
const openButton = ref<{ $el?: HTMLElement } | null>(null);

// The modal only reacts to Escape while it contains the focus. Closing returns the focus to the button.
watch(title, (element) => (element ? element.focus() : openButton.value?.$el?.focus?.()), { flush: 'post' });

const product = computed(() => props.product || currentProduct.value);

const { isVariationSelected } = useItemAvailabilityNotification();
const { send } = useNotification();

// The overlay covers the variation selection, so a missing selection is reported before it opens.
const openOverlay = () => {
  if (!isEditMode.value && !isVariationSelected(product.value)) {
    send({ type: 'negative', message: t('itemAvailabilityNotification.frontend.selectVariation') });
    return;
  }
  open();
};

const fieldProps = computed(() => ({
  product: product.value,
  comparison: props.comparison,
  showPrivacyPolicy: props.showPrivacyPolicy,
  readOnlyPrivacyPolicy: props.readOnlyPrivacyPolicy,
}));

// The PWA product data contains no stock, so the visibility condition only knows the availability.
const isVisible = computed(() => {
  if (isEditMode.value) {
    return true;
  }

  const availabilityId = productGetters.getAvailabilityId(product.value);
  const { operator, compareTo, value } = props.visibility;
  return compare(availabilityId, operator, compareTo === 'current' ? availabilityId : value);
});
</script>
