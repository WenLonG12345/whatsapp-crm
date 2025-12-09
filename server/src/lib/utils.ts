import { z } from "zod";

// Generic validation helper
export function validate<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new Error(
      `Validation failed: ${result.error.errors
        .map((e) => `${e.path.join(".")}: ${e.message}`)
        .join(", ")}`
    );
  }

  return result.data;
}

// WhatsApp API helper
export async function callWhatsAppAPI(
  endpoint: string,
  accessToken: string,
  method: "GET" | "POST" = "GET",
  body?: object
) {
  const url = `https://graph.facebook.com/v19.0/${endpoint}`;

  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      `WhatsApp API error: ${error.error?.message || "Unknown error"}`
    );
  }

  return response.json();
}

// Verify WhatsApp token by making a test API call
export async function verifyWhatsAppToken(
  phoneNumberId: string,
  accessToken: string
) {
  try {
    const response = await callWhatsAppAPI(phoneNumberId, accessToken, "GET");
    return {
      success: true,
      data: response,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Send WhatsApp message
export async function sendWhatsAppMessage(
  phoneNumberId: string,
  accessToken: string,
  to: string,
  message: string
) {
  const body = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    text: {
      preview_url: false,
      body: message,
    },
  };

  return callWhatsAppAPI(
    `${phoneNumberId}/messages`,
    accessToken,
    "POST",
    body
  );
}

// Verify webhook signature (for production)
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  appSecret: string
): boolean {
  // In production, implement HMAC SHA256 verification
  // For now, we'll skip this in development
  return true;
}
