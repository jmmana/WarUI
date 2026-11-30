#!/usr/bin/env python3
"""Reconcile WarUI planning resources; no product code or architecture approval."""
import argparse
import json
import os
import pathlib
import subprocess
import time
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = "jmmana/warui"
PLAN = json.loads((ROOT / "docs/planning/milestone-plan.json").read_text())
TRACKS = {
    "core": ("Core State", "Define state, typed events, lifecycle, data ownership, edge cases and state transition tests."),
    "render": ("Render & A11y", "Specify rendering, design tokens, focus, keyboard, ARIA, responsive behavior and assistive technology tests."),
    "features": ("Functional Features", "Inventory capabilities against references, assign requirement IDs, define scenarios, validation, error cases and acceptance tests."),
    "adapters": ("Framework Adapters", "Specify and validate React, Angular, Blazor Server/WASM and JavaScript/TypeScript integration contracts and compatibility."),
    "docs": ("Tests & Interactive Documentation", "Define unit/browser/accessibility/performance tests, live feature demos, runnable framework examples, API reference, copy/reset and limitations.")
}
# Existing issues remain intact; use closely related work as canonical where possible.
GRID = {"core":45, "render":46, "features":48, "adapters":None, "docs":55}
def api(path, *args):
    cmd = ["gh", "api", path, *args]
    result = subprocess.run(cmd, text=True, capture_output=True)
    if result.returncode:
        raise RuntimeError(f"{path}: {result.stderr.strip()}")
    return json.loads(result.stdout) if result.stdout.strip() else None

def pages(path):
    return [item for page in api(path, "--paginate", "--slurp") for item in page]

def mutate(path, method, payload):
    # Never retry a POST blindly; rerun reconciliation after any uncertain outcome.
    result = subprocess.run(["gh","api",path,"--method",method,"--input","-"],
        input=json.dumps(payload),text=True,capture_output=True)
    if result.returncode:
        raise RuntimeError(f"{method} {path}: {result.stderr.strip()}")
    time.sleep(1.05)  # avoid rapid content-generating mutations
    return json.loads(result.stdout) if result.stdout.strip() else {}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--apply",action="store_true")
    parser.add_argument("--milestones-only",action="store_true")
    args=parser.parse_args()
    if os.getenv("GITHUB_REPOSITORY", REPO) != REPO:
        raise SystemExit("This bootstrap is restricted to "+REPO)
    components=PLAN["components"]
    assert len(components)==137 and len({c["id"] for c in components})==137
    assert len({c["name"] for c in components})==137
    assert [m["id"] for m in PLAN["milestones"]]==list(range(13))
    base=f"repos/{REPO}"
    issues={i["number"]:i for i in pages(base+"/issues?state=all&per_page=100") if "pull_request" not in i}
    milestones={m["title"]:m for m in pages(base+"/milestones?state=all&per_page=100")}
    labels={l["name"] for l in pages(base+"/labels?per_page=100")}
    stats=Counter()
    conflicts=[]
    link_failures=[]
    def note(message):
        print(message,flush=True)
    def label(name,color,description):
        if name in labels:return
        note("CREATE LABEL "+name)
        if args.apply:
            mutate(base+"/labels","POST",dict(name=name,color=color,description=description))
        labels.add(name)
        stats["labels_created" if args.apply else "labels_planned"]+=1
    def assign(issue, milestone, wanted=()):
        if not issue:return
        current=issue.get("milestone")
        payload={}
        if current and current["number"]!=milestone["number"] and current["title"] in PLAN.get("previous_milestone_titles", []):
            payload["milestone"]=milestone["number"]
        elif current and current["number"]!=milestone["number"]:
            conflicts.append(f"#{issue['number']} has milestone {current['title']}; expected {milestone['title']}")
        elif not current:
            payload["milestone"]=milestone["number"]
        have={l["name"] for l in issue.get("labels",[])}
        if not set(wanted).issubset(have):
            payload["labels"]=sorted(have|set(wanted))
        if payload:
            note(f"UPDATE #{issue['number']} {milestone['title']}")
            if args.apply:
                issues[issue["number"]]=mutate(base+f"/issues/{issue['number']}","PATCH",payload)
            stats["issues_updated" if args.apply else "updates_planned"]+=1
    def find(marker):
        matches=[i for i in issues.values() if marker in (i.get("body") or "")]
        if len(matches)>1:
            raise RuntimeError("Duplicate stable marker: "+marker)
        return matches[0] if matches else None
    def ensure(marker,title,body,milestone,wanted):
        found=find(marker)
        if found:
            assign(found,milestone,wanted)
            return found
        note("CREATE ISSUE "+title)
        stats["issues_created" if args.apply else "issues_planned"]+=1
        if not args.apply:return None
        found=mutate(base+"/issues","POST",dict(title=title,body=body+"\n\n"+marker,milestone=milestone["number"],labels=wanted))
        issues[found["number"]]=found
        return found
    def link(parent,child):
        if not parent or not child or not args.apply:return
        try:
            # API returns null or 404 when no parent exists.
            existing=subprocess.run(["gh","api",base+f"/issues/{child['number']}/parent"],capture_output=True,text=True)
            if existing.returncode==0:
                prev=json.loads(existing.stdout)
                if prev and prev["number"]==parent["number"]:return
                if prev:
                    conflicts.append(f"#{child['number']} already has parent #{prev['number']}")
                    return
            elif "404" not in existing.stderr:
                raise RuntimeError(existing.stderr.strip())
            mutate(base+f"/issues/{parent['number']}/sub_issues","POST",{"sub_issue_id":child["id"]})
            stats["sub_issues_linked"]+=1
        except RuntimeError as exc:
            link_failures.append(f"#{parent['number']} -> #{child['number']}: {exc}")
    for m in PLAN["milestones"]:
        title=m["title"]
        if title not in milestones:
            note("CREATE MILESTONE "+title)
            milestones[title]=mutate(base+"/milestones","POST",dict(title=title,description="WarUI planned roadmap milestone. No committed due date.")) if args.apply else dict(title=title,number=-(m["id"]+1))
            stats["milestones_created" if args.apply else "milestones_planned"]+=1
        for num in m["issues"]:
            if num not in issues:
                conflicts.append(f"Mapped issue #{num} not found")
                continue
            assign(issues[num],milestones[title])
    if not args.milestones_only:
        for name,color,description in [("type:epic","7057ff","Component epic"),("type:task","0366d6","Engineering work item"),("status:blocked","b60205","Production implementation blocked pending G4")]:
            label(name,color,description)
        for c in components:
            name,cid=c["name"],c["id"]
            m=milestones[PLAN["milestones"][c["milestone"]]["title"]]
            marker=f"<!-- warui:component-id:{cid} -->"
            parent=find(marker)
            old=c.get("existing_issue")
            if not parent and old:
                parent=issues.get(old)
                if not parent:raise RuntimeError(f"Expected epic #{old} not found for {name}")
                # Preserve its complete existing scope and title; append canonical ID once.
                if args.apply:
                    parent=mutate(base+f"/issues/{old}","PATCH",{"body":(parent.get("body") or "")+"\n\n"+marker+f"\nCanonical catalog: {cid} — {name}."})
                    issues[old]=parent
            if not parent and not old:
                parent=ensure(marker,f"[{cid}] {name}",f"## Objective\nDeliver {name} according to reviewed component requirements.\n\n## Workstreams\nCore State; Render & A11y; Functional Features; Framework Adapters; Tests & Interactive Documentation.\n\n## Gates\nDiscovery only until G4. All features free; no claims of implemented capabilities. See docs/planning/component-catalog.md and #41.",m,["type:epic","status:blocked"])
            assign(parent,m,["type:epic","status:blocked"])
            parent_ref=f"#{parent['number']}" if parent else cid
            for key,(title,scope) in TRACKS.items():
                childmarker=f"<!-- warui:track:{cid}:{key} -->"
                child=find(childmarker)
                # Retain existing specification issue as the functional workstream.
                reuse=GRID.get(key) if name=="WarGrid" else ((old+80 if 12<=old<=15 else old+40) if old and key=="features" else None)
                if not child and reuse:
                    child=issues.get(reuse)
                    if not child:raise RuntimeError(f"Expected issue #{reuse} missing")
                    if args.apply:
                        child=mutate(base+f"/issues/{reuse}","PATCH",{"body":(child.get("body") or "")+"\n\n"+childmarker+f"\nCanonical workstream: {cid} / {title}.\n{scope}"})
                        issues[reuse]=child
                if not child:
                    child=ensure(childmarker,f"[{cid}] {name} — {title}",f"Parent: {parent_ref}\n\n## Scope\n{scope}\n\n## Tasks\n- [ ] Refine requirements and document component-specific edge cases.\n- [ ] Identify dependencies, risks and relevant ADRs.\n- [ ] Define verifiable acceptance criteria and evidence.\n- [ ] Obtain maintainer review.\n- [ ] Implement and verify only after G4 approval.\n\n## Definition of Done\nApproved specification, evidence-backed design, tests and documentation appropriate to this workstream. No product code authorized by this issue.",m,["type:task","status:blocked"])
                assign(child,m,["type:task","status:blocked"])
                link(parent,child)
            if old and old!=11:
                delivery=issues.get(old+120 if 12<=old<=15 else old+80)
                if delivery:link(parent,delivery)
    summary={"mode":"apply" if args.apply else "preview","milestones":13,"canonical_components":137,"target_tracks":685,**stats,"conflicts":conflicts,"link_failures":link_failures}
    note(json.dumps(summary,indent=2))
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write("## WarUI reconciliation\n\n```json\n"+json.dumps(summary,indent=2)+"\n```\n")
    if conflicts or link_failures:raise SystemExit("Reconciliation requires review; see reported conflicts or link failures.")
if __name__=="__main__":main()
