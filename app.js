{
const IC={"home": "<path d=\"M4 11l8-7 8 7v9h-5v-6H9v6H4z\"/>", "checklist": "<path d=\"M4 6l1.5 1.5L8 5M4 12.5L5.5 14 8 11.5M4 19l1.5 1.5L8 18M12 6.500h8M12 13h8M12 19.500h8\"/>", "timeline": "<circle cx=\"12\" cy=\"12\" r=\"8.500\"/><path d=\"M12 7v5l3.500 2\"/>", "expenses": "<path d=\"M4 7h16v12H4zM4 7l11-3v3M15.500 13h1\"/>", "people": "<circle cx=\"9\" cy=\"8\" r=\"3.500\"/><path d=\"M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2.300.8 3.500 2.700 3.500 5.500\"/>", "cars": "<path d=\"M3 17v-4l2-1 2-5h10l2 5 2 1v4zM5 12h14\"/><circle cx=\"7.500\" cy=\"17.500\" r=\"1.800\"/><circle cx=\"16.500\" cy=\"17.500\" r=\"1.800\"/>", "songs": "<path d=\"M9 18V5l11-2v13\"/><circle cx=\"6.500\" cy=\"18\" r=\"2.500\"/><circle cx=\"17.500\" cy=\"16\" r=\"2.500\"/>", "games": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"4\"/><path d=\"M8.500 8.500h.01M15.500 15.500h.01M12 12h.01M15.500 8.500h.01M8.500 15.500h.01\" stroke-width=\"2.600\"/>", "details": "<path d=\"M12 21c5-5 7-8 7-11a7 7 0 10-14 0c0 3 2 6 7 11z\"/><circle cx=\"12\" cy=\"10\" r=\"2.500\"/>", "countdown": "<path d=\"M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9\"/>", "rooms": "<path d=\"M3 19v-6h18v6M3 16h18M5 13V7h14v6M9 13v-2.500h6V13\"/>", "notes": "<path d=\"M6 3h9l4 4v14H6zM9 11h7M9 15h7\"/>", "gear": "<path d=\"M4 8h9M17 8h3M4 16h3M11 16h9\"/><circle cx=\"15\" cy=\"8\" r=\"2\"/><circle cx=\"9\" cy=\"16\" r=\"2\"/>"};
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
// Starting plan: [section id, name, [[item, who, note]]]. Item ids are sectionId-position: append, never reorder.
const KA='Krupal,Ankit';
const PLAN=[
['travel','Travel and check-in',[['Leave home by 12:00 PM','Everyone'],['Reach farmhouse by 1:00 PM','Everyone'],['Confirm early check-in at 12:00 PM','Krupal']]],
['breakfast','Breakfast',[['Maggi'],['Bread and butter'],['Chai ingredients','Pooja']]],
['arrival','Arrival snacks',[['Samosa','Dilip'],['Vada pav','Dilip']]],
['bbq','BBQ',[['Fish, seabream','Krupal','10 pcs'],['Chicken','Poonam,Anshita','4 kg'],['Mushroom','Deepa','1 kg'],['Paneer','Deepa'],['Pineapple','Pooja'],['Corn','Pooja'],['Capsicum','Pooja'],['Grill stand'],['Griller'],['Skewers and tongs'],['Wood'],['Coal for BBQ'],['Fuel jelly']]],
['food','Main food',[['Chicken curry','Ranjeet'],['Mutton dry','Ranjeet'],['Plain rice','Cook at farm','Will be cooked at the farm'],['Veg kofta curry'],['ID parotta'],['Veg salad and fruits','Pooja'],['Veg biryani / pulav','Ranjeet']]],
['drinks','Drinks',[['Jamun-flavoured vodka',KA],['JD whiskey',KA],['GF whiskey',KA],['Plain soda',KA],['Sprite, Fanta and Coke',KA],['Juice for kids',KA],['Water bottles',KA],['Ice cubes',KA,'1 kg'],['Spicy guava',KA],['Breezer',KA]]],
['evening','Evening snacks and desserts',[['Roasted mungfali','Pooja'],['Papad'],['Chips','Sneha'],['Cakes','','0.5 kg × 3']]],
['misc','Essentials',[['Disposable glasses','Sneha'],['Disposable cups','Sneha'],['Disposable plates','Sneha'],['Spoons and forks','Sneha'],['Box containers','Sneha'],['Garbage bags / plastic bins','Sneha'],['Tissue rolls','Sneha'],['Air mattress','Whoever has one'],['Blankets','Everyone'],['First aid kit'],['Sweaters','Everyone','Bring your own'],['Odomos']]],
['games','Games',[['Mafia game'],['Kids’ games'],['Football'],['Cricket kit','Pooja'],['Volleyball'],['Balloons','Pooja'],['Balloon machine','Anshita']]],
['dress','Dress theme',[['One-piece party wear','All girls'],['Party wear','All boys']]],
['music','Music and party setup',[['Bluetooth speakers'],['Karaoke setup'],['Guitar','Sanket,Ankit,Rahul']]]];
const GROUPS=['Everyone','All girls','All boys','Whoever has one','Cook at farm'];

// shown: false until the shared data (or, offline, this phone's last copy) is in
let shown=false;
let rem={},pend={},db=null,ready=false,busy=false,ui={f:'all',me:'',q:'',ap:'Light'},cur=null,pick=[],page=0,undo=null,tm;
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
pend=ls('fh-pend')||{};Object.assign(ui,ls('fh-ui4')||{},{q:''});
const sw=s=>s?s.split(',').map(x=>x.trim()).filter(Boolean):[];
const base={
'ev-leave':{kind:'ev',ord:1,name:'Leave home',day:'31',time:'12:00',note:''},'ev-checkin':{kind:'ev',ord:2,name:'Early check-in opens',day:'31',time:'12:00',note:'Krupal to confirm'},'ev-reach':{kind:'ev',ord:3,name:'Reach farmhouse',day:'31',time:'13:00',note:''},
'ev-snack':{kind:'ev',ord:4,name:'Arrival snacks',day:'31',time:'',note:'Samosa and vada pav'},'ev-bbq':{kind:'ev',ord:5,name:'BBQ',day:'31',time:'',note:''},'ev-food':{kind:'ev',ord:6,name:'Dinner',day:'31',time:'',note:''},'ev-ny':{kind:'ev',ord:7,name:'New year',day:'1',time:'00:00',note:''},'ev-bf':{kind:'ev',ord:8,name:'Breakfast',day:'1',time:'',note:'Maggi, bread and butter, chai'},
'xmy90ccey315m':{kind:'exp',name:'Food',amt:'120',by:'Ankit',who:['Ankit','Anshita','Deepa','Dilip','Krupal','Poonam','Pooja','Rahul','Ranjeet','Sanket','Sneha'],ord:1798566981082},'budget':{kind:'bud',name:'Budget',amt:''}};
['Address','Map link','Host or caretaker contact','Check-in','Check-out','Wi-Fi','Parking','Kitchen and stove','BBQ area and grill','Rooms and beds','House rules'].forEach((n,i)=>base['in-'+i]={kind:'info',name:n,note:n==='Check-in'?'Early check-in at 12:00 PM, Krupal to confirm':'',ord:i});
'Krupal,Pooja,Dilip,Poonam,Anshita,Deepa,Ranjeet,Ankit,Sneha,Sanket,Rahul'.split(',').forEach((n,i)=>base['per-'+n.toLowerCase()]={kind:'per',name:n,ord:i});
PLAN.forEach(([id,name,its],i)=>{base[id]={kind:'sec',name,ord:i};its.forEach(([n,w,q],j)=>base[id+'-'+j]={sec:id,name:n,who:sw(w),note:q||'',ord:j,done:false})});

function model(){
 const ids=new Set([...Object.keys(base),...Object.keys(rem),...Object.keys(pend)]),items=[],secs=[],K={ev:[],car:[],exp:[],song:[],info:[],per:[],room:[],memo:[],bud:[],photo:[],conf:[]};
 for(const id of ids){const o={who:[],note:'',ord:999,done:false,...base[id],...rem[id],...pend[id],id};if(o.del||!o.name)continue;
  if(!Array.isArray(o.who))o.who=[];
  if(o.kind==='sec')secs.push({id,name:o.name,ord:o.ord,items:[]});else if(o.kind)K[o.kind]?.push(o);else items.push(o)}
 for(const it of items)secs.find(s=>s.id===it.sec)?.items.push(it);
 secs.sort((a,b)=>a.ord-b.ord);secs.forEach(s=>s.items.sort((a,b)=>a.ord-b.ord||(a.id<b.id?-1:1)));
 for(const k in K)K[k].sort((a,b)=>a.ord-b.ord||(a.id<b.id?-1:1));const all=secs.flatMap(s=>s.items),people=[...new Set([...all,...K.car,...K.room,...K.song,...K.exp].flatMap(i=>[...i.who,i.by||'']).concat(K.per.map(p=>p.name)))].filter(Boolean).filter(p=>!GROUPS.includes(p)).sort();
 const going=people.filter(p=>K.per.find(g=>g.name===p)?.rsvp!=='no');const payers=going.filter(p=>+(K.per.find(g=>g.name===p)?.adults||1)>0);return{secs,all,people,going,payers,...K}}
let M=model();
const find=id=>M.all.find(i=>i.id===id);

function patch(ch,msg,ms){ // ch: {id:fields}
 const back={};
 for(const id in ch){const now={...base[id],...rem[id],...pend[id]};back[id]={};for(const k in ch[id])back[id][k]=now[k]??(k==='del'?!(base[id]||rem[id]||pend[id]):k==='done'?false:k==='who'?[]:k==='ord'?999:'');
  if(!base[id]&&!rem[id]&&!pend[id])back[id]={del:true};
  pend[id]={...pend[id],...ch[id]}}
 ls('fh-pend',pend);draw();flush();if(msg)toast(msg,back,ms)}
function toast(m,back,ms=6000){undo=back||null;$('tt').textContent=m;$('undo').hidden=!back;$('toast').hidden=false;clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,ms)}
// Sync status: full wording in Settings, a coloured strip beside every title
const TONE={Synced:'ok',Saving:'wait',Connecting:'wait'};
let svNow='Connecting',svAt=0,svTm;
const sync=t=>{$('sync').textContent=t;$('sync').dataset.ok=$('setb').dataset.ok=t==='Synced';clearTimeout(svTm);
 // keep the saving colour up long enough to be seen
 svTm=setTimeout(()=>{if(t===svNow)return;svNow=t;svAt=Date.now();$('sv').dataset.s=TONE[t]||'bad';$('sv').setAttribute('aria-label','Sync status: '+t+'. Open settings');play($('svd'),'ping')},svNow==='Saving'?Math.max(0,600-(Date.now()-svAt)):0)};
const lifted=()=>document.documentElement.toggleAttribute('data-up',scrollY>6);
addEventListener('scroll',lifted,{passive:true});
// Shared home title. Not part of the defaults above, so older backups stay valid
const TITLE='Farmhouse 31st',home=()=>M.conf.find(c=>c.id==='conf-title')?.name||TITLE;
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const F=[['checklist','Checklist'],['timeline','Timeline'],['expenses','Expenses'],['people','Guests'],['songs','Songs'],['games','Games'],['details','Venue'],['notes','Notes']];
// Dashboard order: what a host opens most comes first
F.sort((a,b)=>'checklist,people,details,expenses,timeline,songs,games,notes'.split(',').indexOf(a[0])-'checklist,people,details,expenses,timeline,songs,games,notes'.split(',').indexOf(b[0]));
const NAV=[['home','Home'],...F.map(f=>[f[0],f[1]]),['countdown','Countdown']],MAIN=['home','checklist','people','expenses'];
$('nav').innerHTML=NAV.map(([k,n])=>`<a href="#${k}" class="${MAIN.includes(k)?'':'x'}" id="n-${k}">${ic(k)}${n}</a>`).join('')+`<button id="setb" data-a="set">${ic('gear')}Settings</button>`;
const here=()=>{const h=location.hash.slice(1);return NAV.some(n=>n[0]===h)?h:'home'};
const nid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),aed=f=>'AED '+(f/100).toLocaleString('en',{minimumFractionDigits:f%100?2:0,maximumFractionDigits:2});
const pl=(n,w)=>n+' '+w+(n===1?'':'s');
const NY=new Date(2027,0,1),left=()=>{const s=Math.max(0,Math.floor((NY-Date.now())/1000));return[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60]};
const hero=()=>{const[d,h,m]=left();return NY<=Date.now()?'happy new year':(d?d+'d ':'')+h+'h '+m+'m to midnight'};
const t12=t=>{if(!t)return'';const[h,m]=t.split(':');return(h%12||12)+':'+m+(h<12?' AM':' PM')};
const evs=()=>[...M.ev].sort((a,b)=>(a.day==='1')-(b.day==='1')||(a.time||'99').localeCompare(b.time||'99')||a.ord-b.ord);
const hd=(t,sub,add,label)=>`<div class="hd"><div><h1>${t}</h1>${sub?`<p class="dim">${sub}</p>`:''}</div>${add?`<button class="go" id="add" data-a="new" data-k="${add}">${label||'Add'}</button>`:''}</div>`;
const emp=(t,p,k,l)=>`<div class="emp"><h2>${t}</h2><p>${p}</p><button class="go" id="empadd" data-a="new" data-k="${k}">${l}</button></div>`;
const row=i=>`<div class="li ${i.done?'on':''}"><button class="ck" id="t-${esc(i.id)}" data-a="tick" data-id="${esc(i.id)}" role="checkbox" aria-checked="${!!i.done}" aria-label="${esc(i.name)}"><i></i></button><button class="m" id="e-${esc(i.id)}" data-a="edit" data-id="${esc(i.id)}"><b>${esc(i.name)}</b>${i.note?`<small>${esc(i.note)}</small>`:''}</button>${i.who.length?`<span class="e dim">${esc(i.who.join(', '))}</span>`:`<button class="e" id="as-${esc(i.id)}" data-a="edit" data-id="${esc(i.id)}">Assign</button>`}</div>`;
const mine=i=>(!ui.me||i.who.includes(ui.me))&&(ui.f==='all'||(ui.f==='open'?!i.who.length:!i.done))&&(!ui.q||(i.name+' '+i.note+' '+i.who.join(' ')).toLowerCase().includes(ui.q.toLowerCase()));
const list=()=>{const flt=ui.me||ui.f!=='all'||ui.q;return M.secs.map(s=>{const l=s.items.filter(mine);return flt&&!l.length?'':`<section><div class="sh"><button class="t" id="s-${esc(s.id)}" data-a="edit" data-id="${esc(s.id)}" aria-label="Edit section ${esc(s.name)}">${esc(s.name)}</button><button id="a-${esc(s.id)}" data-a="new" data-k="item" data-sec="${esc(s.id)}" aria-label="Add to ${esc(s.name)}">${s.items.filter(i=>i.done).length}/${s.items.length} &nbsp; Add</button></div>${l.map(row).join('')}</section>`}).join('')||'<p class="dim" style="padding:28px 0">Nothing matches.</p>'};
function money(){const net={},P=M.people;let tot=0;for(const p of P)net[p]=0;
 for(const e of M.exp){const f=Math.round(+e.amt*100)||0,w=e.who.length?e.who:M.payers;if(!f||!e.by||!w.length)continue;tot+=f;net[e.by]=(net[e.by]||0)+f;const q=Math.floor(f/w.length);let x=f-q*w.length;for(const p of w)net[p]=(net[p]||0)-q-(x-->0?1:0)}
 const o=Object.entries(net).filter(x=>x[1]<0).map(x=>[x[0],-x[1]]).sort((a,b)=>b[1]-a[1]),c=Object.entries(net).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),pay=[];
 while(o.length&&c.length){const v=Math.min(o[0][1],c[0][1]);pay.push([o[0][0],c[0][0],v]);if(!(o[0][1]-=v))o.shift();if(!(c[0][1]-=v))c.shift()}
 return{tot,pay}}
const gst=p=>M.per.find(g=>g.name===p)||{name:p},num=(v,d)=>v===''||v==null?d:+v||0;
const heads=()=>{const y=M.people.map(gst).filter(g=>g.rsvp==='yes'),a=y.reduce((n,g)=>n+num(g.adults,1),0),k=y.reduce((n,g)=>n+num(g.kids,0),0);return y.length?`${y.length} of ${M.people.length}, ${a+k} heads`:`0 of ${M.people.length} coming`};
const TS={title:{checklist(){return`${M.all.filter(i=>i.done).length} of ${M.all.length} done`},timeline(){return pl(M.ev.length,'event')},expenses(){const t=money().tot;return t?aed(t):'Nothing added'},people(){return heads()},notes(){return M.memo.length?pl(M.memo.length,'note'):'Nothing yet'},songs(){return M.song.length?pl(M.song.length,'song'):'Queue is empty'},games(){return'Mafia and teams'},details(){const n=M.info.filter(i=>!i.note).length;return n?n+' to fill in':'All set'}}};
let G={mode:'',pl:null,maf:2,doc:true,det:true,teams:2,out:null,deck:[],at:0,show:false};
const gp=()=>M.going.filter(p=>!(G.pl||[]).includes(p));
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=crypto.getRandomValues(new Uint32Array(1))[0]%i--;[a[i],a[j]]=[a[j],a[i]]}return a};
const step=(k,v)=>`<span class="row"><button id="g-${k}m" data-a="gs" data-k="${k}" data-v="-1" aria-label="Fewer">−</button><b>${v}</b><button id="g-${k}p" data-a="gs" data-k="${k}" data-v="1" aria-label="More">+</button></span>`;
const V={
home(){const open=M.all.filter(i=>!i.who.length);
 return`<div class="hd"><div><h1>${esc(home())}</h1><p class="dim">Thursday 31 December, <a href="#countdown" id="hc">${hero()}</a></p></div></div>${gallery()}<div class="menu">${F.map(([k,n])=>`<a href="#${k}">${ic(k)}<b>${n}</b><small>${esc(TS.title[k]())}</small></a>`).join('')}</div>
 ${open.length?`<div class="sh"><h2>Not assigned</h2><button id="all-open" data-a="opens">See all ${open.length}</button></div>${open.slice(0,10).map(row).join('')}`:''}`},
checklist(){return hd('Checklist',TS.title.checklist(),'item','Add item')+`<input id="q" type="search" placeholder="Search" aria-label="Search checklist" value="${esc(ui.q)}"><div class="scroll" style="margin-top:10px">${[['all','All'],['open','Not assigned'],['todo','To do']].map(([k,n])=>`<button id="f-${k}" data-a="f" data-v="${k}" aria-pressed="${ui.f===k}">${n}</button>`).join('')}${M.people.map(p=>`<button id="m-${esc(p)}" data-a="me" data-v="${esc(p)}" aria-pressed="${ui.me===p}">${esc(p)}</button>`).join('')}</div><div id="cl">${list()}</div><div class="row" style="margin-top:28px"><button id="addsec" data-a="new" data-k="sec">Add section</button><button id="wa" data-a="wa">Copy for WhatsApp</button></div>`},
people(){const R={yes:'Coming',no:'Not coming'},c={yes:0,no:0,q:0};let a=0,k=0;for(const p of M.people){const g=gst(p);c[g.rsvp||'q']++;if(g.rsvp==='yes'){a+=num(g.adults,1);k+=num(g.kids,0)}}
 return hd('Guests',`${c.yes} coming, ${c.q} to confirm${c.no?`, ${c.no} not coming`:''}`,'per','Add guest')+`<div class="card row" style="gap:32px;text-align:left">${[[a+k,'heads'],[a,'adults'],[k,'kids']].map(([n,l])=>`<span><b style="font-size:20px;font-weight:600">${n}</b><small class="dim" style="display:block">${l}</small></span>`).join('')}</div>`+M.people.map(p=>{const g=gst(p),l=M.all.filter(i=>i.who.includes(p)),d=l.filter(i=>i.done).length;return`<div class="li"><button class="m" id="p-${esc(p)}" data-a="guest" data-v="${esc(p)}"><b>${esc(p)}</b><small>${num(g.adults,1)+num(g.kids,0)>1?`${pl(num(g.adults,1),'adult')}${num(g.kids,0)?', '+pl(num(g.kids,0),'kid'):''} · `:''}${l.length?`${d} of ${pl(l.length,'item')} done`:'Nothing to bring'}${g.note?' · '+esc(g.note):''}</small></button><button id="rs-${esc(p)}" data-a="rsvp" data-v="${esc(p)}" aria-pressed="${g.rsvp==='yes'}">${R[g.rsvp]||'Confirm'}</button></div>`}).join('')+'<p class="dim" style="margin-top:14px">Tap a name for headcount, food needs and their list.</p>'},
notes(){if(!M.memo.length)return hd('Notes')+emp('Keep it in one place','Playlist links, gate codes, ideas, decisions.','memo','Add note');return hd('Notes','','memo','Add note')+M.memo.map(n=>`<button class="li" id="e-${esc(n.id)}" data-a="edit" data-id="${esc(n.id)}"><span class="m"><b>${esc(n.name)}</b><small style="white-space:pre-line;overflow-wrap:anywhere">${esc(n.note)}</small></span></button>`).join('')},
timeline(){return hd('Timeline','Set times as the plan firms up','ev','Add event')+[['31','Thursday 31 December'],['1','Friday 1 January']].map(([d,n])=>{const l=evs().filter(e=>(e.day==='1')===(d==='1'));return l.length?`<div class="sh"><h2>${n}</h2></div>${l.map(e=>`<button class="li" id="e-${esc(e.id)}" data-a="edit" data-id="${esc(e.id)}"><span style="flex:none;width:76px" class="${e.time?'':'dim'}">${t12(e.time)||'Set time'}</span><span class="m"><b>${esc(e.name)}</b>${e.note?`<small>${esc(e.note)}</small>`:''}</span></button>`).join('')}`:''}).join('')},
expenses(){const{tot,pay}=money(),B=Math.round(+M.bud[0]?.amt*100)||0,bc=`<div class="card"><div class="row"><h2 class="sp">Budget</h2><button id="e-budget" data-a="edit" data-id="budget">${B?'Change':'Set budget'}</button></div>${B?`<p style="margin-top:8px">${tot>B?aed(tot-B)+' over':aed(B-tot)+' left'} of ${aed(B)}</p><div class="bar"><i style="width:${Math.min(100,tot/B*100)}%"></i></div>`:''}</div>`;if(!M.exp.length)return hd('Expenses')+bc+'<div style="height:12px"></div>'+emp('Split the costs','Add what each person paid. The app works out who owes whom.','exp','Add expense');
 return hd('Expenses',aed(tot)+' in total','exp','Add expense')+bc+`<div class="card"><h2>Settle up</h2>${pay.length?pay.map(([a,b,v])=>`<div class="li" style="min-height:52px"><span class="m">${esc(a)} pays ${esc(b)}</span><b>${aed(v)}</b></div>`).join('')+'<button id="waexp" style="margin-top:14px" data-a="waexp">Copy for WhatsApp</button>':'<p class="dim">Everyone is even.</p>'}</div><div class="sh"><h2>Paid so far</h2></div>${M.exp.map(e=>`<button class="li" id="e-${esc(e.id)}" data-a="edit" data-id="${esc(e.id)}"><span class="m"><b>${esc(e.name)}</b><small>${esc(e.by)} paid, split ${e.who.length?'between '+esc(e.who.join(', ')):'between all adults'}</small></span><span class="e">${aed(Math.round(+e.amt*100)||0)}</span></button>`).join('')}`},
songs(){if(!M.song.length)return hd('Songs')+emp('Build the queue','Karaoke, guitar or speaker requests, in order.','song','Add song');return hd('Songs',M.song.filter(s=>!s.done).length+' left to play','song','Add song')+[...M.song].sort((a,b)=>!!a.done-!!b.done).map(row).join('').replace(/>Assign</g,'>Add singer<')},
games(){
 if(G.mode==='deal'){const p=G.deck[G.at];if(!p)return hd('Mafia')+`<div class="card deal"><h2>Everyone has a role</h2><p class="dim">Put the phone down and start the first night.</p><button class="go" id="gend" data-a="gend">New game</button></div>`;
  return hd('Mafia',`${G.at+1} of ${G.deck.length}`)+`<div class="card deal"><h1>${G.show?p[1]:esc(p[0])}</h1><p class="dim">${G.show?'Remember it, then hide it before passing the phone.':'Take the phone. Make sure nobody else can see.'}</p><button class="go" id="gn" data-a="${G.show?'gnext':'gshow'}">${G.show?'Hide and pass on':'Show my role'}</button></div>`}
 const n=gp().length,need=G.maf+G.doc+G.det;
 return hd('Games','Pick who is playing, then deal or split')+`<div class="fl"><div class="row">${M.going.map(p=>`<button id="gp-${esc(p)}" data-a="gpl" data-v="${esc(p)}" aria-pressed="${gp().includes(p)}">${esc(p)}</button>`).join('')}</div></div>
 <div class="card" style="margin-top:20px"><h2>Mafia</h2><p class="dim">Deals secret roles as you pass one phone around.</p><div class="li"><span class="m">Mafia</span>${step('maf',G.maf)}</div><div class="li"><span class="m">Doctor</span><button id="gdoc" data-a="gt" data-k="doc" aria-pressed="${G.doc}">${G.doc?'On':'Off'}</button></div><div class="li"><span class="m">Detective</span><button id="gdet" data-a="gt" data-k="det" aria-pressed="${G.det}">${G.det?'On':'Off'}</button></div><div class="row" style="margin-top:16px"><button class="go" id="gdeal" data-a="gdeal" ${n<=need?'disabled':''}>Deal ${n} roles</button></div></div>
 <div class="card"><h2>Teams</h2><p class="dim">For cricket, football or volleyball.</p><div class="li"><span class="m">Number of teams</span>${step('teams',G.teams)}</div>${G.out?G.out.map((t,i)=>`<div class="li"><span class="m"><b>Team ${i+1}</b><small>${esc(t.join(', '))}</small></span></div>`).join(''):''}<div class="row" style="margin-top:16px"><button class="go" id="gsplit" data-a="gsplit" ${n<G.teams?'disabled':''}>${G.out?'Shuffle again':'Split into teams'}</button></div></div>`},
details(){return hd('Venue',TS.title.details(),'info','Add detail')+`<div class="sh" style="margin-top:0"><h2>Photos</h2><button id="pha" data-a="addphoto" ${upl?'disabled':''}>${upl||'Add photos'}</button></div>${gallery()||'<p class="dim" style="padding-bottom:10px;border-bottom:1px solid var(--line)">Photos you add here also show on the home screen.</p>'}`+M.info.map(i=>`<div class="li"><button class="m" id="e-${esc(i.id)}" data-a="edit" data-id="${esc(i.id)}"><small>${esc(i.name)}</small><b class="${i.note?'':'dim'}" style="overflow-wrap:anywhere;white-space:pre-line">${esc(i.note||'Tap to add')}</b></button>${/^https:\/\/\S+$/.test(i.note)?`<a href="${esc(i.note)}" target="_blank" rel="noopener" style="padding:12px;text-decoration:underline">Open</a>`:i.note?`<button id="ci-${esc(i.id)}" data-a="cpi" data-id="${esc(i.id)}">Copy</button>`:''}</div>`).join('')},
countdown(){return hd('Countdown')+`<div id="cd"><div class="n" id="cn"></div><p class="dim" style="margin-top:18px">until midnight, 31 December</p></div>`}};
const key=(()=>{try{const u=new URL(location),k=u.searchParams.get('k');if(k){localStorage.setItem('fh-key',k);u.searchParams.delete('k');history.replaceState(null,'',u)}return localStorage.getItem('fh-key')||''}catch{return new URLSearchParams(location.search).get('k')||''}})();
// Venue photos: shrunk on this device (which also strips location data), then uploaded
let upl='';const pics={};
const gallery=()=>M.photo.length?`<div class="scroll gal">${M.photo.map((p,i)=>`<button id="g-${esc(p.id)}" data-a="pview" data-i="${i}" aria-label="${esc(p.name)}">${pic(p,'t')}</button>`).join('')}</div>`:'';
const pic=(p,s)=>`<img alt="${esc(p.name)}" data-ph="${esc(p.id)}" data-s="${s}" ${pics[p.id+s]?.url?`src="${pics[p.id+s].url}"`:''}>`;
function hydrate(root=document){for(const im of root.querySelectorAll('img[data-ph]:not([src])')){const{ph,s}=im.dataset,k=ph+s,c=pics[k]??={};
  if(c.url){im.src=c.url;continue}if(c.busy||Date.now()-(c.bad||0)<8000)continue;c.busy=true;
  fetch(`/api/photo?id=${encodeURIComponent(ph)}&s=${s}`,{headers:{'x-party-key':key}}).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{c.url=URL.createObjectURL(b);for(const e of document.querySelectorAll(`img[data-ph="${ph}"][data-s="${s}"]`)){e.src=c.url;play(e,'soft')}}).catch(()=>c.bad=Date.now()).finally(()=>c.busy=false)}}
const shrink=(im,max,q)=>{const r=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*r));c.height=Math.max(1,Math.round(im.naturalHeight*r));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q).split(',')[1]};
async function addPhotos(files){if(!ready)return toast('Not synced yet. Try again once the strip is green.');let ok=0,bad=0,full=false;
 for(const[i,f]of files.entries()){upl=`Uploading ${i+1} of ${files.length}`;draw();const u=URL.createObjectURL(f);
  try{const im=new Image();im.src=u;await im.decode();let big;for(const[m,q]of[[1500,.8],[1300,.72],[1100,.65],[900,.55]]){big=shrink(im,m,q);if(big.length<=850000)break}
   const id='ph'+nid().slice(1),t=shrink(im,360,.72);await api({id,t,f:big},'photo');
   patch({[id]:{kind:'photo',name:'Photo '+(M.photo.length+1),ord:Date.now()+i}});ok++}
  catch(e){if(e.status===409){full=true;URL.revokeObjectURL(u);break}bad++}URL.revokeObjectURL(u)}
 upl='';draw();toast([ok?pl(ok,'photo')+' added':'',bad?pl(bad,'photo')+' could not be added':'',full?'The limit is 60 photos':''].filter(Boolean).join('. '))}
$('phf').addEventListener('change',e=>{const l=[...e.target.files];e.target.value='';if(l.length)addPhotos(l)});
let pvi=0;const pvName=()=>{const p=M.photo[pvi];$('pvn').textContent=p?`${p.name} (${pvi+1} of ${M.photo.length})`:''};
function pvOpen(i){pvi=i;$('pvs').innerHTML=M.photo.map(p=>`<div>${pic(p,'f')}</div>`).join('');if(!$('pv').open)$('pv').showModal();pvGo(i,'instant');hydrate($('pvs').children[i])}
const pvGo=(i,b='smooth')=>{const e=$('pvs').children[i];if(e)$('pvs').scrollTo({left:e.offsetLeft-$('pvs').offsetLeft,behavior:b});pvName()};
$('pvs').addEventListener('scroll',()=>{const s=$('pvs'),i=Math.round(s.scrollLeft/s.clientWidth);if(i!==pvi&&M.photo[i])pvi=i;pvName();for(const k of[pvi,pvi+1,pvi-1])if(s.children[k])hydrate(s.children[k])},{passive:true});
$('pv').addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&M.photo[pvi+d]){e.preventDefault();pvGo(pvi+d)}});
const tickCd=()=>{if($('hc'))$('hc').textContent=hero();if($('cn'))$('cn').innerHTML=NY<=Date.now()?'<b>Happy new year</b>':left().map((v,i)=>`<span><b>${String(v).padStart(2,'0')}</b><small class="dim">${['days','hours','min','sec'][i]}</small></span>`).join('')};
setInterval(tickCd,1000);
// Loading placeholders, shaped like the page they stand in for
const sk=(w,h,x='')=>`<i class="sk" style="width:${w};height:${h}px;${x}"></i>`,skRows=(n,r)=>Array.from({length:n},(_,i)=>`<div class="li">${r?sk('22px',22,'border-radius:50%'):''}<span class="m">${sk([52,38,61,45,34][i%5]+'%',13)}</span>${sk('54px',11)}</div>`).join('');
const skHd=(t,b)=>`<div class="hd"><div>${t?`<h1>${t}</h1>`:sk('170px',19,'margin-bottom:9px')}${sk(t?'96px':'230px',11,'margin-top:4px')}</div>${b?sk('94px',44,'border-radius:10px'):''}</div>`;
const skeleton=v=>{const t=NAV.find(n=>n[0]===v)[1],ph=Object.values(ls('fh-cache')||{}).filter(r=>r.kind==='photo'&&!r.del).length;
 if(v==='home')return skHd('')+(ph?`<div class="scroll gal">${sk('104px',76,'border-radius:12px;flex:none').repeat(Math.min(ph,4))}</div>`:'')+`<div class="menu">${`<a>${sk('20px',20,'grid-row:span 2')}${sk('64%',12)}${sk('80%',10,'margin-top:7px')}</a>`.repeat(8)}</div><div class="sh">${sk('110px',14,'margin:14px 0')}</div>${skRows(6,1)}`;
 return skHd(t,v!=='games')+(v==='checklist'?sk('100%',46,'border-radius:12px')+`<div class="scroll" style="margin-top:10px">${sk('84px',44,'border-radius:10px;flex:none').repeat(5)}</div><div class="sh">${sk('130px',14,'margin:14px 0')}</div>`:'')+skRows(9,v==='checklist'||v==='songs')};
let was='',seen=null;
const play=(e,c)=>{if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);e.addEventListener('animationend',()=>e.classList.remove(c),{once:true})};
function draw(){M=model();if(!shown)return drawLoading();if(ui.me&&!M.people.includes(ui.me))ui.me='';const v=here(),ae=document.activeElement,foc=ae?.id,sel=foc==='q'?ae.selectionStart:null,sx=document.querySelector('.scroll')?.scrollLeft||0;
 document.documentElement.dataset.ap=ui.ap;document.title=$('htv').textContent=home();for(const k of['Light','Dark'])$(k==='Light'?'apl':'apd').setAttribute('aria-pressed',ui.ap===k);
 for(const[k]of NAV)k===v?$('n-'+k).setAttribute('aria-current','page'):$('n-'+k).removeAttribute('aria-current');
 $('view').innerHTML=V[v]();hydrate($('view'));tickCd();const sc=document.querySelector('.scroll');if(sc)sc.scrollLeft=sx;const ids=new Set([...document.querySelectorAll('#view [id^=e-]')].map(e=>e.id));if(v!==was){scrollTo(0,0);was=v;play($('view'),'enter')}else if(seen&&ids.size-seen.size===1)for(const i of ids)if(!seen.has(i))play($(i).closest('.li'),'new');seen=ids;
 if(foc&&document.activeElement?.id!==foc){const e=$(foc);e?.focus({preventScroll:true});if(sel!=null&&e)e.setSelectionRange(sel,sel)}ls('fh-ui4',{...ui,q:''})}
function drawLoading(){const v=here();document.documentElement.dataset.ap=ui.ap;for(const k of['Light','Dark'])$(k==='Light'?'apl':'apd').setAttribute('aria-pressed',ui.ap===k);
 for(const[k]of NAV)k===v?$('n-'+k).setAttribute('aria-current','page'):$('n-'+k).removeAttribute('aria-current');
 $('htv').textContent='Loading';$('view').setAttribute('aria-busy','true');$('view').innerHTML=v==='countdown'?V[v]():skeleton(v);tickCd()}
// First real data is in: swap the placeholders for the page
function reveal(){if(shown)return;shown=true;$('view').removeAttribute('aria-busy');was=here();draw();play($('view'),'soft')}
// No connection: use the copy this phone saved the last time it synced
function useSaved(){if(shown)return;rem=ls('fh-cache')||{};reveal()}
addEventListener('hashchange',draw);

// Editor: one sheet for every kind of record
const S={item:['item',['name','Item'],['sec','Section'],['note','Quantity or note'],['who','Responsible']],sec:['section',['name','Name']],ev:['event',['name','Event'],['day','Day'],['time','Time'],['note','Notes']],car:['car',['name','Driver'],['seats','Seats including driver'],['who','Passengers'],['note','Pickup notes']],exp:['expense',['name','What for'],['amt','Amount in AED'],['by','Paid by'],['who','Split between (none selected means all adults)']],song:['song',['name','Song'],['note','Artist or notes'],['who','Singer or requested by']],info:['detail',['name','Label'],['note','Details']],per:['guest',['name','Name'],['rsvp','RSVP'],['adults','Adults'],['kids','Kids'],['note','Food needs, phone or notes']],room:['room',['name','Room'],['seats','Sleeps'],['who','Who'],['note','Notes']],memo:['note',['name','Title'],['note','Note']],photo:['photo',['name','Caption']],conf:['home title',['name','Title, for everyone']],bud:['budget',['amt','Total budget in AED']]};
pick=[];
// Backup: the full state of every record (code defaults + shared edits), so a
// file still restores correctly after the defaults in this file change.
const FIELDS=['kind','name','sec','who','note','ord','done','del','day','time','amt','by','seats','rsvp','adults','kids'];
const everything=()=>{const o={};for(const id of new Set([...Object.keys(base),...Object.keys(rem),...Object.keys(pend)]))o[id]={...base[id],...rem[id],...pend[id]};return o};
const count=o=>{const n={};for(const r of Object.values(o))if(r.name&&!r.del){const k=r.kind||'item';n[k]=(n[k]||0)+1}return[pl(n.item||0,'item'),pl(n.per||0,'guest'),pl(n.exp||0,'expense')].join(', ')};
const isStr=(v,n=500)=>typeof v==='string'&&v.length<=n,isNum=v=>v===''||(isStr(v,12)&&/^\d+(\.\d{1,2})?$/.test(v));
const RULE={kind:v=>['ev','exp','bud','info','per','sec','car','room','song','memo','photo','conf'].includes(v)||v==='',name:v=>isStr(v,120),sec:v=>isStr(v,60),who:v=>Array.isArray(v)&&v.length<=60&&v.every(x=>isStr(x,60)&&x.trim()),note:v=>isStr(v),ord:v=>Number.isFinite(v),done:v=>typeof v==='boolean',del:v=>typeof v==='boolean',day:v=>['31','1'].includes(v),time:v=>v===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(v),amt:isNum,by:v=>isStr(v,60),seats:isNum,rsvp:v=>['','yes','no'].includes(v),adults:isNum,kids:isNum};
const EMPTY=k=>k==='who'?[]:k==='done'||k==='del'?false:k==='ord'?999:'';
const val=(r,k)=>r?.[k]??EMPTY(k),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Short fingerprint of one record. Missing and deleted records both count as ''.
const mark=r=>{if(!r||r.del||!r.name)return'';let h=5381,g=52711;for(const c of JSON.stringify(FIELDS.map(k=>val(r,k)))){const x=c.charCodeAt();h=(h*33^x)>>>0;g=(g*31^x)>>>0}return h.toString(36)+g.toString(36)};
const label=(id,r)=>(r?.name||id);
function readBackup(t){let d;try{d=JSON.parse(t)}catch{throw'This is not a JSON file.'}
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 // Update files carry their own type so app versions without the merge guard refuse them
 if(!['party-planner','party-planner-update'].includes(d?.app)||!obj(d.items)||(d.app==='party-planner-update')!==(d.basedOn!==undefined))throw'This is not a backup from this app.';
 if(d.version!==1)throw'This backup is from a different version of the app.';
 checkItems(d.items);
 if(d.basedOn!==undefined&&(!obj(d.basedOn)||!Object.values(d.basedOn).every(x=>isStr(x,40))))throw'This update file is damaged. Nothing was changed.';
 return d}
function checkItems(I){const ids=Object.keys(I),bad=m=>{throw m+' Nothing was changed.'};
 if(!ids.length||ids.length>3000)bad('This backup is empty or too large.');
 for(const id of ids){const r=I[id];if(!/^[a-z][a-z0-9-]{0,59}$/.test(id)||id==='constructor'||!r||typeof r!=='object'||Array.isArray(r))bad('This backup is damaged.');
  for(const[k,v]of Object.entries(r))if(!FIELDS.includes(k)||!RULE[k](v))bad(`"${String(label(id,r)).slice(0,60)}" has an invalid ${k.slice(0,20)}.`);
  if(r.del)continue;if(!r.name?.trim())bad(`Record ${id} has no name.`);
  if(!r.kind){const s=I[r.sec];if(!s||s.kind!=='sec'||s.del)bad(`"${r.name}" belongs to a section that is not in the file.`)}
  if(base[id]&&(base[id].kind||'')!==(r.kind||''))bad(`"${r.name}" has the wrong type.`)}
 const gone=Object.keys(base).filter(id=>!I[id]);if(gone.length)bad(`This file is incomplete: ${pl(gone.length,'original record')} missing.`)}
// What would be written. A plain backup puts everything back to the file's state.
// An update file (basedOn) applies only its own edits, and skips any record that
// someone has changed since the file was made.
function planRestore(d){const now=everything(),ch={},skip=[],B=d.basedOn;
 for(const id of new Set([...Object.keys(now),...Object.keys(d.items)])){const a=now[id],b=d.items[id],live=mark(a),want=mark(b);if(live===want)continue;
  if(B){const from=B[id]||'';if(want===from)continue;if(live!==from){skip.push(label(id,b?.name?b:a));continue}}
  if(!want){ch[id]={del:true};continue}
  const f={};for(const k of FIELDS)if(!same(val(a,k),val(b,k)))f[k]=val(b,k);ch[id]=f}
 return{ch,skip,now}}
function describe({ch,now}){const add=[],gone=[],mod=[],untick=[],show=v=>Array.isArray(v)?v.join(', ')||'nobody':v===''?'empty':String(v);
 for(const id in ch){const a=now[id],f=ch[id],had=!!mark(a);if(f.del)gone.push(label(id,a));else if(!had)add.push(f.name||label(id,a));
  else{if(a.done&&f.done===false)untick.push(a.name);const t=Object.entries(f).filter(([k])=>k!=='ord').map(([k,v])=>k==='done'?(v?'ticked':'unticked'):`${({who:'owner',amt:'amount',sec:'section'})[k]||k} ${show(k==='sec'?(now[a.sec]?.name||a.sec):val(a,k))} → ${show(k==='sec'?(now[v]?.name||v):v)}`);mod.push(a.name+': '+(t.join('; ')||'order'))}}
 return{add,gone,mod,untick}}
// PDF report: options sheet, then report.js draws it on this device
const REP=[['sum','Overview'],['check','Checklist'],['people','Guests'],['venue','Venue'],['exp','Expenses'],['time','Timeline'],['songs','Songs'],['notes','Notes']];
let rp=null;
const has={sum:()=>1,check:()=>M.all.length,people:()=>M.people.length,venue:()=>M.info.some(i=>i.note),exp:()=>M.exp.length||+M.bud[0]?.amt,time:()=>M.ev.length,songs:()=>M.song.length,notes:()=>M.memo.length};
const repItems=()=>M.all.filter(i=>(rp.st==='all'||!i.done)&&(!rp.who||i.who.includes(rp.who)||(rp.by==='person'&&i.who.includes('Everyone'))));
function drawRep(){const f=document.activeElement?.id,chip=(id,a,v,t,on,dis)=>`<button id="${id}" data-a="${a}" data-v="${v}" aria-pressed="${on}" ${dis?'disabled':''}>${t}</button>`;
 $('rsec').innerHTML=REP.map(([k,n])=>chip('rs-'+k,'repsec',k,n,!!has[k]()&&rp.sec.includes(k),!has[k]())).join('');
 $('rby').innerHTML=chip('rb-section','repby','section','Section',rp.by==='section')+chip('rb-person','repby','person','Person',rp.by==='person');
 $('rst').innerHTML=chip('rt-all','repst','all','All',rp.st==='all')+chip('rt-todo','repst','todo','Not done only',rp.st==='todo');
 $('rwho').innerHTML='<option value="">Everyone</option>'+M.people.map(p=>`<option value="${esc(p)}" ${p===rp.who?'selected':''}>${esc(p)}</option>`).join('');
 const on=REP.filter(([k])=>has[k]()&&rp.sec.includes(k)),c=on.some(x=>x[0]==='check'),n=c?repItems().length:0;$('rck').hidden=!c;
 $('rgo').disabled=!on.length||(on.length===1&&c&&!n);$('rinfo').textContent=on.length?(c?pl(n,'checklist item')+(on.length>1?' and '+pl(on.length-1,'other section'):''):pl(on.length,'section')):'Pick at least one section.';
 if(f&&$('rep').contains($(f)))$(f).focus();ls('fh-rep',{...rp,who:''})}
function repSections(){const on=k=>rp.sec.includes(k)&&has[k](),S=[],{tot,pay}=money(),bud=Math.round(+M.bud[0]?.amt*100)||0,sec=(k,nav,type,title,right,x)=>S.push({key:nav,icon:IC[nav],type,title,right,...x});
 if(on('time'))sec('time','timeline','timeline','Timeline',TS.title.timeline(),{days:[['31','Thursday 31 December'],['1','Friday 1 January']].map(([d,n])=>({name:n,rows:evs().filter(e=>(e.day==='1')===(d==='1')).map(e=>({time:t12(e.time),name:e.name,note:e.note}))})).filter(d=>d.rows.length)});
 if(on('venue'))sec('venue','details','facts','Venue','',{rows:M.info.filter(i=>i.note).map(i=>({k:i.name,v:i.note}))});
 const l=on('check')?repItems():[];
 if(l.length){const todo=rp.st==='todo',who=rp.by==='person',d=l.filter(i=>i.done).length;
  const gs=who?[...(rp.who?[rp.who]:M.people),...GROUPS].map(p=>[p,l.filter(i=>i.who.includes(p))]).concat([['Not assigned',l.filter(i=>!i.who.length)]]):M.secs.map(s=>[s.name,s.items.filter(i=>l.includes(i))]);
  sec('check','checklist','checklist',rp.who?rp.who+"'s checklist":'Checklist',todo?pl(l.length,'item')+' left':`${d} of ${l.length} done`,{cards:gs.filter(g=>g[1].length).map(([n,x])=>{const k=x.filter(i=>i.done).length;return{name:n,right:todo?pl(x.length,'item'):`${k} of ${x.length}`,ratio:todo?undefined:k/x.length,rows:x.map(i=>{const o=i.who.filter(w=>w!==n);return{box:!!i.done,left:i.name,sub:i.note,right:who?(o.length&&n!=='Not assigned'?'with '+o.join(', '):''):i.who.join(', ')||'Not assigned'}})}})})}
 if(on('people')){const G=M.people.map(gst),y=G.filter(g=>g.rsvp==='yes'),a=y.reduce((n,g)=>n+num(g.adults,1),0),k=y.reduce((n,g)=>n+num(g.kids,0),0),kid=g=>!num(g.adults,1)&&num(g.kids,0)>0,cell=g=>{const n=num(g.adults,1)+num(g.kids,0);return{name:g.name,text:({yes:'Coming',no:'Not coming'}[g.rsvp]||'To confirm')+(n>1?`, ${pl(num(g.adults,1),'adult')}${num(g.kids,0)?' + '+pl(num(g.kids,0),'kid'):''}`:'')}};
  sec('people','people','guests','Guests',`${y.length} of ${G.length} confirmed`,{stats:[[a+k,'heads coming'],[a,a===1?'adult':'adults'],[k,k===1?'kid':'kids']],groups:[['Adults',G.filter(g=>!kid(g))],['Kids',G.filter(kid)]].filter(g=>g[1].length).map(([name,x])=>({name,cells:x.map(cell)})),notes:G.filter(g=>g.note).map(g=>({name:g.name,text:g.note}))})}
 if(on('exp'))sec('exp','expenses','money','Expenses',tot?aed(tot)+' spent':'',{budget:bud?{text:tot>bud?aed(tot-bud)+' over budget':aed(bud-tot)+' left',right:aed(tot)+' of '+aed(bud),ratio:tot/bud}:null,rows:M.exp.map(e=>({left:e.name,sub:`${e.by} paid, split ${e.who.length?'between '+e.who.join(', '):'between all adults'}`,right:aed(Math.round(+e.amt*100)||0)})),settle:pay.map(([a,b,v])=>[a,b,aed(v)])});
 if(on('songs'))sec('songs','songs','checklist','Songs',TS.title.songs(),{cards:[{name:'Queue',right:M.song.filter(s=>!s.done).length+' left to play',rows:M.song.map(s=>({box:!!s.done,left:s.name,sub:s.note,right:s.who.join(', ')}))}]});
 if(on('notes'))sec('notes','notes','notes','Notes',TS.title.notes(),{rows:M.memo.map(n=>({name:n.name,text:n.note}))});
 const cards=on('sum')?F.filter(([k])=>k!=='games').map(([k,n])=>({key:k,title:n,text:TS.title[k]()})):[];
 for(const c of cards)if(!S.some(x=>x.key===c.key))S.push({key:c.key,icon:IC[c.key]});
 return{S,cards}}
const loadJs=u=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${u}"]`))return ok();const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(u))};document.head.append(s)});
const saveFile=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
const stamp=()=>{const n=new Date(),p=x=>String(x).padStart(2,'0');return`${n.getFullYear()}-${p(n.getMonth()+1)}-${p(n.getDate())}-${p(n.getHours())}${p(n.getMinutes())}`};
async function makePdf(){const b=$('rgo');b.disabled=true;b.textContent='Making PDF…';
 try{const{S,cards}=repSections();await loadJs('/vendor/jspdf.umd.min.js');await loadJs('/report.js');
  const at=new Date().toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true}),who=rp.sec.includes('check')?rp.who:'';
  const r=await makeReport(S,{cards,title:home(),sub:`Thursday 31 December 2026${who?`, checklist for ${who}`:''}`,foot:`${home()}, as of ${at}`});
  saveFile(r.blob,`farmhouse-report-${who?who.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'-':''}${stamp()}.pdf`);$('rep').close();toast(`PDF downloaded, ${pl(r.pages,'page')}`+(r.dropped?'. Emoji and non-Latin letters were left out.':''))}
 catch(e){console.error(e);toast('Could not make the PDF. Check your connection and try again.')}
 b.textContent='Download PDF';b.disabled=false}
$('rwho').addEventListener('change',e=>{rp.who=e.target.value;drawRep()});
let toRestore=null;
const ask=m=>{$('bask').hidden=!m;$('bmsg').textContent=m||'';$('blist').innerHTML='';$('btype').hidden=true;$('bword').value='';$('bgo').hidden=!toRestore;$('bgo').disabled=false;$('bno').textContent=toRestore?'Cancel':'OK'};
function review(d){const p=planRestore(d),n=Object.keys(p.ch).length,at=new Date(d.savedAt),when=isNaN(at)?'':' from '+at.toLocaleString([],{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});toRestore=null;
 const x=describe(p),big=x.gone.length>10||x.untick.length>10,sec=(t,l)=>l.length?`<h3>${t} (${l.length})</h3><ul>${l.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`:'';
 if(!n){ask(p.skip.length?'Nothing applied: these records were changed in the app after this file was made.':'This file matches what is already in the app.')}
 else{toRestore={d,seen:JSON.stringify(p.ch),big};ask(`File checks passed. ${d.basedOn?'Update':'Backup'}${when}: ${pl(n,'record')} will change${d.basedOn?'. Everything else stays as it is.':`, so the app goes back to ${count(d.items)}.`}`);$('btype').hidden=!big;$('bgo').disabled=big}
 $('blist').innerHTML=sec('Will be removed',x.gone)+sec('Will be unticked',x.untick)+sec('Changed',x.mod)+sec('Added',x.add)+sec('Skipped, edited since the file was made',p.skip)}
$('bword').addEventListener('input',e=>$('bgo').disabled=e.target.value.trim().toUpperCase()!=='RESTORE');
$('bf').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;toRestore=null;
 try{if(f.size>3e6)throw'This file is too large to be a backup.';review(readBackup(await f.text()))}
 catch(x){toRestore=null;ask(typeof x==='string'?x:'Could not read this file.')}});
// Copy the live data on the server, write, then read it back and compare
async function applyRestore(){const t=toRestore;if(!t)return;$('bgo').disabled=true;
 const stop=m=>{toRestore=null;ask(m)};
 if(busy||Object.keys(pend).length){$('bgo').disabled=false;return toast('Still saving. Try again in a moment.')}
 try{const live=await api();rem=live;draw()}catch{return stop('Could not read the live data, so nothing was changed.')}
 const p=planRestore(t.d);if(JSON.stringify(p.ch)!==t.seen){review(t.d);return toast('Someone just made a change. Check the list again.')}
 try{const s=await api({},'safety');if(!s.ok)throw 0}catch{return stop('Could not save a safety copy first, so nothing was changed.')}
 toRestore=null;ask('');$('set').close();ui.me='';patch(p.ch,'Restored. Checking…',30000);
 for(let i=0;i<20&&(busy||Object.keys(pend).length);i++)await new Promise(r=>setTimeout(r,500));
 try{const live=await api(),miss=Object.entries(p.ch).filter(([id,f])=>Object.entries(f).some(([k,v])=>!same(live[id]?.[k],v))).length;$('tt').textContent=miss?`${pl(miss,'record')} not saved yet. Still trying.`:`Restored and checked: ${pl(Object.keys(p.ch).length,'record')}`}catch{$('tt').textContent='Restored here. Will sync when online.'}}
async function showSafety(){toRestore=null;try{const l=await api(null,'safety');if(!l.length)return ask('No safety copies yet. One is saved before every restore.');ask('Pick a copy to review. Nothing changes until you confirm.');
  $('blist').innerHTML=l.map((c,i)=>`<button id="sc-${i}" data-a="usecopy" data-i="${i}">${esc(new Date(c.at).toLocaleString([],{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',second:'2-digit'}))}</button>`).join('');showSafety.l=l}
 catch{ask('Could not load the safety copies.')}}
function useCopy(i){const c=showSafety.l[i],items={};for(const id of new Set([...Object.keys(base),...Object.keys(c.items)]))items[id]={...base[id],...c.items[id]};try{checkItems(items);review({savedAt:c.at,items})}catch(x){toRestore=null;ask(typeof x==='string'?x:'Could not read this copy.')}}
const get=id=>{const o={...base[id],...rem[id],...pend[id],id};return o.name&&!o.del?o:null};
// Delete needs a second tap within 4 seconds
let armTm;const disarm=()=>{clearTimeout(armTm);const b=$('fdel');b.classList.remove('arm');$('fdt').textContent='';b.setAttribute('aria-label','Delete')};
const chips=()=>{const e=$('fw');if(e)e.innerHTML=[...new Set([...M.people,...(cur.k==='item'?GROUPS:[]),...pick])].map((p,i)=>`<button type="button" id="w-${i}" data-a="pick" data-v="${esc(p)}" aria-pressed="${pick.includes(p)}">${esc(p)}</button>`).join('')};
// Short fields that sit side by side, to keep each sheet on one screen
const HALF={item:['sec','note'],exp:['amt','by'],ev:['day','time'],per:['rsvp','adults','kids']};
function open(c,d){const o=c.id?get(c.id):{};if(!o)return;const k=c.k||o.kind||'item';cur={...c,k};const f=S[k].slice(1);pick=[...(d?.pick||o.who||[])];
 $('dt').textContent=(c.id||k==='conf'?'Edit ':'Add ')+S[k][0];
 const val=n=>esc(d?.v?.[n]??o[n]??(n==='sec'?c.sec||M.secs[0]?.id:n==='seats'?(k==='car'?'5':'2'):n==='adults'?'1':n==='kids'?'0':n==='name'?c.name||'':n==='day'?'31':'')),opt=(l,n)=>l.map(([v,t])=>`<option value="${esc(v)}" ${esc(v)===val(n)?'selected':''}>${esc(t)}</option>`).join('');
 $('form').innerHTML=f.map(([n,l])=>n==='who'?`<div class="fl wide"><span>${l}</span><div class="row" id="fw"></div><input id="f-new" maxlength="40" placeholder="Add another name" aria-label="Add another name" value="${esc(d?.nw||'')}"></div>`:`<label class="fl ${HALF[k]?.includes(n)?'':'wide'}"><span>${l}</span>${n==='sec'?`<select id="f-sec">${opt(M.secs.map(s=>[s.id,s.name]),n)}</select>`:n==='day'?`<select id="f-day">${opt([['31','Thu 31 Dec'],['1','Fri 1 Jan']],n)}</select>`:n==='rsvp'?`<select id="f-rsvp">${opt([['','To confirm'],['yes','Coming'],['no','Not coming']],n)}</select>`:n==='by'?`<select id="f-by" required>${opt([['','Choose'],...M.people.map(p=>[p,p])],n)}</select>`:n==='note'?`<textarea id="f-note" rows="${k==='memo'?5:k==='info'||k==='per'?2:1}" maxlength="400">${val(n)}</textarea>`:`<input id="f-${n}" enterkeyhint="done" value="${val(n)}" ${n==='name'?`required maxlength="${k==='conf'?40:120}" ${k==='car'?'list="pp"':''}`:n==='amt'?'type="number" inputmode="decimal" min="0.01" step="0.01" required':n==='adults'||n==='kids'?'type="number" inputmode="numeric" min="0" max="30"':n==='seats'?'type="number" inputmode="numeric" min="1" max="60"':n==='time'?'type="time"':''}>`}</label>`).join('')+(k==='car'?`<datalist id="pp">${M.people.map(p=>`<option value="${esc(p)}">`).join('')}</datalist>`:'')
 +(c.id&&k==='per'?`<div class="row wide duo"><button type="button" id="fli" data-a="pl" data-v="${esc(o.name)}">Open checklist</button><button type="button" id="fwa" data-a="wa" data-v="${esc(o.name)}">Copy list</button></div>`:'')
 +`<p id="ferr" class="wide" role="alert" hidden></p><div class="row wide foot">${c.id&&['item','sec','song','info','photo','memo','room'].includes(k)?'<button type="button" class="ib2" id="fup" data-a="mv" data-v="-1" aria-label="Move up">↑</button><button type="button" class="ib2" id="fdn" data-a="mv" data-v="1" aria-label="Move down">↓</button>':''}<button class="go sp" id="fsave">Save</button></div>`;
 $('form').dataset.k=k;disarm();$('fdel').hidden=!c.id||k==='bud'||k==='conf';$('form').scrollTop=0;
 chips();if(!$('dlg').open)$('dlg').showModal();if(!c.id&&!c.name)$('f-name')?.focus()}
$('form').addEventListener('submit',e=>{e.preventDefault();const k=cur.k,o=cur.id?get(cur.id):null,f={};
 for(const[n]of S[k].slice(1))if(n==='who')f.who=[...new Set([...pick,...sw($('f-new').value)])];else f[n]=$('f-'+n).value.trim();
 if(k==='bud')f.name='Budget';
 // Say what's wrong inside the sheet, above Save, where a phone keyboard can't hide it
 const no=(m,id)=>{$('ferr').textContent=m;$('ferr').hidden=false;$('ferr').scrollIntoView({block:'nearest'});const e=id&&$('f-'+id);if(e){e.setAttribute('aria-invalid','true');e.focus({preventScroll:true});e.addEventListener('input',()=>{e.removeAttribute('aria-invalid');$('ferr')&&($('ferr').hidden=true)},{once:true})}};
 $('ferr').hidden=true;
 if(!f.name)return no('Enter a '+S[k][1][1].toLowerCase().replace(/^title.*/,'title')+' first.','name');
 if(k==='item'&&!f.sec)return no('Add a section first.');
 if(k==='exp'&&!(/^\d+(\.\d{1,2})?$/.test(f.amt=f.amt.replace(',','.'))&&+f.amt>0))return no('Enter the amount, such as 120 or 120.50.','amt');
 if(k==='exp'&&!f.by)return no('Choose who paid.','by');
 for(const n of['adults','kids','seats'])if(f[n]&&!/^\d{1,2}$/.test(f[n]))return no(`${n[0].toUpperCase()+n.slice(1)} must be a whole number, such as 2.`,n);
 if(k==='per'&&GROUPS.some(g=>g.toLowerCase()===f.name.toLowerCase()))return no(`"${f.name}" is already used for the whole group. Use a person's name.`,'name');
 if(k==='per'&&f.name!==(o?.name||cur.name)&&M.people.some(p=>p.toLowerCase()===f.name.toLowerCase()))return no(`${f.name} is already on the list. Add a last name or initial.`,'name');
 if(!o){f.ord=Date.now();if(k!=='item')f.kind=k;if(k==='item'||k==='song')f.done=false}else if(k==='item'&&o.sec!==f.sec)f.ord=Date.now();
 if(k==='conf')f.del=false;const ch={[k==='conf'?'conf-title':cur.id||nid()]:f},was=o?.name||cur.name;if(k==='per'&&was&&was!==f.name)for(const x of[...M.all,...M.car,...M.room,...M.song,...M.exp]){const u={};if(x.who.includes(was))u.who=x.who.map(p=>p===was?f.name:p);if(x.by===was)u.by=f.name;if(x.kind==='car'&&x.name===was)u.name=f.name;if(Object.keys(u).length)ch[x.id]=u}
 const fresh=!o&&(k==='per'?'p-'+f.name:'e-'+Object.keys(ch)[0]);$('dlg').close();patch(ch,o?'Saved':k==='per'?f.name+' added':'Added');
 // Bring a new row into view, so it's clear that it was added
 const nr=fresh&&$(fresh);if(nr){const r=nr.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90)nr.scrollIntoView({block:'center'});play(nr.closest('.li')||nr,'new')}});
// iPhones slide the keyboard over the page without resizing it. Keep sheets and
// messages above it, so Save is never covered. Android shrinks the page itself
// (interactive-widget in the viewport tag), so it needs none of this.
const vv=window.visualViewport,fitKb=()=>{const r=document.documentElement,kb=Math.max(0,Math.round(r.clientHeight-vv.height-vv.offsetTop));r.style.setProperty('--kb',(kb>60?kb:0)+'px');r.style.setProperty('--vh',Math.round(vv.height)+'px')};
const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(vv&&iOS){vv.addEventListener('resize',fitKb);vv.addEventListener('scroll',fitKb);fitKb()}
let cur0={};$('dlg').addEventListener('close',()=>{cur=null;disarm()});
const sibs=()=>cur.k==='item'?M.secs.find(s=>s.id===get(cur.id).sec)?.items||[]:cur.k==='sec'?M.secs:M[cur.k];
const lineW=(i,w)=>`${i.done?'✅':'▫️'} ${i.name}${i.note?' ('+i.note+')':''}${w?' - '+(i.who.join(', ')||'?'):''}`;
const copyText=async(t,inBox)=>{try{await navigator.clipboard.writeText(t);toast('Copied')}catch{if(!inBox)$('box').value=t;if(!$('set').open)$('set').showModal();$('box').select();toast('Select the text and copy it')}};
const A={
new(d){open(cur0={k:d.k,sec:d.sec})},edit(d){open(cur0={id:d.id})},close(){$('dlg').close()},
tick(d){const i=get(d.id);if(i){patch({[d.id]:{done:!i.done}});play($('t-'+d.id),'pop')}},
f(d){ui.f=d.v;draw();play($('cl'),'soft')},me(d){ui.me=ui.me===d.v?'':d.v;draw();play($('cl'),'soft')},opens(){ui.f='open';ui.me='';location.hash='checklist'},pl(d){ui.f='all';ui.q='';ui.me=d.v;$('dlg').close();location.hash='checklist'},guest(d){const g=M.per.find(x=>x.name===d.v);open(cur0=g?{id:g.id}:{k:'per',name:d.v})},rsvp(d){const g=M.per.find(x=>x.name===d.v),v={'':'yes',yes:'no',no:''}[g?.rsvp||''];patch({[g?.id||nid()]:g?{rsvp:v}:{kind:'per',name:d.v,ord:Date.now(),rsvp:v}},d.v+': '+({yes:'coming',no:'not coming'}[v]||'to confirm'))},
pick(d){pick=pick.includes(d.v)?pick.filter(x=>x!==d.v):[...pick,d.v];const f=document.activeElement?.id;chips();$(f)?.focus()},
del(){if(cur.k==='per'){const n=get(cur.id).name;if([...M.all,...M.car,...M.room,...M.song,...M.exp].some(x=>x.who.includes(n)||x.by===n||(x.kind==='car'&&x.name===n)))return toast(n+' still has items or costs. Set them to not coming, or reassign those first.')}if(!$('fdel').classList.contains('arm')){const n=cur.k==='sec'?M.secs.find(s=>s.id===cur.id)?.items.length:0,t=n?`Tap again: deletes ${pl(n,'item')}`:'Tap again';$('fdel').classList.add('arm');$('fdt').textContent=t;$('fdel').setAttribute('aria-label',t+' to delete');clearTimeout(armTm);armTm=setTimeout(disarm,4000);return}disarm();const id=cur.id,ch={[id]:{del:true}};if(cur.k==='sec')M.secs.find(s=>s.id===id)?.items.forEach(i=>ch[i.id]={del:true});$('dlg').close();const n=Object.keys(ch).length-1;patch(ch,n?`Section and ${pl(n,'item')} deleted`:'Deleted')},
mv(d){const l=[...sibs()],a=l.findIndex(x=>x.id===cur.id),b=a+ +d.v;if(a<0||b<0||b>=l.length)return toast(+d.v<0?'Already first':'Already last');[l[a],l[b]]=[l[b],l[a]];const ch={};l.forEach((x,k)=>{if(x.ord!==k)ch[x.id]={ord:k}});patch(ch,'Moved')},
undo(){const b=undo;$('toast').hidden=true;if(b)patch(b)},
set(){$('set').showModal()},unset(){$('set').close()},ap(d){ui.ap=d.v;draw()},cpi(d){copyText(get(d.id).note)},
wa(d){copyText(d.v?`*${d.v}, your list for the farmhouse*\n\n`+M.all.filter(i=>i.who.includes(d.v)).map(i=>lineW(i)).join('\n'):`*${home()} checklist*\n\n`+M.secs.map(s=>[s,s.items.filter(mine)]).filter(x=>x[1].length).map(([s,l])=>`*${s.name}*\n`+l.map(i=>lineW(i,1)).join('\n')).join('\n\n'))},
waexp(){const{tot,pay}=money();copyText(`*${home()} expenses: ${aed(tot)}*\n\n`+pay.map(([a,b,v])=>`${a} pays ${b} ${aed(v)}`).join('\n'))},
gpl(d){const x=G.pl||[];G.pl=x.includes(d.v)?x.filter(p=>p!==d.v):[...x,d.v];G.out=null;draw()},gs(d){G[d.k]=Math.max(d.k==='maf'?1:2,Math.min(6,G[d.k]+ +d.v));if(d.k==='teams')G.out=null;draw()},gt(d){G[d.k]=!G[d.k];draw()},
gsplit(){G.out=Array.from({length:G.teams},()=>[]);shuf(gp()).forEach((p,i)=>G.out[i%G.teams].push(p));draw()},
gdeal(){const p=gp(),R=[...Array(G.maf).fill('Mafia'),...(G.doc?['Doctor']:[]),...(G.det?['Detective']:[])];while(R.length<p.length)R.push('Villager');const q=shuf(R);G.deck=p.map((x,i)=>[x,q[i]]);G.at=0;G.show=false;G.mode='deal';draw()},gshow(){G.show=true;draw()},gnext(){G.show=false;G.at++;draw()},gend(){G.mode='';G.deck=[];draw()},
hometitle(){if(!shown)return toast('Still loading');$('set').close();open(cur0=M.conf.length?{id:'conf-title'}:{k:'conf',name:TITLE});$('f-name').focus();$('f-name').select()},addphoto(){$('phf').click()},pview(d){pvOpen(+d.i)},pvclose(){$('pv').close()},pvedit(){const p=M.photo[pvi];$('pv').close();if(p)open(cur0={id:p.id})},
report(){if(!ready)return toast('Not synced yet. Try again once the strip is green.');const o=ls('fh-rep');rp={sec:REP.map(r=>r[0]),by:'section',st:'all',...(Array.isArray(o?.sec)?o:{}),who:''};$('set').close();$('rep').showModal();drawRep()},unreport(){$('rep').close()},repsec(d){rp.sec=rp.sec.includes(d.v)?rp.sec.filter(x=>x!==d.v):[...rp.sec,d.v];drawRep()},repby(d){rp.by=d.v;drawRep()},repst(d){rp.st=d.v;drawRep()},makepdf(){makePdf()},
backup(){if(!ready)return toast('Not synced yet. Try again once the strip is green.');const n=new Date(),p=x=>String(x).padStart(2,'0'),a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'party-planner',version:1,savedAt:n.toISOString(),items:everything()},null,1)],{type:'application/json'}));a.download=`farmhouse-backup-${n.getFullYear()}-${p(n.getMonth()+1)}-${p(n.getDate())}-${p(n.getHours())}${p(n.getMinutes())}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast('Backup downloaded')},
pickfile(){if(!ready)return toast('Not synced yet. Try again once the strip is green.');toRestore=null;ask('');$('bf').click()},norestore(){toRestore=null;ask('')},
restore(){applyRestore()},safety(){showSafety()},usecopy(d){useCopy(+d.i)},
copy(){if(!shown)return toast('Still loading');const t=M.secs.map(s=>'# '+s.name+'\n'+s.items.map(i=>`[${i.done?'x':' '}] ${i.name} | ${i.note.replace(/\s*\n\s*/g,' ')} | ${i.who.join(', ')}`).join('\n')).join('\n\n');$('box').value=t;copyText(t,true)},
replace(){if(!shown)return toast('Still loading');const ch={},used=new Set();let sec=null,n=0,bad=0;
 for(const x of $('box').value.split('\n').map(x=>x.trim()).filter(Boolean)){if(x[0]==='#'){const name=x.slice(1).trim();sec=M.secs.find(s=>s.name===name&&!used.has(s.id))?.id;if(!sec){sec=nid();ch[sec]={kind:'sec',name}}ch[sec]={...ch[sec],ord:n++};used.add(sec);continue}
  const m=x.match(/^\[([ xX]?)\]\s*(.+)$/);if(!m||!sec){bad++;continue}const[name,note='',who='']=m[2].split('|').map(y=>y.trim());if(!name){bad++;continue}
  const id=M.all.find(i=>i.name===name&&i.sec===sec&&!used.has(i.id))?.id||nid();used.add(id);ch[id]={sec,name,note,who:sw(who),done:/x/i.test(m[1]),ord:n++}}
 if(!used.size||bad)return toast(bad?'Not a copied checklist. Nothing changed.':'Paste a copied checklist first');
 for(const x of[...M.all,...M.secs])if(!used.has(x.id))ch[x.id]={del:true};$('set').close();patch(ch,'Checklist replaced')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]({...b.dataset})});
$('view').addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value.trim();$('cl').innerHTML=list()}});
const lift=()=>{const t=$('toast');try{t.hidePopover()}catch{}if(!t.hidden)try{t.showPopover()}catch{}};const tw=new MutationObserver(lift);tw.observe($('toast'),{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
draw();
// Shared storage: send our edits, then poll for everyone else's
let gen=0,last='';
async function api(body,path='items'){
 const r=await fetch('/api/'+path,{method:body?'POST':'GET',cache:'no-store',headers:{'x-party-key':key,...(body&&{'content-type':'application/json'})},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Object.assign(new Error('api '+r.status),{status:r.status});return r.json()}
const why=e=>sync(e.status===401?'Open the invite link':e.status===503?'Storage not connected':e.status===400?'Edit rejected':'Offline, will retry');
async function flush(){
 if(!db||!ready||busy||!Object.keys(pend).length)return;busy=true;let size=40;const lost=[];
 try{for(let ids;(ids=Object.keys(pend).slice(0,size)).length;){
   const sent=JSON.parse(JSON.stringify(Object.fromEntries(ids.map(id=>[id,pend[id]]))));sync('Saving');
   try{await api(sent)}
   catch(e){if(e.status!==400)throw e;
    // One bad record must not block everything else on this phone: find it, drop it
    if(ids.length>1){size=1;continue}lost.push(pend[ids[0]].name||rem[ids[0]]?.name||base[ids[0]]?.name||'One change');delete pend[ids[0]];ls('fh-pend',pend);continue}
   gen++;last='';
   for(const id in sent){rem[id]={...rem[id],...sent[id]};const left={...pend[id]};for(const k in sent[id])if(JSON.stringify(left[k])===JSON.stringify(sent[id][k]))delete left[k];
    if(Object.keys(left).length)pend[id]=left;else delete pend[id]}
   ls('fh-pend',pend)}
  sync('Synced')}
 catch(e){why(e)}
 busy=false;if(lost.length){draw();toast('Could not save: '+lost.join(', '))}}
let polling=false;
async function poll(){
 if(polling||busy||document.hidden)return;polling=true;const g=gen;
 try{const d=await api(),t=JSON.stringify(d);if(!busy&&g===gen){ready=true;if(t!==last){const news=last!=='';last=t;rem=d;ls('fh-cache',d);shown?draw():reveal();if(news)play($('svd'),'ping')}if(Object.keys(pend).length)flush();else sync('Synced')}}
 catch(e){why(e);useSaved()}
 polling=false}
db=true;if(navigator.onLine===false){useSaved();sync('Offline, will retry')}else setTimeout(()=>{if(!shown&&ls('fh-cache'))useSaved()},5000);poll();if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});setInterval(poll,3000);document.addEventListener('visibilitychange',poll);addEventListener('online',poll);
}
