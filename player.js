{
/* ===== Сценарій у форматі рядків таблиці (аркуш «Сценарії»). Рядок без «варіант» описує крок, рядки з «варіант» описують вибори кроку. ===== */
let META, ROWS;
/* Вставте сюди посилання /exec з розгортання Apps Script */
const API="https://script.google.com/macros/s/AKfycbzmAxjIWlFRZR6rXsf08gAszZrfsBuR0J1Ck3TowZIKdyQtxa7A59r-IMsyally7oMw6g/exec";
const Q=new URLSearchParams(location.search);
const SID=(Q.get("s")||"S1").replace(/[^\w-]/g,""), MODE=["admin","hr"].includes(Q.get("mode"))?Q.get("mode"):"";
/* ===== Двигун: збирає кроки з рядків. Той самий код програє будь-який сценарій. ===== */
const STEPS={};
function build(){for(const r of ROWS){for(const k in r)if(r[k]===null)delete r[k];if(!r.варіант){STEPS[r.крок]={...r,options:[]};}else if(STEPS[r.крок])STEPS[r.крок].options.push(r);}}
const AX=[["К","Одна команда з класоводом",["разом","сам по собі","проти"]],["П","Правила і послідовність",["послідовно","розмито","зламано"]],["Д","Довіра дітей",["зберігає","не впливає","підриває"]],["Г","Горизонт",["доречно","змішано","недоречно"]]];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
let S, attempts=[];

const SESSION=Math.random().toString(36).slice(2,10);
function fresh(name,attempt){return{name,attempt,energy:META?META.start:7,queue:[],path:[],curve:[META?META.start:7],ax:{К:0,П:0,Д:0,Г:0},reserve:0,prog:null,cur:null,phase:"start",q1:"",q2:"",walk:[],seen:[],t0:Date.now()};}
function save(){}
function clamp(v){return Math.max(0,Math.min(10,v))}
function drawBar(){
  const e=S?S.energy:7,b=$("bar");
  b.className="bar"+(e<=3?" r":e<=6?" y":"");
  b.innerHTML=Array.from({length:10},(_,i)=>`<i class="${i<e?"on":""}"></i>`).join("");
  $("num").textContent=e+"/10";
  $("sAttempt").textContent=S&&S.name?`${S.name} · спроба ${S.attempt}`:"";
}
const ANYA=`<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#cfe8ee"/><path d="M12 31c0-13 7-21 16-21s16 8 16 21v13H12z" fill="#6b3f26"/><ellipse cx="28" cy="29" rx="11" ry="13" fill="#f1c7a3"/><path d="M17 25c2-8 8-12 11-12s9 4 11 12c-5-3-9-5-11-9-2 4-6 6-11 9z" fill="#6b3f26"/><circle cx="24" cy="29" r="1.6" fill="#2b2b2b"/><circle cx="32" cy="29" r="1.6" fill="#2b2b2b"/><path d="M24 35q4 3 8 0" stroke="#a0523d" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M13 56c1-8 7-12 15-12s14 4 15 12z" fill="#0f4c5c"/></svg>`;
let ETAPS=[];function etaps(){ETAPS=[...new Map(ROWS.filter(r=>!r.варіант&&r.етап).map(r=>[r.етап,r])).values()].sort((a,b)=>a.етап-b.етап)}
function timeline(){const cur=S.cur?STEPS[S.cur].етап:0;return `<div class="tl" aria-label="Твій робочий день">${ETAPS.map(e=>`<div class="${e.етап<cur?"done":e.етап===cur?"now":""}"><i></i><b>${esc(e.етап>1&&e.час<ETAPS[ETAPS.indexOf(e)-1].час?"Завтра":e.час)}</b>${esc(e.мітка)}</div>`).join("")}</div>`}
function render(){drawBar();save();const a=$("app");
  if(S.phase==="start"){a.innerHTML=`<div class="card"><h2>${esc(META.title)}</h2><p>Ти вихователь. Попереду звичайний день, але з одним непростим моментом. Вогник угорі це твій ресурс на сьогодні: кожна дія коштує сил, деякі їх повертають, і буває, що сил на ідеальне рішення вже немає. Шкала над карткою показує, де ти зараз у своєму робочому дні. Правильної відповіді, яку можна вгадати, тут немає. Є рішення з різною ціною.</p><label for="nm">Твоє ім'я та прізвище</label><input type="text" id="nm" autocomplete="name" value="${esc(S.name||"")}"><button class="go" id="startB">Почати</button>${MODE?`<p class="note">Тестовий режим: ${MODE==="hr"?"HR":"адмін"}. Результат запишеться з позначкою «тест».</p>`:""}</div>`;
    $("startB").onclick=()=>{const n=$("nm").value.trim();if(!n){$("nm").focus();return}S.name=n;S.t0=Date.now();goStep(ROWS.find(r=>!r.варіант).крок)};return}
  if(S.phase==="step"){const st=STEPS[S.cur];const auto=S.autoNote?`<div class="auto">${esc(S.autoNote)}</div>`:"";
    const th=st.думки?`<div class="thoughts"><b>Твої думки</b>${st.думки.split("|").map(t=>`<p>«${esc(t)}»</p>`).join("")}</div>`:"";
    let opts="";
    if(st.options.length){const ap=S.energy<=0;opts=`<div class="opts">${st.options.map((o,i)=>`<button class="opt" data-i="${i}" ${ap&&o.ціна>0?"disabled":""}><span class="tx">${esc(o.текст)}</span><span class="cost">${o.ціна?"−"+o.ціна+" 🔥":"0"}</span></button>`).join("")}</div>${ap?'<p class="note">Вогник на нулі: режим автопілота, доступні лише дії без ціни.</p>':""}`}
    else opts=`<button class="go" id="nextB">Далі</button>`;
    const who=st.персонаж?`<div class="who">${st.персонаж==="Аня"?ANYA:`<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#ffe1cc"/><text x="28" y="36" text-anchor="middle" font-size="24" font-weight="800" fill="#0f4c5c">${esc(st.персонаж.charAt(0))}</text></svg>`}<span>${esc(st.персонаж)}${st.персонаж==="Аня"?"<small>класовод</small>":""}</span></div>`:"";
    a.innerHTML=`${timeline()}<div class="card"><div class="meta">${esc(st.час)} · ${esc(st.заголовок)}</div>${who}${auto}<div class="screen">${esc(st.екран)}</div>${th}</div>${opts}`;
    a.querySelectorAll(".opt").forEach(b=>b.onclick=()=>choose(st.options[+b.dataset.i]));
    if($("nextB"))$("nextB").onclick=advance;return}
  if(S.phase==="fb"){const o=S.last;const d=S.energy-S.before;
    a.innerHTML=`${timeline()}<div class="card"><div class="meta">Твій вибір</div><p>${esc(o.текст)}</p></div><div class="card fb"><p>${esc(o.фідбек)}</p><div class="delta">Вогник: ${S.before} → ${S.energy} (${d>0?"+":""}${d})${o.запас?` · запас на тиждень +${o.запас}`:""}</div><button class="go" id="nextB">Далі</button></div>`;
    $("nextB").onclick=advance;return}
  if(S.phase==="debrief"){a.innerHTML=debriefHTML();bindDebrief();return}
}
function goStep(id){const st=STEPS[id];S.cur=id;S.autoNote=null;
  if(st.вхід){S.energy=clamp(S.energy+st.вхід);S.autoNote=st.авто||null;S.curve.push(S.energy)}
  S.phase="step";render();window.scrollTo(0,0)}
function choose(o){S.before=S.energy;S.energy=clamp(S.energy-o.ціна+(o.потім||0));S.curve.push(S.energy);
  for(const k of["К","П","Д","Г"])S.ax[k]+=o[k]||0;
  if(o.запас)S.reserve+=o.запас;if(o.прогноз!=null)S.prog=o.прогноз;
  S.path.push(o.варіант);{const st=STEPS[S.cur];S.walk.push({t:st.час,l:st.заголовок,x:o.текст,a:S.before,b:S.energy})}if(o.далі)S.queue=o.далі.split("|");S.last=o;S.phase="fb";render();window.scrollTo(0,0)}
function advance(){const n=S.queue.shift();if(n)goStep(n);else{S.phase="debrief";S.dstage=1;render();window.scrollTo(0,0)}}
function lvl(k,v){const n=AX.find(x=>x[0]===k)[2];return v>0?[n[0],"pos"]:v===0?[n[1],"zero"]:[n[2],"neg"]}
function curveSVG(){const c=S.curve,w=600,h=150,p=24,step=(w-2*p)/Math.max(1,c.length-1),y=v=>h-p-(v/10)*(h-2*p);
  const pts=c.map((v,i)=>`${p+i*step},${y(v)}`).join(" ");
  return `<svg class="curve" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Крива вогника"><line x1="${p}" x2="${w-p}" y1="${y(3)}" y2="${y(3)}" stroke="#ff4d3d" stroke-dasharray="4 4" opacity=".5"/><polyline points="${pts}" fill="none" stroke="#ff6a13" stroke-width="3"/>${c.map((v,i)=>`<circle cx="${p+i*step}" cy="${y(v)}" r="5" fill="#ff6a13"/>`).join("")}</svg>`}
function progText(){const p=S.prog??0,spent=S.energy<=META.start-2;if(p>0)return spent?"сьогодні ресурс витрачено, і до кінця дня його лишилося мало. Але це інвестиція: причину знято, тож схожі ситуації траплятимуться рідше, і в наступні дні ти зберігатимеш ресурс.":"причину знято, тож схожі ситуації траплятимуться рідше, а ресурс у наступні дні збережеться.";if(p<0)return spent?"сьогодні ресурс витрачено, а причину не знято: схожі ситуації, найімовірніше, повторюватимуться і в інші дні знову забиратимуть сили.":"сьогодні ресурс збережено, але причину не знято: схожі ситуації повторюватимуться, і в інші дні доведеться витрачати на них більше.";return "усе лишається як є: схожа ситуація може повторитися, але гіршою вона не стала."}
function debriefHTML(){
  let h=`<div class="card"><h2>Як минув твій день</h2><ol class="walk">${S.walk.map(w=>`<li><small>${esc(w.t)} · ${esc(w.l)}</small>${esc(w.x)}<small>вогник ${w.a} → ${w.b}</small></li>`).join("")}</ol>${curveSVG()}<p>Вогник наприкінці: <strong>${S.energy} з 10</strong>${S.reserve?`, і ще +${S.reserve} запасу на наступний тиждень`:""}. Що буде далі: ${progText()}</p></div>`;
  h+=`<div class="card"><label for="q1"><strong>${esc(META.q1)}</strong></label><textarea id="q1">${esc(S.q1)}</textarea>${S.dstage===1?'<button class="go" id="revB">Далі</button>':""}</div>`;
  if(S.dstage>=2){h+=`<div class="card"><h3>Порівняй зі своїм днем</h3><p>${esc(META.strong)}</p><p class="note">Що в цьому шляху схоже на твій, а що інакше?</p></div>
    <div class="card"><label for="q2"><strong>${esc(META.q2)}</strong></label><textarea id="q2">${esc(S.q2)}</textarea><button class="go" id="againB">Зіграти ще раз</button> <button class="go alt" id="endB">Завершити</button></div>`}
  if(S.dstage===3){h+=`<div class="card"><h3>${S.saved?"Дякуємо! Результат збережено.":"Зберігаємо…"}</h3>${S.saveErr?`<p class="note">Не вдалося зберегти: ${esc(S.saveErr)}. Спробуй ще раз.</p><button class="go" id="retryB">Зберегти ще раз</button>`:""}<p class="note">Можеш закрити це вікно і рухатися далі по треку.</p></div>`}
  return h}
function row(){return{name:S.name,mode:MODE,sid:SID,attempt:S.attempt,path:S.path.join("-"),curve:S.curve.join(" "),energy:S.energy,reserve:S.reserve,prog:S.prog??0,minutes:Math.max(1,Math.round((Date.now()-S.t0)/60000)),q1:S.q1,q2:S.q2,session:SESSION}}
function send(r,done){fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(r)}).then(x=>x.json()).then(j=>{if(!j.ok)throw new Error(j.error||"помилка");done&&done()}).catch(err=>{S.saveErr=String(err&&err.message||err);render()})}
function bindDebrief(){
  const q1=$("q1");q1.oninput=()=>{S.q1=q1.value;save()};
  if($("revB"))$("revB").onclick=()=>{if(!S.q1.trim()){q1.focus();q1.placeholder="Напиши кілька слів, щоб піти далі";return}S.dstage=2;render()};
  if($("q2")){const q2=$("q2");q2.oninput=()=>{S.q2=q2.value;save()}}
  if($("againB"))$("againB").onclick=()=>{if(S.dstage<3)send(row());const n=S.name,a=S.attempt+1;S=fresh(n,a);S.t0=Date.now();goStep(ROWS.find(r=>!r.варіант).крок)};
  if($("endB"))$("endB").onclick=()=>{if(S.dstage<3){const r=row();S.dstage=3;S.lastRow=r;render();send(r,()=>{S.saved=true;render()})}};
  if($("retryB"))$("retryB").onclick=()=>{S.saveErr=null;render();send(S.lastRow,()=>{S.saved=true;render()})};
}
function start(){S=fresh("",1);$("app").innerHTML='<div class="card"><p>Завантажуємо сценарій…</p></div>';
  fetch(API+"?action=scenario&s="+encodeURIComponent(SID)).then(x=>x.json()).then(d=>{if(d.error)throw new Error(d.error);META=d.meta;ROWS=d.rows;build();etaps();$("sTitle").textContent=META.title;S.energy=META.start;S.curve=[META.start];render()})
   .catch(err=>{$("app").innerHTML=`<div class="card"><p>Не вдалося завантажити сценарій: ${esc(err&&err.message||err)}</p></div>`})}
start();
}
