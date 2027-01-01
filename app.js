import{gate,isOpen,resume,LOCK}from'./gate.js?v=20';import{MAJORS,ALL}from'./data.js?v=20';import{makeStage,shot}from'./scene.js';
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const slug=n=>n.toLowerCase().replace(/'/g,'').replace(/[^a-z]+/g,'-'),usd=n=>'₹'+Math.round(n*93.77).toLocaleString('en-IN');
const LEVEL=[[35,'DEAD'],[25,'DYING'],[15,'SICK'],[8,'ALIVE'],[0,'VERY ALIVE']],level=a=>LEVEL.find(l=>a>=l[0])[1];
const SAY={DEAD:'Goodbye, dream job.',DYING:'Help! I am on fire!',SICK:'I need a doctor.',ALIVE:'Just a little hot.','VERY ALIVE':'I told you, mom!'};
const box=$('#stage');let world,cur,mas=false;MAJORS.forEach((m,i)=>m.i=i);
// ms = master's degrees from src/masters.txt; MAST adds the older entries that are master's degrees too (Counseling, Library Science...)
const BASE=MAJORS.filter(m=>!m.ms),MAST=MAJORS.filter(m=>m.ms||(m.p&&m.p[0]==='m')),peers=m=>m.ms?MAST:m.proxy?BASE.filter(x=>!x.proxy):BASE,an=m=>m.ms?(m.n==='MBA'?'an ':'a ')+m.n:m.n;
const cap=m=>m.proxy?'AI use in similar U.S. jobs (rough comparison)':m.ms?`of the tasks in jobs after ${an(m)} already use AI`:`of the tasks in ${m.n} jobs already use AI`;
try{world=makeStage($('#world'),still)}catch(e){document.body.classList.add('flat')}
function fit(){if(!world)return;const r=box.getBoundingClientRect(),w=r.width,h=r.height;world.size(w,h);
  if(cur){const t=$('#toy').getBoundingClientRect(),s=Math.min(t.height/60,t.width/66);world.place(t.left-r.left+t.width*.6,t.top-r.top+t.height*.93,s)}
  else{const e=['#mark','.lead','#f','.chips'].map(q=>$('#ask '+q).getBoundingClientRect()),t=document.createRange();t.selectNodeContents($('h1'));const hr=t.getBoundingClientRect();
    world.crowd({l:Math.min(hr.left,e[2].left)-r.left-14,r:Math.max(hr.right,e[2].right)-r.left+14,t:e[0].top-r.top-4,b:e[3].bottom-r.top+6},w<700?1.75:2.5)}}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(fit,120)});
function burn(m){const st=$('#stamp'),say=$('#say'),lv=level(m.ai);st.className=say.className='';st.textContent=lv;say.textContent=SAY[lv];const show=p=>$('#num').textContent=Math.round(p*100)+'%',end=()=>{show(m.ai/100);if(cur===m){st.className='on'+(m.ai<15?' safe':'');say.className='on';tease(m)}};
  setTimeout(()=>tease(m),5000);if(!world)return end();show(0);world.hero(m.i,m.g,m.ai/100,{count:show,end});fit()}
function open(m,push=true){who&&touch(null);sheet.open&&sheet.close();cur=m;document.body.classList.add('res');$('#res').hidden=false;$('#q').value='';shut();
  $('#cap').textContent=cap(m);
  if(push)history.pushState(0,'','#'+slug(m.n));tell(m);document.title=`${m.n}: ${level(m.ai).toLowerCase()} | Is my degree dead?`;
  scrollTo({top:0,behavior:'instant'});burn(m)}
function reset(push=true){cur=null;document.body.classList.remove('res');$('#res').hidden=$('#more').hidden=true;if(push)history.pushState(0,'',mas?'#masters':location.pathname);document.title='Is my degree dead?';scrollTo({top:0,behavior:'instant'});fit();if(push)$('#q').focus({preventScroll:true})}
// search
const q=$('#q'),list=$('#list');let hits=[],sel=0;
// bigger degrees come first, so "bio" gives Biology and "n" gives Nursing
const BIG={Business:2e5,Engineering:5e4,Education:4e4},pop=m=>BIG[m.n]||(m.p?m.p[1]:0);
// letters to change to get from a to b, for typing mistakes
function far(a,b){let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(r[j]+1,n[j-1]+1,r[j-1]+(a[i-1]!==b[j-1]));r=n}return Math.min(...r.slice(Math.max(0,a.length-1)))}
function find(v){v=v.trim().toLowerCase().replace(/\s+/g,' ').replace(/[\u2019']/g,'');if(!v)return[];const w=v.replace(/^(a )?masters?( degree)?( in| of)? /,''),pool=mas||w!==v?MAST:MAJORS;v=w;if(/^masters?( degrees?)?( in| of)?$/.test(v))return[...MAST].sort((a,b)=>pop(b)-pop(a)).slice(0,8);
  const sc=m=>{const n=(m.s||m.n).toLowerCase();if(n===v)return -1;if(m.al.includes(v))return 0;if(n.startsWith(v))return 1;if(m.al.some(a=>a.startsWith(v)))return 2;if(n.split(/\W+/).some(w=>w.startsWith(v)))return 3;if(v.length>2&&(n.includes(v)||m.al.some(a=>a.includes(v)||(a.length>3&&v.includes(a)))))return 4;return 9};
  const top=f=>pool.map(m=>[f(m),m]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||(a[1].ms||0)-(b[1].ms||0)||pop(b[1])-pop(a[1])).slice(0,8).map(x=>x[1]);
  const r=top(sc);if(r.length||v.length<4)return r;
  return top(m=>{const d=Math.min(...[(m.s||m.n).toLowerCase(),...m.al].map(a=>far(v,a)));return d<=(v.length>(pool===MAST?8:6)?2:1)?d:9})}
const ghost=$('#ghost');
function hint(){const v=q.value,m=hits[sel];ghost.textContent='';if(!v.trim()||!m||list.hidden||v!==v.trimStart())return;const n=m.n,t=n.toLowerCase().startsWith(v.toLowerCase())?n.slice(v.length):' \u2192 '+n;if(!t)return;const a=document.createElement('span'),b=document.createElement('b');a.textContent=v;b.textContent=t;ghost.append(a,b);if(a.offsetWidth>ghost.clientWidth-24||(t[0]===' '&&t[1]==='\u2192'&&ghost.scrollWidth>ghost.clientWidth))ghost.textContent=''}
function take(){q.value=hits[sel].n;hits=find(q.value);sel=0;draw();q.setSelectionRange(q.value.length,q.value.length)}
function shut(){list.hidden=true;ghost.textContent='';q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')}
const mark2=n=>{const v=q.value.trim(),i=v?n.toLowerCase().indexOf(v.toLowerCase()):-1;return i<0?n:n.slice(0,i)+'<mark>'+n.slice(i,i+v.length)+'</mark>'+n.slice(i+v.length)};
function draw(){const v=q.value.trim();if(!v)return shut();list.innerHTML=hits.length?hits.map((m,i)=>`<li role="option" id="o${i}" data-i="${i}" aria-selected="${i===sel}">${mark2(m.n)}</li>`).join(''):'<li class="none">Not found. Try a close one, like biology.</li>';list.hidden=false;q.setAttribute('aria-expanded','true');hits.length&&q.setAttribute('aria-activedescendant','o'+sel);hint()}
q.oninput=()=>{hits=find(q.value);sel=0;draw()};
ghost.onpointerdown=e=>{e.preventDefault();take();q.focus()};
q.onkeydown=e=>{if(e.key==='Escape')shut();if(ghost.textContent&&!e.shiftKey&&(e.key==='Tab'||(e.key==='ArrowRight'&&q.selectionStart===q.value.length))){e.preventDefault();return take()}if(hits.length&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:hits.length-1))%hits.length;draw()}};
list.onpointerdown=e=>{const l=e.target.closest('[data-i]');if(l){e.preventDefault();const m=hits[l.dataset.i];if(isOpen())return open(m);q.value=m.n;hits=[m];sel=0;shut()}};q.onblur=()=>setTimeout(shut,120);
$('#f').onsubmit=e=>{e.preventDefault();hits=find(q.value);if(hits.length)open(hits[sel]||hits[0]);else{q.focus();draw()}};
const mark=new Image();mark.src='logo.svg';
const by=n=>MAJORS.find(m=>m.n===n);
const CHIPS=[['Bachelor of Commerce','Bachelor of Business Administration','B.Tech Computer Science and Engineering','Chartered Accountant','Bachelor of Medicine, Bachelor of Surgery','Computer Science','Nursing'],['MBA','Computer Science','Nursing','Education','Social Work','Psychology']];
// the switch over the search: all degrees or only master's (also opens from the link #masters)
function mode(on){mas=on;$('h1').firstChild.textContent=on?'Is my master\u2019s ':'Is my degree ';q.placeholder=on?'your master\u2019s':'your degree';for(const b of document.querySelectorAll('#kind button'))b.setAttribute('aria-pressed',String((b.dataset.k==='m')===on));
  $('.chips').innerHTML=CHIPS[+on].map(n=>`<button data-m="${on&&n!=='MBA'?"Master's in "+n:n}">${n}</button>`).join('')}
mode(false);
for(const b of document.querySelectorAll('#kind button'))b.onclick=()=>{const on=b.dataset.k==='m';if(on===mas)return;mode(on);history.replaceState(0,'',on?'#masters':location.pathname);if(q.value.trim()){q.focus();q.oninput()}else shut();fit()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)open(by(b.dataset.m))});
$('#again').onclick=$('#again2').onclick=()=>reset();$('#home').onclick=e=>{e.preventDefault();reset()};
const card=()=>{const c=document.createElement('canvas');c.width=1600;c.height=900;const g=c.getContext('2d');g.fillStyle='#a9dd7f';g.fillRect(0,0,1600,900);if(world)g.drawImage(shot(860,cur.i,cur.g,cur.ai/100),10,30);g.fillStyle='#1d2140';g.font='400 46px "Lilita One"';g.drawImage(mark,868,48,93,90);g.fillText('Is my degree dead?',980,110);g.font='900 32px Nunito';g.fillText('ismydegreedead.github.io',872,852);g.font='400 330px "Lilita One"';g.fillText(cur.ai+'%',862,440);g.font='900 40px Nunito';let y=520,l='';for(const w of cap(cur).split(' ')){if(g.measureText(l+w).width>640){g.fillText(l,872,y);y+=50;l=''}l+=w+' '}g.fillText(l,872,y);g.font='400 74px "Lilita One"';const t=level(cur.ai),w=g.measureText(t).width;g.save();g.translate(874,y+50);g.rotate(-.05);g.fillStyle=cur.ai<15?'#157a3f':'#d93610';g.beginPath();g.roundRect(0,0,w+52,104,20);g.fill();g.fillStyle='#fff';g.fillText(t,26,78);g.restore();
  return c},blob=()=>new Promise(d=>card().toBlob(d,'image/png')),touchy=()=>matchMedia('(pointer:coarse)').matches;
$('#save').onclick=$('#save2').onclick=async()=>{const n=slug(cur.n)+'-degree.png',b=await blob(),file=new File([b],n,{type:'image/png'});if(touchy()&&navigator.canShare?.({files:[file]}))try{return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
// the share window: the picture, then X with the text ready
$('#post').onclick=()=>{const c=card();c.setAttribute('role','img');c.setAttribute('aria-label',`${cur.n} degree: ${cur.ai}%, ${level(cur.ai)}`);$('#shot').replaceChildren(c);$('#shareN').textContent=touchy()?'Save the picture first, then add it to your post.':'We copy the picture for you. Paste it into the post.';$('#share').showModal()};
$('#toX').onclick=()=>{const u='https://x.com/intent/post?text='+encodeURIComponent(`my ${cur.n}${cur.ms?'':' degree'} is ${level(cur.ai)}. people already use AI for ${cur.ai}% of the tasks\n\n${location.href}`);if(!touchy())try{navigator.clipboard.write([new ClipboardItem({'image/png':blob()})]).catch(()=>{$('#shareN').textContent='The picture was not copied. Save it and add it to your post.'})}catch{$('#shareN').textContent='Save the picture and add it to your post.'}window.open(u,'_blank','noopener')};
// the page under the result
const low=s=>/^[A-Z][A-Z-]/.test(s)?s:s[0].toLowerCase()+s.slice(1);
function row(m,big,sub){const l=document.createElement('li'),b=document.createElement('button');b.dataset.m=m.n;b.innerHTML=`<canvas width="300" height="300"></canvas><span><strong>${m.n}</strong><small>${sub}</small></span><b>${big}</b>`;l.append(b);seen.observe(b);return l}
const WHY={DEAD:'AI is already deep in these jobs.',DYING:'People already use AI for a big part of these jobs.',SICK:'AI helps here, but most tasks are still done without it.',ALIVE:'AI helps a little here.','VERY ALIVE':'Almost nobody uses AI for this work yet.'};
function tease(m){if(cur!==m||$('#more').className)return;$('#whyH').textContent=`Why ${m.ai}%?`;$('#more').className='pop'}
const LV={b:["a bachelor's degree in this field","bachelor's degrees",2015035],m:["a master's degree in this field","master's degrees",880249],d:['this degree',"degrees at the doctor's level",203884]},
NOP={'App Development':'Our source does not count App Development apart from other computer degrees.',Psychiatry:'Psychiatrists finish medical school first, so our source counts them together with other doctors.'};
function people(m){if(m.proxy)return'<p>We do not have India-specific study counts for this option.</p>';if(!m.p)return`<p>${NOP[m.n]||'Most people learn this in a short course or at work. Our source counts only college degrees.'}</p>`;const[k,n,w]=m.p,[a,b,all]=LV[k],f=Math.round(w/n*100),c=x=>x.toLocaleString('en-US');
  return`<b>${c(n)}</b><p>people in the US finished ${a} in one school year, 2021 to 2022. That is 1 of every ${c(Math.round(all/n))} ${b}.</p><div class="mf"><u style="width:${f}%"></u></div><div class="mfl"><span>${f}% women</span><span>${100-f}% men</span></div>`}
function tell(m){const lv=level(m.ai),J=m.jobs,hot=J[0],cool=J[4],P=peers(m),n=P.length,less=P.filter(x=>x.ai<m.ai).length,more=P.filter(x=>x.ai>m.ai).length,deg=m.ms?"master's degrees":'degrees';
  $('#more').hidden=false;$('#more').className='';$('#whyH').textContent='Why?';
  $('#whyP').textContent=WHY[lv];$('#whyA').textContent=m.y;$('#whyM').textContent=m.h;
  if(world)document.querySelectorAll('.two canvas').forEach((c,k)=>{const g=c.getContext('2d');g.clearRect(0,0,360,360);g.drawImage(shot(360,m.i,m.g,k?0:.62),0,0)});
  $('#tips ul').innerHTML=[['Get good at',m.t[0]],['Aim for',hot[1]<15?'Any of the five jobs below. People use AI very little in all of them.':`${cool[0]}. ${cool[1]?`AI is used for ${cool[1]}% of the tasks`:'AI is almost not used'} there, the least of the five jobs below.`],['Try this week',m.t[1]]].map(x=>`<li><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('');
  $('#ppl').innerHTML=people(m);
  $('#jobP').textContent=m.proxy?`Rough comparison only: ${m.n} is matched to ${m.proxy}, using U.S. job-task data. This is not an India-specific estimate. ${m.ai}% is the average across the five comparison jobs.`:`The bar shows how many of the tasks already use AI. ${m.ai}% is the average of these five.`;
  $('#jobs').innerHTML=J.map(([j,p])=>`<li><span>${j}</span><b>${p}%</b><i class="${p<15?'ok':p<35?'mid':''}"><u style="width:${p}%"></u></i></li>`).join('');
  if(!m.mp)$('#payP').textContent=!m.w1?`There are no pay numbers for ${m.n} in our source, so we do not guess.`:m.b?`There are no separate numbers for ${m.n}. These are for the closest group: ${m.b}. `:'';
  if(!m.mp&&m.w1)$('#payP').textContent+='US graduates, 2024 numbers, shown in INR using a fixed ₹93.77 per US dollar conversion. The two job numbers are for age 22 to 27.'+(m.p&&m.p[0]!=='b'?" Pay is for people who stopped at a bachelor's degree. With a higher degree it can be very different.":'');
  $('#indiaPay').innerHTML='<div><h3>All occupations · India</h3><b>₹22,699</b><p>average per month for regular wage or salaried workers, ages 15 and above</p><small>PLFS 2025 · rural and urban India</small></div>';
  const money=(a,b)=>a===b?'Same as a typical degree':`${usd(Math.abs(a-b))} ${a>b?'more':'less'} than a typical degree`,tile=(t,v,a,b,s,good)=>{const x=Math.max(a,b)*1.02;return`<div><h3>${t}</h3><b>${v(a)}</b><p class="${good===null?'':good?'up':'down'}">${s}</p><i><u style="width:${a/x*100}%"></u></i><small>${m.b?'This group':'This degree'}</small><i class="all"><u style="width:${b/x*100}%"></u></i><small>All degrees: ${v(b)}</small></div>`};
  const pc=v=>v.toFixed(1)+'%',rate=(a,b)=>{const x=a.toFixed(1),y=b.toFixed(1);return x===y?'Same as a typical degree':a<b?'Better than a typical degree':'Worse than a typical degree'},good=(a,b)=>a===b?null:a>b;
  $('#pay').hidden=!m.w1;$('#pay').innerHTML=m.w1?tile('Pay at age 22 to 27',usd,m.w1,ALL[2],money(m.w1,ALL[2]),good(m.w1,ALL[2]))+tile('Pay at age 35 to 45',usd,m.w2,ALL[3],money(m.w2,ALL[3]),good(m.w2,ALL[3]))+tile('No job, looking for one',pc,m.un,ALL[0],rate(m.un,ALL[0]),good(ALL[0].toFixed(1)*1,m.un.toFixed(1)*1))+tile('Work in a job that needs no degree',pc,m.ue,ALL[1],rate(m.ue,ALL[1]),good(ALL[1].toFixed(1)*1,m.ue.toFixed(1)*1)):'';
  if(m.mp){const[a,b,w]=m.mp,top=Math.max(a,b)*1.02,d=a-b,t=(h,v,p,c)=>`<div><h3>${h}</h3><b>${usd(v)}</b><p class="${c}">${p}</p><i class="${c?'':'all'}"><u style="width:${v/top*100}%"></u></i></div>`;$('#pay').hidden=false;
    $('#payP').textContent=`US graduates who got federal student aid. Middle pay four years after they finished, shown in INR using a fixed ₹93.77 per US dollar conversion.${w?` There are no separate numbers for this master's. These are for the closest group: ${w}.`:''} ${b?d>0?"The gap is not only from the degree. Some people had already worked for years before their master's.":'':"Our source has no bachelor's number for this field."}`;
    $('#pay').innerHTML=t("After a master's",a,b?`${usd(Math.abs(d))} a year ${d<0?'less':'more'} than a bachelor's`:'Four years after finishing',!b?'':d<0?'down':'up')+(b?t("After a bachelor's",b,'The same field','') :'')}
  const f=[less>=more?[less,`of the other ${n-1} ${deg} lead to jobs that use less AI.`]:[more,`of the other ${n-1} ${deg} lead to jobs that use more AI.`]];
  if(m.mp&&!m.mp[2]&&m.mp[1]&&m.mp[0]>m.mp[1])f.push(['+'+Math.round((m.mp[0]/m.mp[1]-1)*100)+'%',"is how much more people earn after this master's than after a bachelor's in the same field."]);
  else if(m.w1)f.push([m.gs+'%',`of people ${m.b?'in this group':'with this degree'} studied more and have a higher degree too.`]);
  else{const z=J.filter(x=>x[1]<5).length;f.push(z?[z+' of 5','typical jobs have almost no AI in them.']:[hot[1]-cool[1]+'',`points between the job with the most AI (${low(hot[0])}) and the job with the least (${low(cool[0])}).`])}
  $('#facts').innerHTML=f.map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('');
  const same=P.filter(x=>x.g===m.g&&x!==m),safer=same.filter(x=>x.ai<=m.ai-5).sort((a,b)=>b.ai-a.ai),pick=safer.length>2?[0,.5,1].map(k=>safer[Math.round(k*(safer.length-1))]).reverse():safer.length?[...safer].reverse():same.sort((a,b)=>Math.abs(a.ai-m.ai)-Math.abs(b.ai-m.ai)).slice(0,3);
  $('#nextH').textContent=`${safer.length?'Safer':'More'} ${deg} in the same field`;$('#next').replaceChildren(...pick.map(x=>row(x,x.ai+'%','People: '+low(x.h))))}
$('#go').onclick=e=>{e.preventDefault();$('#why').scrollIntoView();$('#why').focus({preventScroll:true})};
addEventListener('scroll',()=>document.body.classList.toggle('down',scrollY>40),{passive:true});
// top lists
const REAL=MAJORS.filter(m=>m.w1&&!m.b),sheet=$('#sheet');
const LIST={safe:['Safest degrees','People use AI the least in these jobs.',()=>[...BASE].filter(m=>!m.proxy).sort((a,b)=>a.ai-b.ai).slice(0,20),m=>m.ai+'%',m=>'People: '+low(m.h)],
 risk:['Most at risk','People already use AI the most in these jobs.',()=>[...BASE].filter(m=>!m.proxy).sort((a,b)=>b.ai-a.ai).slice(0,20),m=>m.ai+'%',m=>'AI: '+low(m.y)],
 study:['What to study in 2027','',()=>REAL.filter(m=>m.ai<=20&&m.w1>ALL[2]&&m.un<=ALL[0]&&m.ue<ALL[1]).sort((a,b)=>b.w1-a.w1),m=>usd(m.w1),m=>`AI ${m.ai}%, no job ${m.un.toFixed(1)}%`]};
// the same three lists for master's degrees
const GOOD=m=>m.ai<=20&&m.mp&&!m.mp[2]&&m.mp[1]&&m.mp[0]>=m.mp[1]*1.2,MLIST={safe:["Safest master's degrees",...LIST.safe.slice(1,2),()=>[...MAST].sort((a,b)=>a.ai-b.ai).slice(0,20),...LIST.safe.slice(3)],
 risk:["Most at risk master's degrees",...LIST.risk.slice(1,2),()=>[...MAST].sort((a,b)=>b.ai-a.ai).slice(0,20),...LIST.risk.slice(3)],
 study:["What master's to study in 2027","AI is used for 20% of the tasks or less. People earn at least 20% more than after a bachelor's in the same field.",()=>MAST.filter(GOOD).sort((a,b)=>b.mp[0]-a.mp[0]),m=>usd(m.mp[0]),m=>`AI ${m.ai}%, ${usd(m.mp[0]-m.mp[1])} more than a bachelor's`]};
// open to everyone: the lists on top and a result opened from a friend's link. The search needs the post link and a follow (gate.js)
// to lock a list again, put its name in SHUT: 'safe', 'risk' or 'study'
const SHUT=[],locks=()=>{for(const b of document.querySelectorAll('[data-l]')){b.querySelector('.lk')?.remove();if(SHUT.includes(b.dataset.l)&&!isOpen())b.insertAdjacentHTML('beforeend',LOCK)}};locks();
// anyone can type a degree; the lock shows up only after Check
// the lock in front of a result: after the follow the same degree opens by itself
function ask(m){shut();const o=$('#shL'),box=$('#gate');$('#shT').textContent=`Is ${an(m)} dead?`;$('#shP').textContent='';o.className='peek';o.inert=true;box.hidden=false;$('#shN').hidden=true;gate(box,()=>{locks();open(m)},'This result is locked',m.n);o.replaceChildren(row(m,m.ai+'%',WHY[level(m.ai)]));if(sheet.open)$('#shT').focus();else sheet.showModal();sheet.scrollTop=0}
function show(k){const[t,p,get,big,sub]=(mas?MLIST:LIST)[k],L=get(),shut=SHUT.includes(k)&&!isOpen(),box=$('#gate');$('#shT').textContent=t;$('#shP').textContent=p||`Only ${L.length} of ${REAL.length} degrees with their own pay numbers pass all four checks. AI is used for 20% of the tasks or less. Pay at age 22 to 27 is over ${usd(ALL[2])}. Fewer graduates than average are unemployed. More of them than average work in a job that needs a degree.`;
  const o=$('#shL');o.className=k+(shut?' peek':'');o.inert=shut;box.hidden=!shut;$('#shN').hidden=shut;if(shut)gate(box,()=>{locks();show(k);$('#shT').focus()});else box.replaceChildren();
  o.replaceChildren(...(shut?L.slice(0,4):L).map(m=>row(m,big(m),sub(m))));if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
for(const b of document.querySelectorAll('[data-l]'))b.onclick=()=>show(b.dataset.l);
for(const d of document.querySelectorAll('.sheet')){d.querySelector('.shX').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}}$('#src').onclick=$('#src2').onclick=()=>$('#info').showModal();
// graduates in the crowd burn when the cursor or a finger touches them
let who=null;function touch(q){if(q===who)return;if(who)world.sleep(who);who=q;if(q)world.wake(q)}
function meet(e){if(!world)return;const r=box.getBoundingClientRect();touch(cur||e.target.closest('button,a,input,#f')?null:world.pick(e.clientX-r.left,e.clientY-r.top))}
box.addEventListener('pointermove',meet);box.addEventListener('pointerdown',meet);for(const n of['pointerleave','pointercancel'])box.addEventListener(n,()=>world&&touch(null));
// little graduates in the lists
const todo=[];let busy=false;function next(){const c=todo.shift();if(!c){busy=false;return}const m=by(c.dataset.m);c.firstChild.getContext('2d').drawImage(shot(300,m.i,m.g,m.ai/100),0,0);setTimeout(next,16)}
const seen=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){seen.unobserve(e.target);world&&todo.push(e.target)}if(todo.length&&!busy){busy=true;next()}},{rootMargin:'250px'});
function route(){const h=location.hash.slice(1),m=MAJORS.find(x=>slug(x.n)===h);if(m)return open(m,false);if(mas!==(h==='masters')){mode(!mas);fit()}if(cur)reset(false)}
addEventListener('popstate',route);
Promise.race([Promise.all(['40px "Lilita One"','800 20px Nunito'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}).then(()=>{fit();route();const n=resume(),m=n&&!cur&&by(n);locks();if(m)open(m)});

