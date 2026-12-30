const DAY=864e5, NAMES=['sun','mon','tue','wed','thu','fri','sat'];
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const add=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return key(d)};
function parse(line,today){
  let s=' '+line.trim()+' ',date=today,time='',min=0,important=false;
  if(/!/.test(s)){important=true;s=s.replace(/!/g,' ')}
  s=s.replace(/\s(?:at\s+)?(\d{1,2})(?::([0-5]\d))?\s*(am|pm)(?=\s)/i,(m,h,mm,ap)=>{if(+h<1||+h>12)return m;h=+h%12+(ap.toLowerCase()=='pm'?12:0);time=String(h).padStart(2,'0')+':'+(mm||'00');return ' '});
  if(!time)s=s.replace(/\s(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/,(m,h,mm)=>{time=h.padStart(2,'0')+':'+mm;return ' '});
  s=s.replace(/\s(\d+(?:\.\d+)?)\s*(?:hours|hour|hrs|hr|h)(?=\s)/i,(m,n)=>{min+=Math.round(n*60);return ' '});
  s=s.replace(/\s(\d+)\s*(?:minutes|minute|mins|min|m)(?=\s)/i,(m,n)=>{min+=+n;return ' '});
  s=s.replace(/\s(?:on\s+)?(today|tomorrow|sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|wed|thu|fri|sat)(?=\s)/i,(m,w)=>{
    w=w.toLowerCase();
    if(w=='tomorrow')date=add(today,1);
    else if(w!='today'){const now=new Date(today+'T12:00').getDay();date=add(today,(NAMES.indexOf(w.slice(0,3))-now+7)%7)}
    return ' '});
  const title=s.replace(/\s+/g,' ').trim();
  return title?{title:title[0].toUpperCase()+title.slice(1),date,time,min:min||30,important,done:''}:null;
}
// Works out which day each task shows on. Saved dates are never changed, so sliding back up undoes every move.
function plan(tasks,today,energy){
  const cap=Math.round(360*energy/100),used={},out=[],flex=[];
  const put=(t,day,moved)=>{used[day]=(used[day]||0)+t.min;out.push({t,day,moved})};
  for(const t of tasks){
    const day=t.date>today?t.date:today;
    if(t.done){if(t.done==today)put(t,today,false)}
    else if(t.time){put(t,t.date>today?t.date:today,false)}
    else if(day>today||t.important)put(t,day,false);
    else flex.push(t);
  }
  const over=[];
  for(const t of flex){(used[today]||0)+t.min<=cap?put(t,today,false):over.push(t)}
  for(const t of over){let n=1;while(used[add(today,n)]&&used[add(today,n)]+t.min>240)n++;put(t,add(today,n),true)}
  return out;
}
if(typeof module!='undefined')module.exports={parse,plan,add,key};
