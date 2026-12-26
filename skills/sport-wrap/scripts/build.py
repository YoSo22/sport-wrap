"""Build an offline editable wrap and optionally render a print pack and silent film."""
import argparse, base64, datetime as dt, json, subprocess, zipfile, re
from pathlib import Path
A = Path(__file__).resolve().parents[1] / 'assets'
PALETTE = ['323e65 fff1cb fff1cb','f6f4eb 191d21 bffa59','263450 d8ff93 c1fc80',
           'f7f5ec 191e29 191e29','35486d fff1cb e8ff97','f5f2eb 171926 292242',
           '182e41 d3ff8f d3ff8f','f2f0e8 151d20 364232','323e65 fff1cb fff1cb']
def prepare(data):
    style=data['style']
    themes={'solid':['161616 f6f2e7 ff532a','f6f2e7 161616 cc3210'],
            'aurora':['191341 ffeee6 ffaf96','eee5ff 24174d c53a49'],
            'track':['092737 eaffc5 1d907e','ecf3dc 092737 8fcdb8'],
            'tide':['142654 fff3d8 ff9c71','f7ede2 142654 b83d2d'],'print':PALETTE}
    palette=themes[style]
    year = data['year']
    date = lambda md: dt.date.fromisoformat(f'{year}-{md}')
    end = date(data.setdefault('until','12-31'))
    days = set(data.setdefault('days',[]))
    if any(date(day)>end for day in days): raise ValueError('Day after cutoff')
    cards=data['cards']
    if not 1<=len(cards)<=9: raise ValueError('Use 1–9 cards')
    for i,c in enumerate(cards):
        mode=c['mode']
        if type(mode) is not int or mode not in range(15): raise ValueError('Unknown mode')
        if mode in (13,14):
            import math
            seq=c.get('series',[])
            if not isinstance(seq,list) or not all(type(v) in (float,int) and math.isfinite(v) for v in seq):
                raise ValueError('Series requires finite measurements')
            if mode==13 and (len(seq)!=12 or min(seq)<0 or any(seq[int(end.month):])):
                raise ValueError('Supply twelve nonnegative months through cutoff')
            if mode==14 and not 2<=len(seq)<=2000: raise ValueError('Need 2–2000 ordered samples')
        if mode==8: c['value']=str(len(days))
        if not c['left'].strip() or not c['value'].strip(): raise ValueError('Missing title or value')
        if mode in [6,7]:
            pts=c['track']
            if len(pts)<2 or any(not(0<=x<=(365 if mode==6 else 810) and 0<=y<=980) for x,y in pts):
                raise ValueError('Supply normalized route coordinates')
            if mode==7 and not re.fullmatch(r'\d+([.,]\d{1,2})?',c['value']): raise ValueError('Distance must be numeric')
        for k,v in zip(('bg','ink','pop'),palette[i%len(palette)].split()):
            c.setdefault(k,'#'+v)
        for k in ['right','extra','clubs']: c.setdefault(k,'')
        if len((c['right']+'\n'+c['extra']).strip().splitlines())>3: raise ValueError('Max three caption lines')
        if len(c['clubs'].splitlines())>8: raise ValueError('Max eight supporting clubs')
        c.update(ratio=1920)
        for k,v in dict(grain=97,size=100,face=1 if style=='track' or (style!='solid' and mode in [0,1,4,5]) else 4).items(): c.setdefault(k,v)
    return data

def build(data,out):
    html=(A/'layout.html').read_text(encoding='utf8')
    css=''
    for font in ['Onest','Unbounded']:
        encoded=base64.b64encode((A/(font+'.ttf')).read_bytes()).decode()
        css+='@font-face{font-family:'+font+';font-weight:100 900;src:url(data:font/ttf;base64,'+encoded+')}'
        css+='/*'+(A/(font.lower()+'-OFL.txt')).read_text(encoding='utf8')+'*/'
    html=html.replace('/*fonts*/',css).replace('/*renderer*/',(A/'render.js').read_text(encoding='utf8'))
    html=html.replace('/*payload*/',json.dumps(data,ensure_ascii=False,allow_nan=False).replace('<',r'\u003c'))
    file=out/'editor.html'
    file.write_text(html,encoding='utf8')
    return file

def export(file,out,n,film):
    from playwright.sync_api import sync_playwright
    from PIL import Image
    import io
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        page=browser.new_page()
        page.on('pageerror',lambda e: print(e))
        page.goto(file.resolve().as_uri())
        page.evaluate('ready')
        cols=min(n,3)
        grid=Image.new('RGB',(366*cols,646*((n+cols-1)//cols)),'#191821')
        with zipfile.ZipFile(out/'posters.zip','w') as archive:
            for i in range(n):
                b=base64.b64decode(page.evaluate('i=>still(i)',i))
                im=Image.open(io.BytesIO(b))
                assert im.size==(1080,1920)
                archive.writestr(f'{i+1:02}.png',b)
                grid.paste(im.resize((360,640),Image.Resampling.LANCZOS),(366*(i%cols)+3,646*(i//cols)+3))
        grid.save(out/'preview.png')
        if film:
            cmd='ffmpeg -v error -n -f image2pipe -framerate 30 -vcodec mjpeg -i pipe:0 -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -preset veryfast -crf 16 -movflags +faststart -an'.split()
            with subprocess.Popen(cmd+[str(out/'silent.mp4')],stdin=subprocess.PIPE) as proc:
                for f in range(52*n+8):
                    proc.stdin.write(base64.b64decode(page.evaluate('f=>draw(f)',f)))
            if proc.returncode: raise RuntimeError('FFmpeg export failed')
        browser.close()

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('spec',type=Path)
    p.add_argument('out',type=Path)
    p.add_argument('--export',choices=['html','png','video'],default='html')
    p.add_argument('--dry',action='store_true',help='Add short dry effects to the MP4')
    args=p.parse_args()
    if args.dry and args.export!='video': p.error('--dry requires --export video')
    data=prepare(json.loads(args.spec.read_text(encoding='utf-8-sig')))
    args.out.mkdir(parents=True,exist_ok=False)
    file=build(data,args.out)
    if args.export!='html': export(file,args.out,len(data['cards']),args.export=='video')

    if args.dry:
        seconds=(52*len(data['cards'])+8)/30
        subprocess.run(['ffmpeg','-v','error','-n','-i',str(args.out/'silent.mp4'),
                        '-i',str(A/'dry.flac'),'-t',str(seconds),'-af',f'afade=t=out:st={seconds-.15}:d=0.15',
                        '-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',str(args.out/'wrap.mp4')],check=True)
