"""Validate data/vi/<id>.json files. Usage: validate_vi.py <batch-name | id ...> | --all"""
import json,os,sys,re
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(H)
TOPICS=set(json.load(open(f'{H}/topics.json')))
SUBS={'1.1','1.2','1.3','1.4','1.5','2.1','2.2','2.3','3.1','3.2','3.3','4.1','4.2','5.1'}
KINDS={'actor','service','resource','control','decision','threat','result'}
bank={q['id']:q for q in json.load(open(f'{R}/data/bank_en.json'))}
def check(qid):
    p=f'{R}/data/vi/{qid}.json';E=[]
    if not os.path.exists(p): return ['missing file']
    try: d=json.load(open(p,encoding='utf-8'))
    except Exception as e: return [f'invalid JSON: {e}']
    q=bank[qid]
    def s(v,name,minlen=15):
        if not isinstance(v,str) or len(v.strip())<minlen: E.append(f'{name}: missing/too short')
        elif re.search(r'\bTBD\b|lorem|\.\.\.\s*$|^\s*\.\.\.',v): E.append(f'{name}: placeholder')
    if d.get('id')!=qid: E.append('id mismatch')
    if d.get('subdomain') not in SUBS: E.append('subdomain invalid')
    if d.get('topic') not in TOPICS: E.append(f"topic not in topics.json: {d.get('topic')}")
    if d.get('difficulty') not in ('easy','medium','hard','expert'): E.append('difficulty invalid')
    s(d.get('questionTranslationVi'),'questionTranslationVi',40)
    a=d.get('questionAnalysisVi') or {}
    s(a.get('problem'),'analysis.problem');s(a.get('testedKnowledge'),'analysis.testedKnowledge')
    if not isinstance(a.get('constraints'),list) or not a['constraints']: E.append('analysis.constraints empty')
    kw=d.get('keywords') or []
    if not (2<=len(kw)<=8): E.append('keywords count')
    for k in kw:
        if not isinstance(k,dict) or k.get('term','').lower() not in q['question'].lower(): E.append(f"keyword term not in question: {k.get('term') if isinstance(k,dict) else k}")
    oe=d.get('optionExplanationsVi') or {}
    letters=[chr(65+i) for i in range(len(q['options']))]
    if sorted(oe.keys())!=letters: E.append(f'optionExplanationsVi keys {sorted(oe.keys())} != {letters}')
    for L in letters:
        o=oe.get(L) or {}
        if o.get('isCorrect') is not (L in q['correctAnswers']): E.append(f'{L}.isCorrect mismatch with key {q["correctAnswers"]}')
        s(o.get('explanation'),f'{L}.explanation',40);s(o.get('whenToUse'),f'{L}.whenToUse',20)
    ck=d.get('coreKnowledgeVi')
    if not isinstance(ck,list) or len(ck)<2: E.append('coreKnowledgeVi needs >=2 bullets')
    if not isinstance(d.get('confusingServicesVi'),list) or not d['confusingServicesVi']: E.append('confusingServicesVi empty')
    t=d.get('examTipVi') or {}
    s(t.get('recognize'),'examTipVi.recognize')
    if not t.get('eliminationKeywords'): E.append('examTipVi.eliminationKeywords empty')
    if not t.get('traps'): E.append('examTipVi.traps empty')
    f=d.get('flowDiagram') or {}
    ns=f.get('nodes') or [];ids={n.get('id') for n in ns}
    if not (3<=len(ns)<=9): E.append('flowDiagram nodes count')
    for n in ns:
        if n.get('kind') not in KINDS: E.append(f"node kind invalid {n.get('kind')}")
        if not n.get('label'): E.append('node label empty')
    for e in f.get('edges') or []:
        if e.get('from') not in ids or e.get('to') not in ids: E.append(f'edge refs unknown node {e}')
    if not f.get('edges'): E.append('flowDiagram edges empty')
    refs=d.get('references') or []
    if not refs: E.append('references empty')
    for r in refs:
        if not re.match(r'^https://(cloud\.google\.com|docs\.cloud\.google\.com|support\.google\.com|developers\.google\.com|workspace\.google\.com|services\.google\.com)/',r.get('url','')): E.append(f"reference url not official: {r.get('url')}")
    c=d.get('answerCheck') or {}
    if c.get('verificationStatus') not in ('verified','needs-review','outdated'): E.append('answerCheck.verificationStatus invalid')
    if c.get('verificationStatus')!='verified' and len(c.get('noteVi') or '')<15: E.append('answerCheck.noteVi required when not verified')
    return E
args=sys.argv[1:]
if args==['--all']: ids=list(bank)
elif len(args)==1 and os.path.exists(f'{H}/batches/{args[0]}.json'): ids=[q['id'] for q in json.load(open(f'{H}/batches/{args[0]}.json'))]
else: ids=args
bad=0;ok=0
for i in ids:
    e=check(i)
    if e: bad+=1; print(i,'; '.join(e)) if args!=['--all'] or e!=['missing file'] else None
    else: ok+=1
print('OK' if not bad else f'{bad} problem file(s), {ok} ok')
