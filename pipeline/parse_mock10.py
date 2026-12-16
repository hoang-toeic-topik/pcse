import re,json,html
lines=[html.unescape(l) for l in open('PCSE_MockExams_10.docx.txt').read().split('\n')]
exams=[];cur_exam=None;q=None;state=None
hdr=re.compile(r'^\s*Q(\d+)\s+(\w+)\s+\|\s+(\w+)(?:\s+\|\s+CHOOSE\s+(\d))?\s*$')
qs=[]
i=0
exam_no=0
for l in lines:
    m=re.match(r'^Exam (\d+) — 50 Questions$',l)
    if m: exam_no=int(m.group(1)); continue
    m=hdr.match(l)
    if m:
        if q: qs.append(q)
        q={'exam':exam_no,'num':int(m.group(1)),'cat':m.group(2),'difficulty':m.group(3).lower(),'choose':int(m.group(4) or 1),'text':[],'options':[],'correct':[],'expl':[]}
        state='text';continue
    if q is None: continue
    if re.match(r'^Questions \d+–\d+$',l) or re.match(r'^EXAM \d+$',l):
        if q: qs.append(q); q=None
        continue
    if state=='text':
        if l.strip() in 'ABCDEF' and len(l.strip())==1: state='optletter';letter=l.strip();continue
        q['text'].append(l)
    elif state=='optletter':
        t=l.strip();ok=t.startswith('✓')
        t=t.lstrip('✓').strip()
        q['options'].append(t)
        if ok:q['correct'].append(letter)
        state='opts'
    elif state=='opts':
        if l.strip() in 'ABCDEF' and len(l.strip())==1: state='optletter';letter=l.strip();continue
        if l.strip()=='Explanation': state='expl';continue
        q['options'][-1]+=' '+l.strip()
    elif state=='expl':
        q['expl'].append(l)
if q: qs.append(q)
# exam-level header text after last explanation might leak; trim trailing summary lines
for q in qs:
    q['text']='\n'.join(q['text']).strip()
    q['expl']='\n'.join(q['expl']).strip()
print(len(qs))
from collections import Counter
print(Counter(q['exam'] for q in qs))
print(Counter(q['cat'] for q in qs), Counter(q['choose'] for q in qs))
bad=[ (q['exam'],q['num'],len(q['options']),q['correct'],q['choose']) for q in qs if len(q['correct'])!=q['choose'] or len(q['options'])<4]
print('bad',bad[:20],len(bad))
print(Counter(len(q['options']) for q in qs))
# long expl check
print(max(len(q['expl']) for q in qs))
for q in qs:
    if len(q['expl'])>2500: print(q['exam'],q['num'],q['expl'][-300:])
json.dump(qs,open('raw_mock10.json','w'),indent=1,ensure_ascii=False)
