const fs=require('fs');const path=require('path');
const dir=process.argv[2];const out=[];
for(let s=1;s<=5;s++){
 const html=fs.readFileSync(path.join(dir,`docs/question-bank/PCSE_Section${s}_MasterGuide_500Q.html`),'utf8');
 const m=html.match(/const ALL_QUESTIONS\s*=\s*(\[[\s\S]*?\]);\s*\n/);
 const arr=(new Function('return '+m[1]))();
 arr.forEach(q=>out.push({section:s,...q}));
 console.log('section',s,arr.length);
}
fs.writeFileSync('raw_bank.json',JSON.stringify(out,null,1));
const keys={};out.forEach(q=>Object.keys(q).forEach(k=>keys[k]=(keys[k]||0)+1));console.log(keys);
const doms={};out.forEach(q=>doms[q.domain]=(doms[q.domain]||0)+1);console.log(doms);
const diff={};out.forEach(q=>diff[q.difficulty]=(diff[q.difficulty]||0)+1);console.log(diff);
const nopt={};out.forEach(q=>nopt[q.options.length]=(nopt[q.options.length]||0)+1);console.log('opts',nopt);
const multi=out.filter(q=>/choose (two|three|2|3)|select (two|three)/i.test(q.text)||Array.isArray(q.answer));console.log('multi',multi.length, multi.slice(0,2).map(q=>[q.text.slice(-80),q.answer]));
const seen={};let dup=0;out.forEach(q=>{const k=q.text.toLowerCase().replace(/\W+/g,' ').trim();if(seen[k]){dup++}else seen[k]=1});console.log('exact dup text',dup);
const bad=out.filter(q=>!q.options.includes(q.answer));console.log('answer not in options',bad.length,bad.slice(0,3).map(q=>[q.section,q.num,q.answer,q.options]));
