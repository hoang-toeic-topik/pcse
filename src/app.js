'use strict';
const D=window.PCSE, QS=D.questions, Q={}; QS.forEach(q=>Q[q.id]=q);
const EX={}; D.exams.forEach(e=>EX[e.id]=e);
const DOM={'1':'1. Configuring access','2':'2. Communications & boundary','3':'3. Data protection','4':'4. Managing operations','5':'5. Compliance'};
const SUB={'1.1':'Cloud Identity','1.2':'Service accounts','1.3':'Authentication','1.4':'Authorization','1.5':'Resource hierarchy','2.1':'Perimeter security','2.2':'Boundary segmentation','2.3':'Private connectivity','3.1':'Sensitive data / DLP','3.2':'Encryption','3.3':'AI workloads','4.1':'Automating security','4.2':'Logging & detection','5.1':'Compliance'};
const DIFFS=['easy','medium','hard','expert'], DIFFVI={easy:'Dễ',medium:'Trung bình',hard:'Khó',expert:'Chuyên gia'};
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>');
const L=i=>String.fromCharCode(65+i), now=()=>Date.now();
/* ---------- storage (localStorage, persistent) ---------- */
const KEY='pcse-trainer-v1';
let S; try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=Object.assign({st:{},att:{},bm:{},sess:{},hist:[],time:0,daily:{},set:{theme:'light'}},S||{});
let saveT; const save=()=>{clearTimeout(saveT);saveT=setTimeout(saveNow,200)};
function saveNow(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Không lưu được: '+e.message)}}
addEventListener('beforeunload',saveNow);
document.documentElement.dataset.theme=S.set.theme;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2200)}
const same=(a,b)=>a.length===b.length&&[...a].sort().join()===[...b].sort().join();
const today=()=>new Date().toISOString().slice(0,10);
function record(id,sel,ctx){
  const q=Q[id],blank=!sel.length,ok=!blank&&same(sel,q.a);
  const st=S.st[id]||(S.st[id]={seen:0,ok:0,bad:0,blank:0,streak:0});
  st.seen++; st.last=now();
  if(ok){st.ok++;st.streak++; if(st.bad&&st.streak>=3&&!st.mastered){st.mastered=true;toast('🎉 Đã thuộc câu '+id)}}
  else if(blank){st.blank++;st.streak=0;st.blankCtx=ctx}
  else{st.bad++;st.streak=0;st.mastered=false;st.lastBad=now();st.lastSel=sel;st.ctx=ctx}
  (S.att[id]=S.att[id]||[]).push({t:now(),s:sel,ok,c:ctx}); if(S.att[id].length>30)S.att[id].shift();
  const d=S.daily[today()]||(S.daily[today()]={n:0,ok:0}); if(!blank){d.n++; if(ok)d.ok++}
  save(); return ok;
}
setInterval(()=>{if(document.visibilityState==='visible'&&/practice|rubric|wrong|bookmark|q\//.test(location.hash)){S.time++; if(S.time%15==0)save()}},1000);
/* ---------- flow diagram (SVG, layered left→right) ---------- */
const KC={actor:'#1a73e8',service:'#0b8043',resource:'#5f6368',control:'#7b3fe4',decision:'#e37400',threat:'#d93025',result:'#188038'};
function flow(f){
  if(!f||!f.nodes)return'';const N=f.nodes,E=f.edges||[],lv={};N.forEach(n=>lv[n.id]=0);
  for(let k=0;k<N.length;k++)E.forEach(e=>{if(lv[e.to]<=lv[e.from])lv[e.to]=lv[e.from]+1});
  const cols={};N.forEach(n=>(cols[lv[n.id]]=cols[lv[n.id]]||[]).push(n));
  const W=170,H=56,GX=60,GY=26,nc=Object.keys(cols).length,maxR=Math.max(...Object.values(cols).map(c=>c.length));
  const TW=nc*W+(nc-1)*GX+20,TH=maxR*H+(maxR-1)*GY+20,P={};
  Object.entries(cols).forEach(([c,ns])=>{const off=(TH-20-(ns.length*H+(ns.length-1)*GY))/2;ns.forEach((n,i)=>P[n.id]={x:10+c*(W+GX),y:10+off+i*(H+GY)})});
  const wrap=s=>{const w=String(s).split(' '),out=[''];w.forEach(x=>{if((out[out.length-1]+' '+x).trim().length>22&&out[out.length-1])out.push(x);else out[out.length-1]=(out[out.length-1]+' '+x).trim()});return out.slice(0,3)};
  let s=`<svg viewBox="0 0 ${TW} ${TH}" width="${TW}" xmlns="http://www.w3.org/2000/svg" font-size="12.5"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#80868b"/></marker></defs>`;
  E.forEach(e=>{const a=P[e.from],b=P[e.to];if(!a||!b)return;const x1=a.x+W,y1=a.y+H/2,x2=b.x,y2=b.y+H/2,mx=(x1+x2)/2;
    s+=`<path d="M${x1} ${y1}C${mx} ${y1},${mx} ${y2},${x2-2} ${y2}" fill="none" stroke="#80868b" stroke-width="1.6" marker-end="url(#ar)"/>`;
    if(e.label)s+=`<text x="${mx}" y="${(y1+y2)/2-5}" text-anchor="middle" fill="currentColor" font-size="11" style="paint-order:stroke;stroke:var(--panel2);stroke-width:4px">${esc(e.label.slice(0,26))}</text>`});
  N.forEach(n=>{const p=P[n.id],c=KC[n.kind]||'#5f6368',ls=wrap(n.label),dec=n.kind==='decision';
    s+=dec?`<polygon points="${p.x+W/2},${p.y} ${p.x+W},${p.y+H/2} ${p.x+W/2},${p.y+H} ${p.x},${p.y+H/2}" fill="${c}22" stroke="${c}" stroke-width="1.6"/>`:`<rect x="${p.x}" y="${p.y}" width="${W}" height="${H}" rx="10" fill="${c}1f" stroke="${c}" stroke-width="1.6"/>`;
    ls.forEach((l,i)=>s+=`<text x="${p.x+W/2}" y="${p.y+H/2+(i-(ls.length-1)/2)*14+4}" text-anchor="middle" fill="currentColor">${esc(l)}</text>`)});
  return `<div class="flow">${f.title?`<div class="ttl">📊 ${esc(f.title)}</div>`:''}${s}</svg></div>`;
}
/* ---------- explanation ---------- */
function hl(q){let t=esc(q.q);(q.vi?.keywords||[]).forEach(k=>{const term=esc(k.term);if(!term)return;const i=t.toLowerCase().indexOf(term.toLowerCase());if(i>=0)t=t.slice(0,i)+'<mark>'+t.slice(i,i+term.length)+'</mark>'+t.slice(i+term.length)});return t}
function explain(q,sel){
  const v=q.vi;sel=sel||[];
  if(!v)return `<div class="ex"><section><h4>Đáp án đúng: ${q.a.join(', ')}</h4><div class="box"><span class="pill warn">Lời giải tiếng Việt đang được biên soạn</span><p style="white-space:pre-wrap">${esc(q.se)}</p></div></section></div>`;
  const ac=v.answerCheck||{},vs={verified:['ok','✔ Đã kiểm tra'],'needs-review':['warn','⚠ Cần xem lại'],outdated:['bad','⏳ Có thể lỗi thời']}[ac.verificationStatus]||['','?'];
  const an=v.questionAnalysisVi||{},tip=v.examTipVi||{};
  return `<div class="ex">
  <div class="row"><span class="pill ${vs[0]}">${vs[1]}</span>${ac.noteVi?`<span class="small muted">${md(ac.noteVi)}</span>`:''}</div>
  <section><h4><span class="n">A</span>Dịch đề bài</h4><div class="box">${md(v.questionTranslationVi)}</div></section>
  <section><h4><span class="n">B</span>Phân tích đề</h4><div class="box"><p><b>Vấn đề:</b> ${md(an.problem)}</p><b>Ràng buộc:</b><ul>${(an.constraints||[]).map(c=>`<li>${md(c)}</li>`).join('')}</ul><p><b>Kiến thức kiểm tra:</b> ${md(an.testedKnowledge)}</p>
  <div>${(v.keywords||[]).map(k=>`<span class="kw"><b>${esc(k.term)}</b> ${md(k.noteVi)}</span>`).join('')}</div></div></section>
  <section><h4>🗺️ Sơ đồ luồng</h4>${flow(v.flowDiagram)}</section>
  <section><h4><span class="n">C</span>Giải thích từng đáp án</h4>${q.op.map((o,i)=>{const e=(v.optionExplanationsVi||{})[L(i)]||{},c=q.a.includes(L(i));
    return `<div class="oe ${c?'c':'w'}"><div class="h">${L(i)}. ${c?'<span class="pill ok">ĐÚNG</span>':'<span class="pill bad">SAI</span>'}${sel.includes(L(i))?'<span class="pill">Bạn chọn</span>':''}</div><div class="small faint">${esc(o)}</div><div>${md(e.explanation)}</div><div class="when">💡 ${md(e.whenToUse)}</div></div>`}).join('')}</section>
  <section><h4><span class="n">D</span>Kiến thức cần nhớ</h4><div class="box"><ul>${(v.coreKnowledgeVi||[]).map(x=>`<li>${md(x)}</li>`).join('')}</ul>${(v.confusingServicesVi||[]).map(x=>`<div class="diff-item">⚖️ <b>${esc(x.services)}</b>: ${md(x.differenceVi)}</div>`).join('')}</div></section>
  <section><h4><span class="n">E</span>Exam tips</h4><div class="box"><p>🔎 ${md(tip.recognize)}</p><b>Keyword loại trừ:</b><ul>${(tip.eliminationKeywords||[]).map(x=>`<li>${md(x)}</li>`).join('')}</ul><b>Bẫy thường gặp:</b><ul>${(tip.traps||[]).map(x=>`<li>${md(x)}</li>`).join('')}</ul></div></section>
  <section><h4><span class="n">F</span>Tài liệu tham khảo</h4><ul>${(v.references||[]).map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a></li>`).join('')}</ul></section>
  <details class="src"><summary>Giải thích gốc (English, từ nguồn)</summary><p style="white-space:pre-wrap">${esc(q.se)}</p></details></div>`;
}
/* ---------- interactive question card (rubric / practice / wrong) ---------- */
const cardState={};
function qhead(q,num){return `<div class="qhead"><span class="qnum">${num?('Câu '+num):''}</span><span class="pill">${q.id}</span><span class="pill">${q.sd} ${SUB[q.sd]||''}</span><span class="pill ${q.df}">${DIFFVI[q.df]||q.df}</span>${q.n>1?`<span class="pill multi">Choose ${['','ONE','TWO','THREE'][q.n]}</span>`:''}<span class="sp"></span><button class="btn sm" data-bm="${q.id}">${S.bm[q.id]?'★ Đã lưu':'☆ Bookmark'}</button></div>`}
function card(id,num,ctx){
  const q=Q[id],cs=cardState[id]||(cardState[id]={sel:[],done:false});
  return `<div class="card q" id="c-${id}" data-ctx="${esc(ctx||'')}">${qhead(q,num)}<p class="qtext">${cs.done?hl(q):esc(q.q)}${q.n>1?` <span class="choose">(Choose ${q.n})</span>`:''}</p>
  <div class="opts">${q.op.map((o,i)=>{const k=L(i);let c=cs.sel.includes(k)?'sel':'';if(cs.done)c=q.a.includes(k)?'right':(cs.sel.includes(k)?'wrong':'');
    return `<button class="opt ${q.n>1?'multi':''} ${c} ${cs.done?'locked':''}" data-pick="${id}|${k}"><span class="k">${k}</span><span class="t">${esc(o)}</span></button>`}).join('')}</div>
  ${cs.done?`<div class="verdict ${cs.ok?'ok':'bad'}">${cs.sel.length?(cs.ok?'✅ Chính xác!':'❌ Chưa đúng.'):'👀 Xem đáp án'} Đáp án đúng: ${q.a.join(', ')}</div>`:''}
  <div class="row" style="margin-top:12px">${cs.done?`<button class="btn" data-redo="${id}">↻ Làm lại</button>`:`<button class="btn pri" data-check="${id}">Kiểm tra / Xem đáp án</button>`}</div>
  ${cs.done?explain(q,cs.sel):''}</div>`;
}
function rerender(id){const el=document.getElementById('c-'+id);if(el){const tmp=document.createElement('div');tmp.innerHTML=card(id,el.querySelector('.qnum').textContent.replace('Câu ',''),el.dataset.ctx);el.replaceWith(tmp.firstChild)}}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-pick],[data-check],[data-redo],[data-bm]');if(!t)return;
  if(t.dataset.bm){const id=t.dataset.bm;if(S.bm[id])delete S.bm[id];else S.bm[id]=now();save();t.textContent=S.bm[id]?'★ Đã lưu':'☆ Bookmark';return}
  if(t.dataset.pick){const[id,k]=t.dataset.pick.split('|'),cs=cardState[id];if(!cs||cs.done)return;pick(cs.sel,k,Q[id].n);rerender(id)}
  if(t.dataset.check){const id=t.dataset.check,cs=cardState[id];cs.done=true;const ctx=t.closest('.q').dataset.ctx;if(cs.sel.length)cs.ok=record(id,cs.sel,ctx);rerender(id)}
  if(t.dataset.redo){cardState[t.dataset.redo]={sel:[],done:false};rerender(t.dataset.redo)}
});
function pick(sel,k,n){const i=sel.indexOf(k);if(i>=0)sel.splice(i,1);else if(n===1){sel.length=0;sel.push(k)}else if(sel.length<n)sel.push(k);else toast(`Chỉ chọn ${n} đáp án`)}
/* ---------- routing ---------- */
const NAV=[['focus','⚡','Ôn nhanh'],['dashboard','📊','Dashboard'],['rubric','🧭','Rubric câu hỏi'],['exams','📝','Mock Exams'],['practice','🎯','Practice by Domain'],['wrong','❌','Câu đã làm sai'],['bookmarks','★','Bookmarks'],['history','🕘','Exam History'],['settings','⚙️','Settings']];
function nav(){const r=location.hash.slice(2).split('/')[0]||'dashboard';const wc=Object.values(S.st).filter(s=>s.bad&&!s.mastered).length;
  $('#nav').innerHTML=NAV.map(([k,i,t])=>`<a href="#/${k}" class="${r===k?'on':''}"><span class="ic">${i}</span>${t}${k==='wrong'&&wc?`<span class="cnt">${wc}</span>`:''}${k==='bookmarks'&&Object.keys(S.bm).length?`<span class="cnt">${Object.keys(S.bm).length}</span>`:''}</a>`).join('')}
let timerI;
function route(){clearInterval(timerI);document.querySelector('.side').classList.remove('open');nav();const[r,a]=location.hash.slice(2).split('/');window.scrollTo(0,0);
  ({focus:()=>focusPage(a),dashboard,rubric,exams,practice,wrong,bookmarks,history:historyView,settings,exam:()=>examView(a),result:()=>resultView(a),q:()=>qView(a),ps:()=>psView(a)}[r||'dashboard']||dashboard)()}
addEventListener('hashchange',route);
const M=h=>$('#main').innerHTML=h;
/* ---------- rubric ---------- */
let RB={src:'all',sd:null,df:null,page:0,status:'all'};
function focusLink(){
  return '<div class="row" style="margin-bottom:18px"><a class="btn pri" href="#/focus">Ôn nhanh · Đề 50 câu và 14 mục</a></div>'
}
function focusPage(target){
  window.onkey=null;
  const active=Object.values(S.sess).filter(s=>s.status==='active');
  const exam=active.find(s=>s.ex==='focus50');
  const practiceTitle=sd=>sd==='50'?'Ôn nhanh · 50 câu':sd+' · '+SUB[sd];
  const resume=sd=>active.find(s=>s.kind==='practice'&&s.t===practiceTitle(sd));
  if(target==='50'||Object.hasOwn(D.focus.drills,target)){
    const session=resume(target);
    const ids=target==='50'?D.focus.test:D.focus.drills[target];
    window.history.replaceState(null,'','#/focus');
    if(session)location.hash='#/ps/'+session.id;
    else startPractice(ids,practiceTitle(target));
    return
  }
  const button=sd=>{
    const session=resume(sd);
    return `<a class="btn pri" href="#/focus/${sd}">${session?'Tiếp tục · câu '+(session.cur+1):sd==='50'?'Luyện 50 câu':'Luyện ngay'}</a>`
  };
  M(`<h1>Ôn nhanh trước giờ thi</h1>
  <div class="card"><h2>Đề tổng hợp · 50 câu</h2>
  <p>Truy cập 13 · Mạng 11 · Dữ liệu 11 · Vận hành 9 · Tuân thủ 6</p>
  <p class="muted">Các tình huống đã kiểm tra đáp án, phân bổ gần với <a href="https://services.google.com/fh/files/misc/professional_cloud_security_engineer_exam_guide_english.pdf" target="_blank" rel="noopener">đề cương Google</a>. Khi luyện, bạn tự kiểm tra từng câu. Khi thi thử, chọn đủ đáp án sẽ hiện lời giải ngay. Đồng hồ chạy liên tục và bài tự nộp sau 120 phút.</p>
  <div class="row">${button('50')}
  ${exam?`<a class="btn" href="#/exam/${exam.id}">Tiếp tục thi</a>`:`<button class="btn" onclick="startExam('focus50',D.focus.test,'Đề tổng hợp · 50 câu',120)">Thi thử · 120 phút</button>`}</div></div>
  <h2>Luyện theo từng mục</h2><p class="sub">Mỗi bộ bắt đầu bằng các câu trong đề tổng hợp. Các câu sau ưu tiên tình huống sát đề cương và đa dạng chủ đề. Đây là gợi ý ôn tập, không phải dự đoán đề thi.</p>
  <div class="grid g3 examlist">${Object.entries(D.focus.drills).map(([sd,ids])=>{
    const title=practiceTitle(sd), flagged=ids.filter(id=>Q[id].vi.answerCheck.verificationStatus!=='verified').length;
    return `<div class="card"><b>${title}</b><p class="small muted">${ids.length} câu · ${ids.filter(id=>S.st[id]?.seen).length} đã học${flagged?' · '+flagged+' có lưu ý':''}</p>${button(sd)}</div>`
  }).join('')}</div>`)
}
function rubric(){
  const srcs=[['all','Tất cả'],['mock','10 Mock gốc'],['guide','Đề Exam Guide'],['extra','Bổ sung'],['vi','Có lời giải VI']];
  const inSrc=q=>RB.src==='all'?!q.dup:RB.src==='vi'?(q.vi&&!q.dup):RB.src==='mock'?q.o==='mock10':RB.src==='guide'?D.exams.some(e=>e.g==='guide'&&e.qs.includes(q.id)):(!q.dup&&q.o!=='mock10'&&!D.exams.some(e=>e.g==='guide'&&e.qs.includes(q.id)));
  const base=QS.filter(inSrc),cnt={};base.forEach(q=>{const k=q.sd+'|'+q.df;cnt[k]=(cnt[k]||0)+1});
  const done=id=>S.st[id]?.seen;
  let h=`<h1>🧭 Rubric câu hỏi</h1>${focusLink()}<p class="sub">Click một ô (domain × độ khó) để liệt kê câu hỏi và làm ngay. Bấm "Kiểm tra / Xem đáp án" để xem lời giải tiếng Việt + sơ đồ luồng.</p>
  <div class="tabs">${srcs.map(([k,t])=>`<span class="tab ${RB.src===k?'on':''}" onclick="RB.src='${k}';RB.page=0;rubric()">${t}</span>`).join('')}</div>
  <div class="card tbl-wrap"><table class="rubric"><tr><th>Domain (Exam Guide)</th>${DIFFS.map(d=>`<th><span class="rcell ${RB.sd==='*'&&RB.df===d?'on':''}" onclick="rbSel('*','${d}')">${DIFFVI[d]}</span></th>`).join('')}<th>Tổng</th></tr>
  ${Object.keys(SUB).map(sd=>{const tot=DIFFS.reduce((a,d)=>a+(cnt[sd+'|'+d]||0),0);return `<tr><td><b>${sd}</b> ${SUB[sd]}</td>${DIFFS.map(d=>{const n=cnt[sd+'|'+d]||0,dn=base.filter(q=>q.sd===sd&&q.df===d&&done(q.id)).length;
    return `<td><span class="rcell ${n?'':'zero'} ${RB.sd===sd&&RB.df===d?'on':''}" ${n?`onclick="rbSel('${sd}','${d}')"`:''}><b>${n}</b><small>${dn}/${n} đã làm</small></span></td>`}).join('')}<td><span class="rcell ${RB.sd===sd&&!RB.df?'on':''}" onclick="rbSel('${sd}',null)"><b>${tot}</b></span></td></tr>`}).join('')}</table></div>`;
  if(RB.sd||RB.df){
    let list=base.filter(q=>(RB.sd==='*'||q.sd===RB.sd)&&(!RB.df||q.df===RB.df));
    if(RB.status==='new')list=list.filter(q=>!done(q.id));if(RB.status==='bad')list=list.filter(q=>S.st[q.id]?.bad);
    const P=10,pages=Math.ceil(list.length/P);RB.page=Math.min(RB.page,Math.max(0,pages-1));
    h+=`<h2 id="rblist">${RB.sd==='*'?'Mọi domain':RB.sd+' '+SUB[RB.sd]} · ${RB.df?DIFFVI[RB.df]:'mọi độ khó'} — ${list.length} câu</h2>
    <div class="row"><div class="tabs">${[['all','Tất cả'],['new','Chưa làm'],['bad','Đã sai']].map(([k,t])=>`<span class="tab ${RB.status===k?'on':''}" onclick="RB.status='${k}';RB.page=0;rubric()">${t}</span>`).join('')}</div><span class="sp"></span><button class="btn" onclick="startPractice(${JSON.stringify(list.map(q=>q.id)).replace(/"/g,"'")},'Rubric ${RB.sd} ${RB.df||''}')">▶ Luyện tập từng câu</button></div>
    ${list.slice(RB.page*P,RB.page*P+P).map((q,i)=>card(q.id,RB.page*P+i+1,'Rubric')).join('')}
    <div class="pager">${Array.from({length:pages},(_,i)=>`<button class="btn sm ${i===RB.page?'pri':''}" onclick="RB.page=${i};rubric();document.getElementById('rblist').scrollIntoView()">${i+1}</button>`).join('')}</div>`}
  M(h);
}
function rbSel(sd,df){RB.sd=sd;RB.df=df;RB.page=0;rubric();document.getElementById('rblist')?.scrollIntoView({behavior:'smooth'})}
/* ---------- exams ---------- */
function exams(){
  const G=[['mock','10 đề Mock gốc (giữ nguyên)'],['guide','Đề theo tỷ trọng Exam Guide (25/22/23/19/11%)'],];
  M(`<h1>📝 Mock Exams</h1>${focusLink()}<p class="sub">50 câu · 120 phút · không pause · tự nộp khi hết giờ. Mục tiêu cá nhân: 80%.</p>`+G.map(([g,t])=>`<h2>${t}</h2><div class="grid g3 examlist">${D.exams.filter(e=>e.g===g).map(e=>{
    const act=Object.values(S.sess).find(s=>s.kind==='exam'&&s.ex===e.id&&s.status==='active'),best=Math.max(-1,...Object.values(S.sess).filter(s=>s.ex===e.id&&s.res).map(s=>s.res.pct));
    return `<div class="card"><div class="row"><b>${e.t}</b><span class="sp"></span>${e.ready===e.qs.length?'<span class="pill ok">Lời giải VI đủ</span>':`<span class="pill warn">VI ${e.ready}/${e.qs.length}</span>`}</div>
    <div class="muted small">${e.qs.length} câu · ${e.min} phút${best>=0?` · Cao nhất: <b>${best}%</b>`:''}</div>
    <div class="row">${act?`<a class="btn pri" href="#/exam/${act.id}">Tiếp tục</a>`:`<button class="btn pri" onclick="startExam('${e.id}')">Bắt đầu thi</button>`}<button class="btn" onclick="startPractice(EX['${e.id}'].qs,'${e.t} (practice)')">Luyện tập</button></div></div>`}).join('')}</div>`).join(''));
}
function startExam(eid,qids,title,min){
  const e=EX[eid]||{},id='s'+now();qids=qids||e.qs;min=min||e.min||Math.round(qids.length*2.4);
  S.sess[id]={id,kind:'exam',ex:eid,t:title||e.t,qs:qids,ans:{},fl:{},cur:0,start:now(),end:now()+min*60000,min,status:'active'};saveNow();location.hash='#/exam/'+id}
function examView(id){
  const s=S.sess[id];if(!s)return dashboard();if(s.status!=='active'){location.hash='#/result/'+id;return}
  if(now()>=s.end)return submitExam(id,true);
  const q=Q[s.qs[s.cur]],sel=s.ans[q.id]||[],ans=Object.keys(s.ans).filter(k=>s.ans[k].length).length;
  M(`<div class="exambar"><b>${esc(s.t)}</b><span class="sp"></span><span class="muted">Đã trả lời ${ans}/${s.qs.length}</span><span class="timer" id="tm"></span><button class="btn" onclick="reviewScreen('${id}')">Review & Submit</button></div>
  <div class="exam"><div class="card q">${qhead(q,s.cur+1)}<p class="qtext">${esc(q.q)}${q.n>1?` <span class="choose">(Choose ${['','ONE','TWO','THREE'][q.n]})</span>`:''}</p>
  <div class="opts">${q.op.map((o,i)=>{const k=L(i),lk=(s.chk||{})[q.id];let c=sel.includes(k)?'sel':'';if(lk)c=q.a.includes(k)?'right':sel.includes(k)?'wrong':'';return `<button class="opt ${q.n>1?'multi':''} ${c} ${lk?'locked':''}" onclick="exPick('${id}','${k}')"><span class="k">${k}</span><span class="t">${esc(o)}</span></button>`}).join('')}</div>
  ${(s.chk||{})[q.id]?`<div class="verdict ${same(sel,q.a)?'ok':'bad'}">${same(sel,q.a)?'✅ Chính xác!':'❌ Chưa đúng.'} Đáp án đúng: ${q.a.join(', ')}</div>`:''}
  <div class="row" style="margin-top:16px"><button class="btn" onclick="exGo('${id}',-1)" ${s.cur?'':'disabled'}>← Previous</button><button class="btn ${s.fl[q.id]?'flagged':''}" onclick="exFlag('${id}')">⚑ ${s.fl[q.id]?'Đã đánh dấu':'Flag for Review'}</button><span class="sp"></span><button class="btn pri" onclick="exGo('${id}',1)">${s.cur<s.qs.length-1?'Tiếp theo →':'Review →'}</button></div>
  ${(s.chk||{})[q.id]?explain(q,sel):''}
  <p class="small faint">Phím tắt: <span class="kbd">A</span>-<span class="kbd">D</span> chọn · <span class="kbd">←</span><span class="kbd">→</span> chuyển câu · <span class="kbd">F</span> flag</p></div>
  <div class="card"><b>Bảng điều hướng</b><div class="navgrid" style="margin-top:10px">${s.qs.map((x,i)=>`<button class="nb ${s.ans[x]?.length?'ans':''} ${s.fl[x]?'flag':''} ${i===s.cur?'cur':''}" onclick="exJump('${id}',${i})">${i+1}</button>`).join('')}</div>
  <div class="legend"><span><i style="background:var(--pri-soft);border-color:var(--pri)"></i>Đã trả lời</span><span><i></i>Chưa trả lời</span><span><i style="background:var(--flag);border-color:var(--flag)"></i>Đánh dấu</span></div></div></div>`);
  tick(id);timerI=setInterval(()=>tick(id),1000);
  window.onkey=k=>{if(/^[a-f]$/.test(k)&&k.charCodeAt(0)-97<q.op.length)exPick(id,k.toUpperCase());if(k==='arrowright')exGo(id,1);if(k==='arrowleft')exGo(id,-1);if(k==='f')exFlag(id)};
}
function tick(id){const s=S.sess[id],r=Math.max(0,s.end-now()),el=$('#tm');if(el){el.textContent='⏱ '+fmt(r/1000);el.classList.toggle('low',r<300000)}if(r<=0){clearInterval(timerI);submitExam(id,true)}}
const fmt=x=>{x=Math.round(x);const h=Math.floor(x/3600),m=Math.floor(x%3600/60),s=x%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')};
function exPick(id,k){const s=S.sess[id],q=Q[s.qs[s.cur]];s.chk=s.chk||{};if(s.chk[q.id])return;const sel=s.ans[q.id]||(s.ans[q.id]=[]);pick(sel,k,q.n);if(sel.length===q.n)s.chk[q.id]=1;saveNow();examView(id)}
function exGo(id,d){const s=S.sess[id];if(s.cur+d>=s.qs.length)return reviewScreen(id);s.cur=Math.max(0,s.cur+d);saveNow();examView(id)}
function exJump(id,i){S.sess[id].cur=i;saveNow();examView(id)}
function exFlag(id){const s=S.sess[id],x=s.qs[s.cur];s.fl[x]=!s.fl[x];saveNow();examView(id)}
function reviewScreen(id){const s=S.sess[id];window.onkey=null;
  const un=s.qs.filter(x=>!(s.ans[x]||[]).length).length,fl=s.qs.filter(x=>s.fl[x]).length;
  M(`<div class="exambar"><b>Review — ${esc(s.t)}</b><span class="sp"></span><span class="timer" id="tm"></span></div><div class="card"><p>Chưa trả lời: <b>${un}</b> · Đánh dấu: <b>${fl}</b>. Click số câu để quay lại.</p>
  <div class="navgrid" style="max-width:520px">${s.qs.map((x,i)=>`<button class="nb ${s.ans[x]?.length?'ans':''} ${s.fl[x]?'flag':''}" onclick="exJump('${id}',${i})">${i+1}</button>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="btn" onclick="examView('${id}')">← Quay lại làm bài</button><button class="btn pri" onclick="if(confirm('Nộp bài?'))submitExam('${id}')">Submit bài thi</button></div></div>`);
  tick(id);timerI=setInterval(()=>tick(id),1000)}
function submitExam(id,auto){
  const s=S.sess[id];if(s.status!=='active')return;clearInterval(timerI);
  const res={ok:0,bad:0,blank:0,dom:{},dur:Math.min(now(),s.end)-s.start};
  s.qs.forEach((x,i)=>{const sel=s.ans[x]||[],ok=record(x,sel,s.t+' #'+(i+1)),d=Q[x].d,r=res.dom[d]||(res.dom[d]={n:0,ok:0});r.n++;if(ok){res.ok++;r.ok++}else if(!sel.length)res.blank++;else res.bad++});
  res.pct=Math.round(res.ok/s.qs.length*100);s.res=res;s.status='done';s.done=now();S.hist.unshift(id);saveNow();
  if(auto)toast('⏰ Hết giờ — bài đã tự động nộp');location.hash='#/result/'+id}
let RF='all';
function resultView(id){
  const s=S.sess[id];if(!s?.res)return dashboard();const r=s.res;
  const f=x=>{const sel=s.ans[x]||[],ok=same(sel,Q[x].a);return RF==='all'||(RF==='ok'&&ok)||(RF==='bad'&&!ok&&sel.length)||(RF==='blank'&&!sel.length)||(RF==='flag'&&s.fl[x])};
  M(`<h1>Kết quả: ${esc(s.t)}</h1><div class="grid g4"><div class="card stat"><div class="score" style="color:var(${r.pct>=80?'--ok':'--bad'})">${r.pct}%</div><div class="l">${r.pct>=80?'Đạt mục tiêu 80% 🎉':'Chưa đạt mục tiêu 80%'}</div></div>
  <div class="card stat"><div class="v">${r.ok} / ${r.bad} / ${r.blank}</div><div class="l">Đúng / Sai / Bỏ trống</div></div><div class="card stat"><div class="v">${fmt(r.dur/1000)}</div><div class="l">Thời gian làm bài</div></div>
  <div class="card"><b>Theo domain</b>${Object.keys(r.dom).sort().map(d=>{const x=r.dom[d],p=Math.round(x.ok/x.n*100);return `<div class="small">${DOM[d]} — ${x.ok}/${x.n} (${p}%)</div><div class="bar ${p>=80?'ok':'bad'}"><i style="width:${p}%"></i></div>`}).join('')}</div></div>
  <div class="row" style="margin:16px 0"><button class="btn pri" onclick="startPractice(${JSON.stringify(s.qs.filter(x=>!same(s.ans[x]||[],Q[x].a))).replace(/"/g,"'")},'Retry sai: ${esc(s.t)}')">↻ Retry Wrong Answers</button><button class="btn" onclick="startExam('${s.ex}',S.sess['${id}'].qs,S.sess['${id}'].t,S.sess['${id}'].min)">Retake Exam</button></div>
  <div class="tabs">${[['all','All'],['ok','Correct'],['bad','Incorrect'],['blank','Unanswered'],['flag','Flagged']].map(([k,t])=>`<span class="tab ${RF===k?'on':''}" onclick="RF='${k}';resultView('${id}')">${t}</span>`).join('')}</div>
  ${s.qs.map((x,i)=>[x,i]).filter(([x])=>f(x)).map(([x,i])=>{const q=Q[x],sel=s.ans[x]||[];return `<div class="card q">${qhead(q,i+1)}<p class="qtext">${hl(q)}</p><div class="opts">${q.op.map((o,j)=>`<div class="opt locked ${q.a.includes(L(j))?'right':sel.includes(L(j))?'wrong':''}"><span class="k">${L(j)}</span><span class="t">${esc(o)}</span></div>`).join('')}</div>
  <div class="verdict ${same(sel,q.a)?'ok':'bad'}">Bạn chọn: ${sel.join(', ')||'(bỏ trống)'} · Đáp án: ${q.a.join(', ')}</div><details><summary class="btn sm">Xem lời giải tiếng Việt</summary>${explain(q,sel)}</details></div>`}).join('')}`)}
/* ---------- practice session (one per screen) ---------- */
function startPractice(qids,title){if(!qids.length)return toast('Không có câu nào');const id='p'+now();S.sess[id]={id,kind:'practice',t:title,qs:qids,cur:0,ans:{},chk:{},start:now(),status:'active'};saveNow();location.hash='#/ps/'+id}
function finishFocus(id){
  const s=S.sess[id];
  s.status='done';saveNow();location.hash='#/focus'
}
function psView(id){const s=S.sess[id];if(!s)return practice();const x=s.qs[s.cur],q=Q[x],sel=s.ans[x]||[],done=s.chk[x];
  const focused=s.t.startsWith('Ôn nhanh')||/^\d\.\d · /.test(s.t);
  M(`<div class="exambar"><b>${esc(s.t)}</b><span class="sp"></span><span class="muted">Câu ${s.cur+1}/${s.qs.length} · đúng ${s.qs.filter(y=>s.chk[y]&&same(s.ans[y]||[],Q[y].a)).length}</span><a class="btn sm" href="${focused?'#/focus':'#/practice'}">Thoát</a></div>
  <div class="card q">${qhead(q,s.cur+1)}<p class="qtext">${done?hl(q):esc(q.q)}${q.n>1?` <span class="choose">(Choose ${q.n})</span>`:''}</p>
  <div class="opts">${q.op.map((o,i)=>{const k=L(i);let c=sel.includes(k)?'sel':'';if(done)c=q.a.includes(k)?'right':sel.includes(k)?'wrong':'';return `<button class="opt ${q.n>1?'multi':''} ${c}" onclick="psPick('${id}','${k}')"><span class="k">${k}</span><span class="t">${esc(o)}</span></button>`}).join('')}</div>
  ${done?`<div class="verdict ${same(sel,q.a)?'ok':'bad'}">${same(sel,q.a)?'✅ Chính xác!':'❌ Chưa đúng.'} Đáp án: ${q.a.join(', ')}</div>`:''}
  <div class="row" style="margin-top:12px"><button class="btn" onclick="psGo('${id}',-1)" ${s.cur?'':'disabled'}>← Previous</button>${done?`<button class="btn" onclick="psRedo('${id}')">↻ Làm lại</button>`:`<button class="btn pri" onclick="psCheck('${id}')">Check Answer</button>`}<span class="sp"></span><button class="btn ${done?'pri':''}" onclick="psGo('${id}',1)" ${s.cur<s.qs.length-1?'':'disabled'}>Next →</button></div>
  ${focused&&s.qs.every(y=>s.chk[y])?`<button class="btn pri" onclick="finishFocus('${id}')">Hoàn thành và về Ôn nhanh</button>`:''}
  ${done?explain(q,sel):''}</div>`);
  window.onkey=k=>{if(/^[a-f]$/.test(k))psPick(id,k.toUpperCase());if(k==='arrowright')psGo(id,1);if(k==='arrowleft')psGo(id,-1);if(k==='enter'&&!done)psCheck(id)}}
function psPick(id,k){const s=S.sess[id],x=s.qs[s.cur];if(s.chk[x]||k.charCodeAt(0)-65>=Q[x].op.length)return;pick(s.ans[x]||(s.ans[x]=[]),k,Q[x].n);save();psView(id)}
function psCheck(id){const s=S.sess[id],x=s.qs[s.cur];if(!(s.ans[x]||[]).length)return toast('Hãy chọn đáp án');s.chk[x]=1;record(x,s.ans[x],s.t+' #'+(s.cur+1));psView(id)}
function psRedo(id){const s=S.sess[id],x=s.qs[s.cur];delete s.chk[x];s.ans[x]=[];save();psView(id)}
function psGo(id,d){const s=S.sess[id];s.cur=Math.min(s.qs.length-1,Math.max(0,s.cur+d));save();psView(id)}
let PF={d:'',df:'',tp:'',n:20,onlyVi:true};
function practice(){const tps=[...new Set(QS.map(q=>q.tp))].sort();
  const pool=()=>QS.filter(q=>!q.dup&&(!PF.d||q.sd===PF.d||q.d===PF.d)&&(!PF.df||q.df===PF.df)&&(!PF.tp||q.tp===PF.tp)&&(!PF.onlyVi||q.vi));
  window.pfGo=()=>{let p=pool().map(q=>q.id).sort(()=>Math.random()-.5);if(PF.n)p=p.slice(0,PF.n);startPractice(p,'Practice '+(PF.d||'')+' '+(PF.df||''))};
  const act=Object.values(S.sess).filter(s=>s.kind==='practice').sort((a,b)=>b.start-a.start).slice(0,5);
  M(`<h1>🎯 Practice by Domain</h1><p class="sub">Không giới hạn thời gian, Check Answer để xem ngay lời giải.</p><div class="card"><div class="row">
  <select onchange="PF.d=this.value;practice()"><option value="">Mọi domain</option>${Object.keys(DOM).map(d=>`<option value="${d}" ${PF.d===d?'selected':''}>${DOM[d]}</option>`).join('')}${Object.keys(SUB).map(d=>`<option value="${d}" ${PF.d===d?'selected':''}>&nbsp;&nbsp;${d} ${SUB[d]}</option>`).join('')}</select>
  <select onchange="PF.df=this.value;practice()"><option value="">Mọi độ khó</option>${DIFFS.map(d=>`<option value="${d}" ${PF.df===d?'selected':''}>${DIFFVI[d]}</option>`).join('')}</select>
  <select onchange="PF.tp=this.value;practice()"><option value="">Mọi topic</option>${tps.map(t=>`<option ${PF.tp===t?'selected':''}>${esc(t)}</option>`).join('')}</select>
  <select onchange="PF.n=+this.value">${[10,20,30,50,0].map(n=>`<option value="${n}" ${PF.n===n?'selected':''}>${n||'Toàn bộ'} câu</option>`).join('')}</select>
  <label class="chk"><input type="checkbox" ${PF.onlyVi?'checked':''} onchange="PF.onlyVi=this.checked;practice()">Chỉ câu có lời giải VI</label></div>
  <p>Có <b>${pool().length}</b> câu phù hợp.</p><button class="btn pri" onclick="pfGo()">▶ Bắt đầu</button></div>
  ${act.length?`<h2>Phiên luyện tập gần đây</h2>${act.map(s=>`<div class="card row" style="margin-bottom:8px"><b>${esc(s.t)}</b><span class="muted">${Object.keys(s.chk).length}/${s.qs.length}</span><span class="sp"></span><a class="btn sm" href="#/ps/${s.id}">Tiếp tục</a></div>`).join('')}`:''}`)}
/* ---------- wrong book ---------- */
let WF={tab:'bad',d:'',sort:'count'};
function wrong(){
  let L0=Object.entries(S.st).filter(([id,s])=>Q[id]&&(WF.tab==='bad'?s.bad&&!s.mastered:WF.tab==='mastered'?s.mastered:s.blank&&!s.ok)).map(([id,s])=>({id,s,q:Q[id]}));
  if(WF.d)L0=L0.filter(x=>x.q.d===WF.d);
  L0.sort((a,b)=>WF.sort==='count'?(b.s.bad-a.s.bad):(b.s.lastBad||0)-(a.s.lastBad||0));
  const ids=JSON.stringify(L0.map(x=>x.id)).replace(/"/g,"'");
  M(`<h1>❌ Câu đã làm sai</h1><p class="sub">Đúng 3 lần liên tiếp → tự chuyển sang "Đã thuộc" (lịch sử vẫn giữ).</p>
  <div class="tabs">${[['bad','Đang sai'],['mastered','Đã thuộc'],['blank','Bỏ trống']].map(([k,t])=>`<span class="tab ${WF.tab===k?'on':''}" onclick="WF.tab='${k}';wrong()">${t}</span>`).join('')}</div>
  <div class="row"><select onchange="WF.d=this.value;wrong()"><option value="">Mọi domain</option>${Object.keys(DOM).map(d=>`<option value="${d}" ${WF.d===d?'selected':''}>${DOM[d]}</option>`).join('')}</select>
  <select onchange="WF.sort=this.value;wrong()"><option value="count">Sai nhiều nhất</option><option value="recent" ${WF.sort==='recent'?'selected':''}>Sai gần nhất</option></select><span class="sp"></span>
  <button class="btn pri" onclick="startPractice(${ids},'Làm lại câu sai')">↻ Làm lại tất cả (${L0.length})</button><button class="btn" onclick="startExam('WRONG',${ids}.slice(0,50),'Đề từ câu sai')">📝 Tạo đề từ câu sai</button></div>
  <div class="card" style="margin-top:12px">${L0.length?L0.map(({id,s,q})=>`<div class="list-q"><div class="body"><div class="row"><a href="#/q/${id}"><b>${id}</b></a><span class="pill">${q.sd}</span><span class="pill">${esc(q.tp)}</span><span class="pill bad">Sai ${s.bad} lần</span>${s.understood?'<span class="pill ok">Đã hiểu</span>':''}</div>
  <div class="qt">${esc(q.q)}</div><div class="small muted">Chọn: ${(s.lastSel||[]).join(',')||'-'} · Đúng: ${q.a.join(',')} · ${esc(s.ctx||s.blankCtx||'')} · ${s.lastBad?new Date(s.lastBad).toLocaleString('vi'):''} · chuỗi đúng ${s.streak}/3</div></div>
  <div class="row"><a class="btn sm" href="#/q/${id}">Xem & làm lại</a><button class="btn sm" onclick="S.st['${id}'].understood=!S.st['${id}'].understood;save();wrong()">✓ Đã hiểu</button></div></div>`).join(''):'<div class="empty">Không có câu nào 🎉</div>'}</div>`)}
function qView(id){const q=Q[id];if(!q)return wrong();cardState[id]={sel:[],done:false};
  M(`<a href="javascript:history.back()">← Quay lại</a>${card(id,'','Ôn câu sai')}<div class="card"><b>Lịch sử làm bài</b><table><tr><th>Thời gian</th><th>Chọn</th><th>Kết quả</th><th>Ngữ cảnh</th></tr>${(S.att[id]||[]).slice().reverse().map(a=>`<tr><td>${new Date(a.t).toLocaleString('vi')}</td><td>${a.s.join(',')||'-'}</td><td>${a.ok?'✅':'❌'}</td><td>${esc(a.c||'')}</td></tr>`).join('')}</table></div>`)}
function bookmarks(){const ids=Object.keys(S.bm).filter(i=>Q[i]);M(`<h1>★ Bookmarks</h1><div class="row"><button class="btn pri" onclick="startPractice(${JSON.stringify(ids).replace(/"/g,"'")},'Bookmarks')">▶ Luyện tập ${ids.length} câu</button></div><br>${ids.map((id,i)=>card(id,i+1,'Bookmark')).join('')||'<div class="empty">Chưa có bookmark</div>'}`)}
function historyView(){const H=S.hist.map(i=>S.sess[i]).filter(Boolean);M(`<h1>🕘 Exam History</h1><div class="card tbl-wrap"><table><tr><th>Đề</th><th>Ngày</th><th>Điểm</th><th>Đ/S/Trống</th><th>Thời gian</th><th></th></tr>${H.map(s=>`<tr><td>${esc(s.t)}</td><td>${new Date(s.done).toLocaleString('vi')}</td><td><b>${s.res.pct}%</b></td><td>${s.res.ok}/${s.res.bad}/${s.res.blank}</td><td>${fmt(s.res.dur/1000)}</td><td><a href="#/result/${s.id}">Xem</a></td></tr>`).join('')||'<tr><td colspan=6 class="empty">Chưa có</td></tr>'}</table></div>`)}
/* ---------- dashboard ---------- */
function dashboard(){
  const uniq=QS.filter(q=>!q.dup),st=Object.entries(S.st).filter(([i])=>Q[i]),seen=st.filter(([,s])=>s.seen).length;
  let ok=0,bad=0;st.forEach(([,s])=>{ok+=s.ok;bad+=s.bad});const acc=ok+bad?Math.round(ok/(ok+bad)*100):0;
  const dom={},tp={};st.forEach(([i,s])=>{const q=Q[i];[[dom,q.d],[tp,q.tp]].forEach(([o,k])=>{o[k]=o[k]||{ok:0,n:0};o[k].ok+=s.ok;o[k].n+=s.ok+s.bad})});
  const weak=Object.entries(tp).filter(([,v])=>v.n>=2).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n).slice(0,10);
  const days=Object.keys(S.daily).sort().slice(-30),act=Object.values(S.sess).filter(s=>s.status==='active');
  const exs=S.hist.map(i=>S.sess[i]).filter(Boolean).slice(0,12).reverse();
  const W=600,H=180,pts=days.map((d,i)=>[30+i*(W-50)/Math.max(1,days.length-1),H-20-(S.daily[d].ok/Math.max(1,S.daily[d].n))*(H-40)]);
  M(`<h1>📊 Dashboard</h1>${focusLink()}<p class="sub">Ngân hàng: ${uniq.length} câu duy nhất · ${QS.filter(q=>q.vi).length} câu đã có lời giải tiếng Việt · build ${D.built}</p>
  <div class="grid g4">${[[uniq.length,'Tổng số câu'],[seen,'Đã học'],[uniq.length-seen,'Chưa học'],[acc+'%','Accuracy'],[ok,'Lượt đúng'],[bad,'Lượt sai'],[fmt(S.time),'Thời gian luyện tập'],[Object.values(S.st).filter(s=>s.bad&&!s.mastered).length,'Câu sai cần ôn']].map(([v,l])=>`<div class="card stat"><div class="v">${v}</div><div class="l">${l}</div></div>`).join('')}</div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><b>Tiến bộ theo ngày (accuracy %)</b>${days.length?`<svg class="chart" viewBox="0 0 ${W} ${H}"><line x1="30" x2="${W-20}" y1="${H-20}" y2="${H-20}" stroke="var(--line)"/><line x1="30" x2="${W-20}" y1="${H-20-.8*(H-40)}" y2="${H-20-.8*(H-40)}" stroke="var(--ok)" stroke-dasharray="4 4"/><text x="${W-20}" y="${H-24-.8*(H-40)}" text-anchor="end" font-size="11" fill="var(--muted)">mục tiêu 80%</text>
  <polyline fill="none" stroke="var(--pri)" stroke-width="2" points="${pts.map(p=>p.join(',')).join(' ')}"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--pri)" stroke="var(--panel)" stroke-width="2"><title>${days[i]}: ${S.daily[days[i]].ok}/${S.daily[days[i]].n}</title></circle>`).join('')}</svg>`:'<div class="empty">Chưa có dữ liệu</div>'}</div>
  <div class="card"><b>Accuracy theo domain</b>${Object.keys(DOM).map(d=>{const v=dom[d],p=v&&v.n?Math.round(v.ok/v.n*100):0;return `<div class="small" style="margin-top:8px">${DOM[d]} — ${v?`${p}% (${v.ok}/${v.n})`:'chưa làm'}</div><div class="bar"><i style="width:${p}%"></i></div>`}).join('')}</div>
  <div class="card"><b>Top 10 chủ đề yếu nhất</b>${weak.length?`<table>${weak.map(([t,v])=>`<tr><td>${esc(t)}</td><td>${Math.round(v.ok/v.n*100)}%</td></tr>`).join('')}</table>`:'<div class="empty">Làm thêm câu để thấy</div>'}</div>
  <div class="card"><b>Điểm từng đề</b>${exs.length?`<table>${exs.map(s=>`<tr><td><a href="#/result/${s.id}">${esc(s.t)}</a></td><td><b>${s.res.pct}%</b></td></tr>`).join('')}</table>`:'<div class="empty">Chưa thi đề nào</div>'}
  <b>Đề đang làm dở</b>${act.map(s=>`<div class="row"><a href="#/${s.kind==='exam'?'exam':'ps'}/${s.id}">${esc(s.t)}</a></div>`).join('')||'<div class="muted small">Không có</div>'}</div></div>
  <div class="row" style="margin-top:16px"><a class="btn pri" href="#/rubric">🧭 Mở Rubric câu hỏi</a><button class="btn" onclick="startExam('M01')">📝 Thi Mock Exam 1</button></div>`)}
function settings(){M(`<h1>⚙️ Settings</h1><div class="card"><div class="row"><b>Giao diện</b><button class="btn" onclick="S.set.theme=S.set.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=S.set.theme;save()">🌓 Light / Dark</button>
  <b>Cỡ chữ</b>${[16,17,18,20].map(f=>`<button class="btn sm" onclick="document.body.style.setProperty('--fs','${f}px');S.set.fs=${f};save()">${f}px</button>`).join('')}</div></div>
  <div class="card" style="margin-top:12px"><b>Dữ liệu học tập</b> (lưu vĩnh viễn trong localStorage của trình duyệt)<div class="row" style="margin-top:10px"><button class="btn" onclick="exportData()">⬇ Export JSON</button><label class="btn">⬆ Import JSON<input type="file" accept=".json" hidden onchange="importData(this.files[0])"></label><button class="btn danger" onclick="if(confirm('Xoá toàn bộ tiến độ?')){localStorage.removeItem(KEY);location.reload()}">Xoá tiến độ</button></div></div>
  <div class="card" style="margin-top:12px"><b>Nguồn & giấy phép</b><p>Câu hỏi tiếng Anh từ <a href="https://github.com/Pirate-960/Cloud-Study-PCSE">Pirate-960/Cloud-Study-PCSE</a> — MIT License © 2026 Abdelrahman Zahran. Nội dung câu hỏi giữ nguyên. Domain theo Exam Guide PCSE hiện hành (Section 1 ~25%, 2 ~22%, 3 ~23%, 4 ~19%, 5 ~11%). Câu được đánh dấu "Cần xem lại"/"Lỗi thời" khi đáp án gốc có thể không còn chính xác. 80% chỉ là mục tiêu luyện tập cá nhân.</p></div>`)}
function exportData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='pcse-progress-'+today()+'.json';a.click()}
function importData(f){f.text().then(t=>{const d=JSON.parse(t);if(!d.st)throw 0;S=Object.assign(S,d);saveNow();toast('Đã import');route()}).catch(()=>toast('File không hợp lệ'))}
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey)return;window.onkey&&window.onkey(e.key.toLowerCase())});
addEventListener('hashchange',()=>{if(!/exam|ps/.test(location.hash))window.onkey=null});
if(S.set.fs)document.body.style.setProperty('--fs',S.set.fs+'px');
Object.values(S.sess).forEach(s=>{if(s.kind==='exam'&&s.status==='active'&&now()>=s.end){const h=location.hash;submitExam(s.id,true);location.hash=h}});
route();
