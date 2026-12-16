import re,json,html
L=[html.unescape(l) for l in open('PCSE_Mock-Up_Exams.docx.txt').read().split('\n')]
# split into exams
starts=[i for i,l in enumerate(L) if 'MOCK EXAM #' in l]+[len(L)]
out=[];report=[]
for ei in range(5):
    seg=L[starts[ei]:starts[ei+1]]
    k=[i for i,l in enumerate(seg) if l.upper().startswith('ANSWER KEY')][0]
    qpart=seg[:k];apart=seg[k+1:]
    # questions: join lines; a question starts on a non-Domain/non-instruction line; option lines starting with "A. " etc appended
    qs=[];domain=None
    for l in qpart[1:]:
        if l.startswith('Domain '): domain=l;continue
        if l in('Instructions',) or re.match(r'^(Time Limit|Passing Score|Mindset|Goal|Focus|Note)',l): continue
        if qs and (re.match(r'^[A-F][\.\)] ',l) or not re.search(r'D\.\s',qs[-1]['raw'])): qs[-1]['raw']+=' '+l; continue
        qs.append({'domainHdr':domain,'raw':l})
    for q in qs:
        if 'Vertex AI (Revised)' in q['raw']: q['raw']=q['raw'][q['raw'].index('Vertex AI (Revised)'):]
    qs=[q for q in qs if 'Self-Correction' not in q['raw']]
    # answers: lines beginning with letter "X (" or "X." etc
    ans=[];cur=None
    for l in apart:
        m=re.match(r'^(?:\d+\.\s*)?([A-F](?:\s*(?:,|and|&)\s*[A-F])*)\s*(\(|$|—|-|:)',l)
        if m and len(l)<140 and not l.startswith(('Why','Wrong')):
            cur={'ans':re.findall(r'[A-F]',m.group(1)),'head':l,'expl':[]};ans.append(cur)
        elif cur: cur['expl'].append(l)
    report.append((ei+1,len(qs),len(ans)))
    for j,q in enumerate(qs):
        raw=q['raw']
        pos=[];start=0
        for le in 'ABCDEF':
            m=re.compile(le+r'\.\s').search(raw,start) if le=='A' else re.compile(r'(?<=[a-z0-9\.\)"\'\]%>])'+le+r'\.\s|\s'+le+r'\.\s').search(raw,start)
            if not m: break
            pos.append((m.start(),m.end()));start=m.end()
        stem=raw[:pos[0][0]] if pos else raw
        seq=[raw[pos[k][1]:(pos[k+1][0] if k+1<len(pos) else len(raw))].strip() for k in range(len(pos))]
        a=ans[j] if j<len(ans) else None
        out.append({'exam':ei+1,'num':j+1,'domainHdr':q['domainHdr'],'stem':stem.strip(),'options':seq,'answer':a['ans'] if a else None,'answerHead':a['head'] if a else None,'expl':'\n'.join(a['expl']) if a else ''})
print(report)
bad=[(q['exam'],q['num'],len(q['options']),q['answer']) for q in out if len(q['options'])<4 or not q['answer'] or any(ord(x)-65>=len(q['options']) for x in q['answer'])]
print('bad',len(bad),bad[:30])
json.dump(out,open('raw_mockup5.json','w'),indent=1,ensure_ascii=False)
