import { InvitationCoverConfig } from '../../features/envelope-intro/envelope-intro.config';

export interface WeddingSectionToggles {
  readonly weddingMessage: boolean;
  readonly saveTheDate: boolean;
  readonly countdown: boolean;
  readonly timeline: boolean;
  readonly venue: boolean;
  readonly dressCode: boolean;
  readonly loveStory: boolean;
  readonly rsvp: boolean;
  readonly closing: boolean;
}

export interface WeddingCoupleConfig {
  readonly partnerOne: string;
  readonly partnerTwo: string;
  readonly ampersand: string;
  readonly initials: string;
}

export interface WeddingEventConfig {
  /** ISO-8601 timestamp with explicit UTC offset so calculations are deterministic across guest locales. */
  readonly isoStart: string;
  readonly durationHours: number;
  readonly timezone: string;
  readonly timezoneLabel: string;
  readonly dateDisplay: string;
  readonly fullDateDisplay: string;
  readonly timeDisplay: string;
  readonly calendarTitle: string;
  readonly calendarDescription: string;
}

export interface WeddingMessageConfig {
  readonly eyebrow: string;
  readonly familyLine: string;
  readonly invitationText: string;
  readonly blessingNote?: string;
}

export interface SaveTheDateConfig {
  readonly eyebrow: string;
  readonly heading: string;
  readonly addToCalendarLabel: string;
  readonly downloadedLabel: string;
  /** 0 = Sunday, 1 = Monday */
  readonly weekStartsOn: 0 | 1;
}

export interface CountdownConfig {
  readonly eyebrow: string;
  readonly heading: string;
  readonly completedTitle: string;
  readonly completedMessage: string;
  readonly unitLabels: {
    readonly days: string;
    readonly hours: string;
    readonly minutes: string;
    readonly seconds: string;
  };
}

export type TimelineIconKey =
  | 'arrival'
  | 'ceremony'
  | 'dinner'
  | 'dance'
  | 'celebration';

export interface WeddingTimelineEvent {
  readonly id: string;
  readonly time: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly icon: TimelineIconKey;
}

export interface WeddingTimelineConfig {
  readonly eyebrow: string;
  readonly heading: string;
  readonly events: readonly WeddingTimelineEvent[];
}

export interface WeddingVenueConfig {
  readonly eyebrow: string;
  readonly heading: string;
  readonly isDemoVenue: boolean;
  readonly demoLabel: string;
  readonly name: string;
  readonly addressLines: readonly string[];
  readonly timeLabel: string;
  readonly timeValue: string;
  /** Set to a verified Google Maps URL when publishing a live invitation; keep null in demo mode. */
  readonly mapsUrl: string | null;
  readonly mapsButtonLabel: string;
  readonly mapsUnavailableLabel: string;
  /** Optional real photograph of the actual venue; hidden when null. */
  readonly venuePhotoUrl: string | null;
  readonly venuePhotoAlt: string;
  readonly scenicArtworkCaption: string;
}

export interface DressCodeSwatch {
  readonly name: string;
  readonly hex: string;
  readonly note?: string;
}

export interface DressCodeConfig {
  readonly eyebrow: string;
  readonly heading: string;
  readonly attireTitle: string;
  readonly description: string;
  readonly paletteLabel: string;
  readonly swatches: readonly DressCodeSwatch[];
}

export interface LoveStoryPhoto {
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
}

export interface LoveStoryMilestone {
  readonly id: string;
  readonly date: string;
  readonly title: string;
  readonly description: string;
}

export interface LoveStoryConfig {
  readonly eyebrow: string;
  readonly heading: string;
  readonly quote: string;
  readonly message: string;
  readonly photos: readonly LoveStoryPhoto[];
  readonly milestones: readonly LoveStoryMilestone[];
}

export interface RsvpConfig {
  readonly eyebrow: string;
  readonly heading: string;
  readonly invitationMessage: string;
  readonly revealCtaLabel: string;
  readonly deadlineNote: string;
  readonly maxGuests: number;
  readonly mode: 'demo' | 'endpoint';
  readonly endpointUrl: string | null;
  readonly demoNotice: string;
  readonly submitLabel: string;
  readonly submittingLabel: string;
  readonly attendingSuccessTitle: string;
  readonly attendingSuccessMessage: string;
  readonly declinedSuccessTitle: string;
  readonly declinedSuccessMessage: string;
  readonly errorMessage: string;
}

export interface ClosingConfig {
  readonly message: string;
  readonly signOff: string;
  readonly replayLabel: string;
  readonly showReplayButton: boolean;
}

export interface MusicConfig {
  readonly enabled: boolean;
  /** Optional local legally licensed MP3/OGG path (e.g. 'assets/audio/wedding-prelude.mp3'). */
  readonly src: string | null;
  /** Built-in romantic Piano & Cello instrumental prelude used when enabled without an external file. */
  readonly builtInPrelude?: 'canon-romance' | null;
  readonly trackTitle: string;
}

export interface BrandConfig {
  readonly name: string;
  readonly collection: string;
  readonly footerTagline: string;
  readonly showFooterBrand: boolean;
}

export interface StationeryAssetPaths {
  readonly ivoryPaper: string;
  readonly blushPaperTexture: string;
  readonly lakesidePanorama: string;
  readonly romanticArch: string;
  readonly openPeony: string;
  readonly pinkRose: string;
  readonly petalOne: string;
  readonly petalThree: string;
  readonly goldOrnament: string;
  readonly burgundyMonogramSeal: string;
  readonly champagneBotanicalSeal: string;
}

export interface WeddingInvitationConfig {
  readonly brand: BrandConfig;
  readonly couple: WeddingCoupleConfig;
  readonly cover: {
    readonly eyebrow: string;
    readonly tapHint: string;
    readonly scrollHint: string;
  };
  readonly event: WeddingEventConfig;
  readonly sections: WeddingSectionToggles;
  readonly weddingMessage: WeddingMessageConfig;
  readonly saveTheDate: SaveTheDateConfig;
  readonly countdown: CountdownConfig;
  readonly timeline: WeddingTimelineConfig;
  readonly venue: WeddingVenueConfig;
  readonly dressCode: DressCodeConfig;
  readonly loveStory: LoveStoryConfig;
  readonly rsvp: RsvpConfig;
  readonly closing: ClosingConfig;
  readonly music: MusicConfig;
  readonly assets: StationeryAssetPaths;
}

const V1_ASSETS = 'assets/dawa_blush_romance';
const V2_ASSETS = 'assets/dawa_blush_romance_v2';

export const STATIONERY_ASSETS: StationeryAssetPaths = {
  ivoryPaper: `${V2_ASSETS}/backgrounds/ivory-paper.webp`,
  blushPaperTexture: `${V2_ASSETS}/backgrounds/paper-texture.webp`,
  lakesidePanorama: `${V1_ASSETS}/backgrounds/lakeside-panorama.webp`,
  romanticArch: `${V1_ASSETS}/backgrounds/romantic-arch.webp`,
  openPeony: `${V1_ASSETS}/florals/open-peony.png`,
  pinkRose: `${V1_ASSETS}/florals/pink-rose.png`,
  petalOne: `${V1_ASSETS}/florals/petal-01.png`,
  petalThree: `${V1_ASSETS}/florals/petal-03.png`,
  goldOrnament: `${V2_ASSETS}/decorations/gold-ornament.svg`,
  burgundyMonogramSeal: `${V2_ASSETS}/seals/burgundy-monogram.png`,
  champagneBotanicalSeal: `${V1_ASSETS}/seals/champagne-botanical.png`,
} as const;

export const DEFAULT_WEDDING_INVITATION_CONFIG: WeddingInvitationConfig = {
  brand: {
    name: 'DAWA',
    collection: 'Blush Romance',
    footerTagline: 'Bespoke Digital Wedding Stationery',
    showFooterBrand: true,
  },
  couple: {
    partnerOne: 'Malak',
    partnerTwo: 'Ahmed',
    ampersand: '&',
    initials: 'MA',
  },
  cover: {
    eyebrow: 'THE WEDDING OF',
    tapHint: 'Tap seal to open',
    scrollHint: 'Scroll to continue',
  },
  event: {
    isoStart: '2027-06-18T17:00:00+02:00',
    durationHours: 6,
    timezone: 'Africa/Cairo',
    timezoneLabel: 'Cairo Time (GMT+2)',
    dateDisplay: '18 June 2027',
    fullDateDisplay: 'Friday, 18 June 2027',
    timeDisplay: '5:00 PM',
    calendarTitle: 'Wedding of Malak & Ahmed',
    calendarDescription:
      'Together with their families, Malak & Ahmed joyfully invite you to celebrate their wedding.',
  },
  sections: {
    weddingMessage: true,
    saveTheDate: true,
    countdown: true,
    timeline: true,
    venue: true,
    dressCode: true,
    loveStory: true,
    rsvp: true,
    closing: true,
  },
  weddingMessage: {
    eyebrow: 'A JOYFUL INVITATION',
    familyLine: 'Together with their families',
    invitationText:
      'Joyfully invite you to celebrate their wedding and share in the beginning of their forever.',
    blessingNote: 'Your presence is the greatest gift we could ask for on this cherished evening.',
  },
  saveTheDate: {
    eyebrow: 'MARK THE OCCASION',
    heading: 'Save the Date',
    addToCalendarLabel: 'Add to Calendar',
    downloadedLabel: 'Calendar File Saved',
    weekStartsOn: 0,
  },
  countdown: {
    eyebrow: 'COUNTING THE MOMENTS',
    heading: 'Until Our Forever Begins',
    completedTitle: 'Our Forever Has Begun',
    completedMessage:
      'Thank you for sharing in the warmth, joy, and celebration of our wedding day.',
    unitLabels: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
  },
  timeline: {
    eyebrow: 'ORDER OF THE EVENING',
    heading: 'The Celebration',
    events: [
      {
        id: 'arrival',
        time: '05:00 PM',
        title: 'Guest Arrival',
        subtitle: 'Welcome refreshments on the terrace',
        icon: 'arrival',
      },
      {
        id: 'ceremony',
        time: '06:00 PM',
        title: 'Wedding Ceremony',
        subtitle: 'Exchanging of vows & blessings',
        icon: 'ceremony',
      },
      {
        id: 'dinner',
        time: '07:00 PM',
        title: 'Dinner & Reception',
        subtitle: 'Candlelit evening dining',
        icon: 'dinner',
      },
      {
        id: 'dance',
        time: '09:00 PM',
        title: 'First Dance',
        subtitle: 'A quiet waltz beneath the lights',
        icon: 'dance',
      },
      {
        id: 'celebration',
        time: '10:00 PM',
        title: 'Celebration & Music',
        subtitle: 'Dancing late into the evening',
        icon: 'celebration',
      },
    ],
  },
  venue: {
    eyebrow: 'THE SETTING',
    heading: 'Where We Say I Do',
    isDemoVenue: true,
    demoLabel: 'Sample Venue Listing',
    name: 'Villa Aurelia Garden Pavilion',
    addressLines: ['Demo Venue Address · Private Estate Gardens', 'Cairo, Egypt'],
    timeLabel: 'Doors Open',
    timeValue: 'Friday, 18 June 2027 · 5:00 PM',
    mapsUrl: null,
    mapsButtonLabel: 'Open in Google Maps',
    mapsUnavailableLabel: 'Map link will appear once venue coordinates are configured',
    venuePhotoUrl: null,
    venuePhotoAlt: 'Wedding venue photograph',
    scenicArtworkCaption: 'Stationery watercolor illustration',
  },
  dressCode: {
    eyebrow: 'EVENING ATTIRE',
    heading: 'Dress to Celebrate',
    attireTitle: 'Elegant Formal Attire',
    description:
      'We kindly encourage floor-length gowns, tailored evening suits, and timeless silhouettes inspired by our romantic evening palette.',
    paletteLabel: 'Suggested Color Palette',
    swatches: [
      { name: 'Dusty Rose', hex: '#C99A9D' },
      { name: 'Champagne', hex: '#DCC29D' },
      { name: 'Sage Green', hex: '#A3AD94' },
      { name: 'Burgundy', hex: '#702536' },
    ],
  },
  loveStory: {
    eyebrow: 'TWO HEARTS, ONE CHAPTER',
    heading: 'Every Love Has a Story',
    quote: '“Whatever our souls are made of, his and hers are the same.”',
    message:
      'From quiet everyday moments to the promise of a lifetime together, we are deeply grateful to gather the people we love most as we begin our next chapter.',
    photos: [],
    milestones: [],
  },
  rsvp: {
    eyebrow: 'THE FAVOUR OF A REPLY',
    heading: 'Kindly Reply',
    invitationMessage:
      'We would be truly honored to celebrate with you. Please share your attendance so we may prepare a seat at our table.',
    revealCtaLabel: 'Confirm Your Attendance',
    deadlineNote: 'Kindly respond by 15 May 2027',
    maxGuests: 6,
    mode: 'demo',
    endpointUrl: null,
    demoNotice:
      'Interactive template preview — responses are validated locally and are not sent to the couple until connected to an RSVP service.',
    submitLabel: 'Send Reply',
    submittingLabel: 'Preparing Reply…',
    attendingSuccessTitle: 'Demo Reply Recorded',
    attendingSuccessMessage:
      'Thank you for previewing the RSVP experience. In a live invitation, your joyful confirmation would now be delivered to the couple.',
    declinedSuccessTitle: 'Demo Reply Recorded',
    declinedSuccessMessage:
      'Thank you for previewing the RSVP experience. In a live invitation, your warm wishes would now be delivered to the couple.',
    errorMessage:
      'We could not submit your reply right now. Your details have been kept below — please try again.',
  },
  closing: {
    message: 'We cannot wait to celebrate with you.',
    signOff: 'With Love,',
    replayLabel: 'Replay Invitation',
    showReplayButton: true,
  },
  music: {
    enabled: true,
    src: 'assets/audio/wedding-music.mp3',
    builtInPrelude: null,
    trackTitle: 'Wedding Invitation Music',
  },
  assets: STATIONERY_ASSETS,
};

export function toInvitationCoverConfig(
  config: WeddingInvitationConfig,
): InvitationCoverConfig {
  return {
    brand: config.brand.name,
    collection: config.brand.collection,
    eyebrow: config.cover.eyebrow,
    partnerOne: config.couple.partnerOne,
    partnerTwo: config.couple.partnerTwo,
    ampersand: config.couple.ampersand,
    initials: config.couple.initials,
    dateDisplay: config.event.dateDisplay,
    tapHint: config.cover.tapHint,
    scrollHint: config.cover.scrollHint,
  };
}
