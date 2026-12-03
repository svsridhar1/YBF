export type EventPeriod = 'All' | 'Today' | 'This Week' | 'Next Week' | 'This Month' | 'Next Month';
export type EventFormat = 'in_person' | 'online';

export interface YbfEvent {
  id: string;
  title: string;
  tagline: string;
  description: string;
  date: string;
  displayDate: string;
  time: string;
  format: EventFormat;
  location: string;
  city: string;
  category: string;
  period: EventPeriod;
  host: string;
  hostRole: string;
  seatsTotal: number;
  seatsRemaining: number;
  agenda: { time: string; topic: string }[];
  faqs: { question: string; answer: string }[];
  duration?: string;
  amount?: number;
  price?: number;
  ticketPrice?: number;
  fee?: number;
  gst?: number;
  total?: number;
  passTier?: string;
  currency?: string;
  price_label?: string;
  complimentary?: boolean;
  whoShouldAttend?: string[];
  whatToExpect?: string[];
  image?: string;
  isDemo: boolean;
}

export interface Registration {
  id: string;
  eventId: string;
  eventTitle: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  city: string;
  notes?: string;
  bookingReference: string;
  status: 'confirmed' | 'waitlisted';
  createdAt: string;
  idempotencyKey: string;
}

export interface Booking {
  bookingId: string;
  eventId: string;
  registrationId: string;
  reference: string;
  attendee: {
    fullName: string;
    email: string;
    phone: string;
    company: string;
    role: string;
    city: string;
  };
  event: {
    title: string;
    date: string;
    displayDate: string;
    time: string;
    location: string;
    format: EventFormat;
  };
  status: 'confirmed' | 'pending' | 'cancelled';
  createdAt: string;
  idempotencyKey: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  idealFor: string;
  highlights: string[];
  ctaLabel: string;
  statusNote: string;
}

export interface ContactEnquiry {
  id: string;
  type: 'general' | 'membership' | 'chapter' | 'partnership' | 'volunteer';
  fullName: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  founderStatus?: string;
  areaOfInterest?: string;
  message: string;
  status: 'received' | 'processing';
  createdAt: string;
  idempotencyKey: string;
}

export interface BusinessListing {
  id: string;
  businessName: string;
  founderName: string;
  category: string;
  city: string;
  tagline: string;
  description: string;
  website: string;
  exclusiveOffer?: string;
  verifiedFounder: boolean;
  memberSince: string;
}

export interface BusinessPromotionEnquiry {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  category: string;
  website: string;
  city: string;
  description: string;
  communityOffer: string;
  status: 'received';
  createdAt: string;
  idempotencyKey: string;
}

export interface Lead {
  id: string;
  source: 'website_hero' | 'waitlist' | 'event_inquiry' | 'assistant';
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  city?: string;
  notes?: string;
  createdAt: string;
  idempotencyKey: string;
}

export interface IntegrationEvent {
  event: string;
  source: 'YBF_APP_A';
  eventId: string;
  occurredAt: string;
  idempotencyKey: string;
  deliveryStatus: 'delivered' | 'pending' | 'failed' | 'not_configured';
  deliveryAttempts: number;
  lastAttemptAt?: string;
  error?: string;
  data: Record<string, any>;
}

export interface WebhookDeliveryResult {
  attempted: boolean;
  delivered: boolean;
  statusCode?: number;
  message: string;
}
