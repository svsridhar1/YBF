import { YbfEvent, Registration, Booking, MembershipPlan, ContactEnquiry, BusinessListing, BusinessPromotionEnquiry, Lead, IntegrationEvent } from '../types/index.js';

class ApiClient {
  private baseUrl = '/api/v1';

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });

    if (!res.ok) {
      let errorMessage = `API request failed with status ${res.status}`;
      try {
        const errorData = await res.json();
        errorMessage = errorData.error || errorMessage;
      } catch {
        // ignore json parse error
      }
      throw new Error(errorMessage);
    }

    return res.json() as Promise<T>;
  }

  // Health
  public async getHealth() {
    return this.request<any>('/health');
  }

  // Events
  public async getEvents(period?: string): Promise<{ success: boolean; events: YbfEvent[]; count: number }> {
    const query = period && period !== 'All' ? `?period=${encodeURIComponent(period)}` : '';
    return this.request<{ success: boolean; events: YbfEvent[]; count: number }>(`/events${query}`);
  }

  public async getEventById(eventId: string): Promise<{ success: boolean; event: YbfEvent }> {
    return this.request<{ success: boolean; event: YbfEvent }>(`/events/${eventId}`);
  }

  // Registration & Bookings
  public async registerForEvent(
    eventId: string,
    data: {
      fullName: string;
      email: string;
      phone: string;
      company: string;
      role: string;
      city: string;
      notes?: string;
    }
  ): Promise<{ success: boolean; isIdempotentReplay: boolean; registration: Registration; booking: Booking; message: string }> {
    const idempotencyKey = `reg-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    return this.request<{ success: boolean; isIdempotentReplay: boolean; registration: Registration; booking: Booking; message: string }>(
      `/events/${eventId}/registrations`,
      {
        method: 'POST',
        headers: {
          'X-Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({ ...data, idempotencyKey }),
      }
    );
  }

  public async getBooking(bookingIdOrRef: string): Promise<{ success: boolean; booking: Booking }> {
    return this.request<{ success: boolean; booking: Booking }>(`/bookings/${bookingIdOrRef}`);
  }

  // Membership
  public async getMembership(): Promise<{ success: boolean; tiers: MembershipPlan[]; summary: string }> {
    return this.request<{ success: boolean; tiers: MembershipPlan[]; summary: string }>('/membership');
  }

  // Enquiries
  public async submitContactEnquiry(data: {
    fullName: string;
    email: string;
    phone: string;
    company: string;
    city: string;
    type?: 'general' | 'membership' | 'chapter' | 'partnership' | 'volunteer';
    founderStatus?: string;
    areaOfInterest?: string;
    message: string;
  }): Promise<{ success: boolean; enquiry: ContactEnquiry; message: string }> {
    const idempotencyKey = `enq-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    return this.request<{ success: boolean; enquiry: ContactEnquiry; message: string }>('/contact/enquiries', {
      method: 'POST',
      headers: {
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ ...data, idempotencyKey }),
    });
  }

  // Business Promotion Enquiry
  public async submitBusinessPromotion(data: {
    businessName: string;
    contactName: string;
    email: string;
    phone: string;
    category: string;
    website: string;
    city: string;
    description: string;
    communityOffer: string;
  }): Promise<{ success: boolean; enquiry: BusinessPromotionEnquiry; message: string }> {
    const idempotencyKey = `biz-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    return this.request<{ success: boolean; enquiry: BusinessPromotionEnquiry; message: string }>('/business-promotion/enquiries', {
      method: 'POST',
      headers: {
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ ...data, idempotencyKey }),
    });
  }

  // Leads / Waitlist
  public async submitLead(data: {
    fullName: string;
    email: string;
    phone?: string;
    company?: string;
    city?: string;
    notes?: string;
    source?: 'website_hero' | 'waitlist' | 'event_inquiry' | 'assistant';
  }): Promise<{ success: boolean; lead: Lead; message: string }> {
    const idempotencyKey = `lead-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    return this.request<{ success: boolean; lead: Lead; message: string }>('/leads', {
      method: 'POST',
      headers: {
        'X-Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ ...data, idempotencyKey }),
    });
  }

  // Checkout Simulation
  public async simulateCheckout(data: {
    sessionId: string;
    status: 'checkout.started' | 'payment.success' | 'payment.failed';
    bookingId?: string;
    amount?: number;
    currency?: string;
    customerEmail?: string;
  }) {
    return this.request<any>('/checkout/status', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Integration Events Log
  public async getIntegrationEvents(limit = 25): Promise<{ success: boolean; integrationEvents: IntegrationEvent[]; count: number }> {
    return this.request<{ success: boolean; integrationEvents: IntegrationEvent[]; count: number }>(`/integration/events?limit=${limit}`);
  }

  // Business Listings
  public async getBusinessListings(category?: string, query?: string): Promise<{ success: boolean; listings: BusinessListing[]; count: number }> {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (query) params.append('q', query);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return this.request<{ success: boolean; listings: BusinessListing[]; count: number }>(`/business-listings${queryString}`);
  }

  // Blogs
  public async getBlogs(): Promise<{ success: boolean; blogs: any[]; count: number }> {
    return this.request<{ success: boolean; blogs: any[]; count: number }>('/blogs');
  }

  // AI Assistant
  public async chatWithAssistant(message: string, history: any[] = []): Promise<{
    success: boolean;
    message: string;
    suggestedAction?: { label: string; route: string };
    eventsFound?: YbfEvent[];
  }> {
    return this.request<any>('/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    });
  }
}

export const api = new ApiClient();
