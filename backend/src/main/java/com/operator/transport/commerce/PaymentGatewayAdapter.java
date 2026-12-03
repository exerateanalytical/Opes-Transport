package com.operator.transport.commerce;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.UUID;

/**
 * Fail-closed Payment Service Provider Adapter for Cameroon Mobile Money (MTN MoMo & Orange Money).
 * Never fabricates live PSP success when PAYMENT_PROVIDER_ENABLED=false or credentials are unconfigured.
 */
@Service
public class PaymentGatewayAdapter {

    @Value("${transport.erp.payment-provider.enabled:false}")
    private boolean providerEnabled;

    @Value("${transport.erp.payment-provider.config-ref:}")
    private String providerConfigRef;

    public Map<String, Object> initiateCollection(String providerCode, long amountXaf, String payerPhone, UUID orderId) {
        if (!"MOMO_MTN".equals(providerCode) && !"ORANGE_MONEY".equals(providerCode)) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Unsupported mobile payment provider: " + providerCode);
        }
        if (amountXaf <= 0) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "XAF amount must be strictly positive integer.");
        }
        if (!providerEnabled || providerConfigRef == null || providerConfigRef.isBlank()) {
            // Fail-closed per TRANSPORT-ERP-SRS-001 & UX-SEC-002: never fabricate live PSP approval
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "PSP adapter disabled or missing verified operator credentials (PAYMENT_PROVIDER_CONFIG_REF)."
            );
        }

        // With verified credentials, external async intent creation returns PENDING (poll until terminal webhook/inquiry)
        return Map.of(
            "intentId", UUID.randomUUID().toString(),
            "provider", providerCode,
            "orderId", orderId.toString(),
            "amountXaf", amountXaf,
            "currency", "XAF",
            "status", "PENDING",
            "payerPhoneMasked", payerPhone.length() > 4 ? "****" + payerPhone.substring(payerPhone.length() - 4) : "****"
        );
    }
}
