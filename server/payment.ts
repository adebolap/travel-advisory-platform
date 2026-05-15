import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing Stripe secret key");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

const ALLOWED_CURRENCIES: Record<string, number> = {
  USD: 1200,   // $12.00
  EUR: 1104,   // €11.04
  GBP: 948,    // £9.48
  JPY: 179400, // ¥1,794
  AUD: 1836,   // A$18.36
};

export async function createCheckoutSession(currency: string, userId: number) {
  const normalizedCurrency = currency.toUpperCase();
  if (!ALLOWED_CURRENCIES[normalizedCurrency]) {
    throw new Error(`Unsupported currency: ${currency}`);
  }

  const yearlyPrice = ALLOWED_CURRENCIES[normalizedCurrency];

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: normalizedCurrency.toLowerCase(),
          product_data: {
            name: "Travel Companion Premium Subscription",
            description: "1 Year Premium Access to Travel Companion",
          },
          unit_amount: yearlyPrice,
          recurring: {
            interval: "year",
          },
        },
        quantity: 1,
      },
    ],
    mode: "subscription",
    success_url: `${process.env.WEBSITE_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.WEBSITE_URL}/pricing`,
    metadata: {
      userId: userId.toString(),
    },
  });

  return session;
}