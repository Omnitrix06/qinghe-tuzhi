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
const toPlace=(i,n=T,l=i==6&&n>=86?'王婆家 · 磨房':i==2&&n>=16?'花宅旧址':where(i))=>link(url(n,i,mapOf(i)),l,'chip')
const toCh=n=>link('#chapter/'+n,'第'+n+'回','chip')
const qlink=l=>link('#search/'+encodeURIComponent(l),l,'chip')
const source=n=>'<a class="source" href="'+D.chapters[n-1].a+'" target="_blank" rel="noopener">第'+n+'回原文 ↗</a>'
const ep=(n=ch())=>D.episodes.find(x=>x[0]==n&&x[3].startsWith('ep'))||byStory(n)[0]
function gallery(k,label,sub='',bar=''){
 return '<button class="plate" onclick="showArt(\''+k+'\')">'+art(k,'',label)+'<span><strong>'+esc(label)+'</strong><small>'+esc(sub)+'</small></span></button>'+bar
}
function openBox(s){modal.innerHTML='<div class="close">'+btn('modal.close()','关闭 ×')+'</div>'+s;modal.showModal();modal.scrollTop=0}
function showArt(k){
 let event=D.episodes.find(x=>x[3]===k)
 if(event)return showScene(event)
 if(k==='garden'||/^(?:yuan|zplan)/.test(k)||view=='map'&&P&&planKey(P)===k)return openBox('<div class="light">'+art(k)+'<h2>'+esc(where(P))+' · 第'+timeStr(T)+'回</h2><p>'+esc(stage(P)[1])+'。'+esc(periodHint(P))+'</p></div>')

 let r=D.rooms.find(x=>x[4]==k),e=D.episodes.find(x=>x[3]==k),l=D.looks.find(x=>x[5]==k),x=D.ex.find(x=>x[3]==k)
 let n=r?r[1]:e?e[0]:l?l[1]:ch()
 let title=l?who(l[0])+' · '+l[3]:r?r[2]:e?e[2]:x?x[1]:k=='garden'?'西门宅 · 盛时院落总图':'清河图'
 let txt=l?l[6]+'　'+l[4]:r?r[3]:e?D.chapters[n-1].title:x?x[2]:'位置、尺度及未载明的细节依叙事推绘。'
 let b=r?r[0]:e?e[1]:l?l[2]:x?x[0]:0
 let links=l?link('#person/'+l[0],'该人物全部衣装','chip'):''
 openBox('<div class="light">'+art(k,'',title)+'<h2>'+esc(title)+'</h2><p>'+esc(txt)+'</p><div class="row">'+(b?toPlace(b,n):'')+links+toCh(n)+source(n)+'</div><small>图为推绘，色样、花纹、间数和方位请对照文字与原回。</small></div>')
}
const chrono=(a,b)=>a[0]-b[0]||a[7]-b[7]
function byStory(n){return D.episodes.filter(e=>e[0]===n).sort(chrono)}
const personId=name=>D.people.findIndex(x=>x[0]===name)+1
const refThumb=(i)=>i<=6?'portrait1_'+(i-1):D.looks.find(x=>x[0]==i)?.[5]
function recordLook(i,n,k){
 const all=D.looks.filter(l=>l[0]===i)
 if(!all.length)return null
 if(i===36)return all.find(l=>l[1]===(n>=100?100:n>=94?96:n>=90?90:n>=88?89:79))
 if(i===35)return all.find(l=>l[1]===(n>=39?39:31))
 if(i===14&&n<9)return all[0]
 if(i===11&&n>=98)return all.find(l=>l[1]===98)
 if(i===1&&n===79&&/归途|回家|骑马|来家|王六儿/.test(k))return all.find(l=>l[1]===79)
 if(i===1&&n===79&&/病|药|身后|后事/.test(k))return all.filter(l=>l[1]===79).at(-1)
 let same=all.filter(l=>l[1]===n)
 return (same.length>1&&(/病|更衣/.test(k))?same.at(-1):same[0])||all.filter(l=>l[1]<n).at(-1)||all[0]
}
function castCompare(x){
 const n=x[0],people=x[8].map(personId).filter(Boolean)
 if(!people.length)return ''
 return '<details class="compare"><summary>查人物设定与衣饰依据　'+people.length+' 人</summary><small>左为人物设定，右为衣冠图。未单绘头像的角色只列衣冠。不同回次的衣装可比较形貌，不能据此认定穿的是同一套。</small>'+people.map(i=>{
  const face=D.faces[i-1],l=recordLook(i,n,x[4]),a=face.refs.filter(s=>s[0]===n),src=(a.length?a:face.refs).slice(0,3)
  let wear=l&&M[l[5]]?'<div class="row">'+link('#chapter/'+l[1],(l[1]===n?'本回':'第'+l[1]+'回')+' · '+l[3],'chip')+tag(l[6],'muted')+'</div><p>'+esc(l[4])+'</p>':''
  return '<article><a class="models" href="#person/'+i+'">'+(i<=6?art(refThumb(i),'',face.name):'')+(l&&M[l[5]]?art(l[5],'',l[3]):'')+'</a><div>'+link('#person/'+i,face.name+' ↗','cmpname')+'　'+link('#compare/'+i,'逐回对照','chip')+'<p>'+esc(face.attested)+'</p><div class="row">'+src.map(([n,t,p])=>link('#read/'+n+'/'+p,'第'+n+'回 · '+t,'chip')).join('')+'</div>'+wear+'</div></article>'
 }).join('')+'</details>'
}
function namesLine(ls,pics=false,n=0){
 return (ls||[]).map(name=>{
 let i=personId(name)
 return i?'<a class="actor" href="#person/'+i+'">'+(pics?art(i>6&&n?recordLook(i,n,'')?.[5]:refThumb(i),'',name):'')+esc(name)+'</a>':link('#figure/'+encodeURIComponent(name),name,'actor')
 }).join('')
}
function extraPlace(spot){return link('#locale/'+encodeURIComponent(spot),spot,'chip')}
function siteLine(x){
 return (x[1]?toPlace(x[1],x[0]):'')+(x[10]&&x[10]!==where(x[1])?(!x[1]?extraPlace(x[10]):tag(x[10],'muted')):!x[1]?tag('地点待考','muted'):'')
}
function refs(rs){return localRefs(rs)}
const stamp=x=>'第'+x[0]+'回 · 第'+x[7]+'幕'+(x[11]?'　'+x[11]:'')
function showScene(x){
 let [n,b,title,k,desc,w,p,ord,actors,mention,spot,time,note]=x, batch=byStory(n),idx=batch.indexOf(x)
 let step=(e,t)=>e?btn("showArt('"+e[3]+"')",t):'<span></span>'
 openBox('<div class="light seqrel"><div class="sceneNav">'+step(batch[idx-1]||byStory(n-1).at(-1),idx?'‹ 上一幅':'‹ 上一回')+'<b>'+esc(stamp(x))+'　共 '+batch.length+' 幅</b>'+step(batch[idx+1]||byStory(n+1)[0],idx+1<batch.length?'下一幅 ›':'下一回 ›')+'</div>'+
 art(k,'',desc)+'<h2>'+(title?esc(title):'第'+n+'回 · '+ord+'幕')+'</h2><p>'+esc(desc)+'</p>'+
 '<div class="row">'+siteLine(x)+toCh(n)+link('#read/'+n+'/'+p,'读第'+p+'段','chip selected')+link(url(n,0,b?mapOf(b):epAt(n)),'同回地图','chip')+'</div>'+
 (actors.length?'<h3>此事涉及的人物</h3><div class="actors">'+namesLine(actors,true,n)+'</div>':'')+
 (mention.length?'<div class="row">另有提及 '+namesLine(mention)+'</div>':'')+
 castCompare(x)+
 (note?'<p class="note">'+esc(note)+'</p>':'')+refs([[n,w,p]])+
 '<div class="row shareRow"><button id="copyScene" onclick="copyScene(\''+k+'\')">复制这幅画的链接</button></div><small>按崇祯本叙事绘制。画面只取其中一刻，未写明的衣纹、站位和布景为推绘。← → 翻页</small></div>')
 modal.dataset.scene=k
}
modal.addEventListener('close',()=>{delete modal.dataset.scene})
modal.addEventListener('keydown',ev=>{
 if(!modal.open||!modal.querySelector('.seqrel')||!['ArrowLeft','ArrowRight'].includes(ev.key))return
 let all=D.episodes.slice().sort(chrono),x=all[all.findIndex(e=>e[3]===modal.dataset.scene)+(ev.key=='ArrowLeft'?-1:1)]
 if(x){ev.preventDefault();showScene(x)}
})
function storycard(x,detail=false){
 let [n,b,title,k,desc]=x
 return '<article data-scene="'+k+'" class="story"><button class="plate" onclick="showArt(\''+k+'\')">'+art(k,'',desc)+'<span><small>'+esc(stamp(x))+'</small><strong>'+(title?esc(title)+'　':'')+'</strong></span></button>'+
 '<p>'+esc(desc)+'</p><div class="row">'+siteLine(x)+(detail&&view!='chapter'?toCh(n):'')+'</div>'+
 '<div class="row castrow">'+namesLine(x[8])+'</div>'+(x[9]?.length?'<div class="row castrow"><small>提及</small>'+namesLine(x[9])+'</div>':'')+'</article>'
}
const groups=xs=>[...new Set(xs)]
function chronicle(kind,v,whoElse=''){
 let a=D.episodes.filter(x=>kind=='house'?(x[1]===v||x[14]?.includes(v)):kind=='small'?x[10]===v:kind=='mention'?x[9].includes(v):x[8].includes(v)).sort(chrono)
 if(!a.length)return ''
 let id='log'+kind,desc=kind=='house'||kind=='small'?'此地纪事':kind=='mention'?'相关提及':'人物行迹'
 let grouped=(items,label,attr)=>'<select aria-label="'+label+'" onchange="filterEvents(\''+id+'\')" class="'+attr+'"><option value="">'+label+'</option>'+items.map(([v,k])=>'<option value="'+esc(v)+'">'+esc(k)+'</option>').join('')+'</select>'
 let places=kind=='house'||kind=='small'?groups(a.flatMap(x=>x[8])).map(n=>[n,n]):groups(a.map(x=>x[1])).map(n=>[n,n?where(n):'卷中别处'])
 return '<section class="journal" id="'+id+'"><div class="row"><h2>'+desc+'</h2>'+tag(a.length+' 幅')+'</div><div class="row">'+
 grouped(groups(a.map(x=>x[0])).map(n=>[n,'第 '+n+' 回']),'全部章回','chooseChapter')+
 grouped(places,kind=='house'||kind=='small'?'所有人物':'所有地点','chooseOther')+(kind=='house'&&a.some(x=>x[0]===ch())?btn('this.parentNode.querySelector(\'.chooseChapter\').value='+ch()+';filterEvents(\''+id+'\')','本回'):'')+
 '<input type="search" placeholder="筛选事件、房间或人物" aria-label="筛选纪事" oninput="filterEvents(\''+id+'\')"></div><div class="journalBody">'+a.slice(0,6).map(x=>storycard(x,true)).join('')+'</div><div class="journalMore">'+(a.length>6?btn("filterEvents('"+id+"',12)",'继续翻阅 · 余 '+(a.length-6)+' 幅'):'')+'</div><template>'+esc(JSON.stringify(a.map(x=>x[3])))+'</template></section>'
}
function filterEvents(id,limit=6){
 let el=document.getElementById(id),get=s=>el.querySelector(s),t=get('.chooseChapter').value,b=get('.chooseOther').value,q=get('input').value.trim()
 let a=JSON.parse(get('template').content.textContent).map(k=>D.episodes.find(x=>x[3]===k)).filter(x=>
 (!t||x[0]==t)&&(!b||(id=='loghouse'||id=='logsmall'?x[8].includes(b):x[1]==b))&&(!q||(x.join(' ')+where(x[1])).includes(q)))
 get('.journalBody').innerHTML=a.length?a.slice(0,limit).map(x=>storycard(x,true)).join(''):'<p>没有与这些条件相符的画面。</p>'
 get('.journalMore').innerHTML=tag('找到 '+a.length+' 幅')+(limit<a.length?btn("filterEvents('"+id+"',"+(limit+12)+")",'继续翻阅 · 余 '+(a.length-limit)+' 幅')+btn("filterEvents('"+id+"',9999)",'全部展开'):'')
}
function figure(n){
 return link('#people','← 人物卷','chip')+head('书中人物',n,'以下按画面所叙事件排列，另列由他人谈及的段落。')+chronicle('actor',n)+chronicle('mention',n)
}

function cloth(x){
 let [id,n,b,t,d,k,r]=x
 return '<article class="cloth '+(n==ch()?'now':'')+'"><button onclick="showArt(\''+k+'\')">'+art(k,'',who(id)+t)+'</button><div>'+link('#person/'+id,who(id))+'<small>第'+n+'回 · '+esc(t)+'</small>'+tag(r,r=='原文有据'?'':'muted')+'</div></article>'
}
function allWear(ls,cls=''){return '<div class="wear '+cls+'">'+ls.map(cloth).join('')+'</div>'}
const dates={1:[1,9,13,14,16,16.5,17,18,19,19.5,20,29,30,59,62,63,65,67,73,79.5,80,82,85,86,90,91,95,96,100,100.5],2:[1,13,14,16,16.5,17,18,19],3:[1,14,17.5,18,19.5,20,33,33.5,77,81],4:[1,31,33.8,58,60,81],5:[1,2,6,8,9,87],6:[1,86,87],7:[1,39,48,81],8:[1,86,87,90,94,97,99,100],9:[1,30,35,48,59,65,66,80],10:[1,49,57,88,89,99,100],14:[1,89,92],15:[1,91,92],20:[1,59,60,61],22:[1,2],27:[1,93,94,98,99]}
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
 1:[[1,44,'旧宅 · 门面五间，七进'],[9,'r2_4','金莲入住楼下三间'],[10,44,'旧园已有芙蓉亭'],[13,'s1_0','两宅隔墙'],[14,'s1_1','与邻宅通便门'],[16,28,'拆墙筑基'],[16.5,29,'玩花楼在建'],[17,'s1_3','撤匠停工'],[18,'s1_4','复工上梁'],[19,45,'新园竣工'],[19.5,25,'瓶儿入宅'],[20,1,'门首增解当铺'],[29,'r2_5','本回追叙螺钿床'],[30,45,'满月与加官'],[59,25,'官哥儿夭折'],[62,'r4_1','天井搭棚'],[63,26,'榜棚与罩棚'],[65,'r4_5','回灵留棚'],[67,'r4_6','撤棚'],[68,45,'撤棚后的宅院'],[73,'suppplan_2','藏春坞添地炕'],[79.5,'r4_7','家中再设灵'],[80,'r4_8','撤灵锁房'],[81,1,'仅留门首两业'],[82,'r5_0','楼上供佛，稍间存药'],[85,45,'春梅离宅'],[86,'r5_2','金莲离宅，房门锁闭'],[90,45,'雪娥离宅'],[91,'r5_3','螺钿床随嫁移出'],[95,'r5_4','当铺收缩 · 来兴房成婚房'],[96,27,'荒园复访'],[100,36,'闭门避兵'],[100.5,'r5_8','归来重开']],
 2:[[1,2,'花家旧宅'],[13,'s1_0','隔墙'],[14,'s1_1','便门'],[16,28,'拆成园地'],[16.5,29,'玩花楼在建'],[17,'s1_3','停工'],[18,'s1_4','复工'],[19,25,'旧址并入西门园'],[96,27,'旧址 · 荒园']],
 3:[[1,3,'临街四间 · 早期权属未详'],[14,3,'花家迁居'],[15,'s1_8','玩灯楼宴'],[16,3,'临街楼宅'],[17.5,'s2_0','开两间门面'],[18,30,'蒋氏生药铺'],[19.5,'s2_2','药铺闭门'],[20,3,'旧宅留人看守'],[33,'s2_4','存放绒丝'],[33.5,31,'绒线铺营业'],[42,'s2_6','卸窗赏灯'],[43,31,'绒线铺营业'],[77,'s2_8','绸绢丝绵兼售'],[79,'s3_0','炭火灯宴'],[80,31,'结账前后'],[81,'s3_1','丝绵铺关闭']],
 4:[[31,4,'买下旧宅'],[33.8,'s3_2','交接看屋'],[58,'s3_5','改装货栈'],[60,32,'缎铺开张'],[81,'s3_8','售房交接']],
 5:[[1,5,'临街楼宅 · 两院四间'],[2,5,'临街楼宅'],[6,'s4_4','楼上设灵'],[8,'s4_5','百日除灵'],[9,'s4_6','另祭武大'],[10,5,'楼宅'],[87,'s4_7','明间再设灵']],
 6:[[1,6,'王婆卖茶'],[86,'suppplan_0','已改开磨房'],[87,'suppplan_0','王婆家 · 磨房']],
 7:[[1,'s5_3','新宅位置待迁入'],[39,7,'韩家迁入'],[48,'suppplan_1','加盖两间平房'],[81,'s5_7','离城留守']],
 8:[[86,'s6_0','春梅入府'],[87,'suppplan_8','春梅居西厢'],[90,'s6_1','内宅人员变化'],[94,'s6_2','春梅迁正房五间'],[97,'s6_3','西厢婚房'],[99,8,'守备府'],[100,'s6_5','前厅停柩']],
 9:[[1,'s6_6','扩建前'],[30,'s6_6','议合庄园'],[35,33,'庄上兴工'],[48,9,'新坟门与卷棚'],[59,'s7_2','官哥儿安葬'],[60,9,'庄园'],[65,'s7_3','临时丧棚'],[66,9,'庄园'],[80,'s10_7','西门庆安葬'],[81,9,'庄园']],
 10:[[1,34,'修葺前'],[49,'s7_4','旧寺送行'],[57,'s7_5','募修中'],[88,'s7_8','寺后安葬'],[89,10,'重修后所见'],[99,'s10_8','寺后新墓'],[100,'s8_0','避兵借宿']],
 14:[[92,43,'门首布铺']],15:[[91,'s9_1','内宅迎亲'],[92,15,'授官厅递状']],17:[[39,'s9_3','打醮'],[40,17,'庙宇常景']],20:[[59,20,'相看小宅'],[60,20,'立契买房'],[61,35,'迁入 · 杂货铺营业']],27:[[93,39,'谢家酒楼'],[94,39,'第二间阁'],[98,'suppplan_5','翻新'],[99,39,'还归本主']]}
 let row=rules[i]?.filter(x=>x[0]<=t).at(-1)
 if(row){o=typeof row[1]=='number'?ext(row[1]):row[1];name=row[2]}
 return [o,name]
}
