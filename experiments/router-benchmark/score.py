import json,sys
from pathlib import Path
root=Path(__file__).parent
answers_path=Path(sys.argv[2]) if len(sys.argv)>2 else root/"answers.json"
answers=json.loads(answers_path.read_text())
preds=json.loads(Path(sys.argv[1]).read_text())["predictions"]
seen={p["id"]:p["route"] for p in preds}
rows=[(k,v,seen.get(k),seen.get(k)==v) for k,v in answers.items()]
score=sum(r[3] for r in rows)
print(json.dumps({"correct":score,"total":len(rows),"accuracy":score/len(rows),"errors":[{"id":i,"expected":e,"predicted":p} for i,e,p,ok in rows if not ok]},indent=2))
