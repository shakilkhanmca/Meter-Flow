package com.meterflow.controller;

import com.meterflow.model.UsageSummary;
import com.meterflow.model.User;
import com.meterflow.repository.UsageSummaryRepository;
import com.meterflow.repository.UserRepository;
import com.meterflow.security.UserDetailsImpl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/billing")
public class BillingController {

    private static final Logger logger = LoggerFactory.getLogger(BillingController.class);

    @Autowired
    private UsageSummaryRepository usageSummaryRepository;

    @Autowired
    private UserRepository userRepository;

    @Value("${stripe.secret.key:DEMO_MODE}")
    private String stripeSecretKey;

    // Plan pricing in cents (USD)
    private static final Map<String, Long> PLAN_PRICES = Map.of(
            "free",       0L,
            "basic",      900L,   // $9.00
            "pro",        2900L,  // $29.00
            "enterprise", 9900L   // $99.00
    );

    // Plan display prices
    private static final Map<String, String> PLAN_DISPLAY_PRICES = Map.of(
            "free",       "$0",
            "basic",      "$9",
            "pro",        "$29",
            "enterprise", "$99"
    );

    private User getCurrentUser() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userDetails.getId()).orElseThrow();
    }

    private boolean isStripeConfigured() {
        return stripeSecretKey != null
                && !stripeSecretKey.isBlank()
                && !stripeSecretKey.equals("DEMO_MODE")
                && !stripeSecretKey.equals("sk_test_mock")
                && stripeSecretKey.startsWith("sk_");
    }

    // ─── GET /api/billing/usage ───────────────────────────────────────────────
    @GetMapping("/usage")
    public ResponseEntity<?> getUsage() {
        User user = getCurrentUser();
        String currentMonth = YearMonth.now().toString();

        UsageSummary summary = usageSummaryRepository.findByUserAndMonth(user, currentMonth)
                .orElseGet(() -> {
                    UsageSummary s = UsageSummary.builder()
                            .user(user)
                            .month(currentMonth)
                            .apiCallCount(0)
                            .billedAmount(BigDecimal.ZERO)
                            .plan(user.getPlan())
                            .build();
                    return usageSummaryRepository.save(s);
                });

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("usage", summary);
        response.put("stripeConfigured", isStripeConfigured());
        return ResponseEntity.ok(response);
    }

    // ─── GET /api/billing/history ─────────────────────────────────────────────
    @GetMapping("/history")
    public ResponseEntity<?> getHistory() {
        User user = getCurrentUser();
        List<UsageSummary> history = usageSummaryRepository.findTop6ByUserOrderByMonthDesc(user);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("history", history);
        return ResponseEntity.ok(response);
    }

    // ─── POST /api/billing/create-order ──────────────────────────────────────
    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, String> request) {
        String plan = request.get("plan");
        User user = getCurrentUser();

        if (plan == null || !PLAN_PRICES.containsKey(plan)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", "Invalid plan: " + plan));
        }

        // ── FREE plan: just update directly, no payment needed ─────────────
        if ("free".equals(plan)) {
            user.setPlan("free");
            user.setPlanExpiresAt(null);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Downgraded to Free plan successfully.",
                    "plan", "free"
            ));
        }

        // ── DEMO MODE (no real Stripe key) ────────────────────────────────
        if (!isStripeConfigured()) {
            logger.info("DEMO MODE: Creating checkout session for user {} to plan '{}'", user.getEmail(), plan);
            
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "demo", true,
                    "url", "http://localhost:5173/checkout?plan=" + plan // Redirect to our simulated checkout UI
            ));
        }

        // ── REAL STRIPE PAYMENT ────────────────────────────────────────────
        try {
            com.stripe.Stripe.apiKey = stripeSecretKey;

            com.stripe.param.checkout.SessionCreateParams params =
                    com.stripe.param.checkout.SessionCreateParams.builder()
                            .addPaymentMethodType(com.stripe.param.checkout.SessionCreateParams.PaymentMethodType.CARD)
                            .setMode(com.stripe.param.checkout.SessionCreateParams.Mode.PAYMENT)
                            .setSuccessUrl("http://localhost:5173/billing?success=true&plan=" + plan)
                            .setCancelUrl("http://localhost:5173/billing?canceled=true")
                            .addLineItem(
                                    com.stripe.param.checkout.SessionCreateParams.LineItem.builder()
                                            .setQuantity(1L)
                                            .setPriceData(
                                                    com.stripe.param.checkout.SessionCreateParams.LineItem.PriceData.builder()
                                                            .setCurrency("usd")
                                                            .setUnitAmount(PLAN_PRICES.get(plan))
                                                            .setProductData(
                                                                    com.stripe.param.checkout.SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                            .setName("MeterFlow " + capitalize(plan) + " Plan")
                                                                            .setDescription("Monthly subscription — " + PLAN_DISPLAY_PRICES.get(plan) + "/month")
                                                                            .build()
                                                            )
                                                            .build()
                                            )
                                            .build()
                            )
                            .putMetadata("userId", user.getId().toString())
                            .putMetadata("plan", plan)
                            .build();

            com.stripe.model.checkout.Session session =
                    com.stripe.model.checkout.Session.create(params);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "url", session.getUrl()
            ));

        } catch (Exception e) {
            logger.error("Stripe error for user {}: {}", user.getEmail(), e.getMessage());
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "error", "Stripe payment failed: " + e.getMessage()
            ));
        }
    }

    // ─── POST /api/billing/webhook (Stripe webhook callback) ─────────────────
    @PostMapping("/webhook")
    public ResponseEntity<?> handleWebhook(@RequestBody String payload,
                                           @RequestHeader(value = "Stripe-Signature", required = false) String sigHeader) {
        // In production: verify Stripe signature using your webhook secret
        // For now, log and accept
        logger.info("Stripe webhook received");
        return ResponseEntity.ok().build();
    }

    // ─── POST /api/billing/process-demo-payment ──────────────────────────────
    @PostMapping("/process-demo-payment")
    public ResponseEntity<?> processDemoPayment(@RequestBody Map<String, String> request) {
        String plan = request.get("plan");
        User user = getCurrentUser();

        if (plan == null || !PLAN_PRICES.containsKey(plan)) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "Invalid plan"));
        }

        logger.info("DEMO MODE: Processing simulated payment and upgrading user {} to plan '{}'", user.getEmail(), plan);
        
        // Actually upgrade the user in the database
        user.setPlan(plan);
        user.setPlanExpiresAt(LocalDateTime.now().plusMonths(1));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Payment successful! Plan upgraded to " + capitalize(plan) + ".",
                "plan", plan
        ));
    }

    private String capitalize(String s) {
        if (s == null || s.isEmpty()) return s;
        return s.substring(0, 1).toUpperCase() + s.substring(1);
    }
}
