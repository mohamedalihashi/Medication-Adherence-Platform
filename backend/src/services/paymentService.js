import crypto from 'crypto';
import env from '../config/env.js';
import { PAYMENT_METHOD } from '../models/Payment.js';

/**
 * Mobile money payment integration for Somalia (EVC Plus & Sahal) via the
 * WaafiPay Hosted/Direct API. The two wallets share the same gateway and
 * differ only by credentials, so a single implementation handles both.
 *
 * If credentials are not configured, the service runs in "simulation" mode so
 * the rest of the platform remains fully functional during development.
 */

const getConfig = (method) => {
  if (method === PAYMENT_METHOD.SAHAL) return env.sahal;
  return env.evcPlus;
};

const isConfigured = (config) =>
  Boolean(config.apiUrl && config.merchantUid && config.apiUserId && config.apiKey);

export const generateReference = () =>
  `PAY-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

/**
 * Request a payment from the customer's mobile money wallet.
 * @returns {Promise<{success:boolean, transactionId?:string, raw:object, message:string}>}
 */
export const requestPayment = async ({ method, phoneNumber, amount, currency = 'USD', reference, description }) => {
  const config = getConfig(method);

  if (!isConfigured(config)) {
    // Simulation mode for local development / demos.
    return {
      success: true,
      simulated: true,
      transactionId: `SIM-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
      message: `Simulated ${method} payment approved (gateway not configured)`,
      raw: { simulated: true, reference },
    };
  }

  const requestBody = {
    schemaVersion: '1.0',
    requestId: reference,
    timestamp: new Date().toISOString(),
    channelName: 'WEB',
    serviceName: 'API_PURCHASE',
    serviceParams: {
      merchantUid: config.merchantUid,
      apiUserId: config.apiUserId,
      apiKey: config.apiKey,
      paymentMethod: 'MWALLET_ACCOUNT',
      payerInfo: { accountNo: phoneNumber },
      transactionInfo: {
        referenceId: reference,
        invoiceId: reference,
        amount: String(amount),
        currency,
        description: description || 'Medication payment',
      },
    },
  };

  try {
    const response = await fetch(config.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    const raw = await response.json();
    const approved = raw?.responseCode === '2001' || raw?.responseMsg === 'RCS_SUCCESS';

    return {
      success: approved,
      transactionId: raw?.params?.transactionId || raw?.params?.referenceId,
      message: raw?.responseMsg || (approved ? 'Payment approved' : 'Payment failed'),
      raw,
    };
  } catch (error) {
    return {
      success: false,
      message: `Payment gateway error: ${error.message}`,
      raw: { error: error.message },
    };
  }
};

export default requestPayment;
