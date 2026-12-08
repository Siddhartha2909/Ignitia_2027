import crypto from "node:crypto";
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/server.js";
import Registration from "../src/models/Registration.js";
import Payment from "../src/models/Payment.js";

let mongoServer;
let httpServer;
let baseUrl;
let app;

const TEST_KEY_ID = "rzp_test_IgnitiaDemoKey123";
const TEST_KEY_SECRET = "test_secret_for_hmac_verification_only_987654321";
const TEST_WEBHOOK_SECRET = "test_webhook_secret_only_123456";

function extractCookiePair(response, cookieName) {
  const headers = response.headers.getSetCookie
    ? response.headers.getSetCookie()
    : [];
  const found = headers.find((h) => h.startsWith(`${cookieName}=`));
  return found ? found.split(";")[0] : null;
}

async function registerAndLogin(email, name = "Rahul Sharma") {
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      password: "Password@123",
      phone: "9876543210",
      college: "PSIT Kanpur",
    }),
  });
  assert.equal(regRes.status, 201);

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "Password@123" }),
  });
  assert.equal(loginRes.status, 200);
  const cookie = extractCookiePair(loginRes, "ignitia_token");
  assert.ok(cookie);
  return cookie;
}

function signRazorpayPayload(orderId, paymentId, secret = TEST_KEY_SECRET) {
  return crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

describe("IGNITIA Demo Registration & Razorpay TEST MODE Payment Gateway", () => {
  let ownerCookie;
  let otherUserCookie;
  let orderCounter = 1;

  before(async () => {
    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET =
      "test_jwt_secret_for_payment_integration_tests_1234567890";
    process.env.JWT_EXPIRES_IN = "1d";
    process.env.FRONTEND_URL = "http://localhost:5173";
    process.env.RAZORPAY_KEY_ID = TEST_KEY_ID;
    process.env.RAZORPAY_KEY_SECRET = TEST_KEY_SECRET;
    process.env.RAZORPAY_WEBHOOK_SECRET = TEST_WEBHOOK_SECRET;

    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    app = createApp();
    // Stub Razorpay orders.create network call while keeping real server validation & HMAC verification.
    app.locals.razorpayClient = {
      orders: {
        create: async (options) => ({
          id: `order_TestIgnitia${orderCounter++}`,
          entity: "order",
          amount: options.amount,
          currency: options.currency,
          receipt: options.receipt,
          status: "created",
          notes: options.notes,
        }),
      },
    };

    await new Promise((resolve) => {
      httpServer = app.listen(0, () => {
        const address = httpServer.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });

    ownerCookie = await registerAndLogin("owner@ignitia.edu", "Owner Student");
    otherUserCookie = await registerAndLogin("other@ignitia.edu", "Other Student");
  });

  after(async () => {
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  let primaryRegistrationId;
  let primaryOrderId;
  const primaryPaymentId = "pay_TestIgnitiaSuccess001";

  it("TEST 1: Registration creation sets PENDING status and ignores client-supplied amount", async () => {
    const res = await fetch(`${baseUrl}/api/registration`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({
        registrationType: "FESTIVAL_PASS",
        itemId: "ignitia-full-festival-pass",
        registrationCategory: "Full Festival Pass",
        amount: 1, // Attempted tampering — must be ignored by backend
        paymentStatus: "SUCCESS", // Attempted tampering — must remain PENDING
        participant: {
          fullName: "Rahul Sharma",
          email: "rahul@example.com",
          phone: "9876543210",
          college: "PSIT Kanpur",
        },
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.registration.paymentStatus, "PENDING");
    assert.equal(body.registration.amount, 524);
    assert.equal(body.registration.amountPaise, 52400);
    assert.equal(body.registration.isDemo, true);

    primaryRegistrationId = body.registration.id;
  });

  it("TEST 2: Razorpay order creation uses server fee and enforces registration ownership", async () => {
    // Non-owner must be blocked
    const forbiddenRes = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: otherUserCookie,
      },
      body: JSON.stringify({ registrationId: primaryRegistrationId }),
    });
    assert.equal(forbiddenRes.status, 403);

    // Owner creates order
    const res = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({ registrationId: primaryRegistrationId }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.keyId, TEST_KEY_ID);
    assert.equal(body.order.amount, 52400);
    assert.equal(body.order.currency, "INR");
    assert.equal(body.registration.paymentStatus, "PENDING");

    primaryOrderId = body.order.id;

    const paymentDoc = await Payment.findOne({ razorpayOrderId: primaryOrderId });
    assert.ok(paymentDoc);
    assert.equal(paymentDoc.status, "PENDING");
    assert.equal(paymentDoc.mode, "TEST");
    assert.equal(paymentDoc.amountPaise, 52400);
  });

  it("TEST 4: Invalid payment signature is rejected and updates status to FAILED", async () => {
    const res = await fetch(`${baseUrl}/api/payment/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({
        registrationId: primaryRegistrationId,
        razorpay_order_id: primaryOrderId,
        razorpay_payment_id: "pay_TamperedSig001",
        razorpay_signature: "0000000000000000000000000000000000000000000000000000000000000000",
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.status, "FAILED");

    const regDoc = await Registration.findById(primaryRegistrationId);
    assert.equal(regDoc.paymentStatus, "FAILED");
  });

  it("TEST 3 & 7: Valid HMAC SHA256 signature confirms payment and updates registration status to SUCCESS", async () => {
    // Re-create a fresh Razorpay order after the failed signature test
    const orderRes = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({ registrationId: primaryRegistrationId }),
    });
    const orderBody = await orderRes.json();
    assert.equal(orderRes.status, 201);
    primaryOrderId = orderBody.order.id;

    const validSignature = signRazorpayPayload(primaryOrderId, primaryPaymentId);

    const verifyRes = await fetch(`${baseUrl}/api/payment/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({
        registrationId: primaryRegistrationId,
        razorpay_order_id: primaryOrderId,
        razorpay_payment_id: primaryPaymentId,
        razorpay_signature: validSignature,
      }),
    });

    const verifyBody = await verifyRes.json();
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyBody.success, true);
    assert.equal(verifyBody.status, "SUCCESS");
    assert.equal(
      verifyBody.message,
      "Congratulations! Your IGNITIA registration is confirmed."
    );
    assert.equal(verifyBody.registration.paymentStatus, "SUCCESS");
    assert.equal(verifyBody.payment.paymentId, primaryPaymentId);

    const regDoc = await Registration.findById(primaryRegistrationId);
    assert.equal(regDoc.paymentStatus, "SUCCESS");
    assert.equal(regDoc.razorpayPaymentId, primaryPaymentId);

    const paymentDoc = await Payment.findOne({ razorpayOrderId: primaryOrderId });
    assert.equal(paymentDoc.status, "SUCCESS");
    assert.equal(paymentDoc.signatureVerified, true);
  });

  it("TEST 6: Duplicate payment verification is rejected with 409 Conflict", async () => {
    const validSignature = signRazorpayPayload(primaryOrderId, primaryPaymentId);

    const dupVerifyRes = await fetch(`${baseUrl}/api/payment/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({
        registrationId: primaryRegistrationId,
        razorpay_order_id: primaryOrderId,
        razorpay_payment_id: primaryPaymentId,
        razorpay_signature: validSignature,
      }),
    });

    const dupVerifyBody = await dupVerifyRes.json();
    assert.equal(dupVerifyRes.status, 409);
    assert.equal(dupVerifyBody.success, false);

    // Also block creating another order for an already-confirmed registration
    const dupOrderRes = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({ registrationId: primaryRegistrationId }),
    });
    assert.equal(dupOrderRes.status, 409);
  });

  it("TEST 5: Failed or cancelled payment marks registration and payment as FAILED", async () => {
    const regRes = await fetch(`${baseUrl}/api/registration`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({
        registrationType: "SINGLE_EVENT",
        itemId: "evt-workshops",
        participant: {
          fullName: "Rahul Sharma",
          email: "rahul@example.com",
          phone: "9876543210",
          college: "PSIT Kanpur",
        },
      }),
    });
    const regBody = await regRes.json();
    assert.equal(regRes.status, 201);
    assert.equal(regBody.registration.amount, 209);

    const orderRes = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({ registrationId: regBody.registration.id }),
    });
    const orderBody = await orderRes.json();
    assert.equal(orderRes.status, 201);

    const failRes = await fetch(`${baseUrl}/api/payment/failure`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({
        registrationId: regBody.registration.id,
        razorpay_order_id: orderBody.order.id,
        code: "USER_CANCELLED",
        description: "Payment cancelled by user in Razorpay Checkout.",
      }),
    });
    const failBody = await failRes.json();
    assert.equal(failRes.status, 200);
    assert.equal(failBody.status, "FAILED");
    assert.equal(failBody.registration.paymentStatus, "FAILED");

    const paymentDoc = await Payment.findOne({
      razorpayOrderId: orderBody.order.id,
    });
    assert.equal(paymentDoc.status, "FAILED");
    assert.equal(paymentDoc.failureCode, "USER_CANCELLED");
  });

  it("Rejects LIVE MODE Razorpay keys (rzp_live_*) strictly", async () => {
    const previousKeyId = process.env.RAZORPAY_KEY_ID;
    process.env.RAZORPAY_KEY_ID = "rzp_live_ShouldNeverBeAllowed";

    const regRes = await fetch(`${baseUrl}/api/registration`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({
        registrationType: "SINGLE_EVENT",
        itemId: "evt-workshops",
        participant: {
          fullName: "Rahul Sharma",
          email: "rahul@example.com",
          phone: "9876543210",
          college: "PSIT Kanpur",
        },
      }),
    });
    const regBody = await regRes.json();

    const orderRes = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({ registrationId: regBody.registration.id }),
    });

    process.env.RAZORPAY_KEY_ID = previousKeyId;
    assert.equal(orderRes.status, 500);
  });

  it("Verifies Razorpay webhook signature and reconciles payment.captured", async () => {
    const regRes = await fetch(`${baseUrl}/api/registration`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({
        registrationType: "SINGLE_EVENT",
        itemId: "evt-workshops",
        participant: {
          fullName: "Rahul Sharma",
          email: "rahul@example.com",
          phone: "9876543210",
          college: "PSIT Kanpur",
        },
      }),
    });
    const regBody = await regRes.json();

    const orderRes = await fetch(`${baseUrl}/api/payment/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: ownerCookie,
      },
      body: JSON.stringify({ registrationId: regBody.registration.id }),
    });
    const orderBody = await orderRes.json();

    const rawPayload = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_WebhookCaptured001",
            order_id: orderBody.order.id,
          },
        },
      },
    });

    const webhookSig = crypto
      .createHmac("sha256", TEST_WEBHOOK_SECRET)
      .update(rawPayload)
      .digest("hex");

    const webhookRes = await fetch(`${baseUrl}/api/payment/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-razorpay-signature": webhookSig,
      },
      body: rawPayload,
    });
    assert.equal(webhookRes.status, 200);

    const updatedReg = await Registration.findById(regBody.registration.id);
    assert.equal(updatedReg.paymentStatus, "SUCCESS");
    assert.equal(updatedReg.razorpayPaymentId, "pay_WebhookCaptured001");
  });
});
