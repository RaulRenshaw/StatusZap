import { request } from "@/shared/services/http";
import type {
  Subscription,
  SubscriptionConfig,
  SubscriptionCheckoutResponse,
} from "@/modules/subscription/types";

const REUSABLE_STATUSES = {
  PENDING: "pending",
  AUTHORIZED: "authorized",
  CANCELED: "canceled",
  PAST_DUE: "past_due",
  UNKNOWN: "unknown",
} as const;

function normalizeStatus(raw: string | null | undefined): Subscription["status"] {
  const normalized = (raw ?? "").toLowerCase();
  if (normalized === REUSABLE_STATUSES.PENDING) return REUSABLE_STATUSES.PENDING;
  if (normalized === REUSABLE_STATUSES.AUTHORIZED) return REUSABLE_STATUSES.AUTHORIZED;
  if (normalized === REUSABLE_STATUSES.CANCELED) return REUSABLE_STATUSES.CANCELED;
  if (normalized === REUSABLE_STATUSES.PAST_DUE) return REUSABLE_STATUSES.PAST_DUE;
  return REUSABLE_STATUSES.UNKNOWN;
}

function normalizeSubscription(subscription: Subscription): Subscription {
  return {
    ...subscription,
    status: normalizeStatus(subscription.status),
  };
}

export const subscriptionService = {
  getConfig: () =>
    request<SubscriptionConfig>("/subscriptions/config"),

  getMe: (): Promise<Subscription | null> =>
    request<Subscription>("/subscriptions/me")
      .then((subscription) => normalizeSubscription(subscription))
      .catch((e: any) => {
      if (e?.status === 404) return null;
      throw e;
    }),

  checkout: () =>
  request<SubscriptionCheckoutResponse>("/subscriptions/checkout", {
    method: "POST",
  }),

  cancel: () =>
    request<Subscription>("/subscriptions/cancel", { method: "POST" })
      .then((subscription) => normalizeSubscription(subscription)),
};
