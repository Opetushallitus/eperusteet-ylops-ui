import { computed } from 'vue';
import { Router } from 'vue-router';
import { IEditoitava, EditoitavaFeatures } from '@shared/components/EpEditointi/EditointiStore';
import { Taiteenperusopetus, TaiteenalanVaiheDto } from '@shared/api/ylops';
import { OpetussuunnitelmaStore } from '@/stores/opetussuunnitelma';

export class TaiteenalanVaiheStore implements IEditoitava {
  constructor(
    private opsId: number,
    private vaiheId: number,
    private opsStore: OpetussuunnitelmaStore,
    private router: Router,
    private taiteenalaId: number,
  ) {
  }

  async editAfterLoad() {
    return false;
  }

  async load() {
    return (await Taiteenperusopetus.getTaiteenalanVaihe(this.opsId, this.vaiheId)).data;
  }

  async save(data: TaiteenalanVaiheDto) {
    const saved = (await Taiteenperusopetus.updateTaiteenalanVaihe(this.opsId, this.vaiheId, data)).data;
    await this.opsStore.initNavigation();
    return saved;
  }

  async remove() {
    await Taiteenperusopetus.removeTaiteenalanVaihe(this.opsId, this.vaiheId);
    await this.opsStore.initNavigation();
    await this.router.push({
      name: 'taiteenala',
      params: { taiteenalaId: String(this.taiteenalaId) },
    });
  }

  async hide(data: any) {
    data.piilotettu = true;
    await this.save(data);
  }

  async unHide(data: any) {
    data.piilotettu = false;
    await this.save(data);
  }

  public features(data: any) {
    return computed(() => ({
      editable: true,
      hideable: true,
      isHidden: !!data?.piilotettu,
      removable: !data?.perusteenVaihe,
    } as EditoitavaFeatures));
  }
}
