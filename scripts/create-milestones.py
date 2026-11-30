#!/usr/bin/env python3
"""Preview or explicitly apply milestone setup using authenticated GitHub CLI."""
import argparse,json,subprocess,pathlib
p=argparse.ArgumentParser();p.add_argument('--apply',action='store_true');args=p.parse_args()
repo='jmmana/warui'
plan=json.loads((pathlib.Path(__file__).resolve().parents[1]/'docs/planning/milestone-plan.json').read_text())
def api(path,*opts):
    return subprocess.check_output(['gh','api',path,*opts],text=True)
existing=json.loads(api(f'repos/{repo}/milestones?state=all&per_page=100','--paginate','--slurp'))
existing={x['title']:x for page in existing for x in page}
for m in plan['milestones']:
    title=m['title']
    item=existing.get(title)
    print(('EXISTS' if item else 'CREATE'),title, 'issues:',m['issues'],flush=True)
    if not args.apply: continue
    if not item:
        item=json.loads(api(f'repos/{repo}/milestones','--method','POST','-f',f'title={title}','-f','description=WarUI roadmap milestone; no committed due date.'))
    for issue in m['issues']:
        current=json.loads(api(f'repos/{repo}/issues/{issue}'))
        if current.get('milestone') and current['milestone']['number'] != item['number']:
            print(f'SKIP #{issue}: already assigned to another milestone',flush=True);continue
        if not current.get('milestone'):
            api(f'repos/{repo}/issues/{issue}','--method','PATCH','-F',f'milestone={item["number"]}')
print('Applied' if args.apply else 'Preview only')
