"""Build index.html (single offline file) from data/bank_en.json + data/vi/*.json + src/."""
import json,os,random,glob,datetime,sys,io,contextlib
sys.argv=['x','--none']
with contextlib.redirect_stdout(io.StringIO()):
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/pipeline'); from validate_vi import check
R=os.path.dirname(os.path.abspath(__file__))
bank=json.load(open(f'{R}/data/bank_en.json'))
dups={b:a for a,b,j in json.load(open(f'{R}/data/duplicates.json')) if j>=0.9}
vi={}
for p in glob.glob(f'{R}/data/vi/*.json'):
    try:
        d=json.load(open(p,encoding='utf-8'))
        if not check(d['id']): vi[d['id']]=d
    except Exception: pass
Q=[]
for q in bank:
    v=vi.get(q['id']) or vi.get(dups.get(q['id'],''))
    e=dict(id=q['id'],o=q['origin'],d=(v or {}).get('subdomain',q['subdomain'] or '')[:1] or q['domain'] or '5',
           sd=(v or {}).get('subdomain') or q['subdomain'] or ((q['domain'] or '5')+('.1')),
           tp=(v or {}).get('topic') or q['sourceTopic'] or 'Khác',df=q['difficulty'],q=q['question'],op=q['options'],
           a=q['correctAnswers'],n=q['selectionCount'],src=q['source'],se=q['sourceExplanation'],dup=dups.get(q['id']))
    if v: e['vi']=v
    Q.append(e)
byid={q['id']:q for q in Q}
Q=[q for q in Q if 'vi' in q]
byid={q['id']:q for q in Q}
exams=[]
for i in range(1,11):
    ids=[q['id'] for q in Q if q['id'].startswith(f'M{i:02d}-')]
    if len(ids)>=10: exams.append(dict(id=f'M{i:02d}',g='mock',t=f'Mock Exam {i} (đề gốc)'+('' if len(ids)==50 else f' – {len(ids)} câu đã dịch'),qs=ids,min=round(len(ids)*2.4)))
rnd=random.Random(42)
pool={d:[q['id'] for q in Q if not q['dup'] and q['d']==d] for d in '12345'}
for d in pool: rnd.shuffle(pool[d])
quota={'1':13,'2':11,'3':11,'4':10,'5':5}
k=0
while all(len(pool[d])>=quota[d] for d in quota):
    k+=1;ids=[]
    for d in quota: ids+=[pool[d].pop() for _ in range(quota[d])]
    exams.append(dict(id=f'G{k:02d}',g='guide',t=f'Đề Exam Guide {k:02d} (trộn theo tỷ trọng)',qs=ids,min=120))
for e in exams: e['ready']=sum(1 for x in e['qs'] if 'vi' in byid[x])
from pipeline.focus import focus
data=dict(built=datetime.datetime.now().isoformat(timespec='minutes'),questions=Q,exams=exams,focus=focus(Q),
          topics=json.load(open(f'{R}/pipeline/topics.json')))
js=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
html=open(f'{R}/src/index.template.html').read()
html=html.replace('/*CSS*/',open(f'{R}/src/app.css').read()).replace('/*DATA*/','window.PCSE='+js+';').replace('/*JS*/',open(f'{R}/src/app.js').read())
open(f'{R}/index.html','w').write(html)
print('questions',len(Q),'with vi',sum('vi' in q for q in Q),'exams',len(exams),'size MB',round(len(html)/1e6,1))
