<template>
  <div class="hallintapaneeli">
    <template v-if="!isPohja">
      <div
        v-if="pohjaOpetussuunnitelmaJostaPuuttuviaTeksteja === null"
        class="flex justify-center"
      >
        {{ $t('tarkistetaan-pohjan-tekstimuutokset') }}
        <EpSpinner />
      </div>

      <div
        v-if="perusteArkistoitu"
        class="info-box arkistoitu-box"
      >
        <h2>{{ $t('opetussuunnitelman-peruste-arkistoitu') }}</h2>
        <div v-html="$t('opetussuunnitelman-peruste-arkistoitu-huomioteksti')" />
      </div>

      <div
        v-if="pohjaOpetussuunnitelmaJostaPuuttuviaTeksteja && pohjaOpetussuunnitelmaJostaPuuttuviaTeksteja?.id !== ops?.pohja?.id"
        class="info-box import-box"
      >
        <h2>{{ $t('paivita-opetussuunnitelman-tekstirakenne-koulun-ops') }}</h2>
        <div v-html="$t('paivita-opetussuunnitelma-perustetekstikappaleet-pohjassa-puuttuvat-tekstit-huomioteksti', { 'pohja-nimi': $kaanna(ops?.pohja?.nimi) })" />
        <br>
        <div>{{ $t('paivita-opetussuunnitelma-perustetekstikappaleet-pohjasta-peruste-selvennys') }}</div>
        <EpExternalLink :url="perusteUrl">
          {{ $kaanna(perusteNimi) }}
        </EpExternalLink>
      </div>

      <div
        v-if="pohjaOpetussuunnitelmaJostaPuuttuviaTeksteja?.id === ops?.pohja?.id"
        v-oikeustarkastelu="oikeustarkastelu"
        class="info-box import-box"
      >
        <template v-if="pohjanaOphPohja || viimeisinPohjaTekstiSyncVirheellinen">
          <h2>{{ $t('paivita-opetussuunnitelman-tekstirakenne') }}</h2>
          <div v-html="$t('paivita-opetussuunnitelma-perustetekstikappaleet-pohjasta-huomioteksti')" />
        </template>
        <template v-else>
          <h2>{{ $t('paivita-opetussuunnitelman-tekstirakenne-koulun-ops') }}</h2>
          <div v-html="$t('paivita-opetussuunnitelma-perustetekstikappaleet-pohjasta-huomioteksti-koulun-ops')" />
        </template>
        <br>
        <div>{{ $t('paivita-opetussuunnitelma-perustetekstikappaleet-pohjasta-peruste-selvennys') }}</div>
        <EpExternalLink :url="perusteUrl">
          {{ $kaanna(perusteNimi) }}
        </EpExternalLink>

        <div class="flex justify-end">
          <div
            v-if="viimeisinPohjaTekstiSync"
            class="flex items-end mr-3 disabled-text font-size-08"
          >
            {{ $t('viimeisin-synkronisointi-pvm') }} {{ $sd(viimeisinPohjaTekstiSync) }}
          </div>
          <EpButton
            v-if="pohjanaOphPohja || viimeisinPohjaTekstiSyncVirheellinen"
            :show-spinner="syncPohja"
            @click="syncTekstitPohjasta()"
          >
            {{ $t('paivita-opetussuunnitelma') }}
          </EpButton>
        </div>
      </div>
    </template>

    <template v-if="isPohja">
      <EpSpinner v-if="pohjanPerustePaivittynyt === null" />
      <div
        v-else-if="pohjanPerustePaivittynyt"
        v-oikeustarkastelu="oikeustarkastelu"
        class="info-box sync-box"
      >
        <h2>{{ $t('paivita-pohjan-peruste-opetussuunnitelmiin') }}</h2>
        <div v-html="$t('paivita-pohjan-peruste-opetussuunnitelmiin-huomioteksti')" />

        <div class="flex justify-end">
          <div
            v-if="ops?.viimeisinSyncPvm"
            class="flex items-end mr-3 disabled-text font-size-08"
          >
            {{ $t('viimeisin-synkronisointi-pvm') }} {{ $sdt(ops?.viimeisinSyncPvm) }}
          </div>
          <EpButton
            :show-spinner="syncing"
            @click="synkronisoiPohja"
          >
            {{ $t('paivita-peruste') }}
          </EpButton>
        </div>
      </div>
    </template>

    <div
      v-if="isAipe && aipePuuttuviaSisaltoja && !isPohja"
      v-oikeustarkastelu="aipeOikeustarkastelu"
      class="info-box import-box"
    >
      <h2>{{ $t('paivita-aipe-sisalto') }}</h2>
      <div v-html="$t('paivita-aipe-sisalto-huomioteksti')" />
      <br>
      <div>{{ $t('paivita-opetussuunnitelma-perustetekstikappaleet-pohjasta-peruste-selvennys') }}</div>
      <EpExternalLink :url="perusteUrl">
        {{ $kaanna(perusteNimi) }}
      </EpExternalLink>

      <div class="d-flex justify-content-end">
        <ep-button
          :show-spinner="syncAipe"
          @click="synkronoiAipeSisalto"
        >
          {{ $t('paivita-opetussuunnitelma') }}
        </ep-button>
      </div>
    </div>

    <div
      v-if="tpoPuuttuviaSisaltoja"
      v-oikeustarkastelu="aipeOikeustarkastelu"
      class="info-box import-box"
    >
      <h2>{{ $t('paivita-tpo-sisalto') }}</h2>
      <div v-html="$t('paivita-tpo-sisalto-huomioteksti')" />
      <br>
      <div>{{ $t('paivita-opetussuunnitelma-perustetekstikappaleet-pohjasta-peruste-selvennys') }}</div>
      <EpExternalLink :url="perusteUrl">
        {{ $kaanna(perusteNimi) }}
      </EpExternalLink>

      <div class="flex justify-end">
        <EpButton
          :show-spinner="syncTpo"
          @click="synkronoiTpoSisalto"
        >
          {{ $t('paivita-opetussuunnitelma') }}
        </EpButton>
      </div>
    </div>

    <div class="m-0 grid grid-cols-1 gap-4 px-2.5 pt-2.5 lg:grid-cols-2">
      <div class="min-w-0">
        <ops-perustiedot
          :opetussuunnitelma-store="props?.opetussuunnitelmaStore"
          class="info-box"
        />
        <ops-muokkaamattomat-osiot
          :opetussuunnitelman-tekstikappale="store.sisalto"
          class="info-box"
        />
        <oppiaineet-statistiikka
          v-if="naytaOppiaineetStatistiikka"
          :opetussuunnitelma-store="props?.opetussuunnitelmaStore"
          class="info-box"
        />
      </div>
      <div class="min-w-0">
        <ops-viimeaikainen-toiminta
          :ops="ops"
          :muokkaustieto-store="props?.muokkaustietoStore"
          class="info-box"
        />
      </div>
    </div>

    <div class="m-0 grid grid-cols-1 gap-4 px-2.5 pt-2.5">
      <div class="min-w-0">
        <ops-aikataulu
          v-if="!isPohja"
          :ops="ops"
          :aikataulu-store="props?.aikatauluStore"
          class="info-box"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import _ from 'lodash';
import OpsPerustiedot from './OpsPerustiedot.vue';
import OppiaineetStatistiikka from './OppiaineetStatistiikka.vue';
import OpsMuokkaamattomatOsiot from './OpsMuokkaamattomatOsiot.vue';
import OpsViimeaikainenToiminta from './OpsViimeaikainenToiminta.vue';
import OpsAikataulu from './OpsAikataulu.vue';
import EpButton from '@shared/components/EpButton/EpButton.vue';
import EpSpinner from '@shared/components/EpSpinner/EpSpinner.vue';
import EpExternalLink from '@shared/components/EpExternalLink/EpExternalLink.vue';
import { MuokkaustietoStore } from '@/stores/muokkaustieto';
import { AikatauluStore } from '@/stores/aikataulu';
import { OpetussuunnitelmaStore } from '@/stores/opetussuunnitelma';
import { createLogger } from '@shared/utils/logger';
import { KoulutustyyppiToteutus } from '@shared/tyypit';
import { Kielet } from '@shared/stores/kieli';
import { buildKatseluUrl } from '@shared/utils/esikatselu';
import { koulutustyyppiTheme } from '@shared/utils/perusteet';
import { MuokkaustietoKayttajallaDtoTapahtumaEnum } from '@shared/api/ylops';
import { $success, $fail, $t } from '@shared/utils/globals';

const props = defineProps<{
  muokkaustietoStore: MuokkaustietoStore;
  aikatauluStore: AikatauluStore;
  opetussuunnitelmaStore: OpetussuunnitelmaStore;
}>();

const store = computed(() => props.opetussuunnitelmaStore);
const ops = computed(() => props.opetussuunnitelmaStore.opetussuunnitelma.value);
const isPohja = computed(() => props.opetussuunnitelmaStore.opetussuunnitelma.value?.tyyppi as string === 'pohja');

const importing = ref(false);
const syncing = ref(false);
const syncPohja = ref(false);
const syncAipe = ref(false);
const syncTpo = ref(false);

const perustepaivitys = computed(() => {
  return ops.value?.perusteDataTuontiPvm;
});

const syncTekstitPohjasta = async () => {
  syncPohja.value = true;
  try {
    await store.value.syncTekstitPohjasta();
    await props?.muokkaustietoStore.init(props?.opetussuunnitelmaStore.opsId.value);
    await store.value.init(props?.opetussuunnitelmaStore.opsId.value);
    $success($t('muutokset-paivitetty-opetussuunnitelmaan') as string);
  }
  catch (e) {
    $fail($t('muutokset-paivitetty-opetussuunnitelmaan-virhe') as string);
    createLogger('RouteYleisnakyma').error(e);
  }
  syncPohja.value = false;
};

const synkronisoiPohja = async () => {
  syncing.value = true;
  try {
    await store.value.synkronisoiPohja();
    $success($t('muutokset-paivitetty-opetussuunnitelmiin') as string);
    await store.value.init(props?.opetussuunnitelmaStore.opsId.value);
  }
  catch (e) {
    $fail($t('muutokset-paivitetty-opetussuunnitelmiin-virhe') as string);
    createLogger('RouteYleisnakyma').error(e);
  }
  syncing.value = false;
};

const synkronoiAipeSisalto = async () => {
  syncAipe.value = true;
  try {
    await store.value.lisaaPuuttuvatAipeSisallot();
    await props?.muokkaustietoStore.init(props?.opetussuunnitelmaStore.opsId.value);
    await store.value.init(props?.opetussuunnitelmaStore.opsId.value);
    $success($t('muutokset-paivitetty-opetussuunnitelmaan') as string);
  }
  catch (e) {
    $fail($t('muutokset-paivitetty-opetussuunnitelmaan-virhe') as string);
  }
  syncAipe.value = false;
};

const synkronoiTpoSisalto = async () => {
  syncTpo.value = true;
  try {
    await store.value.lisaaPuuttuvatTpoSisallot();
    await props?.muokkaustietoStore.init(props?.opetussuunnitelmaStore.opsId.value);
    await store.value.init(props?.opetussuunnitelmaStore.opsId.value);
    $success($t('muutokset-paivitetty-opetussuunnitelmaan') as string);
  }
  catch (e) {
    $fail($t('muutokset-paivitetty-opetussuunnitelmaan-virhe') as string);
  }
  syncTpo.value = false;
};

const naytaOppiaineetStatistiikka = computed(() => {
  return !_.includes([KoulutustyyppiToteutus.yksinkertainen, KoulutustyyppiToteutus.tpo2026], ops.value?.toteutus as any);
});

const pohjaOpetussuunnitelmaJostaPuuttuviaTeksteja = computed(() => {
  return store.value.pohjaOpetussuunnitelmaJostaPuuttuviaTeksteja.value;
});

const viimeisinPohjaTekstiSync = computed(() => {
  return store.value.viimeisinPohjaTekstiSync?.value?.luotu || ops.value?.perusteDataTuontiPvm || ops.value?.luotu;
});

const pohjanPerustePaivittynyt = computed(() => {
  return store.value.pohjanPerustePaivittynyt.value;
});

const aipePuuttuviaSisaltoja = computed(() => {
  return store.value.aipePuuttuviaSisaltoja.value;
});

const tpoPuuttuviaSisaltoja = computed(() => {
  return store.value.tpoPuuttuviaSisaltoja.value;
});

const isAipe = computed(() => {
  return (ops.value?.toteutus as any) === KoulutustyyppiToteutus.aipe;
});

const isLops2019 = computed(() => {
  return ((ops.value?.toteutus as any) === KoulutustyyppiToteutus.lops2019);
});

const oikeustarkastelu = computed(() => {
  return { oikeus: 'hallinta', kohde: isPohja.value ? 'pohja' : 'opetussuunnitelma' };
});

const aipeOikeustarkastelu = computed(() => {
  return { oikeus: 'muokkaus', kohde: isPohja.value ? 'pohja' : 'opetussuunnitelma' };
});

const perusteId = computed(() => {
  return ops.value?.perusteenId;
});

const perusteUrl = computed(() => {
  return buildKatseluUrl(Kielet.getSisaltoKieli.value, `/${koulutustyyppiTheme(ops.value!.koulutustyyppi!)}/${perusteId.value}/muutoshistoria?noscroll`);
});

const perusteNimi = computed(() => {
  return store.value.peruste?.value?.nimi;
});

const pohjanaOphPohja = computed(() => {
  return _.toLower(ops.value?.pohja?.tyyppi) === 'pohja';
});

const viimeisinPohjaTekstiSyncVirheellinen = computed(() => {
  return store.value.viimeisinPohjaTekstiSync?.value?.tapahtuma === _.toLower(MuokkaustietoKayttajallaDtoTapahtumaEnum.VIRHE)
    || (store.value.pohjaOpetussuunnitelmaViimeisinPohjaTekstiSync?.value !== null && aikaMyohemminKuin(store.value.pohjaOpetussuunnitelmaViimeisinPohjaTekstiSync?.value?.luotu as any, 4));
});

const aikaMyohemminKuin = (timeInMillis: number, tuntia: number) => {
  return timeInMillis < new Date().getTime() - tuntia * 60 * 60 * 1000;
};

const perusteArkistoitu = computed(() => {
  return store.value.perusteArkistoitu.value;
});
</script>

<style scoped lang="scss">
@import "@shared/styles/_variables.scss";

  .hallintapaneeli {

    height: 100%;
    background-color: $gray-lighten-5;
    padding: 10px;

    .info-box {
      margin-bottom: 10px;
      padding:20px;
      background-color: #fff;
      border-radius: 0.5rem;
      box-shadow: 1px 1px 5px 0px rgba(0,26,88,0.1);
      min-width: 370px;

      &.sync-box {
        margin-left: 10px;
      }

      &.import-box {
        margin-left: 10px;
        background-color: $blue-lighten-4;
      }

      &.arkistoitu-box {
        margin-left: 10px;
        background-color: $red-lighten-1;
      }
    }

  }

</style>
