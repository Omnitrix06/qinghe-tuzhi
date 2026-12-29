'use strict'
let D,M,zone=0,T=15,P=0,view='',zoom=1,labels=true,focusRoom='',tour=null,play=false,pace=1,walker,frameId,previous=0
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],page=$('#page'),modal=$('#dialog')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i+1)).join(''),ch=()=>Math.floor(T),where=i=>D.builds[i-1]?.[0]||'卷中别处',who=i=>D.people[i-1][0]
const mapOf=i=>[9,10,12,17,25].includes(+i)?1:i>=26?2:0
const url=(t=T,i=P,z=zone,r='')=>'#map/'+t+'/'+i+'/'+z+(r?'/'+r:'')
function art(k,cls='',caption=''){
 let f=M[k];if(!f)return '<span class="missing">此图待校</span>'
 let [name,w,h,x,y,a,b]=f
 return '<svg class="pic '+cls+'" viewBox="'+[x,y,a,b].join(' ')+'" role="img" aria-label="'+esc(caption||'图志插画')+'" preserveAspectRatio="xMidYMid meet"><image style="clip-path:inset('+y+'px '+(w-x-a)+'px '+(h-y-b)+'px '+x+'px)" href="art/'+name+'.webp" width="'+w+'" height="'+h+'"/></svg>'
}
const tag=(text,cl='')=>'<span class="tag '+cl+'">'+esc(text)+'</span>'
const link=(url,label,cl='')=>'<a href="'+url+'" class="'+cl+'">'+esc(label)+'</a>'
const btn=(fn,label,cl='')=>'<button type="button" onclick="'+fn+'" class="'+cl+'">'+esc(label)+'</button>'
const toPlace=(i,n=T,l=where(i))=>link(url(n,i,mapOf(i)),l,'chip')
const toCh=n=>link('#chapter/'+n,'第'+n+'回','chip')
const qlink=l=>link('#search/'+encodeURIComponent(l),l,'chip')
const source=n=>'<a class="source" href="'+D.chapters[n-1].a+'" target="_blank" rel="noopener">第'+n+'回原文 ↗</a>'
const ep=(n=ch())=>D.episodes[n-1]
function gallery(k,label,sub='',bar=''){
 return '<button class="plate" onclick="showArt(\''+k+'\')">'+art(k,'',label)+'<span><strong>'+esc(label)+'</strong><small>'+esc(sub)+'</small></span></button>'+bar
}
function openBox(s){modal.innerHTML='<div class="close">'+btn('modal.close()','关闭 ×')+'</div>'+s;modal.showModal();modal.scrollTop=0}
function showArt(k){
 let r=D.rooms.find(x=>x[4]==k),e=D.episodes.find(x=>x[3]==k),l=D.looks.find(x=>x[5]==k),x=D.ex.find(x=>x[3]==k)
 let n=r?r[1]:e?e[0]:l?l[1]:ch()
 let title=l?who(l[0])+' · '+l[3]:r?r[2]:e?e[2]:x?x[1]:k=='garden'?'西门宅 · 盛时院落总图':'清河图'
 let txt=l?l[6]+'　'+l[4]:r?r[3]:e?D.chapters[n-1].title:x?x[2]:'位置、尺度及未载明的细节依叙事推绘。'
 let b=r?r[0]:e?e[1]:l?l[2]:x?x[0]:0
 let links=l?link('#person/'+l[0],'该人物全部衣装','chip'):''
 openBox('<div class="light">'+art(k,'',title)+'<h2>'+esc(title)+'</h2><p>'+esc(txt)+'</p><div class="row">'+(b?toPlace(b,n):'')+links+toCh(n)+source(n)+'</div><small>图为推绘，色样、花纹、间数和方位请对照文字与原回。</small></div>')
}
function storycard(x,detail=false){
 let [n,b,name,k]=x
 return '<article class="story">'+gallery(k,name,'第'+n+'回 · '+(b?where(b):'卷中别处'))+(detail?'<div class="row">'+toCh(n)+(b?toPlace(b,n,'就地查看'):link(url(n,0,0),'同回地图','chip'))+'</div>':'')+'</article>'
}
function cloth(x){
 let [id,n,b,t,d,k,r]=x
 return '<article class="cloth '+(n==ch()?'now':'')+'"><button onclick="showArt(\''+k+'\')">'+art(k,'',who(id)+t)+'</button><div>'+link('#person/'+id,who(id))+'<small>第'+n+'回 · '+esc(t)+'</small>'+tag(r,r=='原文衣饰'?'':'muted')+'</div></article>'
}
function allWear(ls,cls=''){return '<div class="wear '+cls+'">'+ls.map(cloth).join('')+'</div>'}
const dates={1:[1,9,13,14,16,16.5,17,18,19,19.5,20,29,30,59,62,63,65,67,79.5,80,82,85,86,90,91,95,96,100,100.5],2:[1,13,14,16,16.5,17,18,19],3:[1,14,17.5,18,19.5,20,33,33.5,77,81],4:[1,31,33.8,58,60,81],5:[1,2,6,8,9,87],6:[1,86,87],7:[1,39,81],8:[1,86,90,94,97,99,100],9:[1,30,35,48,59,65,66,80],10:[1,49,57,88,89,99,100],14:[1,89,92],15:[1,91,92],20:[1,59,60,61],22:[1,2],27:[1,98]}
const moments={16:['初','后'],17:['前','后'],19:['初','后'],33:['前','中','后'],79:['前','后'],100:['前','后']}
const stamps=Object.keys(moments).flatMap(n=>moments[n].map((x,j)=>[+n+[0,.5,.8][j],n+'·'+x]))
function timeStr(n){return stamps.find(([t])=>t==n)?.[1]||String(n)}
function period(i){
 let list=dates[i]||[1],lo=list.filter(t=>t<=T).at(-1)||1,hi=list.find(t=>t>T)||101
 return [Math.floor(lo),Math.max(Math.floor(lo),Math.ceil(hi)-1)]
}
function between(k,span){return k>=span[0]&&k<=span[1]}
function timeFor(k){return stamps.find(x=>x[1]===k)?.[0]||parseInt(k)}
function stage(i,t=T){
 let ext=j=>D.ex[j-1][3],o=ext(i),name=where(i)
 if(i>=25)o=ext(i+12)
 let rules={
 1:[[1,44,'旧宅 · 门面五间，七进'],[9,'r2_4','金莲入住楼下三间'],[10,44,'旧园已有芙蓉亭'],[13,'s1_0','两宅隔墙'],[14,'s1_1','与邻宅通便门'],[16,28,'拆墙筑基'],[16.5,29,'玩花楼在建'],[17,'s1_3','撤匠停工'],[18,'s1_4','复工上梁'],[19,45,'新园竣工'],[19.5,25,'瓶儿入宅'],[20,1,'门首增解当铺'],[29,'r2_5','换螺钿床'],[30,45,'满月与加官'],[59,25,'官哥儿夭折'],[62,'r4_1','天井搭棚'],[63,26,'榜棚与罩棚'],[65,'r4_5','回灵留棚'],[67,'r4_6','撤棚'],[68,45,'撤棚后的宅院'],[79.5,'r4_7','家中再设灵'],[80,'r4_8','撤灵锁房'],[81,1,'仅留门首两业'],[82,'r5_0','楼上供佛，稍间存药'],[85,45,'春梅离宅'],[86,'r5_2','金莲离宅，房门锁闭'],[90,45,'雪娥离宅'],[91,'r5_3','螺钿床随嫁移出'],[95,'r5_4','印子铺只收本'],[96,27,'荒园复访'],[100,36,'闭门避兵'],[100.5,'r5_8','归来重开']],
 2:[[1,2,'花家旧宅'],[13,'s1_0','隔墙'],[14,'s1_1','便门'],[16,28,'拆成园地'],[16.5,29,'玩花楼在建'],[17,'s1_3','停工'],[18,'s1_4','复工'],[19,25,'旧址并入西门园'],[96,27,'旧址 · 荒园']],
 3:[[1,3,'临街四间 · 早期权属未详'],[14,3,'花家迁居'],[15,'s1_8','玩灯楼宴'],[16,3,'临街楼宅'],[17.5,'s2_0','开两间门面'],[18,30,'蒋氏生药铺'],[19.5,'s2_2','药铺闭门'],[20,3,'旧宅留人看守'],[33,'s2_4','存放绒丝'],[33.5,31,'绒线铺营业'],[42,'s2_6','卸窗赏灯'],[43,31,'绒线铺营业'],[77,'s2_8','绸绢丝绵兼售'],[79,'s3_0','炭火灯宴'],[80,31,'结账前后'],[81,'s3_1','丝绵铺关闭']],
 4:[[31,4,'买下旧宅'],[33.8,'s3_2','交接看屋'],[58,'s3_5','改装货栈'],[60,32,'缎铺开张'],[81,'s3_8','售房交接']],
 5:[[1,'s4_0','早期借居'],[2,5,'临街楼宅'],[6,'s4_4','楼上设灵'],[8,'s4_5','百日除灵'],[9,'s4_6','另祭武大'],[10,5,'楼宅'],[87,'s4_7','明间再设灵']],
 6:[[86,'s5_2','暂居茶坊'],[87,6,'茶坊']],
 7:[[39,7,'韩家迁入'],[81,'s5_7','离城留守']],
 8:[[86,'s6_0','春梅入府'],[90,'s6_1','内宅人员变化'],[94,'s6_2','五间正房'],[97,'s6_3','西厢婚房'],[99,8,'守备府'],[100,'s6_5','前厅停柩']],
 9:[[1,'s6_6','扩建前'],[30,'s6_6','议合庄园'],[35,33,'庄上兴工'],[48,9,'新坟门与卷棚'],[59,'s7_2','官哥儿安葬'],[60,9,'庄园'],[65,'s7_3','临时丧棚'],[66,9,'庄园'],[80,'s10_7','西门庆安葬'],[81,9,'庄园']],
 10:[[1,34,'修葺前'],[49,'s7_4','旧寺送行'],[57,'s7_5','募修中'],[88,'s7_8','寺后安葬'],[89,10,'重修后所见'],[99,'s10_8','寺后新墓'],[100,'s8_0','避兵借宿']],
 14:[[92,43,'门首布铺']],15:[[91,'s9_1','内宅迎亲'],[92,15,'授官厅递状']],17:[[39,'s9_3','打醮'],[40,17,'庙宇常景']],20:[[59,20,'相看小宅'],[60,'s10_1','搬入'],[61,35,'杂货铺营业']]}
 let row=rules[i]?.filter(x=>x[0]<=t).at(-1)
 if(row){o=typeof row[1]=='number'?ext(row[1]):row[1];name=row[2]}
 return [o,name]
}
