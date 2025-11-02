
export default async function handler(req, res){
  if (req.method !== "POST") return res.status(405).send("Method Not Allowed");
  try{
    const hook = process.env.DISCORD_WEBHOOK_URL;
    if (!hook) return res.status(500).send("DISCORD_WEBHOOK_URL missing");

    const job = req.body || {};
    const embed = {
      title: "🏆 New Project Available",
      description: "**A new project needs your skills! Make your offer now.**",
      color: 0x10b981,
      fields: [
        { name: "👤 Athlete", value: job.athleteName || "-", inline: true },
        { name: "⚽ Sport",   value: job.sport || "-", inline: true },
        { name: "\\u200B", value: "\\u200B", inline: true },
        { name: "🎯 Service", value: job.serviceType || "-", inline: false },
        { name: "💰 Budget",  value: job.budget || "-", inline: true },
        { name: "📅 Deadline", value: job.deadline || "-", inline: true },
        { name: "📝 Details", value: (job.description||"-").substring(0, 900), inline: false },
        { name: "📸 Images", value: (job.images||[]).slice(0,3).join("\\n") || "—", inline: false },
        { name: "📧 Email", value: job.email || "-", inline: true },
        { name: "📸 Instagram", value: job.instagramHandle || "-", inline: true }
      ],
      timestamp: new Date().toISOString(),
      thumbnail: { url: process.env.NEXT_PUBLIC_LOGO_URL || "https://i.imgur.com/5LqY8xH.png" },
      footer: { text: "NextArc Studio" }
    };

    const payload = { content: "@everyone 🚨 NEW PROJECT POSTED!", embeds: [embed] };
    const r = await fetch(hook, { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(payload) });
    if (!r.ok) {
      const t = await r.text();
      return res.status(500).send("Webhook failed: " + t);
    }
    return res.status(200).json({ ok: true });
  }catch(e){
    return res.status(500).send(e.message || "Error");
  }
}
