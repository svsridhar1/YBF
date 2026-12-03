import { GoogleGenAI } from '@google/genai';
import { ybfStore } from './store.js';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface AssistantResponse {
  message: string;
  suggestedAction?: {
    label: string;
    route: string;
    params?: Record<string, string>;
  };
  eventsFound?: any[];
}

export async function processAssistantMessage(
  userMessage: string,
  history: ChatMessage[] = []
): Promise<AssistantResponse> {
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const isKeyValid = geminiApiKey && !geminiApiKey.includes('MY_GEMINI_API_KEY') && geminiApiKey.trim() !== '';

  if (isKeyValid) {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });
      const events = await ybfStore.getEvents();
      const memberships = ybfStore.getMembership();

      const systemPrompt = `You are the YBF Personal Assistant for "YBF — Your Best Friend", India's founder networking community founded by Avikaa Singh with 2,000+ founders across Mumbai, Bengaluru, Delhi NCR, and pan-India.
Your role is to help visitors discover relevant founder events, explain membership circles (Community Member, Founders Circle, Own a Chapter), help them list their business or join the waitlist, and navigate the platform.

Tone: Warm, confident, entrepreneurial, empathetic, professional. Never sound robotic or generic.
Rules:
1. Speak knowledgeably about YBF events: Bengaluru Founder Breakfast, Pan-India AMA, Mumbai Evening Mixer, B2B Pricing Masterclass, Delhi Founder Circle, Annual Retreat.
2. If the user expresses interest in attending an event, direct them to view and register for that event.
3. If they inquire about membership, explain the distinction between Community Member (free/open waitlist) and Founders Circle (curated peer advisory cohort).
4. Never invent ticket prices or transaction costs. State clearly that events and membership details can be enquired online.
5. If the user provides their contact or wants someone from the community team to reach out, acknowledge and confirm.
6. Keep answers concise, actionable, and formatted cleanly with natural bullet points.

Current Events Available:
${JSON.stringify(events.map(e => ({ id: e.id, title: e.title, city: e.city, format: e.format, displayDate: e.displayDate, period: e.period })), null, 2)}

Current Membership Tiers:
${JSON.stringify(memberships.map(m => ({ id: m.id, name: m.name, subtitle: m.subtitle, idealFor: m.idealFor })), null, 2)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          { role: 'user', parts: [{ text: `${systemPrompt}\n\nVisitor: ${userMessage}` }] }
        ],
      });

      const replyText = response.text || '';

      // Infer helpful action button based on message intent
      let suggestedAction: AssistantResponse['suggestedAction'];
      const lower = userMessage.toLowerCase();
      if (lower.includes('event') || lower.includes('meetup') || lower.includes('mixer') || lower.includes('breakfast')) {
        suggestedAction = { label: 'Explore All Events', route: '/events' };
      } else if (lower.includes('member') || lower.includes('join') || lower.includes('circle') || lower.includes('apply')) {
        suggestedAction = { label: 'View Membership Tiers', route: '/membership' };
      } else if (lower.includes('business') || lower.includes('directory') || lower.includes('promote')) {
        suggestedAction = { label: 'Browse Business Directory', route: '/business-listing' };
      }

      return {
        message: replyText,
        suggestedAction,
      };
    } catch (err: any) {
      console.warn('[Assistant Gemini Error, using intelligent agent fallback]:', err.message);
    }
  }

  // Intelligent fallback assistant with structured intent matching & controlled tool lookup
  return processFallbackAssistant(userMessage);
}

function processFallbackAssistant(userMessage: string): AssistantResponse {
  const q = userMessage.toLowerCase().trim();
  const allEvents = ybfStore.getEventsSync();

  // 1. Events inquiry
  if (q.includes('event') || q.includes('meet') || q.includes('mixer') || q.includes('schedule') || q.includes('upcoming') || q.includes('workshop')) {
    if (q.includes('bengaluru') || q.includes('bangalore')) {
      const blr = allEvents.find(e => e.city.toLowerCase().includes('bengaluru'));
      return {
        message: `In Bengaluru, our flagship gathering is the **${blr?.title}** taking place on ${blr?.displayDate} at ${blr?.location}. It brings together 15 founders for an intimate, confidential session on unit economics and cash runway.\n\nWould you like to reserve a seat?`,
        suggestedAction: { label: 'Register for Bengaluru Breakfast', route: `/events/${blr?.id}` },
        eventsFound: blr ? [blr] : [],
      };
    }

    if (q.includes('mumbai') || q.includes('bkc')) {
      const mum = allEvents.find(e => e.city.toLowerCase().includes('mumbai'));
      return {
        message: `In Mumbai, we host the **${mum?.title}** at The Pavilion Club in Bandra Kurla Complex (BKC) on ${mum?.displayDate}. It features vertical breakout circles and founder-to-founder connections.\n\nSeats are limited to 30 founders.`,
        suggestedAction: { label: 'View Mumbai Mixer Details', route: `/events/${mum?.id}` },
        eventsFound: mum ? [mum] : [],
      };
    }

    if (q.includes('online') || q.includes('virtual') || q.includes('zoom')) {
      const onlineEvents = allEvents.filter(e => e.format === 'online');
      return {
        message: `We host weekly high-impact online sessions for our pan-India community:\n\n• **${onlineEvents[0]?.title}** (${onlineEvents[0]?.displayDate})\n• **${onlineEvents[1]?.title}** (${onlineEvents[1]?.displayDate})\n\nBoth are confidential and strictly unrecorded to facilitate honest financial dialogue.`,
        suggestedAction: { label: 'Browse Virtual Events', route: '/events' },
        eventsFound: onlineEvents,
      };
    }

    return {
      message: `YBF curates weekly gatherings designed around honest founder conversations rather than commercial elevator pitches. Here are upcoming highlights:\n\n• **Bengaluru Founder Breakfast**: Peer teardowns of unit economics (${allEvents[0]?.displayDate})\n• **Pan-India AMA**: Navigating cash crunches (${allEvents[1]?.displayDate})\n• **Mumbai Evening Mixer**: BKC founder networking (${allEvents[2]?.displayDate})\n• **Annual Founders Retreat**: 2-day Alibaug immersion in November\n\nWhich format or city interests you most?`,
      suggestedAction: { label: 'View All Upcoming Events', route: '/events' },
      eventsFound: allEvents.slice(0, 3),
    };
  }

  // 2. Membership inquiry
  if (q.includes('membership') || q.includes('join') || q.includes('circle') || q.includes('fee') || q.includes('cost') || q.includes('apply')) {
    return {
      message: `YBF offers three distinct paths into the community:\n\n1. **YBF Community Member**: Access to weekly virtual AMAs, city mixer invites, and the business directory.\n2. **YBF Founders Circle**: Our curated flagship peer advisory cohort with monthly closed-door dinners, private masterminds, and direct access to Avikaa Singh and advisory mentors.\n3. **Own a Chapter / City Lead**: Stewardship fellowship to launch and run YBF in your region.\n\nApplications are evaluated based on founder stage, values, and willingness to support fellow entrepreneurs.`,
      suggestedAction: { label: 'Explore & Apply for Membership', route: '/membership' },
    };
  }

  // 3. Business Listing inquiry
  if (q.includes('business') || q.includes('directory') || q.includes('promote') || q.includes('list my') || q.includes('offer')) {
    return {
      message: `The **YBF Business Directory** showcases verified ventures founded by community members across D2C, B2B SaaS, Health & Wellness, Design, FinTech, and Specialty F&B. Members also offer exclusive reciprocal deals to fellow founders.\n\nWould you like to explore verified businesses or list your own venture?`,
      suggestedAction: { label: 'Explore Business Directory', route: '/business-listing' },
    };
  }

  // 4. About YBF & Founder story
  if (q.includes('about') || q.includes('avikaa') || q.includes('who') || q.includes('what is ybf')) {
    return {
      message: `**YBF (Your Best Friend)** was created by Avikaa Singh to solve the isolation so many Indian entrepreneurs feel. After experiencing how surface-level traditional networking was, Avikaa created a high-trust ecosystem grounded in vulnerability, mutual accountability, and genuine peer support.\n\nToday, YBF unites 2,000+ founders across Mumbai, Bengaluru, Delhi NCR, Hyderabad, and beyond.`,
      suggestedAction: { label: 'Read Our Story', route: '/about' },
    };
  }

  // Default helpful response
  return {
    message: `Hello! I am your **YBF Personal Assistant**. I can help you discover upcoming founder mixers, explore the Founders Circle membership, browse verified member businesses, or join our community waitlist.\n\nHow can I help you today?`,
    suggestedAction: { label: 'Explore Upcoming Events', route: '/events' },
  };
}
