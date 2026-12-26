import lcGoldSunCoin from '../assets/images/logo_lc_gold_sun_coin_1798289723447.jpg';
import labLogo from '../assets/images/logo_lab_araucaria_bg.jpg';
import type { NodeId } from './graph';

const SOCIETY_SPIRAL_LOGO =
  '/assets/aistudio/Emblema_Espiral_Radial_Branco__1__a8ae3c8a.png';
const GUARD_SHIELD_SPIRAL_LOGO =
  '/assets/aistudio/Emblema_Espiral_com_Escudo_Arco-_ris__1__d2b962d8.png';
const FUND_BULL_SPIRAL_LOGO =
  '/assets/aistudio/Emblema_Tribal_do_Touro_no_Redemoinho_e0e9bb50.png';
const NETWORK_SWORD_SPIRAL_LOGO =
  '/assets/aistudio/Black_Sword_Spiral_Emblem_273b54ba.png';
const EDITORIAL_ARAUCARIA_SPIRAL_LOGO =
  '/assets/aistudio/Arauc_ria_Espiral_em_Silhueta__1__853acc42.png';

export const NODE_ICONS: Partial<Record<NodeId, string>> = {
  LC: lcGoldSunCoin,
  SOC: SOCIETY_SPIRAL_LOGO,
  GUARD: GUARD_SHIELD_SPIRAL_LOGO,
  CAP: FUND_BULL_SPIRAL_LOGO,
  LAB: labLogo,
  TECH: NETWORK_SWORD_SPIRAL_LOGO,
  NET: EDITORIAL_ARAUCARIA_SPIRAL_LOGO,
};

export const FULL_BLEED_ICONS: ReadonlySet<NodeId> = new Set<NodeId>([
  'LC',
  'SOC',
  'GUARD',
  'CAP',
  'LAB',
  'TECH',
  'NET',
]);

export const NODE_ICON_SCALE: Partial<Record<NodeId, number>> = {};
