// Coordinates are illustration-space, not historical survey data.
const marks={
 1:[30,40,'西门宅',16,18],2:[19,33,'花家小宅',9,11],3:[70,51,'狮子街宅',16,14],4:[31,58,'乔家旧宅',14,10],
 5:[19,71,'武家楼',9,11],6:[10,75,'王婆茶坊',7,10],7:[89,46,'韩宅',8,11],8:[79,20,'周守备府',15,14],
 9:[20,64,'五里原祖茔',26,25],10:[75,68,'永福寺',26,25],11:[90,61,'王鸾酒楼',8,11],12:[18,21,'杨宅',20,14],
 13:[26,18,'招宣府',12,12],14:[40,73,'陈宅',9,10],15:[50,19,'清河县衙',16,18],16:[61,31,'提刑院',10,10],
 17:[84,29,'东郊 · 玉皇庙',19,14],18:[74,69,'丽春院',12,10],19:[84,77,'爱月轩',10,10],20:[54,71,'常宅',8,12],
 21:[12,49,'张宅',7,12],22:[48,37,'县前客店',9,10],23:[89,34,'乐三家',8,11],24:[70,38,'乔皇亲园',11,10],
 25:[46,23,'杏花村酒楼',16,12]
}
const tours=[['帘下到酒楼',[5,6,11,15]],['西门家业',[1,4,3]],['清明出南门 · 89至90回',[1,9,10,25]],['春梅旧游 · 89与96回串游',[8,10,1]],['沿街看灯',[6,1,3,18]]]
const hubs={
 A:[8,61],B:[16,61],C:[24,63],D:[33,62],E:[43,63],F:[45,53],G:[47,44],H:[45,34],I:[50,32],J:[58,33],K:[60,43],L:[60,57],N:[60,61],O:[51,62],Q:[70,58],R:[80,58],S:[83,55],U:[87,55],V:[93,55],W:[92,42],X:[89,31],Y:[79,30],Z:[70,31],
 a:[12,80],b:[24,79],c:[34,79],d:[46,81],e:[52,81],f:[60,80],g:[69,81],h:[77,82],i:[88,81],j:[94,75],k:[44,73],l:[59,71],m:[42,53],n:[32,52],o:[21,53],p:[15,53],q:[14,39],r:[18,28],s:[26,27],u:[36,30],v:[41,39],w:[72,43],x:[79,44],y:[92,64],z:[48,90],t:[96,55],Z1:[96,40],
 A1:[51,7],B1:[48,20],C1:[44,32],D1:[38,34],E1:[28,34],F1:[12,32],G1:[36,41],H1:[29,48],I1:[26,52],J1:[38,87],K1:[22,89],L1:[47,79],M1:[54,70],N1:[58,57],O1:[56,45],P1:[49,37],Q1:[63,48],R1:[76,43],S1:[84,40],T1:[68,89],U1:[55,87],V1:[49,22],W1:[36,81],X1:[35,54],Y1:[40,71]
}
const gates={1:'n',2:'q',3:'Q',4:'D',5:'b',6:'a',7:'V',8:'Y',9:'K1',10:'T1',11:'y',12:'F1',13:'s',14:'k',15:'I',16:'J',17:'S1',18:'g',19:'i',20:'e',21:'p',22:'G',23:'W',24:'w',25:'V1'}
const roads=['ABCDEFGHIJKL','DE','EONL','LQRSUVWX','YZJ','Kwx','xS','wZ','abcdefghi','jyV','Vt','Cb','aB','Dc','Ekd','de','Ol','Nlf','nDC','Fmnop','pB','pqrsuHG','vmu','vG','zde','dO','Rgh','uI','gN'].map(s=>s.split('')).concat(['A1 B1 V1 C1 D1 E1 F1','D1 G1 H1 I1','C1 P1 O1 N1 M1 L1 W1 J1 K1','O1 Q1 R1 S1','L1 U1 T1','M1 Y1 W1'].map(s=>s.split(' ')),[['z','A1'],['t','Z1'],['Z1','S1']])
const graph={}
for(const a of Object.keys(hubs))graph[a]={}
for(const line of roads)for(let i=1;i<line.length;i++){
 let a=line[i-1],b=line[i];if(!graph[a]||!graph[b])continue
 let w=a.length!==b.length?8:Math.hypot((hubs[a][0]-hubs[b][0])*1.5,hubs[a][1]-hubs[b][1])
 graph[a][b]=graph[b][a]=w
}
function path(start,end){
 const east=(+start===17||+end===17);let a=gates[start],b=gates[end],rest=new Set(Object.keys(graph)),d={[a]:0},prev={}
 while(rest.size){
 let cur=[...rest].sort((i,j)=>(d[i]??Infinity)-(d[j]??Infinity))[0];rest.delete(cur)
 if(cur==b)break
 for(let [v,w] of Object.entries(graph[cur]))if((cur.length===v.length||((cur==='t'||v==='t')===east))&&(d[v]??Infinity)>d[cur]+w){d[v]=d[cur]+w;prev[v]=cur}
 }
 if(d[b]==null)return []
 let out=[b];while(out[0]!=a)out.unshift(prev[out[0]])
 return out
}
function itinerary(stops){
 let points=[],tags=[]
 stops.forEach((p,i)=>{
 if(i===0){points.push(gates[p]);tags.push(0);return}
 let seg=path(stops[i-1],p)
 points.push(...seg.slice(1));tags.push(points.length-1)
 })
 return {stops,points,tags,at:0,seg:0,dist:0}
}
function startWalk(stops){
 if(stops[0]==stops[1]){document.getElementById('routewarn').textContent='请选两个不同的地点';return}
 if(modal.open)modal.close()
 tour=itinerary(stops);zone=mapOf(stops[0]);P=0;zoom=1;play=true
 history.pushState({},'',url());render()
}
function chooseRoute(a=1,b=3){
 let options=i=>seq(25,k=>k===7&&T<39?'':'<option '+(k==i?'selected':'')+' value="'+k+'">'+where(k)+'</option>')
 openBox('<div class="reader"><div class="kicker">循街入巷</div><h2>清河漫游</h2><p>城内去玉皇庙经东门，往五里原和永福寺经南门。城郊分区绘制，线路只示走向。游线可跨回串游。</p><label>从<select id="from">'+options(a)+'</select></label> <label>到<select id="to">'+options(b)+'</select></label><p id="routewarn"></p>'+btn("startWalk([+document.querySelector('#from').value,+document.querySelector('#to').value])",'沿街寻路','primary')+'<h3>选一条游线</h3>'+tours.map(([n,l],i)=>'<button class="tour" onclick="startWalk(tours['+i+'][1])"><b>'+n+'</b><small>'+l.map(k=>marks[k][2]).join(' → ')+'</small></button>').join('')+'</div>')
}
function layer(){
 if(!tour)return ''
 let d='',seen=false
 for(let n of tour.points){
 if((n.length-1)!=zone){seen=false;continue}
 let [x,y]=hubs[n];d+=(seen?'L':'M')+x*15+' '+y*10;seen=true
 }
 return '<svg class="way" viewBox="0 0 1500 1000"><path d="'+d+'" fill="none" stroke="#fff1bf" stroke-width="10"/><path d="'+d+'" fill="none" stroke="#a7351d" stroke-width="6" stroke-dasharray="14 5"/><g id="walker"><circle r="18" fill="#fff4cb" stroke="#99291f" stroke-width="5"/><circle r="10" fill="#ad3922"/></g></svg>'
}
function tick(now){
 if(!tour||P||view!='map')return
 let a=tour.points[tour.seg],b=tour.points[tour.seg+1]||a
 let [x,y]=hubs[a],[u,v]=hubs[b],length=Math.hypot(1.5*(u-x),v-y)||.1
 let travel=(a.length===b.length?length:3),elapsed=Math.min(100,(now-previous)||0);previous=now
 if(play&&!modal.open)tour.dist+=elapsed*.011*pace
 let t=Math.min(tour.dist/travel,1)
 if(a.length!=b.length)t=0
 let person=$('#walker')
 if(person&&play){
 let box=$('.mapview')
 if(box.scrollWidth>box.clientWidth)box.scrollLeft=(x+(u-x)*t)/100*box.scrollWidth-box.clientWidth/2
 if(box.scrollHeight>box.clientHeight)box.scrollTop=(y+(v-y)*t)/100*box.scrollHeight-box.clientHeight/2
 }
 if(person)person.setAttribute('transform','translate('+(x+(u-x)*t)*15+' '+(y+(v-y)*t)*10+')')
 if(play&&tour.dist>=travel){
 tour.dist=0;tour.seg++
 zone=b.length-1
 if(tour.seg>=tour.tags[tour.at+1]){tour.at++;play=false;render();return}
 if(a.length!=b.length){render();return}
 }
 if(play)frameId=requestAnimationFrame(tick)
}
function stopTour(){play=false;tour=null;render()}
function walking(){
 let end=tour.at==tour.stops.length-1,id=tour.stops[tour.at],dest=tour.stops[tour.at+1]
 return '<div class="walking"><b>'+(play?'前往 '+where(dest):'第 '+(tour.at+1)+' 站 · '+where(id))+'</b><span>'+(end?'已抵达':btn('play=!play; render()',play?'暂停':'继续走'))+btn("pace=pace==1?2:1;render()",pace+'倍')+(!play?btn('visitStop('+id+')','进院'):'')+btn('stopTour()','结束')+'</span></div>'
}
function visitStop(id){location.hash=url(T,id,mapOf(id))}
function patch(i,k,x,y,w,h){
 return '<span class="patch" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%">'+art(k)+'</span>'
}
function changes(){
 let s='',t=T
 if(zone==1)return patch(9,(t<35?'s6_6':t<48?'ex4_5':ch()==65?'s7_3':'ex1_8'),0,45,39,42)+patch(10,t<89?'ex4_6':'ex2_0',56,48,39,40)
 if(t<20||t>=62.8&&t<68||t>=79.5&&t<81||t>=96||ch()==91)s+=patch(1,t<16.2?'up1_7':t<19?(stage(1,t)[0]||'ex4_1'):ch()==19?'houseYuan19':t<63.5?'r4_1':t<67?'ex3_7':t<68?'r4_6':t<80?'r4_7':t<81?'r4_8':t<96?'up1_8':t>=100.3&&t<100.5?'houseYuan100':'ex3_8',17,27,25,25)
 if(t>=14&&t<19)s+=patch(2,stage(2)[0],12,26,13,14)
 if(t<33.5||t>=81)s+=patch(3,t>=81?'s3_1':t>=18.5&&t<19.2?'ex4_2':t>=17.5&&t<18.5?'s2_0':'ex1_2',61,42,19,16)
 if([15,42,79].includes(ch()))s+='<span class="lantern" aria-hidden="true"></span>'
 if(t<60.5||t>=81)s+=patch(4,t<58.5?'ex1_3':stage(4)[0],21,51,18,13)
 if(t>=59.3)s+=patch(20,t>=61?'ex4_7':'ex3_1',49,65,10,12)
 if(t>=92)s+=patch(14,'up1_6',34,67,12,11)
 if(ch()==6||ch()==8||ch()==9||ch()==87)s+=patch(5,ch()<=8?'s4_1':stage(5)[0],13,65,12,13)
 if(t>=86)s+=patch(6,'suppplan_0',5,69,10,12)
 if(t>=39)s+=patch(7,t>=81?'s5_7':t>=48?'suppplan_1':'ex1_6',83,40,11,12)
 return s
}
function gateLabels(){
 return labels?(zone===0?'<span class="mapGate east">东门</span><span class="mapGate south">南门</span>':'<span class="mapGate eastSub">接东门</span><span class="mapGate southSub">接南门</span>'):''
}
function mapView(){
 let controls=btn('labels=!labels;render()',labels?'隐去地名':'显示地名')+btn('magnify(-1)','−')+btn('magnify(1)','＋')+btn('magnify(0)','复位')
 let a=Object.keys(marks).map(Number).filter(i=>mapOf(i)==zone&&(i!==7||T>=39))
 if(zone==2)return '<div class="grid away">'+seq(5,k=>{let i=25+k;return '<a href="'+url(T,i,2)+'">'+(stage(i)[0]?art(stage(i)[0]):'<span>看建筑关系</span>')+'<h3>'+where(i)+'</h3><small>'+D.builds[i-1][1]+'</small></a>'})+'</div>'
 let b=a.map(i=>{
 let [x,y,l,w,h]=marks[i],lit=byStory(ch()).some(e=>e[1]==i)||D.times.some(e=>timeFor(e[0])==T&&e[1].includes(i))
 if(i==2&&T>=16.2)l='花宅旧址'
 if(i==4&&T>=60.5&&T<81)l='缎铺'
 if(i==3&&T>=18.5&&T<19.2)l='蒋氏药铺'
 if(i==3&&T>=33.5&&T<81)l=T<78?'绒线铺':'绒线、绸绢两铺'
 if(i==6&&T>=86)l='王婆磨房'
 if(i==20&&T>=61)l='杂货铺'
 if(i==4&&T>=81)l='对门旧宅'
 if(i==7&&T>=81)l='韩宅 · 留守'
 return '<a class="pin '+(lit?'on':'')+'" data-place="'+i+'" href="'+url(T,i)+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%" title="'+esc(where(i)+' · '+stage(i)[1])+'"><span>'+l+(byStory(ch()).some(e=>e[1]===i)?' · '+byStory(ch()).filter(e=>e[1]===i).length:'')+'</span></a>'
 }).join('')
 return '<div class="chart"><div class="mapview"><div class="field '+(labels?'':'hide')+'"><img draggable="false" class="base" src="art/'+(zone?'suburb':'map')+'.webp" alt="清河城与郊野位置推绘">'+changes()+b+gateLabels()+layer()+'</div></div>'+
 (tour?walking():'')+'<div class="tools"><span>朱签为本回相关地点 · 拖动画面</span><div>'+controls+'</div></div></div>'
}
function magnify(i){
 let sc=$('.mapview'),el=$('.field');if(!sc)return
 let a=(sc.scrollLeft+sc.clientWidth/2)/el.offsetWidth,b=(sc.scrollTop+sc.clientHeight/2)/el.offsetHeight
 zoom=i?Math.min(3,Math.max(1,zoom+i*.5)):1
 el.style.width=zoom*100+'%';sc.scrollLeft=a*el.offsetWidth-sc.clientWidth/2;sc.scrollTop=b*el.offsetHeight-sc.clientHeight/2
}
function attachMap(){
 let e=$('.mapview');if(!e)return
 let start,drag=false
 if(zoom>1){let z=zoom;zoom=1;magnify((z-1)*2)}
 e.onpointerdown=ev=>{if(ev.pointerType!='mouse')return;drag=false;start=[ev.clientX,ev.clientY,e.scrollLeft,e.scrollTop];ev.preventDefault()}
 e.onpointermove=ev=>{if(!start||ev.buttons!=1)return;let dx=ev.clientX-start[0],dy=ev.clientY-start[1];if(Math.abs(dx)+Math.abs(dy)>5){drag=true;e.setPointerCapture(ev.pointerId);e.scrollLeft=start[2]-dx;e.scrollTop=start[3]-dy}}
 e.onpointerup=()=>start=null
 e.addEventListener('click',ev=>{if(drag){ev.preventDefault();ev.stopPropagation();drag=false}},true)
 let focus=marks[tour?.stops[tour.at]||ep()[1]],pos=focus&&mapOf(tour?.stops[tour.at]||ep()[1])==zone?focus:[50,50]
 if(e.scrollWidth>e.clientWidth)e.scrollLeft=e.scrollWidth*pos[0]/100-e.clientWidth/2
 if(tour){previous=performance.now();tick(previous)}
}
