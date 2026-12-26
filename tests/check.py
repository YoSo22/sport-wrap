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
    def test_dates(self):
        spec=dict(year=2025,style='solid',days=['02-29'],cards=[dict(mode=8,left='дней')])
        with self.assertRaises(ValueError): prepare(spec)
        spec['year']=2024
        self.assertEqual(prepare(spec)['cards'][0]['value'],'1')
if __name__=='__main__': unittest.main()
