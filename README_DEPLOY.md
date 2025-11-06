
# NextArc Studio – Deploy Guide (Stripe 8% Commission)

## ENV (Vercel → Settings → Environment Variables)
DISCORD_WEBHOOK_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_UPLOAD_PRESET=
NEXT_PUBLIC_LOGO_URL=
NEXT_PUBLIC_SITE_NAME=NextArc Studio
NEXT_PUBLIC_DISCORD_ROOM_URL=
NEXT_PUBLIC_FEE_PERCENT=8
STRIPE_SECRET_KEY=
# optional if you use Stripe Connect to auto route funds
STRIPE_CONNECT_ACCOUNT=

## Deploy
1) Push all files to a GitHub repo
2) Import to Vercel (Framework: Next.js, Root: ./)
3) Add env vars above
4) Deploy (use Redeploy → Clear build cache if needed)

## Notes
- Cloudinary unsigned upload via data URL; sanitized public_id
- Discord webhook embed with @everyone + thumbnail
- Stripe Checkout charges buyer amount + 8% fee
- With Connect: your platform keeps 8% via application_fee_amount, rest goes to connected account
