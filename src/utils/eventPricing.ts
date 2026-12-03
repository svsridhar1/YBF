export interface EventFeeInfo {
  isAvailable: boolean;
  isComplimentary: boolean;
  baseFee: number | null;
  gstPercent: number;
  gstAmount: number | null;
  total: number | null;
  passTier: string;
  formattedPrice: string;
  formattedPriceWithGst: string;
  priceNote: string;
  displayStatus: string;
}

/**
 * Extracts and calculates event fee details adhering strictly to:
 * 1. Checks all reasonable event fields: price, amount, ticket_price, ticketPrice, fee, registration_fee, event_fee, price_inr, ticket_price_inr, gst, tax.
 * 2. If fee is 0 or marked complimentary or price_label is COMPLIMENTARY: returns COMPLIMENTARY.
 * 3. If fee is > 0: calculates base fee, GST, and total.
 * 4. If no amount field is exposed by the API, displays 'Fee details will be confirmed during registration.'
 */
export function getEventFeeInfo(event?: any): EventFeeInfo {
  const passTier = event?.passTier || 'Executive Delegate Seat';

  if (!event) {
    return {
      isAvailable: false,
      isComplimentary: false,
      baseFee: null,
      gstPercent: 18,
      gstAmount: null,
      total: null,
      passTier,
      formattedPrice: 'Fee to be confirmed',
      formattedPriceWithGst: 'Fee details will be confirmed during registration.',
      priceNote: '',
      displayStatus: 'Fee details will be confirmed during registration.',
    };
  }

  // Check if explicitly complimentary
  const labelUpper = String(event.price_label || '').toUpperCase();
  if (
    event.complimentary === true ||
    labelUpper.includes('COMPLIMENTARY') ||
    labelUpper.includes('FREE')
  ) {
    return {
      isAvailable: true,
      isComplimentary: true,
      baseFee: 0,
      gstPercent: 0,
      gstAmount: 0,
      total: 0,
      passTier,
      formattedPrice: 'COMPLIMENTARY',
      formattedPriceWithGst: 'COMPLIMENTARY',
      priceNote: 'Exclusive invite for verified founders',
      displayStatus: 'COMPLIMENTARY',
    };
  }

  // Look for any exposed numerical fee/amount in existing fields
  const feeCandidates = [
    event.price,
    event.amount,
    event.ticket_price,
    event.ticketPrice,
    event.fee,
    event.registration_fee,
    event.event_fee,
    event.price_inr,
    event.ticket_price_inr,
  ];

  const feeValue = feeCandidates.find((v) => typeof v === 'number');

  if (feeValue === 0) {
    return {
      isAvailable: true,
      isComplimentary: true,
      baseFee: 0,
      gstPercent: 0,
      gstAmount: 0,
      total: 0,
      passTier,
      formattedPrice: 'COMPLIMENTARY',
      formattedPriceWithGst: 'COMPLIMENTARY',
      priceNote: 'Exclusive invite for verified founders',
      displayStatus: 'COMPLIMENTARY',
    };
  }

  if (typeof feeValue === 'number' && feeValue > 0) {
    const gstPercent = typeof event.gst === 'number' ? event.gst : (typeof event.tax === 'number' ? event.tax : 18);
    const gstAmount = Math.round((feeValue * gstPercent) / 100);
    const total = typeof event.total === 'number' ? event.total : (feeValue + gstAmount);
    const inrFormatted = `₹${feeValue.toLocaleString('en-IN')}`;
    const totalFormatted = `₹${total.toLocaleString('en-IN')}`;

    return {
      isAvailable: true,
      isComplimentary: false,
      baseFee: feeValue,
      gstPercent,
      gstAmount,
      total,
      passTier,
      formattedPrice: inrFormatted,
      formattedPriceWithGst: `${inrFormatted} + GST`,
      priceNote: `+ ${gstPercent}% applicable GST`,
      displayStatus: inrFormatted,
    };
  }

  // Fallback if no numerical fee is provided
  return {
    isAvailable: false,
    isComplimentary: false,
    baseFee: null,
    gstPercent: 18,
    gstAmount: null,
    total: null,
    passTier,
    formattedPrice: 'To be confirmed',
    formattedPriceWithGst: 'Fee details will be confirmed during registration.',
    priceNote: '',
    displayStatus: 'Fee details will be confirmed during registration.',
  };
}
