const limits = new Map();
export default async function handler(req, res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
  const key=process.env.NAVAMSHA_API_KEY;
  if(!key) return res.status(503).json({error:'Astrology service not configured'});
  const b=req.body;
  if(!b||typeof b!=='object') return res.status(400).json({error:'Invalid birth details'});
  const {year,month,date,hours,minutes,latitude,longitude,timezone}=b;
  if(![year,month,date,hours,minutes,latitude,longitude,timezone].every(Number.isFinite)) return res.status(400).json({error:'Invalid birth details'});
  const d=new Date(Date.UTC(year,month-1,date));
  if(!Number.isInteger(year)||year<1800||year>2100||d.getUTCFullYear()!==year||d.getUTCMonth()!==month-1||d.getUTCDate()!==date||!Number.isInteger(hours)||hours<0||hours>23||!Number.isInteger(minutes)||minutes<0||minutes>59||Math.abs(latitude)>90||Math.abs(longitude)>180||Math.abs(timezone)>14) return res.status(400).json({error:'Invalid birth details'});
  const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'').split(',')[0].trim();
  const now=Date.now(); if(limits.has(ip)&&now-limits.get(ip)<60000) return res.status(429).json({error:'Please wait before requesting another chart'}); limits.set(ip,now);
  if(limits.size>1000) for(const [k,v] of limits) if(now-v>60000) limits.delete(k);
  try {
    const upstream=await fetch('https://api.navamsha.in/api/v1/planets/extended',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':key},body:JSON.stringify({year,month,date,hours,minutes,seconds:0,latitude,longitude,timezone,settings:{ayanamsha:'lahiri',language:'en'}}),signal:AbortSignal.timeout(12000)});
    if(!upstream.ok) return res.status(502).json({error:'Astrology provider unavailable'});
    const data=await upstream.json();
    if(data.statusCode!==200||!data.output||typeof data.output!=='object'||Array.isArray(data.output)) return res.status(502).json({error:'Invalid astrology response'});
    const planets=Object.entries(data.output).filter(([name,p])=>name.length<=40&&p&&typeof p==='object'&&Number.isInteger(p.current_sign)&&p.current_sign>=1&&p.current_sign<=12&&typeof p.zodiac_sign_name==='string'&&p.zodiac_sign_name.length<50&&typeof p.nakshatra_name==='string'&&p.nakshatra_name.length<60&&Number.isInteger(p.house_number)&&p.house_number>=1&&p.house_number<=12).map(([name,p])=>({name,sign:p.zodiac_sign_name,nakshatra:p.nakshatra_name,house:p.house_number}));
    if(planets.length < 9 || planets.length !== Object.keys(data.output).length || new Set(planets.map(p=>p.name.toLowerCase())).size !== planets.length) return res.status(502).json({error:'Incomplete or invalid planetary positions'});
    return res.status(200).json({planets});
  } catch {return res.status(502).json({error:'Astrology provider unavailable'});}
}
