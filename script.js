<script>
/* ============================================================
   DATA MODEL — single source both views read from
   ============================================================ */
const PHASES = [
  {id:"P0", win:"Day 1–2", name:"Onboarding", m:"M0", mname:"Engagement Live", extra:false, done:true, active:false,
   h:"Get every dependency out of the way.",
   p:"We confirm access to your PMS, calendar, phone system and lead sources, send the intake, and run a 45-minute kickoff to lock the North Star metric. Invisible work — but skipping it adds days to everything after.",
   we:["Send the pre-audit intake packet","Run the 45-min kickoff call","Assign your Fractional Ops Director","Stand up your engagement in our command center"],
   you:["Complete the intake (~10 min)","Grant access to current systems","Name your single point of contact","Attend the kickoff call"]},

  {id:"P1", win:"Week 1", name:"Operational Audit", m:"M1", mname:"Operations Map Delivered", extra:false, done:true, active:false,
   h:"Map every leak. Score every Pillar.",
   p:"We audit all 5 Pillars end-to-end, score each on the Operational RSI scale, quantify every leak in dollars-per-month, and lock the install sequence. You leave Week 1 knowing exactly what's broken and what it costs.",
   we:["Audit all 5 Operational Pillars","Score each Pillar on RSI (0–100)","Quantify each leak in $/month","Sequence the install by Vector"],
   you:["Make your point of contact available for ~2–3 short async threads","Attend the 60-min Audit Delivery Call"]},

  {id:"P2", win:"Week 2", name:"Engine Build", m:"M2", mname:"Engine Live", extra:false, done:false, active:true,
   h:"Build the engine. You carry none of it.",
   p:"The heaviest build week. We deploy fixes by Vector in the locked sequence — instant-response capture and scheduling orchestration first — stress-test against your real historical data, and QA every workflow before it goes live.",
   we:["Deploy Speed + Consistency plays first","Wire capture, booking, confirmations, reminders","Stress-test against your historical data","QA every workflow, trigger and handoff"],
   you:["Stay available for 3–4 quick approvals","Review client-facing copy before it ships","Forward new inquiries normally"]},

  {id:"P2.5", win:"Week 2–3", name:"First Recovered Revenue", m:"M2.5", mname:"First Recovered Revenue Event", extra:true, done:false, active:false,
   h:"The first proof the engine works.",
   p:"The first concrete win — a reactivated patient booked, or a no-show gap auto-refilled from the ASAP list. Small, early, and real. This is the moment the engagement stops being a promise and starts being a number.",
   we:["Surface and log the first recovered booking","Report it in the Weekly Brief immediately"],
   you:["Read it. Smile. Keep staying out of the engine."]},

  {id:"P3", win:"Week 3", name:"Operational Takeover", m:"M3", mname:"Operational Sovereignty", extra:false, done:false, active:false,
   h:"Our team takes the wheel.",
   p:"This is the week the owner trap ends. Our Fractional Ops Director assumes day-to-day ownership, monitors every workflow live, and handles edge cases before they reach you. Reactivation and review engines begin producing.",
   we:["Assume day-to-day operational ownership","Monitor live; intervene on edge cases","Begin reactivation + review engines","Issue Weekly Operations Brief #1"],
   you:["Stop logging in — seriously","Read the first Weekly Brief (10 min)","Flag only the high-context patient situations"]},

  {id:"P4", win:"Week 4", name:"Optimization", m:"M4", mname:"Recovery Quantified", extra:false, done:false, active:false,
   h:"Compound the wins. Prove the recovery.",
   p:"We re-score every Pillar against the Week-1 baseline, quantify the Admin Tax recovered in real dollars and hours, surface the second wave of (smaller) leaks, and sequence the phased rollout for Month 2 onward.",
   we:["Re-score RSI against baseline","Quantify Admin Tax recovered","Surface second-tier leaks","Sequence the Compounding Plays roadmap"],
   you:["Attend the 60-min 30-Day Review","Decide on continuation terms"]},

  {id:"P5", win:"Month 2+", name:"Managed Ops + Phased Rollout", m:"M5", mname:"Ongoing", extra:false, done:false, active:false,
   h:"Full engine, rolled out over time.",
   p:"Capture & Scheduling are live; now the rest phases in — Treatment Acceptance (M5.1), Recall & Reactivation (M5.2), and the full Practice Intelligence dashboard (M5.3). We run everything daily, issue the Weekly Brief, and run a Monthly Strategic Review.",
   we:["Run the engine end-to-end daily","Roll out remaining Pillars (M5.1–M5.3)","Hunt new leaks as you grow","Weekly Brief + Monthly Strategic Review"],
   you:["Read the Weekly Brief (10 min/wk)","Attend the Monthly Strategic Review","Stay out unless you choose to enter"]}
];

const PILLARS = [
  {id:"P1", name:"New Patient Capture", sub:"Demand Capture & Response",
   desc:"Web forms, missed-call text-back, after-hours inquiries, insurance questions — every new-patient signal engaged and booked before it cools.",
   vectors:["v1","v2"], rsi:35},
  {id:"P2", name:"Chair Utilization & Scheduling", sub:"Scheduling & Orchestration",
   desc:"Booking, confirmations, reminders, no-show and short-notice cancellation recovery, and the ASAP fill list that keeps chairs full.",
   vectors:["v2","v3"], rsi:48},
  {id:"P3", name:"Treatment Acceptance", sub:"Conversion Infrastructure",
   desc:"Unscheduled treatment follow-up, financing and insurance verification, consult-to-start velocity, and case acceptance.",
   vectors:["v2","v3"], rsi:30},
  {id:"P4", name:"Recall & Reactivation", sub:"Lifecycle & Retention",
   desc:"Overdue hygiene recall, lapsed-patient reactivation, review generation, and referral engines — the revenue you already earned the right to.",
   vectors:["v3","v2"], rsi:38},
  {id:"P5", name:"Practice Intelligence", sub:"Visibility & Decision Intelligence",
   desc:"Production vs. collections, source attribution, recovered-revenue tracking — the live command center you read instead of logging in.",
   vectors:["v4"], rsi:55}
];

const LEAKS = [
  {name:"Unscheduled treatment sitting in the PMS", pillar:"P3 · Treatment Acceptance", vec:"v3", cost:14200, hi:true},
  {name:"After-hours new-patient inquiries unanswered", pillar:"P1 · New Patient Capture", vec:"v1", cost:6800, hi:true},
  {name:"No-shows & short-notice cancellations, gaps unfilled", pillar:"P2 · Scheduling", vec:"v3", cost:4900, hi:false},
  {name:"Overdue hygiene patients never recalled", pillar:"P4 · Recall & Reactivation", vec:"v3", cost:5200, hi:false},
  {name:"Slow lead response — leads booked elsewhere first", pillar:"P1 · New Patient Capture", vec:"v1", cost:3600, hi:false},
  {name:"5-star reviews earned but never requested", pillar:"P4 · Recall & Reactivation", vec:"v2", cost:1500, hi:false},
  {name:"No daily visibility into production vs. collections", pillar:"P5 · Practice Intelligence", vec:"v4", cost:1200, hi:false}
];

const BRIEFS = [
  {date:"Week 3 · Mon", h:"Operational sovereignty established", n:"Our team now owns day-to-day operations. The engine is running unattended. First reactivation campaign launched to 600 overdue hygiene patients.",
   stats:[["Bookings recovered","+11"],["Avg response","42s"],["Hours back","18h"]]},
  {date:"Week 2 · Fri", h:"First recovered revenue event (M2.5)", n:"A no-show gap on Thursday was auto-refilled from the ASAP list within 9 minutes. First dollar the engine earned on its own.",
   stats:[["Gap refilled","1"],["Value","$1,200"]]},
  {date:"Week 2 · Mon", h:"Engine live on priority Pillars (M2)", n:"Capture + Scheduling deployed and QA'd. New-patient inquiries now engaged in under 60 seconds, day or night.",
   stats:[["Workflows live","14"],["Pillars wired","2 of 5"]]}
];

const GLOSSARY = [
  ["Operational Pillar","One of the 5 operational areas every practice runs on — Capture, Scheduling, Treatment Acceptance, Recall, Practice Intelligence."],
  ["Automation Vector","One of 4 fix categories for every leak — Speed (V1), Consistency (V2), Recovery (V3), Visibility (V4)."],
  ["Operational RSI","A 0–100 strength score per Pillar. Below 30 = Critical Leak Zone · 31–69 = Friction Zone · 70+ = Optimized."],
  ["Operational Health Index","The composite score across all 5 Pillars — the single headline number on your Operations Map."],
  ["Admin Tax","The monthly dollar cost of owner/front-desk hours spent on revenue-protecting administrative work."],
  ["Leak Ledger","The audit deliverable: every leak found, ranked by $/month, mapped to its Pillar and Vector."],
  ["Operations Map","Your one-page command document — RSI scorecard, Leak Ledger, ROI projection, install sequence."],
  ["Unscheduled Treatment","Treatment a dentist has diagnosed but the patient hasn't booked — usually the single biggest recoverable leak in a practice."],
  ["Recall / Reactivation","Re-engaging overdue hygiene patients or lapsed patients (18mo+) and getting them back in the chair."],
  ["ASAP / Fill List","The standby list used to auto-refill chairs when a no-show or short-notice cancellation opens a gap."],
  ["Reactivation Loop","An automated sequence that re-engages dormant past patients or cold leads (V3 work)."],
  ["Latent Revenue","Money the practice has already earned the right to but isn't actively collecting."],
  ["Owner Trap","Working in the practice at the cost of working on it — the condition this engagement exits you from."],
  ["Single Point of Failure","Any process that depends on one specific person (often the front desk) being available."],
  ["PMS","Practice Management System — Dentrix, Open Dental, Eaglesoft, Curve and similar."],
  ["HIPAA-Compliant Messaging","Patient communication run on BAA-covered, healthcare-grade tooling — a hard requirement, not an option."],
  ["Compounding Plays","Second-tier leaks deliberately deferred to Phase 5, where compounding makes them higher-leverage."],
  ["Weekly Operations Brief","Your standing weekly scorecard: bookings, response times, recovery activity, RSI delta."]
];

const VLABEL = {v1:"V1 Speed",v2:"V2 Consist.",v3:"V3 Recovery",v4:"V4 Visibility"};

/* ============================================================
   RENDER
   ============================================================ */
const $ = s=>document.querySelector(s);
const fmt = n=>"$"+n.toLocaleString();

function zoneOf(s){ if(s<30)return["z-crit","Critical Leak Zone","var(--red)"]; if(s<70)return["z-fric","Friction Zone","var(--amber)"]; return["z-opt","Optimized Zone","var(--signal)"]; }

function renderPhases(){
  // timeline
  $("#phaserail").innerHTML = PHASES.map((p,i)=>`
    <div class="phase ${p.done?'done':''} ${p.active?'active-phase':''}" data-i="${i}">
      <div class="node"></div>
      <div class="when">
        <div class="win">${p.win}</div>
        <div class="ph">${p.name}</div>
        <button class="phase-toggle admin-only" data-toggle="${i}">${p.done?'✓ done':'mark done'}</button>
      </div>
      <div class="body">
        <h3>${p.h} <span class="mstone ${p.extra?'extra':''}">${p.m} · ${p.mname}</span></h3>
        <p>${p.p}</p>
        <div class="ownrow">
          <div class="col"><b>We do</b><ul>${p.we.map(x=>`<li>${x}</li>`).join("")}</ul></div>
          <div class="col"><b>You do</b><ul>${p.you.map(x=>`<li>${x}</li>`).join("")}</ul></div>
        </div>
      </div>
    </div>`).join("");

  // progress strip (skip the extra milestone for the top-level strip)
  const strip = PHASES.filter(p=>!p.extra);
  $("#progressStrip").innerHTML = strip.map(p=>{
    const cls = p.done?'done':(p.active?'now':'');
    return `<div class="pstep ${cls}"><div class="pi">${p.id}</div><div class="pn">${p.name}</div><div class="pm">${p.m} ${p.done?'✓':''}</div></div>`;
  }).join("");

  // wire toggles
  document.querySelectorAll('[data-toggle]').forEach(b=>{
    b.onclick = e=>{ e.stopPropagation(); const i=+b.dataset.toggle; PHASES[i].done=!PHASES[i].done; if(PHASES[i].done)PHASES[i].active=false; renderPhases(); };
  });
}

function renderPillars(){
  $("#pillarGrid").innerHTML = PILLARS.map(p=>`
    <div class="pillar">
      <div class="pid">${p.id}</div>
      <h3>${p.name}</h3>
      <div class="sub">${p.sub}</div>
      <p>${p.desc}</p>
      <div class="vtags">${p.vectors.map(v=>`<span class="vtag ${v}">${VLABEL[v]}</span>`).join("")}</div>
    </div>`).join("");
}

function colorFor(s){ const z=zoneOf(s); return z[2]; }

function renderRSI(){
  $("#rsiGrid").innerHTML = PILLARS.map(p=>{
    const z=zoneOf(p.rsi);
    return `<div class="gauge">
      <div class="gh"><span class="nm">${p.name}</span><span class="sc" style="color:${z[2]}">${p.rsi}</span></div>
      <div class="bar"><i style="width:${p.rsi}%;background:${z[2]}"></i></div>
      <div class="zone ${z[0]}"><span class="zdot"></span>${z[1]}</div>
    </div>`;
  }).join("");

  const ohi = Math.round(PILLARS.reduce((a,p)=>a+p.rsi,0)/PILLARS.length);
  $("#ohi").textContent = ohi;
  $("#ohi").style.color = colorFor(ohi);

  // admin editors
  $("#rsiEditors").innerHTML = PILLARS.map((p,i)=>`
    <div class="rsi-editrow">
      <label>${p.id} · ${p.name}</label>
      <input type="range" min="0" max="100" value="${p.rsi}" data-rsi="${i}">
      <span class="val" data-val="${i}">${p.rsi}</span>
    </div>`).join("");
  document.querySelectorAll('[data-rsi]').forEach(r=>{
    r.oninput = ()=>{ const i=+r.dataset.rsi; PILLARS[i].rsi=+r.value; document.querySelector(`[data-val="${i}"]`).textContent=r.value; renderRSI(); };
  });
}

function renderLedger(){
  const total = LEAKS.reduce((a,l)=>a+l.cost,0);
  $("#ledgerTable").innerHTML = `
    <thead><tr><th>Leak identified</th><th>Vector</th><th style="text-align:right">$ / month</th></tr></thead>
    <tbody>
      ${LEAKS.map(l=>`<tr>
        <td><span class="leakname">${l.name}</span><span class="pillchip">${l.pillar}</span></td>
        <td><span class="vtag ${l.vec}">${VLABEL[l.vec]}</span></td>
        <td class="cost ${l.hi?'hi':''}" style="text-align:right">${fmt(l.cost)}</td>
      </tr>`).join("")}
    </tbody>
    <tfoot><tr>
      <td>Total estimated monthly leak</td><td></td>
      <td class="cost" style="text-align:right">${fmt(total)}</td>
    </tr>
    <tr><td style="color:var(--muted);font-weight:600">Annualized</td><td></td>
      <td class="cost" style="text-align:right;color:var(--red)">${fmt(total*12)}</td></tr>
    </tfoot>`;
}

function renderBriefs(){
  $("#briefFeed").innerHTML = BRIEFS.map(b=>`
    <div class="brief">
      <div class="bdate">${b.date}</div>
      <div class="bbody">
        <h4>${b.h}</h4>
        <p>${b.n}</p>
        ${b.stats?`<div class="briefstats">${b.stats.map(s=>`<span class="bs">${s[0]}: <b>${s[1]}</b></span>`).join("")}</div>`:""}
      </div>
    </div>`).join("");
}

function renderGlossary(){
  $("#glossList").innerHTML = GLOSSARY.map(g=>`<dt>${g[0]}</dt><dd>${g[1]}</dd>`).join("");
}

/* ============================================================
   NAV + VIEW SWITCH
   ============================================================ */
function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.dataset.page===id));
  document.querySelectorAll('.navlink').forEach(n=>n.classList.toggle('active',n.dataset.page===id));
  window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('.navlink').forEach(n=> n.onclick=()=>showPage(n.dataset.page));
document.querySelectorAll('[data-jump]').forEach(a=> a.onclick=e=>{e.preventDefault();showPage(a.dataset.jump);});

$("#viewswitch").addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  document.querySelectorAll('#viewswitch button').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  document.body.classList.toggle('admin', b.dataset.view==='admin');
  document.body.classList.toggle('client', b.dataset.view==='client');
});

/* ============================================================
   INTAKE behaviour
   ============================================================ */
document.querySelectorAll('.chk input').forEach(c=>{
  c.onchange=()=>c.closest('.chk').classList.toggle('on',c.checked);
});

function collectIntake(){
  const f=$("#intakeForm"); const data={};
  f.querySelectorAll('input[name],select[name],textarea[name]').forEach(el=>{ if(el.type!=='checkbox') data[el.name]=el.value; });
  ['specialties','sources'].forEach(grp=>{
    data[grp]=[...document.querySelectorAll(`[data-check="${grp}"] input:checked`)].map(x=>x.value).join(", ");
  });
  return data;
}

$("#briefAdd") && ($("#briefAdd").onclick=()=>{
  const h=$("#briefH").value.trim(), d=$("#briefD").value.trim()||"New", n=$("#briefN").value.trim();
  if(!h){return;}
  BRIEFS.unshift({date:d,h:h,n:n,stats:null});
  $("#briefH").value=$("#briefD").value=$("#briefN").value="";
  renderBriefs();
});

$("#intakeSubmit").onclick=()=>{
  const d=collectIntake();
  $("#intakeMsg").textContent = "Intake captured ✓  — this would post to your command center and trigger M0.";
};
$("#intakeDownload").onclick=()=>{
  const d=collectIntake();
  let out="GHL SUCCESS PATH — PRACTICE INTAKE\n====================================\n\n";
  Object.entries(d).forEach(([k,v])=>{ if(v) out+= k.replace(/^b_/,'[Pass B] ').replace(/_/g,' ')+": "+v+"\n"; });
  const blob=new Blob([out],{type:"text/plain"});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download="practice-intake.txt"; a.click();
};

/* init */
renderPhases(); renderPillars(); renderRSI(); renderLedger(); renderBriefs(); renderGlossary();
</script>
