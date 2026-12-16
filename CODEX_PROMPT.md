You are working in the repo /home/hello/project/master/MLOPS/pcse (GitHub: hoang-toeic-topik/pcse, deployed by GitHub Pages from branch main, root, file index.html).

GOAL: write Vietnamese study explanations for PCSE exam questions that are not translated yet, then rebuild and deploy.

1. Read pipeline/AGENT_INSTRUCTIONS.md (the exact JSON schema + quality rules) and pipeline/topics.json. Follow them strictly.
2. Find work: `python3 pipeline/validate_vi.py --all | tail -1` shows how many are missing.
   Process batch files in this priority order, skipping ids whose data/vi/<id>.json already validates:
   a) pipeline/batches/f-01.json, f-02.json  (weak areas 1.1, 1.3, 1.5, 2.3, 3.3)
   b) pipeline/batches/p2-13.json … p2-18.json (rest of Mock Exams 8–10)
   c) pipeline/batches/p3-001.json … p3-106.json (question bank)
   Check one batch with: `python3 pipeline/validate_vi.py <batch-name>` (no .json extension).
3. For each question write exactly one file data/vi/<id>.json (UTF-8 JSON). Never change the English question/options or the answer key (correctAnswers); if you disagree with the key, set answerCheck.verificationStatus="needs-review" and explain in noteVi.
   Every field must be complete Vietnamese (product names stay English), no placeholders, flowDiagram 3–8 nodes, references only official Google Cloud URLs you are sure exist.
4. After every batch:
   - `python3 pipeline/validate_vi.py <batch>` must print OK (fix and re-run until it does)
   - `python3 build.py`   (only validated questions go into index.html; exams are built automatically)
   - `git add -A && git commit -m "VI explanations: <batch>" && git push origin main`
   GitHub Pages redeploys automatically within ~1 minute: https://hoang-toeic-topik.github.io/pcse/
5. Report after each batch: batch name, number written, needs-review / outdated ids. Continue to the next batch until done or stopped.
