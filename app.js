function goTime(t){
 play=false;tour=null
 let n=Math.floor(+t),target=P?zone:epAt(n)
 location.hash=url(t,P,target)
}
function epAt(n){let k=D.episodes[n-1][1];return k?mapOf(k):0}
function timeline(){
 let n=ch(),r=D.chapters[n-1]
 return '<div class="timeline"><div class="timehead"><div class="row">'+btn('goTime('+Math.max(1,n-1)+')','上回')+'<select aria-label="按回次选择" onchange="goTime(this.value)">'+seq(100,i=>'<option '+(i==n?'selected':'')+' value="'+i+'">第 '+i+' 回</option>')+'</select>'+btn('goTime('+Math.min(n+1,100)+')','下回')+
 (moments[n]?stamps.filter(s=>Math.floor(s[0])==n).map(([t,v])=>link(url(t),v.split('·')[1]+'段',t==T?'chip selected':'chip')).join(''):'')+'</div>'+link('#chapter/'+n,r.title,'chname')+'</div>'+
 '<div class="slider"><input type="range" aria-label="时间轴" min="1" max="100" value="'+n+'" oninput="document.getElementById(\'rangeLabel\').textContent=\'第\'+this.value+\'回\'" onchange="goTime(this.value)"><small id="rangeLabel">第'+n+'回</small></div><div class="hops">'+[[1,'结义'],[9,'入宅'],[15,'观灯'],[16,'扩园'],[19,'新园'],[33.5,'绒线铺'],[60,'缎铺'],[63,'丧棚'],[79.5,'家变'],[91,'再嫁'],[96,'重游'],[100.5,'重开']].map(([t,l])=>link(url(t,P,P?zone:epAt(Math.floor(t))),Math.floor(t)+' '+l,t==T?'active':'')).join('')+'</div></div>'
}
function head(label,title,t=''){
 return '<div class="intro"><div class="kicker">'+label+'</div><h1>'+esc(title)+'</h1>'+(t?'<p>'+esc(t)+'</p>':'')+'</div>'
}
function sidePanel(){
 let n=ch(),z=P||ep()[1],span=z?period(z):[n,n]
 // Exact-chapter clothing stays visible even if a garment has no specific address.
 let items=D.looks.filter(x=>x[1]==n&&(!P||P==x[2])).sort((a,b)=>(a[0]===6&&n===96?-1:0)-(b[0]===6&&n===96?-1:0))
 let atsite=D.looks.filter(x=>z&&x[2]==z&&x[1]!=n&&between(x[1],span))
 let onother=D.looks.filter(x=>P&&x[1]==n&&x[2]!=P)
 let scenes=D.episodes.filter(x=>x[0]==n&&(!P||x[1]==P))
 let extra=D.episodes.filter(x=>z&&x[0]!=n&&x[1]==z&&between(x[0],span))
 return '<aside><div class="asideTitle"><span>第 '+n+' 回</span>'+link('#chapter/'+n,'读本回 ↗')+'</div>'+
 (scenes.length?scenes.map(e=>storycard(e,true)).join(''):'<p>本回主图在'+esc(where(ep()[1]))+'。</p>')+
 '<h3>当回衣冠</h3>'+(items.length?allWear(items):'<p class="quiet">这里未单列此回穿搭。</p>')+
 (atsite.length||extra.length?'<div class="spanNote">'+esc(where(z))+' · 第'+span.join('–')+'回</div><small>同一建筑阶段内的图，按各自回次区分。</small>':'')+
 (atsite.length?allWear(atsite):'')+(extra.length?'<h3>同期情节</h3>'+extra.map(e=>storycard(e,true)).join(''):'')+(onother.length?'<h3>本回其他地点</h3>'+allWear(onother):'')+
 ((!items.length&&!atsite.length&&!onother.length)?'<p>'+link('#people','翻阅全部衣冠 →','chip')+'</p>':'')+'</aside>'
}
function historyRow(v){
 let [d,ids,l,s]=v,t=timeFor(d)
 return '<div class="record '+(t==T?'here':'')+'">'+link(url(t,P||ids[0],mapOf(P||ids[0])),d+'回 · '+l)+'<p>'+esc(s)+'</p><small>'+ids.map(i=>toPlace(i,t)).join('')+'</small></div>'
}
function home(){
 let h=zone==0?'清河县城':zone==1?'近郊山川':'外埠行旅'
 let current=D.times.filter(e=>timeFor(e[0])==T||!moments[ch()]&&parseInt(e[0])==ch())
 return '<div class="maphead"><div class="row"><h1>'+h+'</h1>'+[0,1,2].map((z,i)=>link(url(T,0,z),['城内','城郊','外埠'][i],z==zone?'selected chip':'chip')).join('')+'</div><div class="row">'+btn('directory()','地点录')+btn('chooseRoute()','寻路漫游','primary')+'</div></div>'+
 mapView()+'<div class="under"><span>按叙事关系推定位置 · 点宅院或地名可入内</span>'+source(ch())+'</div>'+
 (current.length?current.map(historyRow).join(''):'<p class="quiet">本回未另记房屋改造，沿用上一时段的格局。可进入建筑翻查此前与此后的陈设。</p>')+
 '<details><summary>各地沿革 · '+D.times.length+' 条</summary>'+D.times.map(historyRow).join('')+'</details>'
}
function directory(){
 openBox('<div class="reader">'+head('图中地点','入门看院')+[0,1,2].map((z,i)=>'<h3>'+['城内','郊野','外埠'][i]+'</h3><div class="row">'+D.builds.map((x,j)=>mapOf(j+1)==z?toPlace(j+1):'').join('')+'</div>').join('')+'</div>')
}
function roomAlive(r){
 let [b,n,t,d,k]=r
 let ends={r2_4:29,r2_5:86,r2_6:62,r2_7:59,r4_0:65,r4_1:63,r4_2:67,r4_3:67,r4_4:67,r4_5:80,r4_7:81,r5_2:91,r5_3:96,up1_7:19,s1_0:14,s1_1:16,s1_2:17,s1_3:18,s1_4:19,s2_0:18,s2_1:19.5,s2_2:33,s2_3:33,s2_4:33.5,s2_5:81,s2_8:81,s3_5:60,s3_6:81,s4_0:2,s4_2:3,s4_4:8,s5_2:87,s6_6:35,s6_7:48,s7_5:89,s10_1:61}
 if(['s1_7','s1_8','s2_6','s2_7','s3_0','s4_5','s4_6','s4_7','s7_3','s7_4','s9_1','s9_3','r3_8','r4_6','r2_8'].includes(k))return n==ch()
 let start=({s2_0:17.5,s2_2:19.5,s2_5:33.5,r4_7:79.5,r5_8:100.5})[k]||n
 return T>=start&&T<(ends[k]||101)
}
function roomCard(v){
 let [b,n,t,d,k]=v
 return '<article class="room">'+gallery(k,t,'第'+n+'回 · '+(roomAlive(v)?'此期可看':'别期图证'))+'<small>'+esc(d)+'</small><div class="row">'+link(url(n,b,zone,k),'转到本回','chip')+source(n)+'</div></article>'
}
function building(){
 let i=P,[k,l]=stage(i),[name,desc]=D.builds[i-1],ext=D.ex[i>=25?i+11:i-1][3]
 let rows=D.rooms.filter(x=>x[0]==i),hit=rows.find(x=>x[4]==focusRoom),live=rows.filter(roomAlive),hist=D.times.filter(x=>x[1].includes(i))
 let anchor=D.episodes.filter(x=>x[1]==i),wear=D.looks.filter(x=>x[2]==i)
 let marks2=[['仪门',26,74,'r1_2'],['大厅',27,46,'r1_3'],['月娘上房',29,21,'r2_0'],['厨房',9,37,'r1_7'],['门首铺面',43,89,'r1_0'],['金莲房',71,12,T>=91?'r5_7':T>=86?'r5_2':T>=29?'r2_5':'r2_4'],['瓶儿房',89,19,T>=96?'r5_6':T>=80?'r4_8':T>=65?'r4_5':T>=62?'r4_0':T>=30&&T<59?'r2_7':'r2_6'],['翡翠轩',63,54,'r3_6'],['卧云亭',83,38,'r3_5'],['葡萄架',74,70,'r3_4'],['卷棚',58,37,'r3_2']]
 let plans=i==1&&T>=19&&T<96?'<div class="lot">'+art('garden')+marks2.map(([title,x,y,k])=>'<a style="left:'+x+'%;top:'+y+'%" href="'+url(T,i,zone,k)+'">'+title+'</a>').join('')+'</div><small>院落关系推绘。点击各门各房可看陈设，确切尺寸和方位无从复原。</small>':''
 let primary=hit?focusRoom:k
 return '<div class="maphead"><div class="row">'+link(url(T,0,zone),'← 返回'+(tour?'游线':'地图'),'chip')+btn('directory()','换一处')+'</div>'+(i<=25?btn('chooseRoute('+i+','+(i==1?3:1)+')','从这里出发','primary'):'')+'</div>'+
 '<div class="row"><h1>'+name+'</h1>'+tag('第'+timeStr(T)+'回')+'</div><p>'+desc+'</p>'+
 '<div class="strip">'+[...new Set([...(dates[i]||[]),...D.builds[i-1][2],...hist.map(e=>timeFor(e[0])),T])].sort((a,b)=>a-b).map(t=>link(url(t,i),timeStr(t)+'回',t==T?'chip selected':'chip')).join('')+'</div>'+
 '<section class="front">'+gallery(primary,hit?hit[2]:l,hit?'图据第'+hit[1]+'回 · '+hit[3]:'第'+timeStr(T)+'回 · 点击放大')+(primary!=ext?gallery(ext,i==2&&T>=16?'拆前旧貌':'宅院参照图','另期或常景 · 对看'):'')+'</section>'+
 (hit?link(url(T,i),'收起房间近景','chip'):'')+ (i==1&&T>=19&&T<96?'<div class="note"><b>第34回 · 循原文入园</b><div class="row">'+['r1_2','r1_3','r1_4','r1_5','r3_6','r3_7'].map((key,j)=>link(url(T,1,zone,key),['仪门','大厅','鹿顶钻山、角门','木香棚','翡翠轩明间','里间'][j],'chip '+(key==focusRoom?'selected':''))).join(' → ')+'</div></div>':'')+plans+
 '<h2>入室看陈设</h2><div class="row">'+rows.map(r=>link(url(T,i,zone,r[4]),r[2],r[4]==focusRoom?'chip selected':'chip')).join('')+'</div>'+
 (live.length?'<div class="grid rooms">'+live.map(roomCard).join('')+'</div>':'<p>本期未见独立的室内图证，可翻阅其他时段。</p>')+
 (rows.length>live.length?'<details><summary>其他时段的陈设 · '+(rows.length-live.length)+'</summary><div class="grid rooms">'+rows.filter(x=>!roomAlive(x)).map(roomCard).join('')+'</div></details>':'')+
 '<details open><summary>此地沿革 · '+hist.length+'</summary>'+hist.map(historyRow).join('')+'</details>'+
 (anchor.length?'<details><summary>此地全部情节图 · '+anchor.length+'</summary><div class="grid">'+anchor.map(e=>storycard(e,true)).join('')+'</div></details>':'')+
 (wear.length?'<details><summary>此地全部衣冠 · '+wear.length+'</summary>'+allWear(wear,'wide')+'</details>':'')
}
function render(){
 cancelAnimationFrame(frameId)
 if(modal.open)modal.close()
 let [m,a,b,c,d]=location.hash.slice(1).split('/');view=m||'map'
 if(view!='map'){tour=null;play=false}
 if(view=='map'){
 T=Math.max(1,Math.min(100.5,Number(a)||15));P=D.builds[b-1]?+b:0;zone=P?mapOf(P):+c||0;focusRoom=d||''
 if(tour&&!P)zone=tour.points[tour.seg].length-1
 if(P&&tour)play=false
 page.innerHTML=timeline()+'<div class="split"><section class="mainview">'+(P?building():home())+'</section>'+sidePanel()+'</div>'
 attachMap()
 }else if(view=='people')page.innerHTML=peoplePage()
 else if(view=='person')page.innerHTML=personPage(D.people[a-1]?+a:1)
 else if(view=='stories')page.innerHTML=storyPage(+a||1)
 else if(view=='chapter')page.innerHTML=chapterPage(D.chapters[a-1]?+a:1)
 else if(view=='search')page.innerHTML=searchPage(decodeURIComponent(a||''))
 else page.innerHTML=auditPage()
 $$('nav a').forEach((el,i)=>el.classList.toggle('active',[['map'],['people','person'],['stories','chapter'],['audit']][i].includes(view)))
 document.querySelector('nav a').href=url(T,0,zone)
 let chosen=$('.strip .selected');if(chosen){let strip=chosen.parentElement;strip.scrollLeft=chosen.offsetLeft-strip.offsetLeft-strip.clientWidth/2}
 document.title=(P&&view=='map'?where(P)+' · ':view=='map'?'第'+ch()+'回 · ':'')+'清河图志'
}
function peoplePage(){
 return head('人物别卷 · 三十六人','衣冠谱','同一个人依回次换装。姓名下标明图数，点开可看服饰、容貌依据及同回情节。')+
 '<section class="portraits">'+D.people.map(([name],i)=>{let ll=D.looks.filter(x=>x[0]==i+1);return '<a href="#person/'+(i+1)+'">'+art(i<6&&M['portrait1_'+i]?'portrait1_'+i:ll[0][5],'',name)+'<b>'+name+'</b><small>'+ll.length+' 套</small></a>'}).join('')+'</section>'+head('正文人名补检','更多人物','以下是字面命中，可查所在回次。此栏包括别号、称谓和未单独绘像的人物。')+'<div class="row">'+[...new Set(D.chapters.flatMap(y=>y.others))].map(qlink).join('')+'</div>'
}
let attestedOnly=false
function pickWardrobe(){attestedOnly=!attestedOnly;render()}
function personPage(i){
 let [name,aliases,src,face]=D.people[i-1],all=D.looks.filter(x=>x[0]==i),list=all.filter(v=>!attestedOnly||v[6]=='原文有据'||v[6]=='部分有据'),ns=D.chapters.filter(c=>c.names.includes(i))
 return '<div class="row">'+link('#people','← 全部人物','chip')+link('#person/'+(i==36?1:i+1),'下一位 →','chip')+'</div>'+
 '<section class="identity">'+(i<=6&&M['portrait1_'+(i-1)]?art('portrait1_'+(i-1)):'')+'<div>'+head('衣冠别卷 · '+list.length+' 套',name,face)+
 '<div class="row">'+(src?src.split(',').map(n=>source(+n)).join(''):'')+'</div></div></section>'+
 '<p class="quiet">形貌参考叙述与书中人的观察。第29回取外貌描写，略去命理判断。细小痣点、眉形及纹样以文字为准。推绘的衣装用于交代处境，所列颜色不作原文断言。</p>'+
 '<div class="row">'+btn('pickWardrobe()',attestedOnly?'显示全部穿搭':'只看崇祯本有衣饰依据的图','primary')+'<small>当前 '+list.length+' / '+all.length+' 套。'+(attestedOnly?'含部分有据，补绘处见图注。':'含参绘和推定。')+'</small></div><br>'+(list.length?'':'<p>该人物暂未单列有明确衣饰依据的图。可切回全部穿搭查看推绘。</p>')+
 '<div class="fashion">'+list.map(x=>{let [id,n,b,t,v,k,r,w]=x;return '<article>'+gallery(k,t,'第'+n+'回 · '+where(b))+tag(r,r=='原文有据'?'':'muted')+'<p>'+v+'</p>'+(w.length?'<small>检字「'+w[0]+'」 · 正文第'+w[1]+'段</small>':'')+'<div class="row">'+toCh(n)+(b?toPlace(b,n,'进此地'):'')+source(n)+'</div></article>'}).join('')+'</div>'+
 '<h3>正文姓名与别称命中 · '+ns.length+' 回</h3><div class="row">'+ns.map(x=>toCh(x.n)).join('')+'</div>'
}
function storyPage(v){
 let start=(Math.ceil(Math.min(v,100)/10)-1)*10+1
 return head('崇祯本 · 每回入画','百回故事','选回看情节、同回衣冠和地点。画面取一回中的一个瞬间，部分回次另有补图。')+
 '<div class="row pager">'+seq(10,j=>link('#stories/'+(10*j-9),(10*j-9)+'—'+10*j,10*j-9==start?'selected chip':'chip'))+'</div>'+
 '<div class="chapters">'+D.chapters.slice(start-1,start+9).map(y=>'<a href="#chapter/'+y.n+'">'+art(ep(y.n)[3],'',ep(y.n)[2])+'<b>第'+y.n+'回　'+ep(y.n)[2]+'</b><small>'+y.title+'</small></a>').join('')+'</div>'
}
function witness(r){
 return '<div class="note"><b>原回检字</b>　崇祯本正文第'+r.witness[1]+'段，可查「'+r.witness[0]+'」。'+source(r.n)+'<br><small>对校本回目　'+r.alt+'　<a href="'+r.b+'" target="_blank" rel="noopener">词话本原卷 ↗</a></small></div>'
}
function chapterPage(n){
 let r=D.chapters[n-1],sc=D.episodes.filter(x=>x[0]==n),looks=D.looks.filter(x=>x[1]==n),rooms=D.rooms.filter(x=>x[1]==n),ev=D.times.filter(x=>parseInt(x[0])==n),bs=D.builds.map((b,i)=>b[2].includes(n)?toPlace(i+1,n):'').join('')
 return '<div class="row">'+link('#stories/'+n,'← 百回目录','chip')+(n>1?link('#chapter/'+(n-1),'上回','chip'):'')+(n<100?link('#chapter/'+(n+1),'下回','chip'):'')+
 link(url(n,0,epAt(n)),'此回地图 →','chip selected')+'</div>'+
 head('崇祯本 · 第'+n+'回',r.title)+
 '<div class="chapter"><div class="grid">'+sc.map(e=>storycard(e,true)).join('')+'</div><div><h3>地点与沿革</h3><div class="row">'+(bs||'本回地点另见原文')+'</div>'+ev.map(historyRow).join('')+witness(r)+'</div></div>'+
 (looks.length?'<h2>此回穿搭</h2>'+allWear(looks,'wide'):'')+(rooms.length?'<h2>房间与陈设</h2><div class="grid rooms">'+rooms.map(roomCard).join('')+'</div>':'')+
 '<h2>逐回检字</h2><small>按名字、别称与词形查获。回忆、转述、重名同样会命中，不代表本人在场。</small><h3>人物</h3><div class="row">'+r.names.map(i=>link('#person/'+i,who(i),'chip selected')).join('')+r.others.map(qlink).join('')+'</div><h3>地点、器物与衣饰</h3><div class="row">'+r.where.concat(r.dress).map(qlink).join('')+'</div>'
}
function chapterNum(q){
 let t=q.replace(/^第/,'').replace(/[回章]$/,'')
 if(/^\d+$/.test(t))return +t
 let chars='零一二三四五六七八九';if(t=='一百')return 100
 if(!/^[一二三四五六七八九十]+$/.test(t))return 0
 if(t.includes('十')){let [a,b]=t.split('十');return (a?chars.indexOf(a):1)*10+(b?chars.indexOf(b):0)}
 return chars.indexOf(t)
}
function searchPage(q){
 $('#q').value=q
 if(!q)return head('检索','输入姓名、建筑、衣饰或回次')
 let id=chapterNum(q);if(id>=1&&id<=100)return chapterPage(id)
 let norm=s=>String(s).toLowerCase().replaceAll('經','经').replaceAll('濟','济').replaceAll('陳','陈').replaceAll('经济','敬济').replaceAll('惠莲','蕙莲').replaceAll('时节','峙节').replaceAll('緞','缎').replaceAll('段子','缎子').replaceAll('门慶','门庆').replaceAll('門','门').replaceAll('慶','庆').replaceAll('蓮','莲').replaceAll('吳','吴').replaceAll('兒','儿').replaceAll('綠','绿').replaceAll('鳳','凤')
 let has=s=>norm(s).includes(norm(q))
 let person=D.people.map((x,i)=>has(x.join(' '))?i+1:0).filter(Boolean),loc=D.builds.map((x,i)=>has(x[0]+' '+x[1])?i+1:0).filter(Boolean)
 let c=D.chapters.filter(r=>has([r.title,r.alt,...r.others,...r.where,...r.dress].join(' '))||r.names.some(k=>person.includes(k))||D.episodes.some(x=>x[0]==r.n&&has(x[2])))
 let rooms=D.rooms.filter(x=>has(x[2]+x[3])||loc.includes(x[0])),wear=D.looks.filter(x=>has(x[3]+x[4])||person.includes(x[0])),ts=D.times.filter(x=>has(x[2]+x[3]))
 return head('合检 · 图目与正文词条','「'+q+'」','可输入回数、地名、房间、姓名或衣料。正文检字按已收词条与异名匹配，未收词可回原书检索。')+
 '<div class="row">'+person.map(k=>link('#person/'+k,who(k),'chip selected')).join('')+loc.map(i=>toPlace(i)).join('')+'</div><h2>相关回次 · '+c.length+'</h2><div class="row">'+c.map(y=>toCh(y.n)).join('')+'</div>'+
 (wear.length?'<h2>衣冠 · '+wear.length+'</h2>'+allWear(wear,'wide'):'')+(rooms.length?'<h2>室内与陈设 · '+rooms.length+'</h2><div class="grid rooms">'+rooms.map(roomCard).join('')+'</div>':'')+
 (ts.length?'<h2>沿革 · '+ts.length+'</h2>'+ts.map(historyRow).join(''):'')+
 (!c.length&&!loc.length&&!person.length&&!ts.length&&!wear.length&&!rooms.length?'<p>暂未命中。试试「春梅」「紫纱」「绒线」「第十五回」。</p>':'')
}
function auditPage(){
 return '<div class="readable">'+head('读图凡例','版本与图证','据维基文库《金瓶梅》崇祯本一百回建图。万历词话本用于对校。每一回均保存两个来源的修订版本链接。')+
 '<h2>图上哪些能确定</h2><p>文字以崇祯本为先。见于正文的门面、层进、衣色和器物按回列入，画中比例、人物五官细部、没有记载的室内配置与颜色均有推绘。部分穿搭据词话本补绘并标注。绘画为 AI 辅助创作，借鉴《未尽》的工笔线描和淡彩，局部仍可能与文字有出入。</p><p>城里街巷、门牌位置和路线是便于游览的示意。玉皇庙在东门外，郊野图以分区示位。院落图不作测绘图使用，先后出现的宅名可用于跨回定位。地图上的局部画幅提示当前的营业、施工和仪式状态。</p>'+
 '<h2>服饰依据</h2><p>148 套中，26 套有明确文字依据，25 套为部分有据，8 套参照词话本，89 套按人物处境推绘。进入具体人物后，可只看底本有衣饰依据的图。服饰说明里的检字与段号用于回查，精确到配饰和针法仍须核对正文。</p><h2>校读记录</h2><p>两本逐回提取正文，保留短句，剔除导航及脚注。对照时简化字形，合并部分异写并去除非汉字，再逐回做序列比对。下表列出归一字数和差异块数。章回错位、删改和异体都可能形成差异，不能据此判作错字。尚未与刻本影印页逐字人工校勘。</p>'+
 '<p>例一，第1回以玉皇庙结义起笔，打虎另列副图。例二，第15回的沉香、绿、大红比甲分属李娇儿、孟玉楼、潘金莲。例三，第91回崇祯本写金梁冠和大红通袖袍，柳黄裙取自词话本。第96回分别列春梅入门与更衣后的两套衣裙。</p>'+
 '<p>已画 '+D.episodes.length+' 幅情节、'+D.people.length+' 位主要人物、'+D.looks.length+' 套衣冠、'+D.builds.length+' 处地点。正文提到的人物和地点多于图数，未逐一绘制全书每次出入和换装。图目内外均可按已收关键词检索。</p>'+
 '<div class="tablewrap"><table><thead><tr><th>回</th><th>崇祯本回目</th><th>底本</th><th>词话本</th><th>差异块</th></tr></thead><tbody>'+D.chapters.map(r=>'<tr><td>'+r.n+'</td><td>'+link('#chapter/'+r.n,r.title)+'</td><td><a target="_blank" href="'+r.a+'">'+r.nc+' ↗</a></td><td><a target="_blank" href="'+r.b+'">'+r.nw+' ↗</a></td><td>'+r.blocks+'</td></tr>').join('')+'</tbody></table></div><p>原著署兰陵笑笑生。电子转录来源为维基文库贡献者，各回链接指向固定修订。转录与其改编部分按 <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> 分享。</p></div>'
}
$('#finder').onsubmit=e=>{e.preventDefault();let v=$('#q').value.trim();if(v){let n=chapterNum(v);location.hash=n>=1&&n<=100?'chapter/'+n:'search/'+encodeURIComponent(v)}}
window.addEventListener('hashchange',()=>{if(!D)return;let a=location.hash.split('/');if(a[0]!='#map'||+a[2]!=P){zoom=1}if(tour&&a[0]=='#map'&&((+a[2]&&+a[2]!=tour.stops[tour.at])||+a[1]!=T||(!+a[2]&&a[3]&&+a[3]!=zone)))tour=null;render();scrollTo(0,0)})
modal.onclick=e=>{if(e.target===modal||e.target.closest('a'))modal.close()}
Promise.all(['data','frames'].map(k=>fetch(k+'.json').then(r=>r.json()))).then(([d,f])=>{D=d;M=f;render()}).catch(e=>{page.textContent='图册未能展开。请通过网页地址打开或刷新。';console.error(e)})
