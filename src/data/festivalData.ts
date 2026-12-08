import type {
  FeeBreakdown,
  FestivalPassConfig,
  ParticipationMode,
} from '../types/registration';

export interface FestivalStat {
  id: string;
  value: number;
  suffix: string;
  label: string;
  detail: string;
}

export interface TimelineMilestone {
  phase: string;
  title: string;
  subtitle: string;
  description: string;
}

export type EventCategory =
  | 'All'
  | 'Technical Events'
  | 'Cultural Events'
  | 'Gaming'
  | 'Coding'
  | 'Robotics'
  | 'Dance'
  | 'Music'
  | 'Art and Creativity'
  | 'Workshops';

export interface FestivalEvent {
  id: string;
  title: string;
  category: Exclude<EventCategory, 'All'>;
  shortDesc: string;
  fullDesc: string;
  date: string;
  time: string;
  venue: string;
  teamSize: string;
  participationMode: ParticipationMode;
  minTeamSize: number;
  maxTeamSize: number;
  eligibility: string;
  registrationDeadline: string;
  pricing: FeeBreakdown;
  prizePool: string;
  image: string;
  featured?: boolean;
  accent: 'gold' | 'cyan' | 'violet';
  rules: string[];
}

export interface FeaturedAttraction {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  highlightLabel: string;
  highlightValue: string;
  venue: string;
  day: string;
  image: string;
  accent: 'gold' | 'cyan' | 'violet';
}

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  category: Exclude<EventCategory, 'All'> | 'Ceremony' | 'Showcase';
  venue: string;
  highlight?: boolean;
}

export interface ScheduleDay {
  id: string;
  label: string;
  datePlaceholder: string;
  theme: string;
  items: ScheduleItem[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  image: string;
  aspect: 'tall' | 'wide' | 'square';
}

export interface SponsorTier {
  tier: string;
  subtitle: string;
  sponsors: {
    id: string;
    name: string;
    role: string;
    monogram: string;
  }[];
}

export const festivalConfig = {
  name: 'IGNITIA',
  tagline: 'WHERE PASSION MEETS INNOVATION',
  heroSubtitle: 'THE ULTIMATE COLLEGE FESTIVAL',
  heroDescription:
    'A celebration of creativity, technology, talent, innovation, and unforgettable experiences.',
  // Update these fields once official details are finalized
  eventDates: '[EVENT DATES]',
  collegeName: '[PRANVEER SINGH INSTITUTE OF TECHNOLOGY]',
  location: '[CITY, STATE — CAMPUS ARENA]',
  // Official logo path located at public/visuals/ignitia-logo.png
  logoPath: '/visuals/ignitia-logo.png',
  // Set to an external registration portal URL (e.g. 'https://unstop.com/...') to redirect directly,
  // or leave empty ('') to open the built-in interactive Registration Portal modal.
  registrationUrl: '',
  contact: {
    email: 'contact@ignitia-fest.edu',
    sponsorEmail: 'partnerships@ignitia-fest.edu',
    phone: '+91 [9874561235]',
    address: '[Bhauti Kanpur], [PRANVEER SINGH INSTITUTE OF TECHNOLOGY]',
  },
  committee: [
    { role: 'Festival Convener', name: '[CONVENER NAME]' },
    { role: 'Technical Head', name: '[TECHNICAL HEAD NAME]' },
    { role: 'Cultural Director', name: '[CULTURAL DIRECTOR NAME]' },
    { role: 'Sponsorship Lead', name: '[SPONSORSHIP LEAD NAME]' },
  ],
  socials: [
    { label: 'Instagram', href: '#contact', handle: '@ignitia.official' },
    { label: 'LinkedIn', href: '#contact', handle: 'IGNITIA Festival' },
    { label: 'YouTube', href: '#contact', handle: 'IGNITIA Live' },
    { label: 'X / Twitter', href: '#contact', handle: '@ignitia_fest' },
  ],
};

// Editable Full Festival Pass configuration — update pricing & finalized dates/venue when confirmed
export const festivalPassConfig: FestivalPassConfig = {
  id: 'ignitia-full-festival-pass',
  name: 'IGNITIA Full Festival Pass',
  passTypeLabel: 'All-Access Festival Pass (Placeholder Pricing)',
  accessPrivileges:
    'General entry to festival grounds, cultural showcases, exhibition zones, open stage nights & visitor arenas',
  description:
    'Experience the complete IGNITIA celebration — combining technical exhibitions, cultural spectacles, keynote sessions, and flagship main-stage evenings across all festival days.',
  dates: festivalConfig.eventDates,
  venue: `${festivalConfig.collegeName} — ${festivalConfig.location}`,
  registrationDeadline: '[REGISTRATION DEADLINE TBA]',
  benefits: [
    'Entry access across all [NUMBER] festival days at the campus arena',
    'General admission to Cultural Showcases, Exhibition Atriums & Open Amphitheater',
    'Priority check-in pass with digital QR preview badge (upon live backend release)',
    'Access to partner experience booths, art installations & audience zones',
  ],
  includedActivities: [
    'Opening Ceremony & Flame Lighting',
    'Cultural & Runway Gala Audience Access',
    'Design Atrium & Tech Exhibition Zones',
    'Main Stage Evening Showcases [LINEUP TBA]',
  ],
  pricing: {
    registrationFee: 499,
    additionalCharge: 25,
    additionalChargeLabel: 'Platform & Processing Fee (Demo)',
    totalPayable: 524,
    currency: 'INR',
    isPlaceholderFee: true,
  },
};

// Editable placeholder statistics — replace values with official festival metrics
export const festivalStats: FestivalStat[] = [
  {
    id: 'events',
    value: 45,
    suffix: '+',
    label: 'Events',
    detail: 'Competitions, showcases & live arenas',
  },
  {
    id: 'participants',
    value: 8000,
    suffix: '+',
    label: 'Participants',
    detail: 'Creators, engineers & performers',
  },
  {
    id: 'colleges',
    value: 120,
    suffix: '+',
    label: 'Colleges',
    detail: 'Represented nationwide',
  },
  {
    id: 'days',
    value: 3,
    suffix: '',
    label: 'Days',
    detail: 'Of non-stop immersion',
  },
];

export const aboutTimeline: TimelineMilestone[] = [
  {
    phase: '01 // GENESIS',
    title: 'The Spark of Originality',
    subtitle: 'Where campus visionaries converge',
    description:
      'Born as a student-led movement to bridge raw engineering brilliance with expressive performing arts under one luminous identity.',
  },
  {
    phase: '02 // CONVERGENCE',
    title: 'Multi-Disciplinary Arenas',
    subtitle: 'Technology meets high culture',
    description:
      'From late-night algorithmic sprints and autonomous combat robotics to choreographed stage spectacles and sonic headliners.',
  },
  {
    phase: '03 // ELEVATION',
    title: 'National-Scale Experience',
    subtitle: 'An exhibition of future talent',
    description:
      'Curated workshops, industry mentorship, and flagship arenas designed with international production standards.',
  },
  {
    phase: '04 // LEGACY',
    title: 'The IGNITIA Universe',
    subtitle: 'Three days that define a generation',
    description:
      'Every edition leaves behind new prototypes, collaborations, performances, and memories etched in metallic gold.',
  },
];

export const eventCategories: EventCategory[] = [
  'All',
  'Technical Events',
  'Cultural Events',
  'Gaming',
  'Coding',
  'Robotics',
  'Dance',
  'Music',
  'Art and Creativity',
  'Workshops',
];

export const festivalEvents: FestivalEvent[] = [
  {
    id: 'evt-hackathon',
    title: 'AETHER HACK 36',
    category: 'Coding',
    shortDesc: '36-hour flagship product & AI engineering marathon building real-world prototypes.',
    fullDesc:
      'An intensive 36-hour build sprint bringing together full-stack engineers, AI researchers, and UI/UX architects to solve live industry problem statements.',
    date: 'Day 01 – Day 02',
    time: '09:00 AM Onwards',
    venue: '[INNOVATION COMPLEX]',
    teamSize: '2–4 Members',
    participationMode: 'TEAM',
    minTeamSize: 2,
    maxTeamSize: 4,
    eligibility: 'Open to undergraduate & postgraduate students (Valid College ID)',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 400,
      additionalCharge: 20,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 420,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: '[PRIZE POOL TBA]',
    image: '/visuals/plate-coding.svg.png',
    featured: true,
    accent: 'cyan',
    rules: [
      'All code must be written during the official 36-hour sprint window.',
      'Open-source libraries and public APIs are permitted with proper attribution.',
      'Finalists present a live working prototype to the judging panel.',
    ],
  },
  {
    id: 'evt-robowars',
    title: 'TITAN ROBOWARS',
    category: 'Robotics',
    shortDesc: 'Heavyweight custom-built combat bots clash inside a reinforced polycarbonate arena.',
    fullDesc:
      'Precision engineering meets kinetic strategy. Teams pit custom-machined remote bots against one another in high-torque elimination rounds.',
    date: 'Day 02',
    time: '02:00 PM – 07:00 PM',
    venue: '[CENTRAL ARENA]',
    teamSize: '3–6 Members',
    participationMode: 'TEAM',
    minTeamSize: 3,
    maxTeamSize: 6,
    eligibility: 'Engineering & robotics student squads (Safety check mandatory)',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 600,
      additionalCharge: 30,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 630,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: '[PRIZE POOL TBA]',
    image: '/visuals/plate-robotics.svg.png',
    featured: true,
    accent: 'gold',
    rules: [
      'Strict weight class inspection prior to arena entry.',
      'Wireless communication must support fail-safe cutoff.',
      'No liquid, EMP, or entanglement weapons allowed.',
    ],
  },
  {
    id: 'evt-dance',
    title: 'SYNAPSE CHOREO',
    category: 'Dance',
    shortDesc: 'Synchronized street, contemporary, and fusion crew showcase on the main stage.',
    fullDesc:
      'Top collegiate dance crews battle through choreography precision, stage narrative, lighting synchronization, and commanding visual presence.',
    date: 'Day 02',
    time: '06:30 PM – 09:30 PM',
    venue: '[MAIN AUDITORIUM]',
    teamSize: '6–18 Members',
    participationMode: 'TEAM',
    minTeamSize: 6,
    maxTeamSize: 18,
    eligibility: 'Registered college dance crews (Valid College ID for all members)',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 800,
      additionalCharge: 40,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 840,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: '[PRIZE POOL TBA]',
    image: '/visuals/plate-dance.svg.png',
    featured: true,
    accent: 'violet',
    rules: [
      'Performance duration between 6 and 9 minutes including stage setup.',
      'Audio tracks must be submitted 48 hours prior in lossless WAV/MP3.',
      'Props permitted with prior safety clearance.',
    ],
  },
  {
    id: 'evt-gaming',
    title: 'NEXUS ESPORTS MASTERS',
    category: 'Gaming',
    shortDesc: 'LAN championship across tactical shooters and strategy titles with live casting.',
    fullDesc:
      'High-refresh LAN tournament stage featuring live shoutcasting, team booths, and knockout brackets for elite collegiate squads.',
    date: 'Day 01 – Day 03',
    time: '11:00 AM – 06:00 PM',
    venue: '[ESPORTS PAVILION]',
    teamSize: '5 Members / Squad',
    participationMode: 'TEAM',
    minTeamSize: 5,
    maxTeamSize: 5,
    eligibility: 'Collegiate 5-player squads (Bring valid student IDs)',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 500,
      additionalCharge: 25,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 525,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: '[PRIZE POOL TBA]',
    image: '/visuals/plate-gaming.svg.png',
    accent: 'cyan',
    rules: [
      'Standard tournament competitive ruleset applies.',
      'Players may bring personal peripherals (mouse, headset, mousepad).',
      'Zero tolerance for third-party software or hardware macros.',
    ],
  },
  {
    id: 'evt-music',
    title: 'RESONANCE BATTLE OF BANDS',
    category: 'Music',
    shortDesc: 'Live original compositions and high-voltage instrumental mastery under concert acoustics.',
    fullDesc:
      'Acoustic virtuosity meets electronic-rock synthesis. Collegiate bands perform original tracks and signature arrangements before an open amphitheater crowd.',
    date: 'Day 01',
    time: '05:30 PM – 09:00 PM',
    venue: '[OPEN AMPHITHEATER]',
    teamSize: '4–8 Members',
    participationMode: 'TEAM',
    minTeamSize: 4,
    maxTeamSize: 8,
    eligibility: 'College bands with at least one original composition',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 700,
      additionalCharge: 35,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 735,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: '[PRIZE POOL TBA]',
    image: '/visuals/plate-music.svg.png',
    accent: 'gold',
    rules: [
      'At least one original composition is mandatory in the final round.',
      '15 minutes total stage slot including soundcheck.',
      'Standard backline drum kit and amplification provided.',
    ],
  },
  {
    id: 'evt-tech',
    title: 'QUANTUM CIRCUITRY & IOT',
    category: 'Technical Events',
    shortDesc: 'Hardware-software co-design challenge for embedded intelligence and edge telemetry.',
    fullDesc:
      'Design, solder, and program real-time sensor networks capable of autonomous telemetry processing under simulated environmental constraints.',
    date: 'Day 01',
    time: '10:30 AM – 04:00 PM',
    venue: '[TECH LAB BLOCK B]',
    teamSize: '2–3 Members',
    participationMode: 'TEAM',
    minTeamSize: 2,
    maxTeamSize: 3,
    eligibility: 'Open to electronics, CS & engineering students',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 300,
      additionalCharge: 15,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 315,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: '[PRIZE POOL TBA]',
    image: '/visuals/plate-tech.svg.png',
    accent: 'cyan',
    rules: [
      'Microcontroller kits will be verified during check-in.',
      'Live demonstration required for final scoring.',
      'Power safety guidelines strictly enforced.',
    ],
  },
  {
    id: 'evt-cultural',
    title: 'VOGUE NOIR — RUNWAY GALA',
    category: 'Cultural Events',
    shortDesc: 'Avant-garde costume architecture, thematic storytelling, and stage choreography.',
    fullDesc:
      'An editorial fashion and theatrical presentation where student designers craft futuristic silhouettes inspired by light, metal, and heritage.',
    date: 'Day 03',
    time: '07:00 PM – 09:30 PM',
    venue: '[GRAND MAIN STAGE]',
    teamSize: '8–16 Members',
    participationMode: 'TEAM',
    minTeamSize: 8,
    maxTeamSize: 16,
    eligibility: 'Collegiate fashion & design teams (Theme adherence mandatory)',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 900,
      additionalCharge: 45,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 945,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: '[PRIZE POOL TBA]',
    image: '/visuals/plate-cultural.svg.png',
    accent: 'violet',
    rules: [
      'Theme adherence and garment originality carry 50% weightage.',
      'Maximum 10 minutes per team including narration and lighting cues.',
      'Backstage briefing mandatory 2 hours before showtime.',
    ],
  },
  {
    id: 'evt-art',
    title: 'LUMINA DIGITAL & FINE ARTS',
    category: 'Art and Creativity',
    shortDesc: 'Generative 3D visual art, kinetic installations, and live canvas craftsmanship.',
    fullDesc:
      'Creators reimagine futuristic storytelling across physical media, projection-mapped installations, and real-time concept art sprints.',
    date: 'Day 02',
    time: '10:00 AM – 03:30 PM',
    venue: '[DESIGN ATRIUM]',
    teamSize: '1–2 Members',
    participationMode: 'BOTH',
    minTeamSize: 1,
    maxTeamSize: 2,
    eligibility: 'Open to individual artists or 2-member creative duos',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 200,
      additionalCharge: 10,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 210,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: '[PRIZE POOL TBA]',
    image: '/visuals/plate-art.svg.png',
    accent: 'gold',
    rules: [
      'All artwork must be created on-site during the allotted time.',
      'Digital artists must submit raw project files alongside final renders.',
      'Curated exhibition open to all festival attendees.',
    ],
  },
  {
    id: 'evt-workshops',
    title: 'SPATIAL WEB & GEN-AI LAB',
    category: 'Workshops',
    shortDesc: 'Hands-on masterclass on WebGL shaders, 3D web architecture, and applied AI.',
    fullDesc:
      'An interactive industry-led session guiding builders through real-time 3D graphics, motion systems, and next-gen interactive engineering.',
    date: 'Day 01',
    time: '01:00 PM – 04:30 PM',
    venue: '[SEMINAR HALL 01]',
    teamSize: 'Individual',
    participationMode: 'INDIVIDUAL',
    minTeamSize: 1,
    maxTeamSize: 1,
    eligibility: 'Open to individual learners (Laptop required)',
    registrationDeadline: '[DEADLINE TBA]',
    pricing: {
      registrationFee: 199,
      additionalCharge: 10,
      additionalChargeLabel: 'Platform & Processing Fee (Demo)',
      totalPayable: 209,
      currency: 'INR',
      isPlaceholderFee: true,
    },
    prizePool: 'Certification Included',
    image: '/visuals/plate-workshop.svg.png',
    accent: 'violet',
    rules: [
      'Bring a laptop with a modern Chromium/Firefox browser and Node.js installed.',
      'Digital participation certificate awarded upon completion.',
      'Limited seating — advance pass registration required.',
    ],
  },
];

// Editable flagship attraction placeholders — no invented celebrity names
export const featuredAttractions: FeaturedAttraction[] = [
  {
    id: 'feat-pronight',
    tag: '01 // MAIN STAGE SPECTACLE',
    title: 'GOLDEN HORIZON PRO NIGHT',
    subtitle: '[HEADLINER ARTIST / LINEUP TBA]',
    description:
      'An immersive sonic and architectural lighting spectacle transforming the central grounds into an open-air digital amphitheater with synchronized laser arrays and spatial audio.',
    highlightLabel: 'CAPACITY & FORMAT',
    highlightValue: '[OPEN ARENA PASS]',
    venue: '[MAIN FESTIVAL GROUNDS]',
    day: 'DAY 03 • NIGHT FINALE',
    image: '/visuals/plate-featured-stage.svg.png',
    accent: 'gold',
  },
  {
    id: 'feat-hack',
    tag: '02 // FLAGSHIP INNOVATION',
    title: 'IGNITIA NATIONAL HACKATHON',
    subtitle: '36 HOURS OF APPLIED ENGINEERING',
    description:
      'Student innovators, designers, and developers collaborate round-the-clock on frontier AI, sustainability, and spatial computing tracks evaluated by industry mentors.',
    highlightLabel: 'TRACKS & GRANTS',
    highlightValue: '[DETAILS TBA]',
    venue: '[INNOVATION COMPLEX]',
    day: 'DAY 01 – DAY 02 • NON-STOP',
    image: '/visuals/plate-coding.svg.png',
    accent: 'cyan',
  },
  {
    id: 'feat-arena',
    tag: '03 // KINETIC ENGINEERING',
    title: 'CHAMPIONSHIP ROBOWARS & DRONE PRIX',
    subtitle: 'HIGH-TORQUE MECHATRONICS ARENA',
    description:
      'Custom combat robotics and autonomous FPV micro-drones compete under dramatic stadium lighting with telemetry overlays and live engineering commentary.',
    highlightLabel: 'ARENA CLASS',
    highlightValue: '[MULTI-WEIGHT]',
    venue: '[CENTRAL ARENA]',
    day: 'DAY 02 • PRIME TIME',
    image: '/visuals/plate-robotics.svg.png',
    accent: 'violet',
  },
];

export const scheduleDays: ScheduleDay[] = [
  {
    id: 'day-1',
    label: 'DAY 01',
    datePlaceholder: '[DAY 01 DATE]',
    theme: 'Ignition & Convergence',
    items: [
      {
        id: 's1-1',
        time: '09:00 AM',
        title: 'Opening Ceremony & Flame Lighting',
        category: 'Ceremony',
        venue: '[MAIN AUDITORIUM]',
        highlight: true,
      },
      {
        id: 's1-2',
        time: '10:30 AM',
        title: 'AETHER HACK 36 — Sprint Kickoff',
        category: 'Coding',
        venue: '[INNOVATION COMPLEX]',
      },
      {
        id: 's1-3',
        time: '11:00 AM',
        title: 'NEXUS Esports Group Qualifiers',
        category: 'Gaming',
        venue: '[ESPORTS PAVILION]',
      },
      {
        id: 's1-4',
        time: '01:00 PM',
        title: 'Spatial Web & Gen-AI Masterclass',
        category: 'Workshops',
        venue: '[SEMINAR HALL 01]',
      },
      {
        id: 's1-5',
        time: '05:30 PM',
        title: 'RESONANCE Battle of Bands',
        category: 'Music',
        venue: '[OPEN AMPHITHEATER]',
        highlight: true,
      },
    ],
  },
  {
    id: 'day-2',
    label: 'DAY 02',
    datePlaceholder: '[DAY 02 DATE]',
    theme: 'Kinetic Brilliance',
    items: [
      {
        id: 's2-1',
        time: '10:00 AM',
        title: 'LUMINA Digital & Fine Arts Exhibition',
        category: 'Art and Creativity',
        venue: '[DESIGN ATRIUM]',
      },
      {
        id: 's2-2',
        time: '11:30 AM',
        title: 'Quantum Circuitry Hardware Demos',
        category: 'Technical Events',
        venue: '[TECH LAB BLOCK B]',
      },
      {
        id: 's2-3',
        time: '02:00 PM',
        title: 'TITAN ROBOWARS Elimination Rounds',
        category: 'Robotics',
        venue: '[CENTRAL ARENA]',
        highlight: true,
      },
      {
        id: 's2-4',
        time: '04:30 PM',
        title: 'AETHER HACK 36 — Final Jury Pitch',
        category: 'Coding',
        venue: '[INNOVATION COMPLEX]',
      },
      {
        id: 's2-5',
        time: '06:30 PM',
        title: 'SYNAPSE Choreo Crew Finals',
        category: 'Dance',
        venue: '[MAIN AUDITORIUM]',
        highlight: true,
      },
    ],
  },
  {
    id: 'day-3',
    label: 'DAY 03',
    datePlaceholder: '[DAY 03 DATE]',
    theme: 'The Golden Horizon',
    items: [
      {
        id: 's3-1',
        time: '10:30 AM',
        title: 'NEXUS Esports Grand Championship',
        category: 'Gaming',
        venue: '[ESPORTS PAVILION]',
      },
      {
        id: 's3-2',
        time: '02:00 PM',
        title: 'Drone Prix & Autonomous Showcase',
        category: 'Robotics',
        venue: '[CENTRAL ARENA]',
      },
      {
        id: 's3-3',
        time: '05:00 PM',
        title: 'Grand Valedictory & Awards Gala',
        category: 'Ceremony',
        venue: '[MAIN AUDITORIUM]',
      },
      {
        id: 's3-4',
        time: '07:00 PM',
        title: 'VOGUE NOIR — Runway Finale',
        category: 'Cultural Events',
        venue: '[GRAND MAIN STAGE]',
      },
      {
        id: 's3-5',
        time: '08:30 PM',
        title: 'Golden Horizon Pro Night [TBA]',
        category: 'Showcase',
        venue: '[MAIN FESTIVAL GROUNDS]',
        highlight: true,
      },
    ],
  },
];

// Visual concept gallery plates — replace with official festival photography once available
export const galleryItems: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Main Stage Light Architecture',
    category: 'Visual Concept // Stage',
    caption: 'Placeholder concept visual — Replace with official IGNITIA stage photography.',
    image: '/visuals/plate-featured-stage.svg.png',
    aspect: 'wide',
  },
  {
    id: 'gal-2',
    title: 'Combat Robotics Arena',
    category: 'Visual Concept // Tech',
    caption: 'Placeholder concept visual — Replace with official robotics arena photographs.',
    image: '/visuals/plate-robotics.svg.png',
    aspect: 'tall',
  },
  {
    id: 'gal-3',
    title: 'Midnight Hackathon Labs',
    category: 'Visual Concept // Innovation',
    caption: 'Placeholder concept visual — Replace with hackathon team photographs.',
    image: '/visuals/plate-coding.svg.png',
    aspect: 'square',
  },
  {
    id: 'gal-4',
    title: 'Choreography Spotlight',
    category: 'Visual Concept // Culture',
    caption: 'Placeholder concept visual — Replace with dance showcase photographs.',
    image: '/visuals/plate-dance.svg.png',
    aspect: 'tall',
  },
  {
    id: 'gal-5',
    title: 'Sonic Amphitheater',
    category: 'Visual Concept // Music',
    caption: 'Placeholder concept visual — Replace with live music concert photographs.',
    image: '/visuals/plate-music.svg.png',
    aspect: 'square',
  },
  {
    id: 'gal-6',
    title: 'Avant-Garde Runway Gala',
    category: 'Visual Concept // Design',
    caption: 'Placeholder concept visual — Replace with fashion & cultural gala photographs.',
    image: '/visuals/plate-cultural.svg.png',
    aspect: 'wide',
  },
];

// Editable sponsor placeholders — preserve sponsor logo aspect ratios when adding real SVG/PNG logos
export const sponsorTiers: SponsorTier[] = [
  {
    tier: 'TITLE PARTNER',
    subtitle: 'Presenting Visionary Partner',
    sponsors: [
      { id: 'sp-title-1', name: '[TITLE SPONSOR TBA]', role: 'Presenting Partner', monogram: 'TS' },
    ],
  },
  {
    tier: 'POWERED BY',
    subtitle: 'Principal Innovation & Energy Partners',
    sponsors: [
      { id: 'sp-pow-1', name: '[CO-SPONSOR 01]', role: 'Technology Partner', monogram: 'T1' },
      { id: 'sp-pow-2', name: '[CO-SPONSOR 02]', role: 'Digital Partner', monogram: 'D2' },
    ],
  },
  {
    tier: 'ECOSYSTEM PARTNERS',
    subtitle: 'Gaming, Cloud, Audio & Campus Partners',
    sponsors: [
      { id: 'sp-eco-1', name: '[PARTNER 01]', role: 'Cloud & AI', monogram: 'CA' },
      { id: 'sp-eco-2', name: '[PARTNER 02]', role: 'Esports Gear', monogram: 'EG' },
      { id: 'sp-eco-3', name: '[PARTNER 03]', role: 'Audio Systems', monogram: 'AS' },
      { id: 'sp-eco-4', name: '[PARTNER 04]', role: 'Youth Media', monogram: 'YM' },
    ],
  },
];
