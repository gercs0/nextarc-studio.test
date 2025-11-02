
# NextArc Studio (ready-to-deploy)

## 1) Environment Variables (Vercel → Project → Settings → Environment Variables)
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` = your Cloudinary cloud name (e.g. dx2ln0aei)
- `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` = your unsigned preset (e.g. nextarc_unsigned)
- `DISCORD_WEBHOOK_URL` = your Discord webhook URL
- `NEXT_PUBLIC_DISCORD_INVITE` = your Discord invite link (for 'Join Room' button)
- `NEXT_PUBLIC_LOGO_URL` (optional) = absolute URL to your logo image (e.g. https://.../logo.png)

Apply to **All Environments**, then **Redeploy**.

## 2) Deploy
- Push to GitHub, import into Vercel as **Next.js** (root directory = `./`), and Deploy.
