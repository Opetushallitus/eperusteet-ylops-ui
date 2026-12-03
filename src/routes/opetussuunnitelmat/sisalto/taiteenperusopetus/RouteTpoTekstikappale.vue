<template>
  <div
    v-if="editointiStore"
    id="scroll-anchor"
  >
    <EpEditointi
      :store="editointiStore"
      :versionumero="versionumero"
    >
      <template #header="{ data }">
        <h2 class="m-0">
          {{ $kaanna(data.perusteenTekstikappale?.nimi || data.tekstiKappale?.nimi) || $t('nimetön-tekstikappale') }}
        </h2>
      </template>
      <template #postHeader="{ data }">
        <span
          v-if="data.piilotettu"
          class="additional-info-text"
        >({{ $t('piilotettu') }})</span>
      </template>
      <template #default="{ data, isEditing }">
        <EpFormContent
          v-if="isEditing && !data.perusteenOsaId"
          name="tekstikappale-nimi-ohje"
          class="mb-4"
        >
          <EpField
            v-model="data.tekstiKappale.nimi"
            :is-editing="true"
          />
        </EpFormContent>
        <div
          v-if="isEditing"
          class="mb-4"
        >
          <EpToggle v-model="data.piilotettu">
            {{ $t('piilota-tekstikappale-julkisesta-opetussuunnitelmasta') }}
          </EpToggle>
        </div>
        <div
          v-else-if="data.piilotettu"
          class="disabled-text mb-4"
        >
          {{ $t('tekstikappale-piilotettu-julkisesta-opetussuunnitelmasta') }}
        </div>

        <EpCollapse
          v-if="data.perusteenTekstikappale"
          tyyppi="perusteteksti"
          :first="isEditing"
        >
          <template #header>
            <h5>{{ $t('perusteen-teksti') }}</h5>
          </template>
          <EpContent
            v-if="isEditing || data.naytaPerusteenTeksti"
            v-model="data.perusteenTekstikappale.teksti"
            layout="normal"
            :is-editable="false"
          />
          <div
            v-if="!isEditing && data.naytaPerusteenTeksti && !$kaanna(data.perusteenTekstikappale.teksti)"
            class="font-italic text-secondary"
          >
            {{ $t('perusteen-sisaltoa-ei-maaritetty') }}
          </div>
          <div v-if="isEditing">
            <EpToggle v-model="data.naytaPerusteenTeksti">
              {{ $t('nayta-perusteen-teksti') }}
            </EpToggle>
          </div>
          <div
            v-if="!isEditing && !data.naytaPerusteenTeksti"
            class="disabled-text"
          >
            {{ $t('piilotettu') }}
          </div>
        </EpCollapse>
        <div
          v-else-if="data.perusteestaPoistettu"
          class="mb-4"
        >
          <h5>{{ $t('perusteen-teksti') }}</h5>
          <div class="font-italic text-secondary">
            {{ $t('perusteen-tekstia-ei-loydy') }}
          </div>
        </div>

        <EpCollapse v-if="data.alkuperaiset?.length > 0">
          <template #header>
            <h5>{{ $t('pohjan-teksti') }}</h5>
          </template>
          <EpContent
            v-for="(alkuperainen, index) in data.alkuperaiset"
            :key="'alkuperainen' + index"
            v-model="alkuperainen.teksti"
            layout="normal"
            :is-editable="false"
            copyable
          />
        </EpCollapse>

        <h5>{{ $t('paikallinen-teksti') }}</h5>
        <EpContent
          v-model="data.tekstiKappale.teksti"
          layout="normal"
          :is-editable="isEditing"
          copyable
        />
        <EpAlert
          v-if="!isEditing && !$kaanna(data.tekstiKappale.teksti)"
          :ops="false"
          :text="$t('paikallista-sisaltoa-ei-maaritetty')"
        />
      </template>
    </EpEditointi>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import _ from 'lodash';
import EpEditointi from '@shared/components/EpEditointi/EpEditointi.vue';
import { EditointiStore } from '@shared/components/EpEditointi/EditointiStore';
import EpAlert from '@shared/components/EpAlert/EpAlert.vue';
import EpCollapse from '@shared/components/EpCollapse/EpCollapse.vue';
import EpContent from '@shared/components/EpContent/EpContent.vue';
import EpToggle from '@shared/components/forms/EpToggle.vue';
import EpField from '@shared/components/forms/EpField.vue';
import EpFormContent from '@shared/components/forms/EpFormContent.vue';
import { OpetussuunnitelmaStore } from '@/stores/opetussuunnitelma';
import { TpoTekstikappaleStore } from '@/stores/TpoTekstikappaleStore';
import { $kaanna, $t } from '@shared/utils/globals';

const props = defineProps<{
  opetussuunnitelmaStore: OpetussuunnitelmaStore;
}>();

const route = useRoute();
const router = useRouter();
const editointiStore = ref<EditointiStore | null>(null);

const versionumero = computed(() => _.parseInt(route.query.versionumero as string) || undefined);

const init = async () => {
  const opsId = props.opetussuunnitelmaStore.opetussuunnitelma.value?.id;
  const tekstikappaleId = _.toNumber(route.params.tekstikappaleId);
  if (!opsId || !tekstikappaleId) {
    return;
  }
  editointiStore.value = new EditointiStore(new TpoTekstikappaleStore(
    opsId,
    tekstikappaleId,
    props.opetussuunnitelmaStore,
    router,
    versionumero.value,
  ));
};

watch([() => route.params.tekstikappaleId, versionumero], init, { immediate: true });
</script>
