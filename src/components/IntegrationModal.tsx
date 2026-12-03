import React, { useState, useEffect } from 'react';
import { X, CheckCircle, AlertCircle, RefreshCw, Webhook, Database, FileText, Send, Shield } from 'lucide-react';
import { api } from '../services/apiClient.js';
import { IntegrationEvent } from '../types/index.js';

interface IntegrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IntegrationModal: React.FC<IntegrationModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'contract' | 'simulator'>('overview');
  const [health, setHealth] = useState<any>(null);
  const [events, setEvents] = useState<IntegrationEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [simStatus, setSimStatus] = useState<string>('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [h, ev] = await Promise.all([
        api.getHealth(),
        api.getIntegrationEvents(25)
      ]);
      setHealth(h);
      setEvents(ev.integrationEvents || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const handleSimulateCheckout = async (status: 'checkout.started' | 'payment.success' | 'payment.failed') => {
    setSimStatus('Simulating...');
    try {
      const res = await api.simulateCheckout({
        sessionId: `sim-sess-${Date.now()}`,
        status,
        amount: 2500,
        currency: 'INR',
        customerEmail: 'demo.founder@example.com',
      });
      setSimStatus(`Recorded: ${status}`);
      loadData();
    } catch (err: any) {
      setSimStatus(`Error: ${err.message}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs" onClick={onClose} />

      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col z-10 border border-stone-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-stone-900 font-display text-base">
                App B Integration & API Health Dashboard
              </h3>
              <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                DEMO ENVIRONMENT
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1">
              Verifying baseline API contracts, outbound webhook dispatch, and Supabase persistence readiness
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 text-stone-400 hover:text-stone-700 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-stone-200 bg-white px-5 gap-6 text-xs font-medium text-stone-600">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'overview' ? 'border-stone-900 text-stone-950 font-semibold' : 'border-transparent hover:text-stone-900'
            }`}
          >
            System Health & Architecture
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`py-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'events' ? 'border-stone-900 text-stone-950 font-semibold' : 'border-transparent hover:text-stone-900'
            }`}
          >
            <span>Integration Events Queue</span>
            <span className="bg-stone-100 text-stone-800 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
              {events.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('contract')}
            className={`py-3 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'contract' ? 'border-stone-900 text-stone-950 font-semibold' : 'border-transparent hover:text-stone-900'
            }`}
          >
            Baseline API Contract
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`py-3 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'simulator' ? 'border-stone-900 text-stone-950 font-semibold' : 'border-transparent hover:text-stone-900'
            }`}
          >
            Checkout & Webhook Simulator
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 text-sm">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Architecture Rule Callout */}
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-md text-xs space-y-1.5">
                <p className="font-semibold text-stone-900">Strict Data Boundary Contract:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-stone-600">
                  <div className="p-2.5 bg-white border border-stone-200 rounded">
                    <span className="font-semibold text-stone-900">App A (Client Experience):</span>
                    <p className="mt-0.5 text-stone-500">Owns customer-facing transactions, event registrations, membership applications, and directory submissions.</p>
                  </div>
                  <div className="p-2.5 bg-white border border-stone-200 rounded">
                    <span className="font-semibold text-stone-900">App B (Digital Secretariat):</span>
                    <p className="mt-0.5 text-stone-500">Owns operational intelligence, CRM routing, founder matching, and follow-ups. Consumes App A via REST and Webhooks.</p>
                  </div>
                </div>
              </div>

              {/* Status Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 border border-stone-200 rounded-md bg-white">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-stone-500 font-medium">Service Health</span>
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-lg font-bold text-stone-900 mt-2 font-display">
                    {health?.status === 'healthy' ? 'Operational' : 'Checking...'}
                  </p>
                  <p className="text-xs text-stone-400 mt-1">YBF_APP_A v1.0.0</p>
                </div>

                <div className="p-4 border border-stone-200 rounded-md bg-white">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-stone-500 font-medium">App B Outbound Webhook</span>
                    <Webhook className="w-4 h-4 text-amber-600" />
                  </div>
                  <p className="text-sm font-semibold text-stone-900 mt-2">
                    {health?.integrations?.app_b_webhook?.status === 'active' ? 'Active Dispatch' : 'Queue Mode'}
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    {health?.integrations?.app_b_webhook?.note || 'Outbound webhook dispatcher ready'}
                  </p>
                </div>

                <div className="p-4 border border-stone-200 rounded-md bg-white">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-stone-500 font-medium">Persistence Layer</span>
                    <Database className="w-4 h-4 text-stone-700" />
                  </div>
                  <p className="text-sm font-semibold text-stone-900 mt-2">
                    {health?.integrations?.supabase?.configured ? 'Supabase Connected' : 'Resilient In-Memory + Supabase Schema Ready'}
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    Server-side only · Service key protected
                  </p>
                </div>
              </div>

              {/* Refresh Button */}
              <div className="flex justify-end">
                <button
                  onClick={loadData}
                  disabled={loading}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs text-stone-600 hover:text-stone-900 bg-stone-100 rounded border border-stone-200 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Refresh Diagnostics
                </button>
              </div>

            </div>
          )}

          {activeTab === 'events' && (
            <div className="space-y-4">
              <p className="text-xs text-stone-500">
                Live stream of transactional events generated by user actions (Registrations, Enquiries, Leads). App B receives these payloads with standard envelopes and HMAC-SHA256 signatures.
              </p>

              {events.length === 0 ? (
                <div className="text-center py-10 text-stone-400 text-xs">
                  No integration events recorded yet. Register for an event or submit a membership enquiry to generate live events!
                </div>
              ) : (
                <div className="space-y-3 font-mono text-xs">
                  {events.map((ev, idx) => (
                    <div key={idx} className="p-3.5 border border-stone-200 rounded bg-stone-50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900 text-xs">
                          {ev.event}
                        </span>
                        <div className="flex items-center gap-2 text-[10px]">
                          <span className={`px-2 py-0.5 rounded font-sans font-medium ${
                            ev.deliveryStatus === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ev.deliveryStatus === 'not_configured'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-stone-200 text-stone-800'
                          }`}>
                            {ev.deliveryStatus === 'not_configured' ? 'Queued (URL not set)' : ev.deliveryStatus}
                          </span>
                          <span className="text-stone-400">
                            {new Date(ev.occurredAt).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>

                      <div className="text-stone-600 text-[11px] space-y-0.5">
                        <p><span className="text-stone-400">Event ID:</span> {ev.eventId}</p>
                        <p><span className="text-stone-400">Idempotency Key:</span> {ev.idempotencyKey}</p>
                      </div>

                      <pre className="p-2 bg-stone-900 text-amber-200 rounded text-[11px] overflow-x-auto max-h-36">
                        {JSON.stringify(ev.data, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'contract' && (
            <div className="space-y-4 text-xs">
              <p className="text-stone-600">
                The App A API Contract provides idempotent REST endpoints ready for consumption by App B:
              </p>

              <div className="border border-stone-200 rounded overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-stone-100 text-stone-700 font-semibold border-b border-stone-200">
                    <tr>
                      <th className="p-2.5">Method</th>
                      <th className="p-2.5">Endpoint</th>
                      <th className="p-2.5">Purpose</th>
                      <th className="p-2.5">Integration Event</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 font-mono text-[11px]">
                    <tr>
                      <td className="p-2.5 font-bold text-blue-600">GET</td>
                      <td className="p-2.5">/api/v1/health</td>
                      <td className="p-2.5 font-sans">Service health, webhook status & stats</td>
                      <td className="p-2.5 text-stone-400 font-sans">—</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-blue-600">GET</td>
                      <td className="p-2.5">/api/v1/events</td>
                      <td className="p-2.5 font-sans">List upcoming events (supports ?period=)</td>
                      <td className="p-2.5 text-stone-400 font-sans">—</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-blue-600">GET</td>
                      <td className="p-2.5">/api/v1/events/:eventId</td>
                      <td className="p-2.5 font-sans">Detailed event agenda, speaker & seats</td>
                      <td className="p-2.5 text-stone-400 font-sans">—</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-600">POST</td>
                      <td className="p-2.5">/api/v1/events/:id/registrations</td>
                      <td className="p-2.5 font-sans">Idempotent registration & booking creation</td>
                      <td className="p-2.5 font-sans text-stone-800">registration.created, booking.created, registration.confirmed</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-blue-600">GET</td>
                      <td className="p-2.5">/api/v1/bookings/:bookingId</td>
                      <td className="p-2.5 font-sans">Lookup attendee booking confirmation</td>
                      <td className="p-2.5 text-stone-400 font-sans">—</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-blue-600">GET</td>
                      <td className="p-2.5">/api/v1/membership</td>
                      <td className="p-2.5 font-sans">Membership tiers & application requirements</td>
                      <td className="p-2.5 text-stone-400 font-sans">—</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-600">POST</td>
                      <td className="p-2.5">/api/v1/contact/enquiries</td>
                      <td className="p-2.5 font-sans">Membership enquiry & chapter submission</td>
                      <td className="p-2.5 font-sans text-stone-800">membership.enquiry.created</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-600">POST</td>
                      <td className="p-2.5">/api/v1/business-promotion/enquiries</td>
                      <td className="p-2.5 font-sans">List Your Business submission</td>
                      <td className="p-2.5 font-sans text-stone-800">business.enquiry.created</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-600">POST</td>
                      <td className="p-2.5">/api/v1/leads</td>
                      <td className="p-2.5 font-sans">Community & mobile app waitlist lead capture</td>
                      <td className="p-2.5 font-sans text-stone-800">lead.created</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-600">POST</td>
                      <td className="p-2.5">/api/v1/checkout/status</td>
                      <td className="p-2.5 font-sans">Demo checkout simulation (no real charges)</td>
                      <td className="p-2.5 font-sans text-stone-800">checkout.started / payment.success</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-blue-600">GET</td>
                      <td className="p-2.5">/api/v1/integration/events</td>
                      <td className="p-2.5 font-sans">Poll integration events queue</td>
                      <td className="p-2.5 text-stone-400 font-sans">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'simulator' && (
            <div className="space-y-5 text-xs">
              <div className="p-4 bg-stone-50 border border-stone-200 rounded">
                <h4 className="font-semibold text-stone-900 text-sm">Demo Checkout Simulator</h4>
                <p className="text-stone-500 mt-1">
                  Per Section 22: Simulate payment state transitions so App B can receive checkout lifecycle events without real payment gateways.
                </p>
                <div className="flex flex-wrap gap-2.5 mt-4">
                  <button
                    onClick={() => handleSimulateCheckout('checkout.started')}
                    className="px-3 py-2 bg-stone-800 text-white rounded hover:bg-stone-700 transition-colors"
                  >
                    Simulate: checkout.started
                  </button>
                  <button
                    onClick={() => handleSimulateCheckout('payment.success')}
                    className="px-3 py-2 bg-emerald-800 text-white rounded hover:bg-emerald-700 transition-colors"
                  >
                    Simulate: payment.success
                  </button>
                  <button
                    onClick={() => handleSimulateCheckout('payment.failed')}
                    className="px-3 py-2 bg-rose-800 text-white rounded hover:bg-rose-700 transition-colors"
                  >
                    Simulate: payment.failed
                  </button>
                </div>
                {simStatus && (
                  <p className="mt-3 text-stone-800 font-medium">{simStatus}</p>
                )}
              </div>

              <div className="p-4 bg-stone-50 border border-stone-200 rounded">
                <h4 className="font-semibold text-stone-900 text-sm">Standard Webhook Envelope (Section 17)</h4>
                <pre className="p-3 bg-stone-900 text-stone-200 rounded mt-2 font-mono text-[11px] overflow-x-auto">
{`{
  "event": "registration.created",
  "source": "YBF_APP_A",
  "eventId": "ievt-1742080000-123",
  "occurredAt": "2026-10-06T08:30:00.000Z",
  "idempotencyKey": "reg-blr-8921-xyz",
  "data": {
    "registrationId": "reg-174208...",
    "bookingId": "book-174208...",
    "bookingReference": "YBF-BEN-492104",
    "eventId": "ybf-blr-01",
    "attendeeName": "Vikram Joshi",
    "attendeeEmail": "vikram@example.com",
    "attendeeCompany": "FlowSync AI"
  }
}`}
                </pre>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 bg-stone-50 flex justify-between items-center text-xs text-stone-500">
          <span>YBF Client Experience Platform · Integration Ready</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-stone-900 text-white rounded hover:bg-stone-800 text-xs font-medium cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
