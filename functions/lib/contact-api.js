export async function onRequestPost({request,env}){
  if(!env.CF_EMAIL_TOKEN||!env.CF_ACCOUNT_ID||!env.SITE_CONTENT||!env.CONTACT_FROM)return Response.json({error:'Contact form is not configured'},{status:503});
  if(Number(request.headers.get('content-length'))>12000)return Response.json({error:'Too large'},{status:413});
  let body;try{body=await request.json()}catch{return Response.json({error:'Invalid request'},{status:400})}
  const {name,email,message,website}=body||{};
  if(website)return Response.json({ok:true});
  if(typeof name!=='string'||typeof email!=='string'||typeof message!=='string'||!name.trim()||name.length>100||!/^\S+@\S+\.\S+$/.test(email)||email.length>200||!message.trim()||message.length>4000)return Response.json({error:'Check your details'},{status:400});
  try {
    const recipient = await env.SITE_CONTENT.get('contact-recipient');
    if (!recipient) return Response.json({error:'Contact form is not configured'}, {status:503});
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.CF_EMAIL_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM, to: recipient, reply_to: email,
        subject: 'Website enquiry', text: `Name: ${name}\nEmail: ${email}\n\n${message}`
      })
    });
    const result = response.ok && await response.json();
    if (result?.success && (result.result?.delivered?.length || result.result?.queued?.length)) {
      return Response.json({ok:true});
    }
  } catch {
    // Keep enquiry contents and provider details out of logs and public responses.
  }
  return Response.json({error:'Delivery failed'}, {status:502});
}
