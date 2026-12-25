import React, {useState} from 'react';
type Planet={name:string;sign:string;nakshatra:string;house:number};
export function NavamshaEvidence({dob,mulank,bhagyank}:{dob:string;mulank:number;bhagyank:number}){
 const [time,setTime]=useState(''),[lat,setLat]=useState(''),[lon,setLon]=useState(''),[zone,setZone]=useState('5.5');
 const [planets,setPlanets]=useState<Planet[]>([]),[message,setMessage]=useState(''),[loading,setLoading]=useState(false);
 const m=dob?.match(/^(\d{4})-(\d{2})-(\d{2})$/)||dob?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
 const parts=m?(m[1].length===4?[+m[1],+m[2],+m[3]]:[+m[3],+m[2],+m[1]]):[];
 async function load(){
  const [year,month,date]=parts,[hours,minutes]=time.split(':').map(Number);
  if(parts.length!==3||!time||!lat.trim()||!lon.trim()||!zone.trim()){setMessage('सही जन्मतिथि, समय और स्थान के coordinates भरें।');return;}
  setLoading(true);setPlanets([]);setMessage('');
  try{
   const response=await fetch('/api/navamsha',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year,month,date,hours,minutes,latitude:Number(lat),longitude:Number(lon),timezone:Number(zone)})});
   const data=await response.json();if(!response.ok||!Array.isArray(data.planets)||!data.planets.length) throw Error();
   setPlanets(data.planets);
  }catch{setMessage('कुंडली अभी उपलब्ध नहीं है। विवरण जाँचें या थोड़ी देर बाद फिर कोशिश करें।');}finally{setLoading(false);}
 }
 return <section className="rounded-2xl border border-amber-200 bg-white p-5 space-y-4">
  <h3 className="text-xl font-bold">वैदिक कुंडली और अंकशास्त्र</h3>
  <p className="text-sm">जन्मतिथि: {dob || 'उपलब्ध नहीं'} · मूलांक: {mulank || '—'} · भाग्यांक: {bhagyank || '—'}</p>
  <p className="text-sm">ये अंक जन्मतिथि से निकाले गए हैं। ग्रह, राशि और नक्षत्र की गणना अलग वैदिक पद्धति से होती है। दोनों के बीच समानता या विरोध अपने-आप निष्कर्ष नहीं है।</p>
  <div className="grid gap-3 sm:grid-cols-2 print:hidden">
   <label>जन्म समय (स्थानीय)<input aria-label="जन्म समय" type="time" value={time} onChange={e=>setTime(e.target.value)} className="block w-full rounded border p-2"/></label>
   <label>अक्षांश (Latitude)<input aria-label="अक्षांश" type="number" min="-90" max="90" value={lat} onChange={e=>setLat(e.target.value)} className="block w-full rounded border p-2"/></label>
   <label>देशांतर (Longitude)<input aria-label="देशांतर" type="number" min="-180" max="180" value={lon} onChange={e=>setLon(e.target.value)} className="block w-full rounded border p-2"/></label>
   <label>जन्मस्थान का UTC offset<input aria-label="UTC offset" type="number" min="-12" max="14" step="0.25" value={zone} onChange={e=>setZone(e.target.value)} className="block w-full rounded border p-2"/></label>
  </div>
  <p className="text-xs print:hidden">जन्म समय और स्थान की पुष्टि करें। उदाहरण: भारत का सामान्य UTC offset +5:30 है। ऐतिहासिक या अन्य देशों के समय में बदलाव हो सकता है। विवरण Navamsha को गणना के लिए भेजे जाते हैं।</p>
  <button type="button" disabled={loading||parts.length!==3} onClick={load} className="print:hidden rounded bg-amber-700 px-4 py-2 text-white disabled:opacity-50">{loading?'गणना हो रही है…':'कुंडली की गणना करें'}</button>
  {message&&<p role="status">{message}</p>}
  {planets.length>0&&<div className="overflow-x-auto"><p className="text-sm font-medium">स्रोत: Navamsha · Lahiri ayanamsha</p><table className="w-full text-sm"><thead><tr><th>ग्रह</th><th>राशि</th><th>नक्षत्र</th><th>भाव</th></tr></thead><tbody>{planets.map(p=><tr key={p.name}><td>{p.name}</td><td>{p.sign}</td><td>{p.nakshatra}</td><td>{p.house}</td></tr>)}</tbody></table><p className="text-xs">ये पारंपरिक गणनाएँ हैं, वैज्ञानिक रूप से सत्यापित भविष्यवाणी नहीं।</p></div>}
 </section>;
}
