export type EnvelopeIntroState = 'idle' | 'opening' | 'revealing' | 'completed';

export interface InvitationCoverConfig {
  readonly brand: string;
  readonly collection: string;
  readonly eyebrow: string;
  readonly partnerOne: string;
  readonly partnerTwo: string;
  readonly ampersand: string;
  readonly initials: string;
  readonly dateDisplay: string;
  readonly tapHint: string;
  readonly scrollHint: string;
}

export const DEFAULT_INVITATION_CONFIG: InvitationCoverConfig = {
  brand: 'd3wa | دعوة',
  collection: 'Blush Romance',
  eyebrow: 'THE WEDDING OF',
  partnerOne: 'Malak',
  partnerTwo: 'Ahmed',
  ampersand: '&',
  initials: 'MA',
  dateDisplay: '18 June 2027',
  tapHint: 'Tap seal to open',
  scrollHint: 'Scroll to continue',
};

const ASSET_ROOT_V2 = 'assets/dawa_blush_romance_v2';
const ASSET_ROOT_V3 = 'assets/dawa_blush_romance_v3';

export const INTRO_ASSETS_V3 = {
  blushPaper: `${ASSET_ROOT_V3}/blush-cotton-paper.jpg`,
  villaLiner: `${ASSET_ROOT_V3}/villa-bougainvillea-liner.jpg`,
  linenTabletop: `${ASSET_ROOT_V3}/linen-tabletop.jpg`,
  invitationCard: `${ASSET_ROOT_V3}/invitation-card.webp`,
  waxSeal: `${ASSET_ROOT_V3}/burgundy-monogram.png`,
  petalOne: `${ASSET_ROOT_V3}/petal-01.png`,
  petalTwo: `${ASSET_ROOT_V3}/petal-03.png`,
  ivoryPaper: `${ASSET_ROOT_V2}/backgrounds/ivory-paper.webp`,
  paperTexture: `${ASSET_ROOT_V2}/backgrounds/paper-texture.webp`,
  heroBackground: `${ASSET_ROOT_V2}/backgrounds/hero-background.webp`,
  goldOrnament: `${ASSET_ROOT_V2}/decorations/gold-ornament.svg`,
} as const;

export const INTRO_ASSETS_V2 = INTRO_ASSETS_V3;
