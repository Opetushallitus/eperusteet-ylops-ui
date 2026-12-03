<template>
  <div class="ep-tpo-tekstikappale-lisays">
    <EpButton
      variant="link"
      button-class="text-decoration-none"
      icon="add"
      no-padding
      @click="showModal"
    >
      <span>{{ $t('uusi-tekstikappale') }}</span>
    </EpButton>
    <EpModal
      ref="tekstikappalelisaysModal"
      size="lg"
      @cancel="clear"
    >
      <template #modal-title>
        <h2 class="text-2xl font-bold">{{ $t('lisaa-uusi-tekstikappale') }}</h2>
      </template>

      <ep-form-content name="tekstikappale-nimi-ohje">
        <ep-field
          v-model="otsikko"
          class="mb-5"
          :is-editing="true"
        />
      </ep-form-content>

      <ep-form-content
        v-if="tekstikappaleet.length > 0"
        name="ylaotsikko"
      >
        <ep-select
          v-model="valittuTekstikappale"
          :items="tekstikappaleet"
          :is-editing="true"
          :enable-empty-option="true"
        >
          <template #default="{ item }">
            {{ '–'.repeat(item.taso) + ' ' + ($kaanna(item.nimi) || $t('nimetön-tekstikappale')) }}
          </template>
        </ep-select>
        <EpButton
          class="justify-end w-full mt-2"
          variant="link"
          no-padding
          @click="tyhjennaValinta"
        >
          {{ $t('tyhjenna-valinta') }}
        </EpButton>
      </ep-form-content>

      <template #modal-footer="{ onCancel }">
        <EpButton
          variant="secondary"
          :disabled="tallentaa"
          @click="onCancel"
        >
          {{ $t('peruuta') }}
        </EpButton>
        <EpButton
          variant="primary"
          :disabled="okDisabled || tallentaa"
          :show-spinner="tallentaa"
          @click="save"
        >
          {{ $t('lisaa-tekstikappale') }}
        </EpButton>
      </template>
    </EpModal>
  </div>
</template>

<script setup lang="ts">
import _ from 'lodash';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import EpButton from '@shared/components/EpButton/EpButton.vue';
import EpModal from '@shared/components/EpModal/EpModal.vue';
import EpField from '@shared/components/forms/EpField.vue';
import EpSelect from '@shared/components/forms/EpSelect.vue';
import EpFormContent from '@shared/components/forms/EpFormContent.vue';
import { Taiteenperusopetus } from '@shared/api/ylops';
import { LokalisoituTekstiDto } from '@shared/tyypit';
import { OpetussuunnitelmaStore } from '@/stores/opetussuunnitelma';

interface TekstikappaleValinta {
  id: number;
  nimi: any;
  taso: number;
}

const props = defineProps<{
  opetussuunnitelmaStore: OpetussuunnitelmaStore;
  taiteenalaId: number;
}>();

const router = useRouter();

const otsikko = ref<LokalisoituTekstiDto>({});
const valittuTekstikappale = ref<TekstikappaleValinta | null>(null);
const tallentaa = ref(false);
const tekstikappalelisaysModal = ref<InstanceType<typeof EpModal> | null>(null);

const okDisabled = computed(() => _.isEmpty(otsikko.value));

const etsiSolmu = (node: any, tyyppi: string, id: number): any => {
  if (!node) {
    return null;
  }
  if (node.type === tyyppi && node.id === id) {
    return node;
  }
  for (const lapsi of node.children || []) {
    const loytynyt = etsiSolmu(lapsi, tyyppi, id);
    if (loytynyt) {
      return loytynyt;
    }
  }
  return null;
};

const tekstikappaleetRekursiivisesti = (node: any, taso: number): TekstikappaleValinta[] => {
  return _.flatMap(_.filter(node?.children, { type: 'tpo_tekstikappale' }), lapsi => [
    { id: lapsi.id, nimi: lapsi.label, taso },
    ...tekstikappaleetRekursiivisesti(lapsi, taso + 1),
  ]);
};

const tekstikappaleet = computed(() => {
  const taiteenala = etsiSolmu(props.opetussuunnitelmaStore.navigation.value, 'taiteenala', _.toNumber(props.taiteenalaId));
  return tekstikappaleetRekursiivisesti(taiteenala, 0);
});

const showModal = () => {
  tekstikappalelisaysModal.value?.show();
};

const save = async () => {
  tallentaa.value = true;
  try {
    const uusi = (await Taiteenperusopetus.addTpoTekstikappale(
      props.opetussuunnitelmaStore.opetussuunnitelma.value!.id!,
      _.toNumber(props.taiteenalaId),
      { tekstiKappale: { nimi: otsikko.value } } as any,
      valittuTekstikappale.value?.id,
    )).data;
    tekstikappalelisaysModal.value?.hide();
    clear();
    await props.opetussuunnitelmaStore.initNavigation();
    await router.push({
      name: 'tpotekstikappale',
      params: {
        taiteenalaId: _.toString(props.taiteenalaId),
        tekstikappaleId: _.toString(uusi.id),
      },
    });
  }
  finally {
    tallentaa.value = false;
  }
};

const clear = () => {
  otsikko.value = {};
  valittuTekstikappale.value = null;
};

const tyhjennaValinta = () => {
  valittuTekstikappale.value = null;
};
</script>

<style scoped lang="scss">

.ep-tpo-tekstikappale-lisays, .ep-tpo-tekstikappale-lisays :deep(button) {
  margin: 0;
  padding: 0;
}
</style>
