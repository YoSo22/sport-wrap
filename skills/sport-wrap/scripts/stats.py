"""Summarize one canonical local activity ledger. Distances are in metres."""
import argparse, json, datetime as dt
from collections import Counter
from decimal import Decimal
from pathlib import Path

def summarize(rows,year,until):
    cutoff=dt.date.fromisoformat(until)
    if cutoff.year!=year: raise ValueError('Cutoff must be in the requested year')
    unique={}
    for r in rows:
        day=dt.date.fromisoformat(r['date'])
        if day.year!=year or day>cutoff: continue
        key=r['id']
        if not key or not r['sport']: raise ValueError('Missing id or sport')
        if key in unique and r!=unique[key]: raise ValueError('Conflicting versions of one id')
        unique[key]=r
    days=set()
    run=Decimal(0)
    missing=0
    clubs=Counter()
    gear={}
    by_sport=Counter()
    longest=None
    for r in unique.values():
        day=dt.date.fromisoformat(r['date'])
        days.add(day)
        by_sport[r['sport']]+=1
        for item in set(r.get('gear',[])):
            gear[item]=min(gear.get(item,day),day)
        if r['sport']!='run': continue
        clubs.update(set(r.get('clubs',[])))
        if r.get('meters') is None:
            missing+=1
            continue
        distance=Decimal(str(r['meters']))
        if not distance.is_finite() or distance<0: raise ValueError('Invalid distance')
        run+=distance
        if longest is None or distance>longest[0]: longest=(distance,r['id'])
    best=current=0
    previous=end=None
    for day in sorted(days):
        current=current+1 if previous and (day-previous).days==1 else 1
        if current>best: best,end=current,day
        previous=day
    return dict(year=year,until=cutoff.strftime('%m-%d'),activities=len(unique),
                days=[d.strftime('%m-%d') for d in sorted(days)],sports=by_sport,
                run_km_known=str(run/1000),missing_run_distances=missing,
                longest_known_run_id=longest[1] if longest else None,
                streak_days=best,streak_end=str(end) if end else None,
                clubs=dict(clubs.most_common()),gear_first_seen_in_period={k:str(v) for k,v in gear.items()})

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('ledger',type=Path)
    p.add_argument('until',type=dt.date.fromisoformat)
    a=p.parse_args()
    print(json.dumps(summarize(json.loads(a.ledger.read_text(encoding='utf-8-sig')),a.until.year,a.until.isoformat()),ensure_ascii=False,indent=2))
