import { NextResponse } from "next/server";
import Stripe from "stripe";

// Initialize Stripe client. API version is set to a stable target.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "mock_secret_key", {
  apiVersion: "2023-10-16" as any,
});

export async function POST(req: Request) {
  try {
    const { priceId, userId, successUrl, cancelUrl } = await req.json();

    if (!priceId) {
      return NextResponse.json({ error: "Missing required priceId parameter." }, { status: 400 });
    }

    // Safe fallback check for local development
    if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === "mock_secret_key") {
      return NextResponse.json({
        url: `${successUrl || "/dashboard/billing"}?session_id=mock_stripe_session_${Date.now()}`,
        simulated: true,
      });
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      metadata: {
        userId: userId || "unknown_user",
      },
      success_url: successUrl || `${req.headers.get("origin")}/dashboard/billing?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${req.headers.get("origin")}/dashboard/billing?cancel=true`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error("Stripe Checkout Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
