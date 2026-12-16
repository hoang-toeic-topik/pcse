"""Selected scenario questions, grouped by exam objective."""
import random
import re
from collections import Counter

SECTIONS = {
    '1.1': ('M02-Q12 S1-010', 'GCDS|Cloud Identity|Workforce Identity|super admin|SSO'),
    '1.2': ('M08-Q07 M03-Q09 M02-Q09', 'impersonat|service account key|Workload Identity|short-lived'),
    '1.3': ('M05-Q03 M06-Q01', '2SV|SAML|OAuth|session|MFA|two.step|password'),
    '1.4': ('M05-Q04 M01-Q05 M08-Q12 M02-Q02', 'IAM Condition|deny polic|least privilege|Privileged Access|Policy Intelligence'),
    '1.5': ('M02-Q07 M06-Q02', 'organization policy|org policy|folder|inherit|constraint'),
    '2.1': ('M07-Q18 M07-Q41 M02-Q21 M03-Q47', 'firewall|Cloud Armor|Secure Web Proxy|Cloud DNS|NGFW'),
    '2.2': ('M04-Q48 M01-Q27 M04-Q47 M04-Q17', 'Shared VPC|VPC Service Controls|perimeter|peering|isolation'),
    '2.3': ('M09-Q24 M03-Q46 M02-Q19', 'Private Google Access|Private Service Connect|Interconnect|VPN|Cloud NAT'),
    '3.1': ('M08-Q28 M04-Q25 M07-Q31 M09-Q30', 'DLP|Sensitive Data Protection|Secret Manager|masking|de.identif|BigQuery'),
    '3.2': ('M05-Q30 M09-Q33 M04-Q44 M07-Q27', 'CMEK|KMS|HSM|Confidential|rotation|TLS'),
    '3.3': ('M01-Q30 M06-Q30 M02-Q26', 'Vertex AI|prompt|Model Armor|training|inference'),
    '4.1': ('M02-Q34 M08-Q15 M04-Q36 M06-Q49', 'Binary Authorization|Artifact Registry|Terraform|CI/CD|vulnerabilit|GKE'),
    '4.2': ('M04-Q39 M03-Q31 M05-Q49 M02-Q32 M03-Q34', 'audit log|sink|Security Command Center|SCC|Flow Logs|Cloud Logging'),
    '5.1': ('M02-Q40 M01-Q41 M03-Q41 M04-Q40 M03-Q43 M04-Q43', 'Access Transparency|Access Approval|Assured Workloads|compliance|residency|regulat'),
}


def focus(questions):
    by_id = {q['id']: q for q in questions}
    test, drills = [], {}
    for section, (ids, pattern) in SECTIONS.items():
        chosen = ids.split()
        for key in chosen:
            q = by_id[key]
            assert q['sd'] == section and q['vi']['answerCheck']['verificationStatus'] == 'verified', key
        test.extend(chosen)
        pool = [q for q in questions if q['sd'] == section and not q['dup'] and q['id'] not in chosen]
        counts = Counter(by_id[key]['tp'] for key in chosen)

        def score(q):
            status = q['vi']['answerCheck']['verificationStatus']
            matches = set(re.findall(pattern, q['q'], re.I))
            return (status == 'verified', status != 'outdated',
                    3 * min(len(matches), 2) + (120 <= len(q['q']) <= 650)
                    + (q['df'] in ('medium', 'hard')) - 2 * counts[q['tp']])

        while pool and len(chosen) < 20:
            q = max(pool, key=score)
            pool.remove(q)
            chosen.append(q['id'])
            counts[q['tp']] += 1
        drills[section] = chosen
    assert len(set(test)) == len(test) == 50
    random.Random(2026).shuffle(test)
    return dict(test=test, drills=drills)
