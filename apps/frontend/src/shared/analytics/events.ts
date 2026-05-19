import { track } from "@vercel/analytics";

export type ProductEventName =
  | "signup_started"
  | "signup_completed"
  | "first_os_created"
  | "first_whatsapp_sent"
  | "paywall_viewed"
  | "checkout_started"
  | "pix_generated"
  | "payment_approved"
  | "premium_activated"
  | "os_limit_reached";

export function trackProductEvent(name: ProductEventName, properties?: Record<string, unknown>) {
  try {
    track(name, properties as Record<string, string | number | boolean | null>);
  } catch {
    // analytics must never break product flows
  }
}
