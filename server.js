require("dotenv").config();

const crypto = require("crypto");
const path = require("path");
const cors = require("cors");
const express = require("express");
const Razorpay = require("razorpay");

const app = express();
const PORT = process.env.PORT || 3000;

const PLAN_PRICES = {
  full: 12000,
  planner: 499,
  consult: 499,
  webinar: 299,
};

const PLAN_NAMES = {
  full: "8-Week Full Program",
  planner: "Fertility Planner PDF",
  consult: "Online Consultation",
  webinar: "Webinar Ticket",
};

const WEBINAR_CONFIRMATION_TEXT =
  "Hi {{name}}, your spot is reserved for the LumiNest fertility webinar. We will share the webinar details and reminder here on WhatsApp. - Nithin's Homeopathy";

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

function getFirebaseConfig() {
  return {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID,
  };
}

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    const error = new Error("Razorpay credentials are not configured.");
    error.statusCode = 500;
    throw error;
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

function normalizeWhatsAppNumber(phone) {
  const digits = String(phone || "").replace(/\D/g, "");

  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function renderMessage(template, values) {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key) => values[key] || "");
}

function getWhatsAppConfig() {
  return {
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN,
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
    apiVersion: process.env.WHATSAPP_API_VERSION || "v20.0",
    templateName: process.env.WHATSAPP_TEMPLATE_NAME,
    templateLanguage: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en_US",
  };
}

async function sendWhatsAppConfirmation(registration) {
  const config = getWhatsAppConfig();
  const to = normalizeWhatsAppNumber(registration.phone);

  if (!to) {
    return { sent: false, skipped: true, reason: "missing_phone" };
  }

  if (!config.accessToken || !config.phoneNumberId) {
    return { sent: false, skipped: true, reason: "missing_whatsapp_env" };
  }

  const url = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;
  const firstName = String(registration.name || "there").trim().split(/\s+/)[0] || "there";
  const bodyText = renderMessage(process.env.WHATSAPP_WEBINAR_MESSAGE || WEBINAR_CONFIRMATION_TEXT, {
    name: firstName,
    fullName: registration.name || "",
  });

  const payload = config.templateName
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: config.templateName,
          language: { code: config.templateLanguage },
          components: [
            {
              type: "body",
              parameters: [{ type: "text", text: firstName }],
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: {
          preview_url: false,
          body: bodyText,
        },
      };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("[WhatsApp send failed]", result);
    return {
      sent: false,
      skipped: false,
      status: response.status,
      error: result.error?.message || "WhatsApp API request failed.",
    };
  }

  return {
    sent: true,
    messageId: result.messages?.[0]?.id,
  };
}

app.get("/api/firebase-config", (req, res) => {
  const firebaseConfig = getFirebaseConfig();
  const missing = Object.entries(firebaseConfig)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    return res.status(500).json({
      error: "Firebase client config is not fully configured.",
      missing,
    });
  }

  res.json(firebaseConfig);
});

app.post("/create-order", async (req, res, next) => {
  try {
    const { plan = "full", woman, man, email, phone, area, utm = {} } = req.body;
    const amount = PLAN_PRICES[plan];

    if (!amount) {
      return res.status(400).json({ error: "Invalid plan selected." });
    }

    const razorpay = getRazorpayClient();
    const receipt = `LN-${Date.now()}`;

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt,
      notes: {
        plan,
        woman: woman || "",
        man: man || "",
        email: email || "",
        phone: phone || "",
        area: area || "",
        utm_source: utm.source || "",
        utm_medium: utm.medium || "",
        utm_campaign: utm.campaign || "",
      },
    });

    res.json({
      key_id: process.env.RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: "Nithin's Homeopathy",
      description: PLAN_NAMES[plan],
      order_id: order.id,
      prefill: {
        name: [woman, man].filter(Boolean).join(" & "),
        email: email || "",
        contact: phone || "",
      },
      notes: order.notes,
    });
  } catch (error) {
    next(error);
  }
});

app.post("/verify-payment", (req, res) => {
  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = req.body;

  if (!orderId || !paymentId || !signature) {
    return res.status(400).json({ verified: false, error: "Missing payment fields." });
  }

  if (!process.env.RAZORPAY_KEY_SECRET) {
    return res.status(500).json({ verified: false, error: "Razorpay secret is not configured." });
  }

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expected = Buffer.from(expectedSignature);
  const received = Buffer.from(signature);
  const verified = expected.length === received.length && crypto.timingSafeEqual(expected, received);

  if (!verified) {
    return res.status(400).json({ verified: false, error: "Invalid payment signature." });
  }

  res.json({ verified: true });
});

app.post("/send-invoice", (req, res) => {
  console.log("[Invoice placeholder]", req.body);
  res.json({
    ok: true,
    message: "Invoice data received. Connect an email service here for production.",
  });
});

app.post("/api/webinar-register", async (req, res) => {
  console.log("[Webinar registration]", req.body);

  const whatsapp = await sendWhatsAppConfirmation(req.body);

  res.json({
    ok: true,
    message: "Webinar registration captured.",
    whatsapp,
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.statusCode || 500).json({
    error: error.message || "Something went wrong.",
  });
});

app.listen(PORT, () => {
  console.log(`LumiWeb running at http://localhost:${PORT}`);
});
