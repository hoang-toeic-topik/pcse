"""Split the bank into agent batches. Duplicates (jaccard>=0.9) are skipped: they reuse the original's explanation."""
import json,os
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(H)
bank=json.load(open(f'{R}/data/bank_en.json'))
dups={b for a,b,j in json.load(open(f'{R}/data/duplicates.json')) if j>=0.9}
os.makedirs(f'{H}/batches',exist_ok=True)
def slim(q):
    return {k:q[k] for k in ('id','domain','subdomain','sourceTopic','difficulty','question','correctAnswers','selectionCount','sourceExplanation')} | {'options':{chr(65+i):o for i,o in enumerate(q['options'])}}
def write(name,qs):
    json.dump([slim(q) for q in qs],open(f'{H}/batches/{name}.json','w'),indent=1,ensure_ascii=False)
todo=[q for q in bank if q['id'] not in dups]
m01=[q for q in todo if q['id'].startswith('M01-')]
for i in range(5): write(f'p1-{i+1:02d}',m01[i*10:(i+1)*10])
rest_mock=[q for q in todo if q['origin']=='mock10' and not q['id'].startswith('M01-')]
n=0
for i in range(0,len(rest_mock),25): n+=1; write(f'p2-{n:02d}',rest_mock[i:i+25])
other=[q for q in todo if q['origin']!='mock10']
k=0
for i in range(0,len(other),25): k+=1; write(f'p3-{k:03d}',other[i:i+25])
print('p1',len(m01),'p2',len(rest_mock),n,'batches','p3',len(other),k,'batches','dups skipped',len(dups))
