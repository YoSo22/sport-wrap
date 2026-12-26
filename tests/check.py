import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'skills/sport-wrap/scripts'))
from stats import summarize
from build import prepare

class Wrap(unittest.TestCase):
    def test_calendar(self):
        a=dict(id='a',sport='run',date='2024-02-28',meters=1001.1,clubs=['A','A'])
        rows=[a,a,dict(a,id='b',sport='bike'),dict(a,id='c',date='2024-02-29'),
              dict(a,id='d',date='2024-03-01'),dict(a,id='e',meters=None)]
        result=summarize(rows,2024,'2024-02-29')
        self.assertEqual((result['activities'],result['streak_days'],result['run_km_known']),(4,2,'2.0022'))
        self.assertEqual(result['clubs'],{'A':3})
        self.assertEqual(result['missing_run_distances'],1)
        with self.assertRaises(ValueError): summarize([a,dict(a,meters=7)],2024,'2024-12-31')
    def test_multisport(self):
        rows=[dict(id=str(j),sport=s,date='2024-01-02',**item) for j,(s,item) in enumerate([
            ('swim',dict(lengths=20,meters=500)),('strength',dict(load_kg=30,sets=3)),
            ('strength',dict(load_kg=45)),('yoga',dict(seconds=2400)),('dance',dict(clubs=['A']))])]
        r=summarize(rows,2024,'2024-12-31')
        self.assertNotIn('run_km_known',r)
        self.assertEqual(len(r['days']),1)
        self.assertEqual(r['monthly_sessions'][0],5)
        strength=r['profiles']['strength']['metrics']
        self.assertEqual(strength['sets']['missing'],1)
        self.assertNotIn('known_sum',strength['load_kg'])
        self.assertEqual(strength['load_kg']['maximum'],'45')
        self.assertEqual(r['profiles']['dance']['clubs']['A'],1)
        self.assertEqual(r['profiles']['swim']['metrics']['lengths']['known_sum'],'20')
    def test_series(self):
        spec=dict(year=2025,style='track',cards=[dict(mode=13,left='Тренировки',value='5',series=[1]*10)])
        with self.assertRaises(ValueError): prepare(spec)
        spec['cards'][0].update(mode=14,series=[])
        with self.assertRaises(ValueError): prepare(spec)
    def test_dates(self):
        spec=dict(year=2025,style='solid',days=['02-29'],cards=[dict(mode=8,left='дней')])
        with self.assertRaises(ValueError): prepare(spec)
        spec['year']=2024
        self.assertEqual(prepare(spec)['cards'][0]['value'],'1')
if __name__=='__main__': unittest.main()
