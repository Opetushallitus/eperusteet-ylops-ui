import { computed } from 'vue';
import { Router } from 'vue-router';
import _ from 'lodash';
import { IEditoitava, EditoitavaFeatures } from '@shared/components/EpEditointi/EditointiStore';
import { Revision } from '@shared/tyypit';
import { Taiteenperusopetus, TpoTekstikappaleDto } from '@shared/api/ylops';
import { OpetussuunnitelmaStore } from '@/stores/opetussuunnitelma';

/**
 * Taiteenalan alla olevan perusteen tekstikappaleen paikallinen tarkennus.
 */
export class TpoTekstikappaleStore implements IEditoitava {
  constructor(
    private readonly opsId: number,
    private readonly tekstikappaleId: number,
    private readonly opsStore: OpetussuunnitelmaStore,
    private readonly router: Router,
    public versionumero?: number,
  ) {
  }

  async editAfterLoad() {
    return false;
  }

  async load() {
    const tekstikappale = (await Taiteenperusopetus.getTpoTekstikappale(this.opsId, this.tekstikappaleId)).data;
    if (this.versionumero) {
      const revisions = (await Taiteenperusopetus.getTpoTekstikappaleVersiot(this.opsId, this.tekstikappaleId)).data;
      const rev = revisions[revisions.length - this.versionumero];
      if (rev) {
        tekstikappale.tekstiKappale = (await Taiteenperusopetus
          .getTpoTekstikappaleVersio(this.opsId, this.tekstikappaleId, rev.numero as number)).data;
      }
    }
    return {
      ...tekstikappale,
      alkuperaiset: _.filter(tekstikappale.alkuperaiset, 'teksti'),
    };
  }

  async save(data: TpoTekstikappaleDto) {
    const saved = (await Taiteenperusopetus.updateTpoTekstikappale(this.opsId, this.tekstikappaleId, data)).data;
    await this.opsStore.initNavigation();
    return saved;
  }

  async remove(data: TpoTekstikappaleDto) {
    await Taiteenperusopetus.removeTpoTekstikappale(this.opsId, this.tekstikappaleId);
    await this.opsStore.initNavigation();
    await this.router.push({
      name: 'taiteenala',
      params: { taiteenalaId: _.toString(data.taiteenalaId) },
    });
  }

  async revisions() {
    return (await Taiteenperusopetus.getTpoTekstikappaleVersiot(this.opsId, this.tekstikappaleId)).data as Revision[];
  }

  async restore(rev: number) {
    await Taiteenperusopetus.palautaTpoTekstikappaleVersio(this.opsId, this.tekstikappaleId, rev);
  }

  public features(data: TpoTekstikappaleDto) {
    return computed(() => ({
      editable: true,
      hideable: false,
      // Vain perusteesta poistetun tekstikappaleen voi poistaa
      removable: !!data?.perusteestaPoistettu,
    } as EditoitavaFeatures));
  }
}
