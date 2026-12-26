import swordIcon from '../assets/images/icon_sword_ascii_1798241634953.jpg';
import sunIcon from '../assets/images/icon_sun_hollow_ascii_1798242965249.jpg';
import shieldIcon from '../assets/images/icon_shield_sun_ascii_1798241927629.jpg';
import oakIcon from '../assets/images/icon_oak_ascii_1798241635576.jpg';
import justiceIcon from '../assets/images/icon_justice_ascii_1798241636141.jpg';
import droneIcon from '../assets/images/icon_drone_bold_ascii_1798241926674.jpg';
import hexagonIcon from '../assets/images/icon_hex6_bold_ascii_1798241927688.jpg';
import type { NodeId } from './graph';

export const WARRIOR_BG_URL = '/assets/aistudio/Morion_-_NLI__1__c2d2098c.png';

export const NODE_ICONS: Partial<Record<NodeId, string>> = {
  LC: swordIcon,
  SOC: sunIcon,
  GUARD: shieldIcon,
  CAP: oakIcon,
  LAB: justiceIcon,
  TECH: droneIcon,
  NET: hexagonIcon,
};

export const NODE_ICON_SCALE: Partial<Record<NodeId, number>> = {
  SOC: 2.9,
};
