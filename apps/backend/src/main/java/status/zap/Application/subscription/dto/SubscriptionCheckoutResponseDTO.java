package status.zap.Application.subscription.dto;

import java.util.UUID;

public record SubscriptionCheckoutResponseDTO(
        UUID subscriptionId,
        String externalReference,
        String mercadoPagoSubscriptionId,
        String paymentId,
        String checkoutUrl,
        String pixQrCodeBase64,
        String pixCopyPaste,
        String status,
        String accountPlan
) {}
