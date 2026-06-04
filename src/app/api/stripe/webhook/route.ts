import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "mock_secret_key", {
  apiVersion: "2023-10-16" as any,
});

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature") || "";

  try {
    // If webhook secret isn't configured, skip signature check in local testing
    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      return NextResponse.json({ received: true, simulated: true });
    }

    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    // Process Stripe events
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const customerId = session.customer as string;
        const subscriptionId = session.subscription as string;

        console.log(`Stripe webhook: Checkout session completed for user ${userId}. Customer: ${customerId}, Sub: ${subscriptionId}`);
        // Database update routines would run here
        break;
      }
      
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        console.log(`Stripe webhook: Customer subscription cancelled for subscription ID ${subscription.id}`);
        // Database update routines to mark subscription inactive
        break;
      }

      default:
        console.log(`Stripe webhook: Unhandled event type ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Stripe Webhook Verification Error:", error.message);
    return NextResponse.json({ error: `Webhook Error: ${error.message}` }, { status: 400 });
  }
}
export const dynamic = "force-dynamic";
export const preferredRegion = "auto";
