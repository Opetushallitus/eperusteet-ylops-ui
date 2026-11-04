import { NavigationNodeDto } from '@shared/tyypit';
import { Location } from 'vue-router/types/router';
import * as _ from 'lodash';
import { ILinkkiHandler } from '@shared/components/EpContent/LinkkiHandler';

const ignoredRouteNames = [];

export function routeToNode(route: Location): NavigationNodeDto | null {
  if (!route || _.includes(ignoredRouteNames, route.name)) {
    return null;
  }

  switch (route.name) {
  case 'yleisnakyma':
    return {
      type: 'root',
    };
  case 'tekstikappale':
    return {
      type: 'viite',
      id: Number(route.params!.osaId!),
    };
  case 'opintojakso':
    return {
      type: 'opintojakso',
      id: Number(route.params!.opintojaksoId!),
    };
  case 'oppiaineet':
    return {
      type: 'oppiaineet',
    };
  case 'oppiaine':
    return {
      type: 'oppiaine',
      id: Number(route.params!.oppiaineId!),
    };
  case 'paikallinenOppiaine':
    return {
      type: 'poppiaine',
      id: Number(route.params!.paikallinenOppiaineId!),
    };
  case 'moduuli':
    return {
      type: 'moduuli',
      id: Number(route.params!.moduuliId!),
      meta: {
        oppiaine: Number(route.params!.oppiaineId),
      } as any,
    };
  case 'vuosiluokkakokonaisuus':
    return {
      type: 'vuosiluokkakokonaisuus',
      id: Number(route.params!.vlkId!),
    };
  case 'perusopetusvalinnaiset':
    return {
      type: 'valinnaisetoppiaineet',
      meta: {
        vlkId: Number(route.params!.vlkId),
      } as any,
    };
  case 'koosteinen-oppiaine':
  case 'perusopetusoppiaine':
    return {
      type: 'perusopetusoppiaine',
      id: Number(route.params!.oppiaineId!),
      meta: {
        vlkId: Number(route.params!.vlkId),
      } as any,
    };
  case 'perusopetuspaikallinenoppiaine':
    return {
      type: 'perusopetuspaikallinenoppiaine',
      id: Number(route.params!.oppiaineId!),
      meta: {
        vlkId: Number(route.params!.vlkId),
      } as any,
    };
  case 'perusopetusoppiainevuosiluokka':
    return {
      type: 'oppiaineenvuosiluokka',
      meta: {
        vlkId: Number(route.params!.vlkId),
        vlId: Number(route.params!.vlId),
        oppiaineId: Number(route.params!.oppiaineId),
      } as any,
    };
  case 'perusopetuspaikallinenoppiainevuosiluokka':
    return {
      type: 'paikallinenoppiainevuosiluokka',
      meta: {
        vlkId: Number(route.params!.vlkId),
        vlId: Number(route.params!.vuosiluokkaId),
        oppiaineId: Number(route.params!.oppiaineId),
      } as any,
    };
  case 'aipevaihe':
    return {
      type: 'aipevaihe',
      id: Number(route.params!.vaiheId!),
    };
  case 'aipeoppiaine':
    return {
      type: 'aipeoppiaine',
      id: Number(route.params!.oppiaineId!),
      meta: {
        vaiheId: Number(route.params!.vaiheId),
      } as any,
    };
  case 'aipekurssi':
    return {
      type: 'aipekurssi',
      id: Number(route.params!.kurssiId!),
      meta: {
        vaiheId: Number(route.params!.vaiheId),
        oppiaineId: Number(route.params!.oppiaineId),
      } as any,
    };
  case 'taiteenala':
    return {
      type: 'taiteenala',
      id: Number(route.params!.taiteenalaId!),
    };
  case 'tpotekstikappale':
    return {
      type: 'tpo_tekstikappale',
      id: Number(route.params!.tekstikappaleId!),
      meta: {
        taiteenalaId: Number(route.params!.taiteenalaId),
      } as any,
    };
  case 'taiteenalanvaihe':
    return {
      type: 'taiteenalanvaihe',
      id: Number(route.params!.vaiheId!),
      meta: {
        taiteenalaId: Number(route.params!.taiteenalaId),
      } as any,
    };
  case 'taiteenopintokokonaisuus':
    if (route.params!.opintokokonaisuusId === 'uusi') {
      return {
        type: 'taiteenalanvaihe',
        id: Number(route.params!.vaiheId!),
        meta: {
          taiteenalaId: Number(route.params!.taiteenalaId),
        } as any,
      };
    }
    return {
      type: 'taiteenopintokokonaisuus',
      id: Number(route.params!.opintokokonaisuusId!),
      meta: {
        taiteenalaId: Number(route.params!.taiteenalaId),
        vaiheId: Number(route.params!.vaiheId),
      } as any,
    };
  default:
    console.error('Unknown route', route.name);
    break;
  }

  return null;
}

export function nodeToRoute(node: NavigationNodeDto): Location | null {
  if (!node) {
    return null;
  }

  switch (node.type) {
  case 'tiedot':
    return {
      name: 'opsTiedot',
    };
  case 'viite':
    return {
      name: 'tekstikappale',
      params: {
        osaId: _.toString(node.id),
      },
    };
  case 'oppiaineet':
    return {
      name: 'oppiaineet',
    };
  case 'opintojakso':
    return {
      name: 'opintojakso',
      params: {
        opintojaksoId: _.toString(node.id),
      },
    };
  case 'oppiaine':
    return {
      name: 'oppiaine',
      params: {
        oppiaineId: _.toString(node.id),
      },
    };
  case 'poppiaine':
    return {
      name: 'paikallinenOppiaine',
      params: {
        paikallinenOppiaineId: _.toString(node.id),
      },
    };
  case 'moduuli':
    return {
      name: 'moduuli',
      params: {
        moduuliId: _.toString(node.id),
        oppiaineId: _.toString(node.meta?.oppiaine),
      },
    };
  case 'vuosiluokkakokonaisuus':
    return {
      name: 'vuosiluokkakokonaisuus',
      params: {
        vlkId: _.toString(node.id),
      },
    };
  case 'valinnaisetoppiaineet':
    return {
      name: 'perusopetusvalinnaiset',
      params: {
        vlkId: _.toString(node.meta?.vlkId),
      },
    };
  case 'perusopetusoppiaine':
    return {
      name: _.get(node, 'meta.paikallinen') as any === true ? 'perusopetuspaikallinenoppiaine' : 'perusopetusoppiaine',
      params: {
        oppiaineId: _.toString(node.id),
        vlkId: _.toString(node.meta?.vlkId),
      },
    };
  case 'perusopetuspaikallinenoppiaine':
    return {
      name: 'perusopetuspaikallinenoppiaine',
      params: {
        vlkId: _.toString(node.meta?.vlkId),
        oppiaineId: _.toString(node.id),
      },
    };
  case 'oppiaineenvuosiluokka':
    return {
      name: 'perusopetusoppiainevuosiluokka',
      params: {
        vlkId: _.toString(node.meta?.vlkId),
        vlId: _.toString(node.meta?.vuosiluokkaId),
        oppiaineId: _.toString(node.meta?.oppiaineId),
      },
    };
  case 'paikallinenoppiainevuosiluokka':
    return {
      name: 'perusopetuspaikallinenoppiainevuosiluokka',
      params: {
        vlkId: _.toString(node.meta?.vlkId),
        vuosiluokkaId: _.toString(node.meta?.vuosiluokkaId),
        oppiaineId: _.toString(node.meta?.oppiaineId),
      },
    };
  case 'aipevaihe':
    return {
      name: 'aipevaihe',
      params: {
        vaiheId: _.toString(node.id),
      },
    };
  case 'aipeoppiaine':
  case 'aipeoppimaara':
    return {
      name: 'aipeoppiaine',
      params: {
        vaiheId: _.toString(node.meta?.vaiheId),
        oppiaineId: _.toString(node.id),
      },
    };
  case 'aipekurssi':
    return {
      name: 'aipekurssi',
      params: {
        vaiheId: _.toString(node.meta?.vaiheId),
        oppiaineId: _.toString(node.meta?.oppiaineId),
        kurssiId: _.toString(node.id),
      },
    };
  case 'taiteenala':
    return {
      name: 'taiteenala',
      params: {
        taiteenalaId: _.toString(node.id),
      },
    };
  case 'tpo_tekstikappale':
    return {
      name: 'tpotekstikappale',
      params: {
        taiteenalaId: _.toString(node.meta?.taiteenalaId),
        tekstikappaleId: _.toString(node.id),
      },
    };
  case 'taiteenalanvaihe':
    return {
      name: 'taiteenalanvaihe',
      params: {
        taiteenalaId: _.toString(node.meta?.taiteenalaId),
        vaiheId: _.toString(node.id),
      },
    };
  case 'taiteenopintokokonaisuus':
    return {
      name: 'taiteenopintokokonaisuus',
      params: {
        taiteenalaId: _.toString(node.meta?.taiteenalaId),
        vaiheId: _.toString(node.meta?.vaiheId),
        opintokokonaisuusId: _.toString(node.id),
      },
    };
  default:
    console.error('Unknown node', node.type);
    break;
  }
  return null;
};

export class LinkkiHandler implements ILinkkiHandler {
  nodeToRoute(node: NavigationNodeDto): Location | null {
    return nodeToRoute(node);
  }
}
