import crypto from 'crypto';
import { IntegrationEvent, WebhookDeliveryResult } from '../src/types/index.js';

export async function dispatchWebhookToAppB(event: IntegrationEvent): Promise<WebhookDeliveryResult> {
  const webhookUrl = process.env.APP_B_WEBHOOK_URL;
  const webhookSecret = process.env.APP_B_WEBHOOK_SECRET || 'ybf_default_app_b_secret';

  if (!webhookUrl || webhookUrl.includes('example.com') || webhookUrl.trim() === '') {
    return {
      attempted: false,
      delivered: false,
      message: 'APP_B_WEBHOOK_URL not configured. Event persisted in integration queue for App B sync.',
    };
  }

  const payload = JSON.stringify(event);
  const signature = crypto.createHmac('sha256', webhookSecret).update(payload).digest('hex');

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-App-Signature': `sha256=${signature}`,
        'X-Secretariat-Signature': `sha256=${signature}`,
        'X-YBF-Signature': `sha256=${signature}`,
        'X-YBF-Event': event.event,
        'X-YBF-Event-Id': event.eventId,
        'X-Idempotency-Key': event.idempotencyKey,
        'Idempotency-Key': event.idempotencyKey,
        'User-Agent': 'YBF-AppA-Webhook-Dispatcher/1.0',
      },
      body: payload,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (response.ok) {
      return {
        attempted: true,
        delivered: true,
        statusCode: response.status,
        message: `Delivered to App B webhook (${response.status})`,
      };
    } else {
      const errorText = await response.text().catch(() => '');
      return {
        attempted: true,
        delivered: false,
        statusCode: response.status,
        message: `App B responded with status ${response.status}: ${errorText.slice(0, 150)}`,
      };
    }
  } catch (err: any) {
    return {
      attempted: true,
      delivered: false,
      message: `Failed to deliver to App B webhook: ${err.message || 'Connection refused/timeout'}`,
    };
  }
}
