
import Stripe from 'stripe';
export const config = { api: { bodyParser: true } };

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
const CONNECT_ACCOUNT = process.env.STRIPE_CONNECT_ACCOUNT || null;

export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
  if(!stripe) return res.status(400).json({error:'Stripe not configured'});
  try{
    const { amount, feePercent = 8, description } = req.body || {};
    const base = Math.round(Number(amount||0) * 100);
    const fee = Math.round((Number(feePercent)/100) * base);
    const total = base + fee;

    const params = {
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: description || 'Creator Offer' },
          unit_amount: total
        },
        quantity: 1
      }],
      success_url: `${req.headers.origin}/success`,
      cancel_url: `${req.headers.origin}/cancel`
    };

    if (CONNECT_ACCOUNT) {
      params.payment_intent_data = {
        application_fee_amount: fee,
        transfer_data: { destination: CONNECT_ACCOUNT }
      };
    }

    const session = await stripe.checkout.sessions.create(params);
    res.status(200).json({ id: session.id, url: session.url });
  }catch(e){
    res.status(400).json({ error: e.message });
  }
}
