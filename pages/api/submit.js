
export const config = { api: { bodyParser: { sizeLimit: '10mb' } } };

const webhook = process.env.DISCORD_WEBHOOK_URL;
const cloud = process.env.CLOUDINARY_CLOUD_NAME;
const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

async function uploadToCloudinary(dataUrl, displayName) {
  if (!dataUrl) return null;
  if (!cloud || !uploadPreset) throw new Error('Cloudinary env missing');
  const fileSafe = (displayName || 'reference').replace(/[\/]+/g, '-').replace(/[^a-zA-Z0-9_-]/g,'-');
  const form = new URLSearchParams();
  form.append('upload_preset', uploadPreset);
  form.append('file', dataUrl);
  form.append('public_id', `${fileSafe}-${Date.now()}`);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method:'POST', body: form });
  const json = await res.json();
  if(!res.ok){ throw new Error(json?.error?.message || 'Cloudinary upload failed'); }
  return json.secure_url;
}

async function notifyDiscord(job) {
  if(!webhook) return;
  const embeds = [{
    title: '🏆 New Project Posted',
    color: 0x10b981,
    fields: [
      { name: 'Athlete', value: job.name || 'n/a', inline: true },
      { name: 'Sport', value: job.sport || 'n/a', inline: true },
      { name: 'Service', value: job.service || 'n/a', inline: false },
      { name: 'Budget', value: job.budget || 'n/a', inline: true },
      { name: 'Deadline', value: job.deadline || 'n/a', inline: true },
      { name: 'Details', value: (job.details||'').slice(0, 600) || 'n/a' }
    ],
    thumbnail: job.imageUrl ? { url: job.imageUrl } : undefined
  }];
  await fetch(webhook, {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ content: '@everyone 🚨 New project!', embeds })
  });
}

export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
  try{
    const { form } = req.body || {};
    const imageUrl = await uploadToCloudinary(form?.imageData, form?.name);
    const job = {
      id: Date.now(),
      name: form?.name || '', sport: form?.sport || '', service: form?.service || '',
      email: form?.email || '', budget: form?.budget || '', deadline: form?.deadline || '',
      instagram: form?.instagram || '', details: form?.details || '', imageUrl,
      createdAt: new Date().toISOString()
    };
    await notifyDiscord(job);
    return res.status(200).json({ ok:true, job });
  }catch(e){
    return res.status(400).json({ error: e.message || 'Submit failed' });
  }
}
