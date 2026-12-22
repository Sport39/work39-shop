<template>
  <form class="space-y-4" :aria-label="t('itemAvailabilityNotification.frontend.formLabel')" @submit.prevent="submit">
    <div>
      <label :for="emailId" class="block text-sm font-medium text-neutral-900 mb-2">
        {{ t('itemAvailabilityNotification.frontend.emailLabel') }}
      </label>
      <SfInput
        :id="emailId"
        v-model="email"
        type="email"
        :placeholder="t('itemAvailabilityNotification.frontend.emailPlaceHolder')"
        required
        class="w-full"
        :disabled="isLoading"
        @focus="formInteraction"
      />
    </div>

    <div v-if="showPrivacyPolicy" class="flex items-start gap-2">
      <SfCheckbox
        :id="privacyId"
        v-model="agreedToPolicy"
        :disabled="isLoading"
        :required="!readOnlyPrivacyPolicy"
        :hidden="readOnlyPrivacyPolicy"
        @change="formInteraction"
      />
      <label :for="privacyId" class="text-sm text-neutral-700">
        <i18n-t
          v-if="!readOnlyPrivacyPolicy"
          :keypath="translatedKey('itemAvailabilityNotification.frontend.readAndAccepted')"
          tag="span"
        >
          <template #privacyPolicy>
            <NuxtLink
              :to="localePath(paths.privacyPolicy)"
              class="text-primary-700 underline"
              target="_blank"
              :aria-label="t('itemAvailabilityNotification.frontend.privacyPolicyLink')"
            >
              {{ t('legal.privacyPolicy') }}
            </NuxtLink>
          </template>
        </i18n-t>
        <i18n-t v-else :keypath="translatedKey('itemAvailabilityNotification.frontend.privacyHintText')" tag="span">
          <template #privacyPolicy>
            <NuxtLink
              :to="localePath(paths.privacyPolicy)"
              class="text-primary-700 underline"
              target="_blank"
              :aria-label="t('itemAvailabilityNotification.frontend.privacyPolicyLink')"
            >
              {{ t('legal.privacyPolicy') }}
            </NuxtLink>
          </template>
        </i18n-t>
      </label>
    </div>

    <NuxtTurnstile
      v-if="turnstileSiteKey && (email.length > 0 || turnstileLoad)"
      ref="turnstileElement"
      v-model="turnstileToken"
      :site-key="turnstileSiteKey"
      :options="{ theme: 'light' }"
      class="flex justify-center"
      :aria-label="t('itemAvailabilityNotification.frontend.securityVerification')"
    />

    <UiButton
      type="submit"
      size="lg"
      class="w-full"
      :disabled="isLoading"
      :aria-busy="isLoading"
      :aria-label="t('itemAvailabilityNotification.frontend.subscribeButton')"
    >
      <template v-if="isLoading" #prefix>
        <SfLoaderCircular size="sm" aria-hidden="true" />
      </template>
      <template v-else #prefix>
        <SfIconEmail size="sm" aria-hidden="true" />
      </template>
      {{ t('itemAvailabilityNotification.frontend.submitLabel') }}
    </UiButton>
  </form>
</template>

<script setup lang="ts">
import { SfIconEmail, SfInput, SfCheckbox, SfLoaderCircular } from '@storefront-ui/vue';
import { productGetters, type Product } from '@plentymarkets/shop-api';
import type { ConditionType } from './types';

/** The form itself with the subscription logic. Visibility and display are handled by ItemAvailabilityNotification. */

const props = defineProps<{
  comparison: ConditionType;
  showPrivacyPolicy: boolean;
  readOnlyPrivacyPolicy: boolean;
  product: Product;
}>();

const emit = defineEmits<{ success: [] }>();

// Unique ids: the page can contain other forms with an email field.
const emailId = useId();
const privacyId = useId();

const { subscribe, isVariationSelected } = useItemAvailabilityNotification();

// t() prefers texts edited in the shop editor (stored below "translated."), <i18n-t> does not know them.
// The locale is passed explicitly, otherwise te() also finds edited texts of the fallback language.
const { te, locale } = useI18n();
const translatedKey = (key: string) => (te(`translated.${key}`, locale.value) ? `translated.${key}` : key);

const { user } = useCustomer();
const { getSetting } = useSiteSettings('cloudflareTurnstileApiSiteKey');
const { send } = useNotification();
const localePath = useLocalizedPath();

const turnstileSiteKey = getSetting() ?? '';

const email = ref(user.value?.email || user.value?.guestMail || '');
const agreedToPolicy = ref(false);
const turnstileLoad = ref(false);
const turnstileToken = ref('');
const turnstileElement = ref<{ reset?: () => void } | null>(null);
const isLoading = ref(false);

const formInteraction = () => {
  if (!turnstileLoad.value) {
    turnstileLoad.value = true;
  }
};

// Computed, not read once: the product page swaps the product data on a variation change
// without remounting this component.
const productName = computed(() => productGetters.getName(props.product));
const productAvailabilityId = computed(() => productGetters.getAvailabilityId(props.product));
const productItemId = computed(() => productGetters.getItemId(props.product));
const productVariationId = computed(() => productGetters.getVariationId(props.product));
const productPreviewImage = computed(() => productGetters.getPreviewImage(props.product));

// The PWA product data contains no stock, so only availability can be evaluated in the frontend.
// A stock condition is only ever sent with a fixed value and evaluated by the backend plugin.
const getCurrentValueForCondition = (condition: ConditionType): number =>
  condition.field === 'availability' ? productAvailabilityId.value : 0;

const getComparisonValue = (condition: ConditionType): number =>
  condition.compareTo === 'current' && condition.field === 'availability'
    ? getCurrentValueForCondition(condition)
    : condition.value;

const isValid = () => {
  const mailRegEx = new RegExp(
    /^(([^<>()\\[\]\\.,;:\s@"]+(\.[^<>()\\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  );
  return mailRegEx.test(email.value);
};

const submit = async () => {
  if (!isVariationSelected(props.product)) {
    send({
      type: 'negative',
      message: t('itemAvailabilityNotification.frontend.selectVariation'),
    });
    return;
  }

  if (turnstileSiteKey && !turnstileToken.value) {
    send({
      type: 'negative',
      message: t('itemAvailabilityNotification.frontend.turnstileFailed'),
    });
    return;
  }

  if (!isValid()) {
    send({
      type: 'negative',
      message: t('itemAvailabilityNotification.frontend.invalidMail'),
    });
    return;
  }

  // Items without variation attributes have no entry in the variation map, so the variation id is checked directly.
  if (productVariationId.value > 0 && !isLoading.value) {
    isLoading.value = true;
    try {
      const { success } = await subscribe({
        mail: email.value,
        articleId: productItemId.value,
        variationId: productVariationId.value,
        name: productName.value,
        image: productPreviewImage.value ?? '',
        comparisonField: props.comparison.field,
        comparisonType: props.comparison.operator,
        comparisonValue: getComparisonValue(props.comparison),
        ...(turnstileToken.value ? { turnstileToken: turnstileToken.value } : {}),
      });
      // Old plugin versions answer 200 with an empty body when they reject the subscription,
      // new ones answer { result: false } with an error status. Both count as failure.
      if (!success) {
        send({
          type: 'negative',
          message: t('itemAvailabilityNotification.frontend.subscriptionFailed'),
        });
        return;
      }
      email.value = '';
      agreedToPolicy.value = false;
      send({
        type: 'positive',
        message: t('itemAvailabilityNotification.frontend.subscriptionSucceed'),
      });
      emit('success');
    } catch {
      send({
        type: 'negative',
        message: t('itemAvailabilityNotification.frontend.subscriptionFailed'),
      });
    } finally {
      isLoading.value = false;
      // A Turnstile token is valid for one verification only.
      turnstileToken.value = '';
      turnstileElement.value?.reset?.();
    }
  }
};

if (turnstileSiteKey.length > 0) {
  const turnstileWatcher = watch([email], (data) => {
    if (data.some((field) => field && field.length > 0)) {
      turnstileLoad.value = true;
      turnstileWatcher();
    }
  });
}
</script>
