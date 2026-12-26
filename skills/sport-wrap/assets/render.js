const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))
const papers=new Map()
function paper(ctx,p,w,h,t){
 const id=cards.indexOf(p),key=[data.style,id,p.bg,p.grain,p.pop].join(),light=id%2===1
 if(data.style==="solid"){ctx.fillStyle=p.bg;ctx.fillRect(0,0,w,h);return}
 let sheet=papers.get(key)
 if(!sheet){
 const can=document.createElement('canvas'),W=can.width=1200,H=can.height=2040,c=can.getContext('2d')
 let seed=873+id*173,rand=()=>((seed=(Math.imul(seed,1664525)+1013903653)>>>0)/4294967296)
 c.fillStyle=p.bg;c.fillRect(0,0,W,H)
 function bloom(x,y,rx,ry,col){
 c.save();c.translate(x,y);c.scale(rx,ry);let f=c.createRadialGradient(0,0,0,0,0,1)
 f.addColorStop(0,col);f.addColorStop(.33,col+'db');f.addColorStop(1,col+'00');c.fillStyle=f;c.fillRect(-1,-1,2,2);c.restore()}
 function brush(path,colors,size,angle){
 c.save();c.translate(600,1020);c.rotate(angle);c.translate(-600,-1020)
 const curve=new Path2D(path)
 for(let i=0;i<920;i++){
 let k=rand()-.5;c.save();c.translate((rand()-.5)*size*.45+k*size*.4,k*size+(rand()-.5)*100);c.rotate((rand()-.5)*.069)
 c.globalAlpha=.045+rand()*.18;c.strokeStyle=colors[Math.floor(Math.max(0,Math.min(.99,.5+k+(rand()-.5)*.49))*colors.length)]
 c.lineWidth=.4+Math.pow(rand(),4)*9;c.stroke(curve);c.restore()
 }c.restore()}
 if(data.style==='tide'){
   const palette=light?['#c4cdfb','#9bb9ee','#699deb','#e5b3cd','#fba880']:['#1b3286','#5751ad','#935288','#eb736c','#fa9955']
   const flip=[0,1,4,7].includes(id)?1:-1
   c.save();c.translate(600,970);c.rotate(flip*(.43+.06*id))
   for(let j=0;j<320;j++){
    const u=rand(),x=(rand()-.5)*2500,y=(u-.5)*1280+190*Math.sin(x/475+id*.82)
    c.globalAlpha=.25
    bloom(x,y,230+rand()*710,28+rand()**2*207,palette[Math.floor(u*4.99)])
   }
   c.restore()
   bloom(600,1520,1000,430,p.bg)
   bloom(570,332,1050,375,p.bg)
   if(!light)bloom(600,936,810,620,'#283683')
 }else if(data.style==='aurora'){
   bloom(100,650,1040,850,light?'#ffc69f':'#7542f0')
   bloom(1100,1140,980,810,light?'#baa8ff':'#e04e60')
   bloom(530,1150,600,530,light?'#ffd3c1':'#8033eb')
   bloom(600,1500,1050,480,p.bg)
 }else if(data.style==='track'){
   c.save();c.translate(650,1050);c.rotate(-.63);c.strokeStyle=p.pop;c.globalAlpha=.72
   for(let i=0;i<9;i++){
     c.lineWidth=i===3?48:6;c.beginPath();c.roundRect(-1300-i*54,-400-i*54,2400+i*108,810+i*108,365+i*54);c.stroke()
   }
   c.restore()
 }else if(light){
 let palette=id===3?['#a3a6e2','#5867bb','#a6c0dc','#eda4b7']:['#bde849','#93d538','#23ad69','#89d647','#bedf4e']
 brush(id===5?'M-500 1600 Q180 580 990 750 T1700 -300':'M-360 160 Q1790 300 815 665 C-550 1110 -230 1260 840 1120 S520 1360 410 2420',palette,id===7?325:365,[-.3,.24,0,-.52,0,.37,0,.96][id])
 if(id===5)brush('M-300 1700 Q500 1160 1700 1100',['#fea5ae','#ea91b5','#b1ade2'],188,.1)
 }else if(id===4){
 for(let x of [0,1200])for(let y of [0,2040])bloom(x,y,880,1180,id?'#192d57':'#203985')
 bloom(580,995,880,940,id?'#627bd3':'#d69bb7')
 bloom(520,1010,530,520,id?'#213f3a':'#77984f')
 }else{
 const colors=(id===8||id===0)?['#4d52a7','#a18bbd','#e87f98','#f9b685','#82954c','#444e37','#2a293c']:['#212949','#455aa0','#182939','#688586','#949e50','#295751','#13233b']
 for(let i=0;i<830;i++){
 let y=rand()*2450-150,x=rand()*1800-300
 let q=Math.min(.99,Math.max(0,y/2100+(rand()-.5)*.22))
 c.save();c.translate(x,y);c.rotate((id===8||id===0)?-.29:-.11)
 c.globalAlpha=.45; bloom(0,0,180+rand()*790,8+rand()**2*142,colors[Math.floor(q*colors.length)]);c.restore()
 }
 }
 if(data.style==="print"&&(id===2||id===6||id===8||id===0)){
 bloom(390,1450,1240,435,'#141d34')
 bloom(825,1150,940,920,(id===8||id===0)?'#85435e':'#192e48')
}
if(data.style==="print"&&id===0)bloom(214,920,450,567,'#a85970')
if(data.style==="print"&&id===7)bloom(620,1010,690,760,'#e1f3a5')
const im=c.getImageData(0,0,W,H),d=im.data
 for(let j=0;j<d.length;j+=4){
 let v=(rand()+rand()-1)*(light?45:68)*p.grain/100
 for(let k=0;k<3;k++)d[j+k]+=v+(rand()-.5)*12
 }
 c.putImageData(im,0,0);sheet=can;if(papers.size>=10)papers.delete(papers.keys().next().value);papers.set(key,sheet)
 }
 ctx.save();ctx.scale(w/1080,h/1920)
 ctx.drawImage(sheet,-60+Math.round(30*Math.sin(t*1.6+id)),-60+Math.round(17*Math.cos(t*2+id)))
 ctx.restore()
}
function marks(c,id,I,t){
 c.save();c.strokeStyle=c.fillStyle=I;c.lineJoin=c.lineCap='round'
 function star(x,y,r){
 c.save();c.translate(x,y);c.scale(r,r*1.48);c.beginPath();c.moveTo(0,-1)
 for(let i=0;i<4;i++){c.quadraticCurveTo(.04,-.04,1,0);c.rotate(Math.PI/2)}c.fill();c.restore()}
 function daisy(x,y,r){
 c.save();c.translate(x,y);c.rotate(-.43+t*.19);c.scale(r,r);c.lineWidth=.038
 c.beginPath()
 for(let i=0;i<=420;i++){let a=i*Math.PI/210,b=.6+.38*Math.tanh(1.7*Math.cos(a*5))+.034*Math.sin(13*a+.3)+.014*Math.cos(a*19)
 c.lineTo(b*Math.cos(a),b*Math.sin(a))}
 c.closePath();c.stroke();c.beginPath();c.ellipse(0,0,.18,.09,.26,0,7);c.stroke();c.restore()}

 if(id===0){daisy(380,1049,74);daisy(903,1715,129)}
 if(id===8)daisy(903,1715,129)
 const positions=[
 [[423,537,27],[171,1667,45]],
 [[811,1674,54],[884,1621,17]],
 [[233,1697,39]],
 [[766,507,34],[819,472,15]],
 [[685,1682,48],[622,1717,16]],
 [[232,535,42],[300,483,16]],
 [[874,1626,37]],
 [[349,1688,41],[406,1643,14]],
 [[119,1735,43],[212,1687,18]]]
 for(const point of positions[id]||[])star(...point)
 c.restore()
}
const clamp=x=>Math.min(1,Math.max(0,x)),soft=x=>(x=clamp(x),x*x*(3-2*x)),pop=x=>1-Math.pow(1-clamp(x),3)
function render(target,p,time,scale=1){
 const t=time,enter=pop(t/.66),out=soft((t-1.58)/.42),pulse=Math.sin(t*Math.PI/2)

 const can=document.createElement('canvas'),wide=+p.ratio===1080,tall=+p.ratio===1920
 const width=wide?1920:1080,height=+p.ratio,zoom=scale
 if(wide)scale*=1.24
 
 const W=1080,H=1350,B=H-140,k=p.size/100,V=p.value||' ',m=+p.mode,F=fonts[p.face],I=p.ink,A=p.pop,G=p.bg
  const club=!!p.clubs.trim(),aw=tall?(club?822:m>=6?945:1000):club?(wide?830:890):m>=6?(wide?620:tall?1016:870):wide?(m===0?820:1260):1060, ah=tall?(club?505:m===6?796:812):club?(wide?425:tall?562:473):m>=6?(wide?612:tall?950:850):tall?932:wide?612:844
 const y=tall?(club?461:480):club?(wide?167:tall?422:177):tall?(m>=6?438:433):wide?202:206
 
 const sx=aw/W,sy=ah/B,left=(width-aw)/2
 can.width=width*zoom;can.height=height*zoom
 const c=can.getContext('2d',{willReadFrequently:true});c.scale(zoom,zoom);c.translate(left,y);c.scale(sx,sy)
 
 function grad(x,y,u,v,...stops){let g=c.createLinearGradient(x,y,u,v);stops.forEach(([n,z])=>g.addColorStop(n,z));return g}
 function type(t,x,y,w,h,paint,face=F,outline=0){
  if(!t.trim())return
  c.save();c.font=(data.style==='solid'?'680': '900')+' 350px '+face+', Onest';c.letterSpacing=(face==='RubikMonoOne'?-22:face==='Onest'?-15:-6)+'px'
  let a=c.measureText(t),width=a.actualBoundingBoxLeft+a.actualBoundingBoxRight,height=a.actualBoundingBoxAscent+a.actualBoundingBoxDescent
  c.translate(x+w/2,y+h/2);c.scale(w/width,h/height);c.translate((a.actualBoundingBoxLeft-a.actualBoundingBoxRight)/2,(a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2)
  if(outline){c.strokeStyle=paint;c.lineWidth=outline;c.strokeText(t,0,0)}else{c.fillStyle=paint;c.fillText(t,0,0)}c.restore()
 }
 c.save();c.translate(540,B/2);c.scale(k,k);c.translate(-540,-B/2)
 if(m===9){
  // The strokes follow a moving waterline.
  const wave=(x,j)=>684+j*37+44*Math.sin(x*.012+t*3-j*.14)+19*Math.sin(x*.006-t*3)
  const number=()=>type(V,70,130+100*(1-enter),940,495,I)
  c.save();c.beginPath();c.moveTo(-100,0);c.lineTo(1200,0)
  for(let x=1200;x>=-100;x-=4)c.lineTo(x,wave(x,0))
  c.closePath();c.clip();number();c.restore()
  for(let j=0;j<12;j++){
   c.beginPath()
   for(let x=-100;x<1200;x+=4)c.lineTo(x,wave(x,j))
   c.lineWidth=19-j*1.35;c.globalAlpha=(1-j/13)*pop((t-j*.025)/.6);c.strokeStyle=A;c.stroke()

  }
  c.globalAlpha=1
 }else if(m===10){
  // Barbell plates slide onto the bar.
  const lift=65*Math.cos(t*3)*Math.exp(-1.6*t)
  c.save();c.translate(540,600+lift);c.rotate(-.18+.055*Math.sin(t*4))
  c.fillStyle=A;c.fillRect(-770,-30,510,60);c.fillRect(260,-30,510,60)
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1)
   for(let j=0;j<3;j++){
    const h=[850,647,430][j],offset=640*(1-pop((t-.085*j)/.7))
    c.fillStyle=j===1?A:I;c.beginPath();c.roundRect(303+j*93+offset,-h/2,80,h,32);c.fill()
   }
   c.restore()
  }
  c.restore()
  type(V,284,308+lift,512,486,I)
 }else if(m===11){
  // Breathing rosette.
  c.save();c.translate(540,607);c.rotate(t*.14)
  for(let j=0;j<20;j++){
   let f=pop((t-j*.022)/.78)
   c.rotate(Math.PI/10);c.beginPath()
   c.ellipse(0,-328*f,150*f,(202+32*Math.sin(t*3))*f,0,0,Math.PI*2)
   c.lineWidth=7;c.strokeStyle=j%2?I:A;c.globalAlpha=.76;c.stroke()
  }
  c.restore();type(V,246,427,588,351,I)
 }else if(m===12){
  // Ball seams bend around the face.
  c.save();c.translate(540,595+320*(1-enter));c.scale(1,1.22)
  c.rotate(-.6+1.6*(1-enter)+.22*Math.sin(t*3))
  c.beginPath();c.arc(0,0,417,0,Math.PI*2);c.fillStyle=A;c.fill();c.clip()
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);c.beginPath();c.moveTo(420,-490)
    c.bezierCurveTo(395,-182,18,-238,94,0);c.bezierCurveTo(151,192,402,137,436,487)
    c.lineWidth=29;c.strokeStyle=G;c.stroke();c.restore()
  }
  c.restore();type(V,201,356+210*(1-enter),678,478,I)
 }else if(m===13){
  // Twelve columns show real values. Unobserved months stay empty.
  const max=Math.max(1,...p.series)
  for(let j=0;j<12;j++){
   const v=p.series[j],x=58+81*j
   let h=555*v/max*pop((t-j*.045)/.73)
   c.fillStyle=v===max?A:I;c.beginPath();c.roundRect(x,1040-h,69,h,22);c.fill()
   c.font='700 48px Onest';c.textAlign='center';c.fillStyle=I;c.fillText('ЯФМАМИИАСОНД'[j],x+34,1116)
  }
  type(V,184,61,712,355,I)
 }else if(m===14){
  // Trace the recorded elevation curve.
  const low=Math.min(...p.series),span=Math.max(1,Math.max(...p.series)-low)
  type(V,72,81,936,444,I)
  for(let j=10;j>=0;j--){
   c.beginPath()
   const n=Math.floor((p.series.length-1)*pop((t-j*.024)/1.08))
   for(let i=0;i<=n;i++)c.lineTo(49+982*i/(p.series.length-1),919-310*(p.series[i]-low)/span+j*24)
   c.lineJoin=c.lineCap='round';c.lineWidth=j?6:15;c.strokeStyle=j?I:A;c.globalAlpha=1-j*.081;c.stroke()
  }
 }else if(m===0){

  let split=1-pop((t-.05)/.7)
  c.translate(540,0);c.scale(1-.32*split,1);c.translate(-540,-split*74)
  let j=V.indexOf(':'),a=j>0?V.slice(0,j):V.slice(0,Math.ceil(V.length/2)),b=j>0?V.slice(j+1):V.slice(a.length)
  type(a,40,44,1000,B*.49-45,I)
  c.translate(0,split*148);type(b||a,40,B*.5,1000,B*.5-10,I)
 }else if(m===1){
  c.translate(540,B*.5);c.rotate(-.29+(1-enter)*.35);c.translate(0,-(1-enter)*310);c.transform(1,0,-.17,1,0,0)
  for(let n=10;n>=1;n--)type(V,-471+n*7*pop(t/.9),-B*.38+n*B*.038*pop(t/.9)*(1+.18*Math.sin(t*5)),942,B*.53,grad(-480,0,480,0,[0,A+'00'],[.6,A],[1,I]),F,2.4)
  type(V,-471,-B*.38,942,B*.53,I)
 }else if(m===2){
  c.save();c.translate(540,B*.51);c.rotate(-.48-.65*(1-enter)-.11*Math.sin(3*t)-.55*out)
  for(let n=0;n<12;n++){c.beginPath();c.ellipse(0,0,638-n*26,B*(.39-n*.025),0,-1.85+t*2,-1.85+t*2+Math.PI*2*pop((t-n*.035)/.98));c.lineWidth=11-n*.68;c.globalAlpha=.67;c.strokeStyle=grad(-500,0,500,0,[0,A+'00'],[.42,A],[1,A+'00']);c.stroke()}c.restore()
  c.save();c.globalCompositeOperation='destination-in'
  c.fillStyle=grad(-200,0,W+200,0,[0,'transparent'],[.26,'white'],[.74,'white'],[1,'transparent'])
  c.fillRect(-W,-B,W*3,B*3);c.restore()
  let q=pop((t-.06)/.66)
  type(V,52+980*(1-q),B*.31,976,B*.4,I)
 }else if(m===3){
  for(let n=0;n<4;n++){let y=38+n*B*.236;c.globalAlpha=[.35,.67,1,1][n];let u=pop((t-n*.11)/.55);c.globalAlpha*=u
  type(V,52+(n%2?-1:1)*((1-u)*760+out*530+12*Math.sin(4*t+n)),y,976,B*.214,n===3?I:A);c.globalAlpha=1}
 }else if(m===4){
  let sweep=soft((t-.13)/1.17), cut=225*(sweep-1)+out*590
    type(V,V.length===1?153:45,V.length===1?B*.09:B*.25,V.length===1?774:990,V.length===1?B*.82:B*.5,I)
  c.save();c.beginPath();c.moveTo(-W,B*.66+cut);c.lineTo(2*W,B*.12+cut);c.lineTo(2*W,B*.26+cut);c.lineTo(-W,B*.80+cut);c.clip();c.fillStyle=I;c.fillRect(-W,-B,W*3,B*3);c.translate(135*Math.sin(Math.PI*sweep),0);type(V,V.length===1?153:45,V.length===1?B*.09:B*.25,V.length===1?774:990,V.length===1?B*.82:B*.5,A);c.restore()
 }else if(m===6||m===7){
  const run=m===6,points=p.track,path=new Path2D()
  let prev,head,tail=0,limit=Math.floor(points.length*clamp(.015+.985*soft(t/(run?1.38:1.55))))
  const factor=run?1.05:1.04
  for(const [x,y] of points){
   const u=(run?46:111)+x*factor,v=84+y*factor*1.04
   if(!prev||Math.hypot(x-prev[0],y-prev[1])>50)path.moveTo(u,v)
   else path.lineTo(u,v)
   prev=[x,y];head=[u,v];if(++tail>=limit)break
  }
  c.lineCap=c.lineJoin='round'
  
  c.globalAlpha=1;c.strokeStyle=I;c.lineWidth=run?18:16;c.stroke(path)
  if(head&&limit<points.length){
    c.fillStyle=A;c.beginPath();c.arc(...head,30,0,Math.PI*2);c.fill()
    c.fillStyle=I;c.beginPath();c.arc(...head,16,0,Math.PI*2);c.fill()
  }
  if(run){
   let chunks=V.split(':')
   if(chunks.length===2){
    type(chunks[0],470,132-100*(1-enter),566,449,A)
    let digit=Number(chunks[1])*soft(t/.68)
    type(String(Math.round(digit)).padStart(2,'0'),470,606+110*(1-enter),566,466,I)
   }else type(V,465,337,562,553,I)
  }else{
   type((Number(V.replace(',','.'))*pop((t-.04)/1.22)).toFixed(2).replace('.',','),80,480,594,254,I)
   type(p.unit||'км',85,765,173,88,A,'Onest')
  }
 }else if(m===8){
  const months=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек']
  const two=x=>String(x).padStart(2,'0')
  let marked=0
  for(let j=0;j<12;j++){
   let x=185+j%3*355,y=48+Math.floor(j/3)*302
   c.fillStyle=I;c.textAlign='center';c.font='850 46px Onest';c.fillText(months[j],x,y)
   let off=(new Date(data.year,j,1).getDay()+6)%7
   for(let t=1;t<=new Date(data.year,j+1,0).getDate();t++){
    let idx=off+t-1,day=two(j+1)+'-'+two(t),on=active.has(day)
    if(day>data.until)continue
    let u=x+(idx%7-3)*42,v=y+42+Math.floor(idx/7)*38
    c.beginPath();let dayNum=t,r=clamp((time-.04-(j*31+dayNum)*.0031)/.32);c.arc(u,v,on?8+8*r+9*Math.sin(r*Math.PI):9,0,Math.PI*2)
    c.fillStyle=on&&r>0?I:A;c.globalAlpha=on?.27+.73*r:.27;c.fill()
    c.globalAlpha=1;if(on)marked++
   }
  }
  if(marked!==active.size)throw Error('Проверка календаря')
 }else{
  for(let n=0;n<16;n++){c.save();c.beginPath();c.rect(-W,n*B/16,W*3,B/16+1);c.clip();type(V,83+Math.cos(n*.64-7*t)*(14+225*(1-enter)+36*Math.pow(Math.sin(Math.PI*t*2),8)*.55+out*185),V.length>4?265:44,914,V.length>4?B-530:B-80,grad(0,40,0,B,[0,I],[.48,A],[1,I]));c.restore()}
 }
 c.restore()


 if(m===1||m===0){
  c.save();c.globalCompositeOperation='destination-in'
  c.fillStyle=grad(0,-190,0,B+180,[0,'transparent'],[.14,'white'],[m===1?.71:.88,'white'],[1,'transparent'])
  c.fillRect(-W,-B,3*W,3*B);c.restore()
 }
 target.width=width*zoom;target.height=height*zoom
 const ctx=target.getContext('2d');ctx.scale(zoom,zoom)

 const id=cards.indexOf(p),tm=time
 paper(ctx,p,width,height,tm)
 if(tall&&(data.marks??data.style==="print"))marks(ctx,id,I,tm)
 ctx.drawImage(can,0,0,width,height)
 ctx.save()
 function text(t,base,weight,size){


 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=I
 const inset=wide?150:74,limit=tall&&weight!==820?(740):width-2*inset
 ctx.translate(width/2,base+(weight===820?15:0)*(1-pop(time/.34)))
 const heading=weight===820
 let px=heading?(tall?72:62):tall?size:48
 function font(){ctx.font=(heading?'750 ':'600 ')+px+'px Onest';ctx.letterSpacing=(-px*(heading?.042:.033))+'px'}
 font()
 let lines=[t]
 if(heading&&(p.titleLines||ctx.measureText(t).width>limit)){
  const breaks=p.titleLines?{[t]:p.titleLines}:{}
  const words=t.split(' ')
  lines=breaks[t]||lines
  if(lines.length===1&&words.length>1){
   let best=Infinity
   for(let i=1;i<words.length;i++){
    let pair=[words.slice(0,i).join(' '),words.slice(i).join(' ')]
    let score=Math.max(...pair.map(v=>ctx.measureText(v).width))
    if(score<best){best=score;lines=pair}
   }
  }
 }
 while(px>12&&lines.some(v=>ctx.measureText(v).width>limit)){px--;font()}
 lines.forEach((v,i)=>ctx.fillText(v,0,(i-lines.length+1)*px*1.03))
 ctx.restore()
 }
 text(m===8?V+' '+p.left:p.left,tall?(m===6?395:364):wide?138:135,820,67)
 if(club){
 const list=p.clubs.trim().split(/\n/).filter(Boolean).slice(0,10)
 const rowH=tall?75:wide?63:68, start=tall?1014:wide?659:760
 const colWidth=wide?608:tall?426:470
 ctx.fillStyle=I;ctx.textBaseline='middle'
 for(let i=0;i<list.length;i++){
  const match=list[i].trim().match(/^(.*?)\s+(\d+)$/)
  const name=match?match[1]:list[i],count=match?match[2]:''
  const x=width/2+(i%2===0?-colWidth:0)+25+(i%2===0?-1:1)*22*(1-pop((t-i*.045)/.52)),yy=start+Math.floor(i/2)*rowH
  let z=wide?48:tall?43:46
  do{ctx.font='700 '+z+'px Onest';ctx.letterSpacing=(-z*.04)+'px';z--}while(ctx.measureText(name).width>colWidth-123&&z>18)
  ctx.textAlign='left';ctx.fillText(name,x,yy,colWidth-115)
  ctx.textAlign='right';ctx.font='900 '+(wide?49:tall?42:46)+'px Unbounded';ctx.fillText(count,x+colWidth-50,yy,74)
 }
 if(!tall)text(p.right,tall?1470:wide?960:1140,620,wide?43:40)
 if(!tall)text(p.extra,tall?1530:wide?1015:1193,620,wide?43:40)
 }else if(!tall){
 let line=tall?1470:wide?895:1130
 text(p.right,line,650,wide?54:51)
 text(p.extra,line+(wide?66:65),650,wide?54:51)
 }

 if(tall){
 const rows=[p.right,p.extra].flatMap(v=>v.split('\n')).filter(Boolean)
 const first=rows.length===3?1342:1369
 let fontSize=45
 ctx.save()
 while(fontSize>20){
  ctx.font='600 '+fontSize+'px Onest';ctx.letterSpacing=(-fontSize*.033)+'px'
  if(rows.every((v,j)=>ctx.measureText(v).width<=(740)))break
  fontSize--
 }
 ctx.restore()
 rows.forEach((v,j)=>text(v,first+j*55,650,fontSize))
 }
 ctx.restore()
 target.setAttribute('aria-label',[V,p.left,p.clubs,p.right,p.extra].join(' · '))

}

const screen=document.createElement('canvas'),aLayer=document.createElement('canvas'),bLayer=document.createElement('canvas')
screen.width=1080;screen.height=1920
const cx=screen.getContext('2d',{alpha:false})
function reveal(i,q){
 const c=cx,w=1080,h=1920,k=soft(q)
 c.beginPath()
 if(i===0||i===6){
  const pitch=i===0? .1 : .16
  const n=i===0?1:6
  for(let j=0;j<n;j++){
   let mid=(j+.5)*h/n,half=k*(h/n*.52+pitch*w*.51)
   c.moveTo(-2,mid+pitch*540-half);c.lineTo(w+2,mid-pitch*540-half);c.lineTo(w+2,mid-pitch*540+half);c.lineTo(-2,mid+pitch*540+half);c.closePath()
  }
 }else if(i===1||i===2){
   c.ellipse(540,950,1700*k,1160*k,-.47,0,Math.PI*2)
 }else if(i===3||i===5){
  const n=i===3?4:16
  for(let j=0;j<n;j++){
   let v=soft((q-.23*(j%4)/3)/.77)
   c.rect(j%2?w-w*v:0,j*h/n,w*v,h/n+.6)
  }
 }else if(i===4){
  let y=2300*(1-k)-210;c.moveTo(0,h);c.lineTo(0,y)
  c.bezierCurveTo(470,y+490,560,y-475,w,y);c.lineTo(w,h);c.closePath()
 }else{
  for(let j=0;j<12;j++)for(let l=0;l<7;l++){
   let x=l*160+60,y=j*165+52,r=125*soft((q-.21*Math.hypot(x-540,y-960)/1110)/.79)
   c.moveTo(x+r,y);c.arc(x,y,r,0,Math.PI*2)
  }
 }
 c.clip()
}
function draw(f){
 const idx=Math.min(cards.length-1,Math.floor(f/52)),offset=f-idx*52
 if(idx>0&&offset<8){
   render(aLayer,cards[idx-1],(52+offset)/30)
   render(bLayer,cards[idx],offset/30)
   cx.drawImage(aLayer,0,0)
   cx.save();reveal(idx-1,(offset+.5)/8);cx.drawImage(bLayer,0,0);cx.restore()
 }else{render(aLayer,cards[idx],offset/30);cx.drawImage(aLayer,0,0)}
 return screen.toDataURL('image/jpeg',.965).split(',')[1]
}

