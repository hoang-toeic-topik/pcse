"""Build the canonical English bank (data/bank_en.json) from the three raw sources.
Question/option text is kept verbatim (only whitespace trimmed; letter prefixes 'A. ' removed from options)."""
import json,re,os
from collections import Counter
H=os.path.dirname(os.path.abspath(__file__))
SUB={'d11':'1.1','d12':'1.2','d13':'1.3','d14':'1.4','d15':'1.5','d21':'2.1','d22':'2.2','d23':'2.3','d31':'3.1','d32':'3.2','d33':'3.3','d41':'4.1','d42':'4.2','d51':'5.1','d52':'5.1','d53':'5.1','d54':'5.1','d55':'5.1','d56':'5.1'}
SRCSUB={'d11':'Cloud Identity','d12':'Service Accounts','d13':'Authentication','d14':'Authorization','d15':'Resource Hierarchy','d21':'Perimeter Security','d22':'Boundary Segmentation','d23':'Private Connectivity','d31':'DLP & Data Access','d32':'Encryption','d33':'AI Security','d41':'Infrastructure Security Automation','d42':'Logging & Detection','d51':'Shared Responsibility','d52':'Assured Workloads','d53':'Access Transparency','d54':'Key Access Justifications / EKM','d55':'Data Residency','d56':'Control Mapping'}
CAT={'IAM':'1','NETWORK':'2','DATA':'3','OPS':'4','COMPLIANCE':'5'}
L='ABCDEF'
out=[]
def strip_letter(o,i):
    return re.sub(r'^\s*'+L[i]+r'[\.\)]\s*','',o).strip()
for q in json.load(open(f'{H}/raw_mock10.json')):
    out.append(dict(id=f"M{q['exam']:02d}-Q{q['num']:02d}",origin='mock10',sourceExam=q['exam'],sourceNum=q['num'],
        domain=CAT[q['cat']],subdomain=None,sourceTopic=None,difficulty=q['difficulty'],question=q['text'].strip(),
        options=[o.strip() for o in q['options']],correctAnswers=q['correct'],selectionCount=q['choose'],
        sourceExplanation=q['expl'],source='Cloud-Study-PCSE/docs/mock-exams/PCSE_MockExams_10.docx'))
for q in json.load(open(f'{H}/raw_bank.json')):
    opts=[strip_letter(o,i) for i,o in enumerate(q['options'])]
    a=q['answer'].strip()
    if len(a)==1: corr=[a]
    else:
        m=re.match(r'^([A-D])[\.\)]',a); corr=[m.group(1)]
    expl=q['justification']+('\n\nElimination: '+q['elimination'] if q.get('elimination') else '')
    out.append(dict(id=f"S{q['section']}-{q['num']:03d}",origin='bank',sourceExam=None,sourceNum=q['num'],
        domain=SUB[q['domain']][0],subdomain=SUB[q['domain']],sourceTopic=q.get('topic') or SRCSUB[q['domain']],difficulty=q['difficulty'],
        question=q['text'].strip(),options=opts,correctAnswers=corr,selectionCount=1,sourceExplanation=expl,objective=q.get('objective'),
        source=f"Cloud-Study-PCSE/docs/question-bank/PCSE_Section{q['section']}_MasterGuide_500Q.html"))
DH={'1':'1','2':'2','3':'3','4':'4','5':None,'6':None}
for q in json.load(open(f'{H}/raw_mockup5.json')):
    m=re.match(r'Domain (\d)',q['domainHdr'] or '');d=DH.get(m.group(1)) if m else None
    stem=q['stem'];m2=re.search(r'(?<=[a-z0-9\)\.])(?=(You |Your |A |An |The |In |Which |What |How |Developers |Bob |Analysts |Users |Engineers |Security |Several |Data |After |During |Every |Some |Each |When |Two |Our |Customers |Management |Employees )\S)',stem)
    title=None
    if m2 and m2.start()<80: title=stem[:m2.start()].strip(); stem=stem[m2.start():]
    out.append(dict(id=f"X{q['exam']}-Q{q['num']:02d}",origin='mockup5',sourceExam=q['exam'],sourceNum=q['num'],
        domain=d,subdomain=None,sourceTopic=title,difficulty='medium',question=stem.strip(),options=q['options'],correctAnswers=q['answer'],
        selectionCount=len(q['answer']),sourceExplanation=(q['answerHead'] or '')+'\n'+q['expl'],source='Cloud-Study-PCSE/docs/mock-exams/PCSE Mock-Up Exams.docx'))
# ---- near-duplicate detection
def toks(s): return set(re.findall(r'[a-z0-9]+',s.lower()))
T=[toks(q['question']+' '+' '.join(q['options'])) for q in out]
dups=[]
for i in range(len(out)):
    for j in range(i+1,len(out)):
        a,b=T[i],T[j]
        if abs(len(a)-len(b))>0.3*max(len(a),len(b)): continue
        jac=len(a&b)/len(a|b)
        if jac>=0.8: dups.append((out[i]['id'],out[j]['id'],round(jac,3)))
print('near-dup pairs',len(dups)); print(dups[:30])
json.dump(dups,open(f'{H}/../data/duplicates.json','w'),indent=1)
dupset={b for a,b,_ in dups}
for q in out: q['duplicateOf']=next((a for a,b,_ in dups if b==q['id']),None)
print(Counter(q['origin'] for q in out), 'unique',sum(1 for q in out if not q['duplicateOf']))
print(Counter(q['domain'] for q in out))
json.dump(out,open(f'{H}/../data/bank_en.json','w'),indent=1,ensure_ascii=False)
