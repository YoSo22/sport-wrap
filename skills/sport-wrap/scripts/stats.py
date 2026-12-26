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
    profiles={}
    gear={}
    by_sport=Counter()
    months=[0]*12
    fields=('meters','seconds','ascent_m','sets','reps','lengths','rounds','matches','load_kg')
    for r in unique.values():
        day=dt.date.fromisoformat(r['date'])
        days.add(day)
        months[day.month-1]+=1
        sport=r['sport']
        by_sport[sport]+=1
        info=profiles.setdefault(sport,dict(days=set(),months=[0]*12,clubs=Counter(),metrics={}))
        info['days'].add(day)
        info['months'][day.month-1]+=1
        info['clubs'].update(set(r.get('clubs',[])))
        for item in set(r.get('gear',[])):
            gear[item]=min(gear.get(item,day),day)
        for key in fields:
            if r.get(key) is None: continue
            v=Decimal(str(r[key]))
            if not v.is_finite() or v<0: raise ValueError(f'Invalid {key}')
            if key in ('sets','reps','lengths','rounds','matches') and v%1:
                raise ValueError('Count must be integral')
            metric=info['metrics'].setdefault(key,dict(observed=0,maximum=v,max_id=r['id']))
            metric['observed']+=1
            if key!='load_kg': metric['known_sum']=metric.get('known_sum',0)+v
            if v>metric['maximum']:
                metric.update(maximum=v,max_id=r['id'])
    for sport,info in profiles.items():
        info['days']=sorted(day.strftime('%m-%d') for day in info['days'])
        for metric in info['metrics'].values():
            metric['missing']=by_sport[sport]-metric['observed']
            for name in ['maximum','known_sum']:
                if name in metric: metric[name]=str(metric[name])
    best=current=0
    previous=end=None
    for day in sorted(days):
        current=current+1 if previous and (day-previous).days==1 else 1
        if current>best: best,end=current,day
        previous=day
    result=dict(year=year,until=cutoff.strftime('%m-%d'),activities=len(unique),
                days=[d.strftime('%m-%d') for d in sorted(days)],sports=by_sport,
                monthly_sessions=months,profiles=profiles,
                streak_days=best,streak_end=str(end) if end else None,
                gear_first_seen_in_period={k:str(v) for k,v in gear.items()})
    if 'run' in profiles:
        running=profiles['run']
        dist=running['metrics'].get('meters',{})
        result.update(run_km_known=str(Decimal(dist.get('known_sum',0))/1000),
                      missing_run_distances=dist.get('missing',by_sport['run']),
                      longest_known_run_id=dist.get('max_id'),
                      clubs=dict(running['clubs'].most_common()))
    return result

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('ledger',type=Path)
    p.add_argument('until',type=dt.date.fromisoformat)
    a=p.parse_args()
    print(json.dumps(summarize(json.loads(a.ledger.read_text(encoding='utf-8-sig')),a.until.year,a.until.isoformat()),ensure_ascii=False,indent=2))
