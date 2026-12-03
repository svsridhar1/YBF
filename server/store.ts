import { YbfEvent, Registration, Booking, MembershipPlan, ContactEnquiry, BusinessListing, BusinessPromotionEnquiry, Lead, IntegrationEvent } from '../src/types/index.js';
import {
  supabase,
  isSupabaseConfigured,
  supabaseSeedEvents,
  supabaseGetEvents,
  supabaseGetEventById,
  supabaseEnsureEventExists,
  supabasePersistRegistration,
  supabaseGetRegistration,
  supabaseGetBooking,
  supabasePersistIntegrationEvent,
  supabaseGetIdempotentResult,
  supabaseSaveIdempotentResult
} from './supabase.js';
import { dispatchWebhookToAppB } from './webhook.js';
import crypto from 'crypto';

// Pre-seeded authentic YBF demo events
export const INITIAL_EVENTS: YbfEvent[] = [
  {
    id: 'ybf-blr-01',
    title: 'YBF Bengaluru Founder Breakfast: Peer Problem-Solving & Unit Economics',
    tagline: 'An unfiltered morning roundtable with 15 founders tackling real gross margin and burn challenges.',
    description: 'No stage, no pitch decks, no vanity metrics. Join 15 verified founders over South Indian filter coffee in Indiranagar to review tough unit economics, customer acquisition bottlenecks, and working capital strategies.',
    date: '2026-10-06',
    displayDate: 'Tuesday, Oct 6, 2026',
    time: '08:30 AM - 11:00 AM IST',
    format: 'in_person',
    location: 'Third Wave Coffee Roasters, Indiranagar, Bengaluru',
    city: 'Bengaluru',
    category: 'Founder Mixer',
    period: 'Today',
    host: 'Avikaa Singh & Bengaluru Chapter Leads',
    hostRole: 'Founder & CEO, YBF',
    seatsTotal: 16,
    seatsRemaining: 3,
    agenda: [
      { time: '08:30 AM', topic: 'Breakfast, artisanal coffee & founder introductions' },
      { time: '09:00 AM', topic: 'Roundtable: "The one metric keeping me awake this quarter"' },
      { time: '10:00 AM', topic: 'Peer teardown: Solving pricing, burn, and supplier payment cycles' },
      { time: '10:45 AM', topic: 'Accountability commitments & 1:1 follow-ups' }
    ],
    faqs: [
      { question: 'Who is eligible to attend?', answer: 'Founders who have launched an operational business with active customers or verifiable revenue.' },
      { question: 'Is breakfast included?', answer: 'Yes, artisanal breakfast and speciality coffee are provided.' },
      { question: 'What is the attendance policy?', answer: 'To keep discussions confidential and high-trust, recordings and external guests are strictly prohibited.' }
    ],
    duration: '2.5 Hours',
    price: 0,
    amount: 0,
    currency: 'INR',
    gst: 0,
    price_label: 'COMPLIMENTARY',
    complimentary: true,
    passTier: 'Executive Delegate Seat',
    isDemo: true
  },
  {
    id: 'ybf-ama-02',
    title: 'Pan-India Founder AMA: Navigating Cash Crunches with Bootstrapped Veterans',
    tagline: 'Weekly interactive digital session on extending runway without diluting equity.',
    description: 'A 90-minute confidential virtual session bringing together 40 founders from across India. Two veteran bootstrapped entrepreneurs share how they navigated zero-cash emergencies, renegotiated vendor terms, and regained cash flow positivity.',
    date: '2026-10-08',
    displayDate: 'Thursday, Oct 8, 2026',
    time: '06:00 PM - 07:30 PM IST',
    format: 'online',
    location: 'YBF Private Zoom Chamber (Access link provided upon registration)',
    city: 'Pan-India Virtual',
    category: 'Roundtable',
    period: 'This Week',
    host: 'Rohan Mehra & Guest Mentors',
    hostRole: 'YBF Advisory Fellow & 2x Bootstrapped Founder',
    seatsTotal: 45,
    seatsRemaining: 11,
    agenda: [
      { time: '06:00 PM', topic: 'Welcome & Chatham House Rule guidelines' },
      { time: '06:15 PM', topic: 'Deconstructed Case Study: From 3 weeks runway to profitability' },
      { time: '06:45 PM', topic: 'Open floor AMA: Attendees submit live challenges anonymously' },
      { time: '07:25 PM', topic: 'Takeaway synthesis & resource share' }
    ],
    faqs: [
      { question: 'Will this session be recorded?', answer: 'No. To ensure open vulnerability about financials, YBF sessions are never recorded or published.' },
      { question: 'Can co-founders join together?', answer: 'Yes, up to two founders per registered business may attend.' }
    ],
    duration: '90 Minutes',
    price: 0,
    amount: 0,
    currency: 'INR',
    gst: 0,
    price_label: 'COMPLIMENTARY',
    complimentary: true,
    passTier: 'Virtual Member Pass',
    isDemo: true
  },
  {
    id: 'ybf-mum-03',
    title: 'YBF Mumbai Evening Mixer: Product-Market Fit & Scale Realities',
    tagline: 'Casual yet intentional founder networking over sundowners in BKC.',
    description: 'Connect with 25 passionate Mumbai-based founders spanning D2C, fintech, AI, and lifestyle brands. Designed for meaningful 1:1 connections rather than transactional business card exchanges.',
    date: '2026-10-15',
    displayDate: 'Thursday, Oct 15, 2026',
    time: '06:30 PM - 09:30 PM IST',
    format: 'in_person',
    location: 'The Pavilion Club, Bandra Kurla Complex (BKC), Mumbai',
    city: 'Mumbai',
    category: 'Founder Mixer',
    period: 'Next Week',
    host: 'Avikaa Singh',
    hostRole: 'Founder, YBF',
    seatsTotal: 30,
    seatsRemaining: 7,
    agenda: [
      { time: '06:30 PM', topic: 'Check-in, welcome drinks & speed-founder discovery' },
      { time: '07:15 PM', topic: 'Fire-starter chat: The biggest myth about Indian early-stage growth' },
      { time: '08:00 PM', topic: 'Facilitated breakout circles by industry vertical' },
      { time: '08:45 PM', topic: 'Open networking, dinner tapas & collaborative deal-making' }
    ],
    faqs: [
      { question: 'What is the dress code?', answer: 'Smart casual or founder-comfortable.' },
      { question: 'Where is parking available?', answer: 'Valet parking is available at the BKC Pavilion Club.' }
    ],
    duration: '3.0 Hours',
    price: 2500,
    amount: 2500,
    currency: 'INR',
    gst: 18,
    price_label: '₹2,500 + 18% GST',
    complimentary: false,
    passTier: 'Executive Delegate Seat',
    isDemo: true
  },
  {
    id: 'ybf-mst-04',
    title: 'Masterclass: Structuring B2B Enterprise Pricing for Seed & Growth Stage',
    tagline: 'Practical financial modeling and negotiation scripts for founders selling to Indian enterprise clients.',
    description: 'Learn how to transition from cost-plus or ad-hoc discounting to high-leverage value-based enterprise pricing contracts. Includes sample MSAs, procurement navigation frameworks, and annual recurring billing playbooks.',
    date: '2026-10-22',
    displayDate: 'Thursday, Oct 22, 2026',
    time: '05:00 PM - 06:45 PM IST',
    format: 'online',
    location: 'YBF Digital Classroom & Interactive Workshop Room',
    city: 'Pan-India Virtual',
    category: 'Masterclass',
    period: 'This Month',
    host: 'Priya Nambiar',
    hostRole: 'SaaS Monetization Advisor & YBF Mentor',
    seatsTotal: 50,
    seatsRemaining: 18,
    agenda: [
      { time: '05:00 PM', topic: 'Enterprise pricing architecture: Tiers, usage gates & add-ons' },
      { time: '05:35 PM', topic: 'Live Contract Teardown: Eliminating margin-killing clauses' },
      { time: '06:10 PM', topic: 'Roleplay: Handling aggressive buyer discounts and procurement pushback' },
      { time: '06:35 PM', topic: 'Q&A and distribution of pricing template spreadsheets' }
    ],
    faqs: [
      { question: 'Will templates be shared?', answer: 'Yes, attendees receive editable pricing models and negotiation playbooks.' }
    ],
    duration: '105 Minutes',
    price: 0,
    amount: 0,
    currency: 'INR',
    gst: 0,
    price_label: 'COMPLIMENTARY',
    complimentary: true,
    passTier: 'Masterclass Access Pass',
    isDemo: true
  },
  {
    id: 'ybf-del-05',
    title: 'Delhi NCR Founder Circle: Unfiltered Hiring, Equity & Co-Founder Alignment',
    tagline: 'An intimate closed-door session for founders scaling past 10 employees.',
    description: 'Hiring key leadership, managing early stock option pools, and resolving co-founder frictions without derailing company momentum. Held in a tranquil lounge in CyberCity Gurugram.',
    date: '2026-10-29',
    displayDate: 'Thursday, Oct 29, 2026',
    time: '07:00 PM - 09:30 PM IST',
    format: 'in_person',
    location: 'WeWork Forum Lounge, DLF CyberCity, Gurugram',
    city: 'Delhi NCR',
    category: 'Roundtable',
    period: 'This Month',
    host: 'Kabir Varma',
    hostRole: 'Delhi Chapter Director, YBF',
    seatsTotal: 20,
    seatsRemaining: 5,
    agenda: [
      { time: '07:00 PM', topic: 'Welcome & founder introductions' },
      { time: '07:30 PM', topic: 'Deep dive: Hiring senior operators without inflated cash compensation' },
      { time: '08:30 PM', topic: 'Co-founder pacts & ESOP vesting pitfalls' },
      { time: '09:00 PM', topic: 'Dinner & 1:1 advisory pairings' }
    ],
    faqs: [
      { question: 'Can solo founders attend?', answer: 'Yes, solo founders actively recruiting key leaders or advisors are welcome.' }
    ],
    duration: '2.5 Hours',
    price: 2500,
    amount: 2500,
    currency: 'INR',
    gst: 18,
    price_label: '₹2,500 + 18% GST',
    complimentary: false,
    passTier: 'Executive Delegate Seat',
    isDemo: true
  },
  {
    id: 'ybf-ret-06',
    title: 'YBF Annual Founders Retreat: Strategy, Peer Advisory & Clarity',
    tagline: 'A 2-day immersive retreat away from the noise to reflect, reset, and form lifelong peer bonds.',
    description: 'An exclusive annual gathering for 35 founders in a tranquil coastal estate in Alibaug. Blending structured masterminds, peer review salons, morning wellness walks, and evening firesides.',
    date: '2026-11-14',
    displayDate: 'Sat-Sun, Nov 14-15, 2026',
    time: 'Full Weekend Immersion',
    format: 'in_person',
    location: 'Awas Coastal Heritage Estate, Alibaug, Maharashtra',
    city: 'Alibaug',
    category: 'Founders Circle Retreat',
    period: 'Next Month',
    host: 'Avikaa Singh & YBF Leadership Core',
    hostRole: 'YBF Community Stewards',
    seatsTotal: 35,
    seatsRemaining: 6,
    agenda: [
      { time: 'Day 1 Morning', topic: 'High-speed speedboat transit from Gateway of India to Mandwa & check-in' },
      { time: 'Day 1 Afternoon', topic: 'Intimate Mastermind Salon: 5-year personal and business vision mapping' },
      { time: 'Day 1 Evening', topic: 'Coastal fireside: Honest stories of failures and pivots that worked' },
      { time: 'Day 2 Morning', topic: 'Sunrise meditation & founder wellness session' },
      { time: 'Day 2 Afternoon', topic: 'Peer Advisory Board: Each founder presents their #1 strategic dilemma' }
    ],
    faqs: [
      { question: 'Is transport arranged?', answer: 'Private ferry transfers from Mumbai (Gateway of India) and local transit in Alibaug are fully coordinated.' },
      { question: 'How is selection made?', answer: 'Applications are reviewed to ensure complementary stages, diverse sectors, and a non-judgmental community mindset.' }
    ],
    duration: 'Full Weekend Immersion',
    price: 25000,
    amount: 25000,
    currency: 'INR',
    gst: 18,
    price_label: '₹25,000 + 18% GST',
    complimentary: false,
    passTier: 'Retreat Fellowship Pass',
    isDemo: true
  }
];

export const INITIAL_MEMBERSHIPS: MembershipPlan[] = [
  {
    id: 'plan-community',
    name: 'YBF Community Member',
    subtitle: 'For curious entrepreneurs and early-stage builders',
    description: 'Join over 2,000 founders across India with access to weekly online sessions, pan-India WhatsApp discussion channels, and our curated founder directory.',
    idealFor: 'Early-stage founders, solo entrepreneurs, and operators exploring new ventures',
    highlights: [
      'Access to weekly pan-India online founder AMAs',
      'Exclusive invite to public city chapter mixer meetups',
      'Listing in the YBF Community Business Directory',
      'Access to partner credits, SaaS perks and member deals',
      'Priority waitlist placement for the forthcoming YBF Mobile App'
    ],
    ctaLabel: 'Join the Community',
    statusNote: 'Enquire for Membership / Free Waitlist'
  },
  {
    id: 'plan-circle',
    name: 'YBF Founders Circle',
    subtitle: 'Our flagship peer-advisory cohort for scaling founders',
    description: 'A curated inner circle of founders committed to mutual accountability, confidential peer problem-solving, monthly closed-door dinners, and private masterminds.',
    idealFor: 'Founders with validated product-market fit, active revenue, and high ambition',
    highlights: [
      'Guaranteed seat at monthly closed-door city dinner salons',
      'Dedicated peer advisory board matching (5-6 complementary founders)',
      'Direct WhatsApp lifeline with founder Avikaa Singh and advisory fellows',
      'Exclusive invitation to the annual Coastal Founders Retreat',
      'Featured business spotlight across YBF media channels and newsletters',
      'Curated introductions to angel investors, strategic advisors, and talent'
    ],
    ctaLabel: 'Apply for Founders Circle',
    statusNote: 'Curated by Application — Enquire for Details'
  },
  {
    id: 'plan-chapter',
    name: 'Own a Chapter / City Lead',
    subtitle: 'Become the community pillar for your city',
    description: 'Bring the YBF spirit of honest founder connection to your city. Lead local meetups, curate regional founders, and represent YBF at scale.',
    idealFor: 'Experienced founders and ecosystem leaders looking to steward regional founder ecosystems',
    highlights: [
      'Official license and brand backing to operate YBF in your metropolitan hub',
      'Co-branded event marketing, registration engine, and platform infrastructure',
      'YBF leadership retreats and global ecosystem exchanges',
      'Revenue-share opportunities on local sponsorships and chapter initiatives',
      'Direct governance participation in the YBF Founder Council'
    ],
    ctaLabel: 'Apply to Own a Chapter',
    statusNote: 'Selective Fellowship — Enquire for Details'
  }
];

export const INITIAL_BUSINESSES: BusinessListing[] = [
  {
    id: 'biz-01',
    businessName: 'Veda Botanicals',
    founderName: 'Ananya Sharma',
    category: 'D2C & Lifestyle',
    city: 'Bengaluru',
    tagline: 'Clean-label certified Ayurvedic wellness and organic skin remedies.',
    description: 'Formulated in certified Kerala apothecary facilities using wild-harvested herbs, zero parabens, and cold-pressed botanical oils for modern skin resilience.',
    website: 'https://vedabotanicals.example.com',
    exclusiveOffer: '15% off first order for all YBF community founders with code YBF15',
    verifiedFounder: true,
    memberSince: 'March 2025'
  },
  {
    id: 'biz-02',
    businessName: 'FlowSync AI',
    founderName: 'Vikram Joshi',
    category: 'Enterprise SaaS',
    city: 'Mumbai',
    tagline: 'Autonomous ERP reconciliation and automated GST invoice auditing.',
    description: 'Reduces month-end financial closing cycles by 80% through deterministic AI document extraction and real-time bank ledger matching.',
    website: 'https://flowsyncai.example.com',
    exclusiveOffer: 'Free 60-day enterprise pilot and custom webhook onboarding for YBF members',
    verifiedFounder: true,
    memberSince: 'January 2025'
  },
  {
    id: 'biz-03',
    businessName: 'Roastcraft Origins',
    founderName: 'Devika Rao',
    category: 'Speciality F&B',
    city: 'Chikmagalur / Mumbai',
    tagline: 'Direct-trade single-estate coffees roasted in micro-batches.',
    description: 'Sourced directly from certified shade-grown estates in the Western Ghats, profiling distinct notes of cardamom, dark cocoa, and dried plum.',
    website: 'https://roastcraftorigins.example.com',
    exclusiveOffer: 'Complimentary founder coffee tasting kit for registered YBF members',
    verifiedFounder: true,
    memberSince: 'July 2025'
  },
  {
    id: 'biz-04',
    businessName: 'FoundersLaw Advisory',
    founderName: 'Karthik Narayanan',
    category: 'Legal & Compliance',
    city: 'Delhi NCR',
    tagline: 'Practical legal structuring, ESOP frameworks, and term sheet audits.',
    description: 'Boutique startup counsel specializing in Indian cross-border entities, founder vesting agreements, shareholder dispute prevention, and DPIIT compliance.',
    website: 'https://founderslaw.example.com',
    exclusiveOffer: 'Free 30-minute founder term-sheet or IP review session',
    verifiedFounder: true,
    memberSince: 'April 2025'
  },
  {
    id: 'biz-05',
    businessName: 'Studio Kanso',
    founderName: 'Mira Patel',
    category: 'Design & Creative',
    city: 'Mumbai',
    tagline: 'Brand identity, web experience, and design systems for ambitious tech ventures.',
    description: 'Crafting thoughtful brand identities, typography, and responsive customer-facing web platforms that bridge human warmth with digital precision.',
    website: 'https://studiokanso.example.com',
    exclusiveOffer: 'Complimentary visual brand audit and UX critique for YBF member startups',
    verifiedFounder: true,
    memberSince: 'May 2025'
  },
  {
    id: 'biz-06',
    businessName: 'RecruitBridge Tech',
    founderName: 'Sameer Sen',
    category: 'HR Tech',
    city: 'Hyderabad',
    tagline: 'Vetted fractional engineering leaders and senior tech hiring for seed-to-Series A startups.',
    description: 'Skip unvetted job board resumes. We pair growing startups with pre-screened full-stack and ML developers within 72 hours.',
    website: 'https://recruitbridge.example.com',
    exclusiveOffer: 'Zero placement fee on the first technical hire for YBF community members',
    verifiedFounder: true,
    memberSince: 'August 2025'
  },
  {
    id: 'biz-07',
    businessName: 'Nava Workspace Solutions',
    founderName: 'Rhea Sen',
    category: 'Architecture & Workspace',
    city: 'Bengaluru',
    tagline: 'Acoustic ergonomics and biophilic office architecture for tech hubs.',
    description: 'Designing high-focus workspaces that blend natural acoustics, circadian lighting, and modular furniture to enhance team focus and creative collaboration.',
    website: 'https://navaworkspace.example.com',
    exclusiveOffer: 'Complimentary workspace acoustic inspection and floor plan optimization',
    verifiedFounder: true,
    memberSince: 'September 2025'
  },
  {
    id: 'biz-08',
    businessName: 'FinSprint Advisory',
    founderName: 'Arjun Singhal',
    category: 'Financial Services',
    city: 'Pune',
    tagline: 'Fractional CFO leadership and automated financial modeling for bootstrapped startups.',
    description: 'Comprehensive financial governance, unit economics audits, and investor-ready rolling 3-statement models built for sustainable scale.',
    website: 'https://finsprintadvisory.example.com',
    exclusiveOffer: 'Free 1-year runway forecast template and 45-min cashflow clinic',
    verifiedFounder: true,
    memberSince: 'February 2025'
  }
];

export const INITIAL_BLOGS = [
  {
    id: 'blog-01',
    title: 'Why Most Founder Networking Fails (And How Honest Conversations Change Everything)',
    slug: 'why-most-founder-networking-fails',
    author: 'Avikaa Singh',
    authorRole: 'Founder & CEO, YBF',
    publishedDate: 'October 2026',
    readTime: '5 min read',
    category: 'Founder Wisdom',
    excerpt: 'Traditional networking is broken by transactional pitching. Here is why vulnerability, shared struggles, and high-trust peer circles produce 10x better outcomes.',
    content: `When I set out on my first entrepreneurial journey, I experienced the deep isolation that so many Indian founders face. I went to networking events in Mumbai and Bengaluru, but left feeling exhausted. Everyone was pitching, puffing up metrics, and pretending everything was going smoothly. Nobody was talking about the supplier who had just delayed payment by three months, the key engineer who resigned, or the emotional toll of carrying everyone’s expectations.\n\nThat was why we created YBF — Your Best Friend. We wanted a sanctuary where founders could speak plainly without judgment.\n\nHere are the three rules that govern every YBF gathering:\n1. Zero Elevator Pitches: We ask about your dilemmas, not your boast list.\n2. Chatham House Confidentiality: What is spoken inside stays inside.\n3. Give First: Every founder is expected to help another before asking for help.\n\nWhen you replace posturing with genuine community, magic happens.`
  },
  {
    id: 'blog-02',
    title: 'Surviving the 3-Month Working Capital Dip in D2C and Manufacturing',
    slug: 'surviving-working-capital-dip',
    author: 'Devika Rao',
    authorRole: 'YBF Community Contributor',
    publishedDate: 'September 2026',
    readTime: '7 min read',
    category: 'Unit Economics',
    excerpt: 'Key strategies Indian product founders use to manage seasonal inventory build-ups, supplier credit terms, and cash reserve buffers.',
    content: `Cash is air to an early-stage business. In this breakdown, we summarize the takeaways from our recent YBF founder breakfast on managing inventory working capital, negotiating supplier credit lines, and protecting margin during festive sale quarters.`
  },
  {
    id: 'blog-03',
    title: 'The Solopreneur to Team Transition: First 5 Hires That Multiply Output',
    slug: 'first-five-hires-that-multiply-output',
    author: 'Kabir Varma',
    authorRole: 'Delhi Chapter Director',
    publishedDate: 'August 2026',
    readTime: '6 min read',
    category: 'Hiring & Culture',
    excerpt: 'How to transition from doing everything yourself to delegating operational execution without losing quality or brand soul.',
    content: `The hardest jump for any passionate founder is letting go of daily operational tasks. In our latest founder roundtable in CyberCity Gurugram, five founders shared their hiring scorecards, delegation playbooks, and equity frameworks.`
  }
];

class YbfStore {
  private events: YbfEvent[] = [...INITIAL_EVENTS];
  private memberships: MembershipPlan[] = [...INITIAL_MEMBERSHIPS];
  private businesses: BusinessListing[] = [...INITIAL_BUSINESSES];
  private registrations: Map<string, Registration> = new Map();
  private bookings: Map<string, Booking> = new Map();
  private enquiries: Map<string, ContactEnquiry> = new Map();
  private businessPromotions: Map<string, BusinessPromotionEnquiry> = new Map();
  private leads: Map<string, Lead> = new Map();
  private idempotencyKeys: Map<string, { result: any; createdAt: string }> = new Map();
  private integrationEvents: IntegrationEvent[] = [];

  constructor() {
    console.log('[YBF Store] In-memory store initialized with YBF authentic seed data.');
    if (isSupabaseConfigured) {
      supabaseSeedEvents(INITIAL_EVENTS).then(seeded => {
        if (seeded && seeded.length > 0) {
          this.events = seeded;
          console.log(`[YBF Store] Successfully synced ${seeded.length} events with Supabase persistence.`);
        }
      }).catch(err => {
        console.warn('[YBF Store] Initial Supabase event seed warning:', err.message);
      });
    }
  }

  // --- EVENTS ---
  public async getEvents(period?: string): Promise<YbfEvent[]> {
    try {
      const persistedEvents = await supabaseGetEvents(INITIAL_EVENTS);
      if (persistedEvents && persistedEvents.length > 0) {
        this.events = persistedEvents;
      }
    } catch {
      // Keep existing memory events
    }

    if (!period || period === 'All') return this.events;
    return this.events.filter(e => e.period.toLowerCase() === period.toLowerCase());
  }

  public getEventsSync(period?: string): YbfEvent[] {
    if (!period || period === 'All') return this.events;
    return this.events.filter(e => e.period.toLowerCase() === period.toLowerCase());
  }

  public async getEventById(id: string): Promise<YbfEvent | undefined> {
    try {
      const persistedEvt = await supabaseGetEventById(id, INITIAL_EVENTS);
      if (persistedEvt) return persistedEvt;
    } catch {
      // Fallback
    }
    return this.events.find(e => e.id === id);
  }

  // --- MEMBERSHIP ---
  public getMembership(): MembershipPlan[] {
    return this.memberships;
  }

  // --- BUSINESS LISTINGS ---
  public getBusinessListings(category?: string, query?: string): BusinessListing[] {
    let list = this.businesses;
    if (category && category !== 'All') {
      list = list.filter(b => b.category.toLowerCase() === category.toLowerCase());
    }
    if (query && query.trim() !== '') {
      const q = query.toLowerCase();
      list = list.filter(b => 
        b.businessName.toLowerCase().includes(q) ||
        b.founderName.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q)
      );
    }
    return list;
  }

  // --- REGISTRATIONS & BOOKINGS ---
  public async createRegistration(data: {
    eventId: string;
    fullName: string;
    email: string;
    phone: string;
    company: string;
    role: string;
    city: string;
    notes?: string;
    idempotencyKey?: string;
  }): Promise<{ registration: Registration; booking: Booking; isIdempotentReplay: boolean }> {
    const ikey = data.idempotencyKey || `reg-auto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    // 1. Check idempotency: memory first, then Supabase
    const existing = this.idempotencyKeys.get(ikey);
    if (existing) {
      return { ...existing.result, isIdempotentReplay: true };
    }
    const existingSupabase = await supabaseGetIdempotentResult(ikey);
    if (existingSupabase) {
      this.idempotencyKeys.set(ikey, { result: existingSupabase, createdAt: new Date().toISOString() });
      return { ...existingSupabase, isIdempotentReplay: true };
    }

    const event = await this.getEventById(data.eventId);
    if (!event) {
      throw new Error(`Event with id "${data.eventId}" not found`);
    }

    const regId = crypto.randomUUID();
    const bookingId = crypto.randomUUID();
    const cityCode = (event.city || 'IND').substring(0, 3).toUpperCase();
    const bookingRef = `YBF-${cityCode}-${Math.floor(100000 + Math.random() * 900000)}`;
    const occurredAt = new Date().toISOString();

    const registration: Registration = {
      id: regId,
      eventId: event.id,
      eventTitle: event.title,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      company: data.company,
      role: data.role || 'Founder',
      city: data.city || 'India',
      notes: data.notes,
      bookingReference: bookingRef,
      status: 'confirmed',
      createdAt: occurredAt,
      idempotencyKey: ikey,
    };

    const booking: Booking = {
      bookingId,
      eventId: event.id,
      registrationId: regId,
      reference: bookingRef,
      attendee: {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        company: data.company,
        role: data.role || 'Founder',
        city: data.city || 'India',
      },
      event: {
        title: event.title,
        date: event.date,
        displayDate: event.displayDate,
        time: event.time,
        location: event.location,
        format: event.format,
      },
      status: 'confirmed',
      createdAt: occurredAt,
      idempotencyKey: ikey,
    };

    // -------------------------------------------------------------------------
    // STEP 2 & 3: PERSIST REGISTRATION TO SUPABASE `registrations` TABLE FIRST
    // STRICT ORDER OF OPERATIONS:
    // If Supabase persistence fails, DO NOT emit webhooks, DO NOT report success!
    // -------------------------------------------------------------------------
    console.log(`[Registration Flow] Step 2: Persisting registration ${regId} to Supabase registrations table...`);
    const persistResult = await supabasePersistRegistration({
      registration,
      booking,
      passTier: 'Executive Delegate Seat',
      amount: 0,
      currency: 'INR',
      event,
    });

    if (persistResult.isIdempotentReplay) {
      console.log(`[Registration Flow] Idempotent replay detected from Supabase registrations table for ${regId}`);
      return {
        registration,
        booking,
        isIdempotentReplay: true,
      };
    }

    console.log(`[Registration Flow] Step 3: Verifying persistence in Supabase registrations table for ${regId}...`);
    const verified = await supabaseGetRegistration(regId);
    if (!verified) {
      console.error(`[SUPABASE] registration persistence failed: Verification check failed for ${regId}`);
      throw new Error(`[SUPABASE] Registration persistence verification failed: row ${regId} not found in Supabase 'registrations' table.`);
    }
    console.log(`[SUPABASE] registration persisted successfully: ${regId}`);

    // -------------------------------------------------------------------------
    // STEP 4: ONLY AFTER SUCCESSFUL SUPABASE PERSISTENCE:
    // EMIT THE THREE INTEGRATION WEBHOOK EVENTS TO APP B:
    // 1. registration.created
    // 2. booking.created
    // 3. registration.confirmed
    // -------------------------------------------------------------------------
    console.log(`[Registration Flow] Step 4: Emitting integration events to App B for registration ${regId}...`);

    // Event 1: registration.created
    await this.recordIntegrationEvent({
      event: 'registration.created',
      source: 'YBF_APP_A',
      eventId: `ievt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      occurredAt,
      idempotencyKey: ikey,
      data: {
        registrationId: regId,
        bookingId,
        bookingReference: bookingRef,
        eventId: event.id,
        eventTitle: event.title,
        attendeeName: data.fullName,
        attendeeEmail: data.email,
        attendeePhone: data.phone,
        attendeeCompany: data.company,
        attendeeRole: data.role || 'Founder',
        attendeeCity: data.city || 'India',
        createdAt: occurredAt,
      },
    });

    // Event 2: booking.created
    await this.recordIntegrationEvent({
      event: 'booking.created',
      source: 'YBF_APP_A',
      eventId: `ievt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      occurredAt,
      idempotencyKey: `${ikey}-booking`,
      data: {
        bookingId,
        bookingReference: bookingRef,
        registrationId: regId,
        eventId: event.id,
        status: 'confirmed',
        attendeeEmail: data.email,
      },
    });

    // Event 3: registration.confirmed
    await this.recordIntegrationEvent({
      event: 'registration.confirmed',
      source: 'YBF_APP_A',
      eventId: `ievt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      occurredAt,
      idempotencyKey: `${ikey}-confirmed`,
      data: {
        registrationId: regId,
        bookingId,
        bookingReference: bookingRef,
        eventId: event.id,
        eventTitle: event.title,
        status: 'confirmed',
        confirmationStatus: 'confirmed',
        attendee: {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          company: data.company,
          role: data.role || 'Founder',
          city: data.city || 'India',
        },
        attendeeName: data.fullName,
        attendeeEmail: data.email,
        attendeePhone: data.phone,
        attendeeCompany: data.company,
        attendeeRole: data.role || 'Founder',
        attendeeCity: data.city || 'India',
        confirmedAt: occurredAt,
        createdAt: occurredAt,
      },
    });

    // Update in-memory state and seat counters
    if (event.seatsRemaining > 0) {
      event.seatsRemaining -= 1;
    }
    this.registrations.set(regId, registration);
    this.bookings.set(bookingId, booking);
    this.bookings.set(bookingRef, booking);

    // STEP 5: Save idempotency and return result
    const result = { registration, booking, isIdempotentReplay: false };
    this.idempotencyKeys.set(ikey, { result, createdAt: occurredAt });
    await supabaseSaveIdempotentResult(ikey, result, `/api/v1/events/${event.id}/registrations`);

    return result;
  }

  public async getBooking(bookingIdOrRef: string): Promise<Booking | undefined> {
    const inMem = this.bookings.get(bookingIdOrRef);
    if (inMem) return inMem;
    const inSb = await supabaseGetBooking(bookingIdOrRef);
    if (inSb) {
      this.bookings.set(bookingIdOrRef, inSb);
      return inSb;
    }
    return undefined;
  }

  // --- CONTACT / MEMBERSHIP ENQUIRIES ---
  public async createContactEnquiry(data: {
    fullName: string;
    email: string;
    phone: string;
    company: string;
    city: string;
    type?: 'general' | 'membership' | 'chapter' | 'partnership' | 'volunteer';
    founderStatus?: string;
    areaOfInterest?: string;
    message: string;
    idempotencyKey?: string;
  }): Promise<{ enquiry: ContactEnquiry; isIdempotentReplay: boolean }> {
    const ikey = data.idempotencyKey || `enq-auto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    const existing = this.idempotencyKeys.get(ikey);
    if (existing) {
      return { ...existing.result, isIdempotentReplay: true };
    }

    const enqId = `enq-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const enquiry: ContactEnquiry = {
      id: enqId,
      type: data.type || 'membership',
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      company: data.company,
      city: data.city,
      founderStatus: data.founderStatus,
      areaOfInterest: data.areaOfInterest,
      message: data.message,
      status: 'received',
      createdAt: new Date().toISOString(),
      idempotencyKey: ikey,
    };

    this.enquiries.set(enqId, enquiry);

    const eventName = enquiry.type === 'membership' ? 'membership.enquiry.created' : 'enquiry.created';
    await this.recordIntegrationEvent({
      event: eventName,
      source: 'YBF_APP_A',
      eventId: `ievt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      occurredAt: new Date().toISOString(),
      idempotencyKey: ikey,
      data: {
        enquiryId: enqId,
        type: enquiry.type,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        company: data.company,
        city: data.city,
        founderStatus: data.founderStatus,
        areaOfInterest: data.areaOfInterest,
        message: data.message,
      },
    });

    const result = { enquiry, isIdempotentReplay: false };
    this.idempotencyKeys.set(ikey, { result, createdAt: new Date().toISOString() });
    return result;
  }

  // --- BUSINESS PROMOTION ENQUIRIES ---
  public async createBusinessPromotionEnquiry(data: {
    businessName: string;
    contactName: string;
    email: string;
    phone: string;
    category: string;
    website: string;
    city: string;
    description: string;
    communityOffer: string;
    idempotencyKey?: string;
  }): Promise<{ enquiry: BusinessPromotionEnquiry; isIdempotentReplay: boolean }> {
    const ikey = data.idempotencyKey || `biz-auto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    const existing = this.idempotencyKeys.get(ikey);
    if (existing) {
      return { ...existing.result, isIdempotentReplay: true };
    }

    const enqId = `bizenq-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const enquiry: BusinessPromotionEnquiry = {
      id: enqId,
      businessName: data.businessName,
      contactName: data.contactName,
      email: data.email,
      phone: data.phone,
      category: data.category,
      website: data.website,
      city: data.city,
      description: data.description,
      communityOffer: data.communityOffer,
      status: 'received',
      createdAt: new Date().toISOString(),
      idempotencyKey: ikey,
    };

    this.businessPromotions.set(enqId, enquiry);

    await this.recordIntegrationEvent({
      event: 'business.enquiry.created',
      source: 'YBF_APP_A',
      eventId: `ievt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      occurredAt: new Date().toISOString(),
      idempotencyKey: ikey,
      data: {
        businessPromotionId: enqId,
        businessName: data.businessName,
        contactName: data.contactName,
        email: data.email,
        phone: data.phone,
        category: data.category,
        city: data.city,
        communityOffer: data.communityOffer,
      },
    });

    const result = { enquiry, isIdempotentReplay: false };
    this.idempotencyKeys.set(ikey, { result, createdAt: new Date().toISOString() });
    return result;
  }

  // --- LEADS / WAITLIST ---
  public async createLead(data: {
    source: 'website_hero' | 'waitlist' | 'event_inquiry' | 'assistant';
    fullName: string;
    email: string;
    phone?: string;
    company?: string;
    city?: string;
    notes?: string;
    idempotencyKey?: string;
  }): Promise<{ lead: Lead; isIdempotentReplay: boolean }> {
    const ikey = data.idempotencyKey || `lead-auto-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    const existing = this.idempotencyKeys.get(ikey);
    if (existing) {
      return { ...existing.result, isIdempotentReplay: true };
    }

    const leadId = `lead-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const lead: Lead = {
      id: leadId,
      source: data.source,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      company: data.company,
      city: data.city,
      notes: data.notes,
      createdAt: new Date().toISOString(),
      idempotencyKey: ikey,
    };

    this.leads.set(leadId, lead);

    await this.recordIntegrationEvent({
      event: 'lead.created',
      source: 'YBF_APP_A',
      eventId: `ievt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      occurredAt: new Date().toISOString(),
      idempotencyKey: ikey,
      data: {
        leadId,
        source: data.source,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        company: data.company,
        city: data.city,
      },
    });

    const result = { lead, isIdempotentReplay: false };
    this.idempotencyKeys.set(ikey, { result, createdAt: new Date().toISOString() });
    return result;
  }

  // --- DEMO CHECKOUT SIMULATION ---
  public async simulateCheckoutStatus(data: {
    sessionId: string;
    status: 'checkout.started' | 'payment.success' | 'payment.failed';
    bookingId?: string;
    amount?: number;
    currency?: string;
    customerEmail?: string;
    idempotencyKey?: string;
  }): Promise<{ status: string; eventRecorded: boolean; isDemo: true }> {
    const ikey = data.idempotencyKey || `chk-${data.sessionId}-${data.status}`;
    
    await this.recordIntegrationEvent({
      event: data.status,
      source: 'YBF_APP_A',
      eventId: `ievt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      occurredAt: new Date().toISOString(),
      idempotencyKey: ikey,
      data: {
        demoCheckoutSessionId: data.sessionId,
        status: data.status,
        bookingId: data.bookingId,
        amount: data.amount || 0,
        currency: data.currency || 'INR',
        customerEmail: data.customerEmail,
        isSimulation: true,
        note: 'DEMO ENVIRONMENT: No real money was charged or processed.',
      },
    });

    return {
      status: data.status,
      eventRecorded: true,
      isDemo: true,
    };
  }

  // --- INTEGRATION EVENTS & WEBHOOK DELIVERY ---
  public async recordIntegrationEvent(eventData: Omit<IntegrationEvent, 'deliveryStatus' | 'deliveryAttempts'>): Promise<IntegrationEvent> {
    const fullEvent: IntegrationEvent = {
      ...eventData,
      deliveryStatus: 'pending',
      deliveryAttempts: 0,
    };

    // Attempt outbound webhook dispatch to App B
    const delivery = await dispatchWebhookToAppB(fullEvent);
    fullEvent.deliveryAttempts = 1;
    fullEvent.lastAttemptAt = new Date().toISOString();

    if (!delivery.attempted) {
      fullEvent.deliveryStatus = 'not_configured';
      fullEvent.error = delivery.message;
    } else if (delivery.delivered) {
      fullEvent.deliveryStatus = 'delivered';
    } else {
      fullEvent.deliveryStatus = 'failed';
      fullEvent.error = delivery.message;
    }

    this.integrationEvents.unshift(fullEvent);

    // Keep memory queue at reasonable length (last 100 events)
    if (this.integrationEvents.length > 100) {
      this.integrationEvents.pop();
    }

    // Sync to Supabase persistence if configured
    if (isSupabaseConfigured) {
      try {
        await supabasePersistIntegrationEvent(fullEvent);
      } catch (sbErr: any) {
        console.warn('[Supabase Sync Warning] Could not sync integration event to Supabase:', sbErr.message);
      }
    }

    return fullEvent;
  }

  public getIntegrationEvents(limit = 25): IntegrationEvent[] {
    return this.integrationEvents.slice(0, limit);
  }
}

export const ybfStore = new YbfStore();
