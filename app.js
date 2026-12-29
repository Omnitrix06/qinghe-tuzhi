function series(i,p){
 i=D.people[i-1]?i:1
 let name=who(i),f=D.faces[i-1],a=D.episodes.filter(x=>x[8].includes(name)),sz=24,total=Math.max(1,Math.ceil(a.length/sz))
 p=Math.max(Math.min(p||1,total),1)
 let batch=a.slice((p-1)*sz,p*sz),pages=total>1?'<div class="row">'+seq(total,k=>link('#compare/'+i+'/'+k,(k-1)*sz+1+'–'+Math.min(k*sz,a.length),p===k?'chip selected':'chip'))+'</div>':''
 return '<div class="row">'+link('#person/'+i,'← '+name+'的行迹与衣冠','chip')+'<select aria-label="切换对照人物" onchange="location.hash=\'compare/\'+this.value">'+D.people.map((x,j)=>'<option value="'+(j+1)+'" '+(i===j+1?'selected':'')+'>'+esc(x[0])+'</option>').join('')+'</select></div>'+
 '<div class="study"><aside class="exemplar"><h2>'+esc(name)+'</h2>'+art(refThumb(i),'',name)+'<p>'+esc(f.attested)+'</p><details><summary>哪些是推绘</summary>'+esc(f.inferred)+'</details></aside>'+
 '<section><h2>逐回对照 · '+a.length+' 幅</h2><p>按回次排列与此人有关的事件。群像或一连串动作只画其中一刻，点开可读经过、对照衣饰和原句。</p>'+pages+'<div class="contactsheet">'+
 batch.map(x=>'<button class="plate" onclick="showArt(\''+x[3]+'\')" title="'+esc(x[4])+'">'+art(x[3],'',x[4])+'<strong>第'+x[0]+'回 · '+x[7]+'幕</strong><small>'+esc(x[10]||where(x[1]))+'</small></button>').join('')+'</div>'+pages+'</section></div>'
}
function examples(){
 return '<h2>回看改绘细节</h2><div class="contactsheet">'+[['lian3_9','席上守灵与灵桌下的身影'],['ep2_4','花子虚二十四岁'],['add21_1','坐瓷凉墩的是金莲'],['add21_6','两盒礼与四个银钱'],['ep8_2','夜间炼度所戴的金冠'],['lian29_7','斗牌时王婆不在场'],['add26_1','孝哥周岁后沉睡'],['ep11_0','红罗盖袱和金宝瓶']].map(([k,c])=>{
 let x=D.episodes.find(v=>v[3]===k)
 return '<button class="plate" onclick="showArt(\''+k+'\')">'+art(k,'',c)+'<small>第'+x[0]+'回</small><strong>'+esc(c)+'</strong></button>'
 }).join('')+'</div>'
}

function localRefs(rs){
 return '<div class="footRefs">'+rs.map(([n,word,p])=>'<div class="citeRow">'+link(p?'#read/'+n+'/'+p:'#chapter/'+n,'第'+n+'回'+(p?' · '+p+'段':'')+'　「'+word+'」')+source(n)+'</div>').join('')+'</div>'
}
function leadScenes(s,n){
 let a=byStory(n),boxes=a.filter(x=>x[1]!==0).map(x=>x[1]),who=groups(a.flatMap(x=>x[8])).filter(k=>personId(k))
 return '<section class="chapterLead"><div class="row"><small>循地点</small>'+groups(boxes).map(k=>toPlace(k,n,where(k))).join('')+'</div><div class="row"><small>看人物</small>'+namesLine(who)+'</div></section>'
}
function passageRefs(n,p,s){
 const a=D.people.map(([name,alias],i)=>alias.split(' ').some(k=>k.length>1&&s.includes(k)&&!(k=='月姐'&&n!==1&&i===1))?name:'').filter(Boolean)
 let rooms=D.rooms.filter(r=>r[1]===n&&s.includes(r[2].split('·')[0].trim())),att=D.looks.filter(x=>x[1]==n&&x[7]?.[1]===p&&['原文有据','部分有据'].includes(x[6]))
 let refs=D.plans.filter(r=>r.refs.some(z=>z[0]==n&&z[2]==p)),seen=[]
 let local=D.faces.flatMap(r=>r.refs.filter(z=>z[0]==n&&z[2]==p).map(z=>[r.name,z[1]]))
 let ca=local.map(([name,w])=>link('#person/'+personId(name),name+' · '+w,'chip')).join('')
 return '<div class="bookRefs">'+(ca?'<h3>本段的容貌和身份依据</h3><div class="row">'+ca+'</div>':'')+
 (a.length?'<h3>这段提到的人物</h3><small>姓名与称谓检字，含转述和回忆。</small><div class="actors">'+namesLine(a,true,n)+'</div>':'')+
 (att.length?'<h3>本段衣饰</h3>'+allWear(att):'')+
 (refs.length?'<h3>这段提到的建筑</h3><div class="journalBody">'+refs.map(r=>'<a href="'+url(n,r.id,mapOf(r.id))+'">'+art(planKey(r.id,n)||stage(r.id,n)[0])+'<b>'+esc(r.name)+'</b><small> '+esc(r.level)+'</small></a>').join('')+'</div>':'')+
 (rooms.length?'<div class="grid rooms">'+rooms.map(roomCard).join('')+'</div>':'')+'</div>'
}
function moreAt(i,n){
 let data=byStory(n).filter(x=>(x[14]||[]).includes(i))
 return data.length?'<div class="note">本回在别处提及此地，相关画面按讲述地点收录。</div><div class="journalBody">'+data.map(y=>storycard(y,true)).join('')+'</div>':''
}
function routeByTime(i,ob){
 const list=ob.route||[]
 if(i===1){
 let first=['门面五间，纵深七进','仪门','大厅']
 if(T<16)return [...first,T<9?'旧园楼院（后见）':'金莲住楼下三间','芙蓉亭（第10回见）',T<14?'隔墙为花宅':'便门通花宅']
 if(T<19)return [...first,'旧园',T<17?'拆花宅扩园':T<18?'撤匠停工':'复工上梁']
 if(T>=96)return [...first,'倾圮园墙','旧楼空房',T>=100?T>100?'返家开门':'阖门避兵':'残存厨柜']
 return [...first,'鹿顶钻山','花园角门','木香棚','小卷棚翡翠轩']
 }
 if(i===2&&T>=16)return ['花宅旧址',T<19?'并址施工':'已经并入西门宅花园']
 if(i===6&&T>=86)return ['王婆改业','驴两头','石磨一盘','罗柜一张','里间']
 if(i===14&&T<92)return ['陈宅','正房三间与耳房（据第92回）']
 if(i===7&&T>=48)return [...list,'添盖平房两间']
 if(i===9&&T<35)return ['祖茔','卷棚、房屋为后期增建']
 if(i===10&&T<89)return ['永福寺','方丈','后面五间大禅堂（据第49回）']
 if(i===20&&T<61)return ['新市街','门面两间','前后两层合四间']
 return list
}
function linkScene(x){return '#story/'+x[3]}
function copyScene(key){
 let u=location.href.split('#')[0]+'#story/'+key
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(u).then(()=>{if($('#copyScene'))$('#copyScene').textContent='已复制这一幅的地址'}).catch(()=>window.prompt('画面地址',u))
 else window.prompt('画面地址',u)
}
function placeAvailable(i,n){return !(i==2&&n>=16||i==6&&n>=86)}

function otherSpots(n=0){
 let a=D.episodes.filter(x=>!x[1]&&x[10]&&(!n||n===x[0]))
 return a.length?'<div class="moreSpots"><h3>'+(n?'本回街巷与外地':'未单独定位的地点')+'</h3><div class="row">'+groups(a.map(x=>x[10])).map(extraPlace).join('')+'</div></div>':''
}
function goTime(t){
 play=false;tour=null
 let n=Math.floor(+t),target=P?zone:epAt(n)
 location.hash=url(t,P,target)
}
function epAt(n){let k=ep(n)[1];return k?mapOf(k):0}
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
 (atsite.length?allWear(atsite):'')+(extra.length?'<h3>同期情节</h3>'+extra.slice(0,3).map(e=>storycard(e,true)).join('')+(P&&extra.length>3?btn('jumpLog()','翻看此地所有纪事'):''):'')+(onother.length?'<h3>本回其他地点</h3>'+allWear(onother):'')+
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
 '<div class="row herePlaces">'+groups(byStory(ch()).filter(x=>x[1]).map(x=>x[1])).map(i=>toPlace(i,T,where(i)+' · '+byStory(ch()).filter(x=>x[1]==i).length+'幅')).join('')+'</div>'+otherSpots(ch())+(current.length?current.map(historyRow).join(''):'<p class="quiet">本回未另记房屋改造，沿用上一时段的格局。可进入建筑翻查此前与此后的陈设。</p>')+
 '<details><summary>各地沿革 · '+D.times.length+' 条</summary>'+D.times.map(historyRow).join('')+'</details>'
}
function directory(){
 openBox('<div class="reader">'+head('图中地点','入门看院')+[0,1,2].map((z,i)=>'<h3>'+['城内','郊野','外埠'][i]+'</h3><div class="row">'+D.builds.map((x,j)=>mapOf(j+1)==z?toPlace(j+1):'').join('')+'</div>').join('')+otherSpots()+'</div>')
}
function roomAlive(r){
 let [b,n,t,d,k]=r
 let ends={r2_4:29,r2_5:86,r2_6:62,r2_7:59,r4_0:65,r4_1:63,r4_2:67,r4_3:67,r4_4:67,r4_5:80,r4_7:81,r5_2:91,r5_3:96,up1_7:19,s1_0:14,s1_1:16,s1_2:17,s1_3:18,s1_4:19,s2_0:18,s2_1:19.5,s2_2:33,s2_3:33,s2_4:33.5,s2_5:81,s2_8:81,s3_5:60,s3_6:81,s4_0:1,s4_2:3,s4_4:8,s5_2:87,s6_6:35,s6_7:48,s7_5:89,s10_1:62}
 if(['s1_7','s1_8','s2_6','s2_7','s3_0','s4_5','s4_6','s4_7','s7_3','s7_4','s9_1','s9_3','r3_8','r4_6','r2_8'].includes(k))return n==ch()
 let start=({s2_0:17.5,s2_2:19.5,s2_5:33.5,r4_7:79.5,r5_8:100.5})[k]||n
 if(b==6&&T>=86&&['s4_8','s5_0','s5_1'].includes(k))return false;if(b==7&&T<39)return false;if(b==2&&T>=16&&k=='up1_7')return false;if(b==1&&['r1_2','r1_3','r1_6','r1_7','r2_0','r2_1','r2_3'].includes(k))start=1;if(b==1&&['r1_4','r1_5','r3_1','r3_2','r3_3','r3_4','r3_5','r3_6','r3_7'].includes(k))start=19;if(k=='r2_2')start=7;if(k=='r2_6')start=19.5;if(['s1_5','s1_6'].includes(k))start=1;if(k=='s4_1')start=1;if(k=='s6_1')start=86;return T>=start&&T<(ends[k]||101)
}
function roomCard(v){
 let [b,n,t,d,k]=v
 return '<article class="room">'+gallery(k,t,'第'+n+'回 · '+(roomAlive(v)?'此期可看':'别期图证'))+'<small>'+esc(d)+'</small><div class="row">'+link(url(n,b,zone,k),'转到本回','chip')+source(n)+'</div></article>'
}
function planKey(i,t=T){
 if(i==1||i==2&&t>=16)return t<16?'yuan1':t<19?'yuan2':t>=96?'yuan3':t>=62&&t<67||t>=79.5&&t<80?'yuan4':'garden'
 if(i==6&&t>=86)return 'suppplan_0'
 if(i==7&&t>=48)return 'suppplan_1'
 if(i==8&&t>=87&&t<97)return 'suppplan_8'
 if(i==13&&t<72)return 'suppplan_3'
 if(i==14&&t>=92)return 'suppplan_4'
 if(i==27&&t>=98)return 'suppplan_5'
 if(i==29)return 'suppplan_6'
 if(i==22||i==24)return ''
 if(i>=2&&i<=28)return 'zplan'+(1+Math.floor((i-2)/9))+'_'+((i-2)%9)
 return ''
}
function periodHint(i){
 if(i==1||i==2&&T>=16){
 return T<16?'楼院、芙蓉亭据第9、10回回看。花宅仍在墙外。'+(T>=14?'两宅新通便门。':''):T<19?(['旧墙已拆，园址在建。','匠人撤去，尚未完工。','工匠重回，继续上梁。'][ch()-16]||'扩园中'):T>=96?'园墙欹损。旧房只见残存家具。'+(T>=100?T>100?'返家重开。':'全家锁门避兵。':''):T>=79.5?'西门庆身后，参看锁房、歇业和各房去留。':T>=62&&T<67?'天井临时搭棚。各类丧棚按回次增撤。':T>=73?'藏春坞已添地炕，墙外烧火。':'新园与旧宅合看。大卷棚为聚景堂，三间小卷棚为翡翠轩。'
 }
 if(i==6&&T>=86)return '第86回才交代王婆已不卖茶。驴、石磨、罗柜为原文所记，布置为推绘。'
 if(i==13&&T<72)return '从扁食巷后门入宅所见。节义堂在后，大厅世忠堂另见第72回。'
 if(i==14&&T>=92)return '三间正房的用途已改，大姐改住耳房，门首另开布铺。'
 if(i==7&&T<39)return '这是第39回起的石桥东新居。旧居在牛皮街，两处不能合看。'
 if(i==7&&T>=48)return '自第48回又盖两间平房，位置不详。'
 if(i==8)return T<94?'春梅初入府居西厢，后文可补知有三间。':T<97?'春梅迁正房五间。':'西厢三间改作敬济婚房，西书院留作书房。'
 if(i==4&&T<31||i==20&&T<60)return '下图依后来所见绘制，未将后来业主和用途提前。'
 return '后回可互证的部分沿用。门窗数量、比例和方位请以图下原文为准。'
}
function hotSpots(i){
 if(i==6&&T>=86)return [['磨盘',58,65,'suppplan_0'],['里间',60,22,'s5_2']]
 if(i==7&&T>=48)return [['平房',78,55,'suppplan_1'],['正宅',32,32,'s5_5'],['门面',31,80,'s5_3']]
 if(i==13&&T<72)return [['夹道',24,46,'suppplan_3'],['后堂',80,20,'s8_6']]
 if(i==14&&T>=92)return [['布铺',39,78,'up1_6'],['正房',48,23,'s8_7']]
 if(i==27&&T>=98)return [['楼上',50,29,'suppplan_5']]
 if(i==29)return [['倒座',20,59,'suppplan_6']]
 let base=[['仪门',29,70,'r1_2'],['大厅',29,39,'r1_3'],['上房',29,12,'r2_0'],['厨房',9,30,'r1_7'],['生药铺',23,91,'r1_0']]
 if(i==1||i==2&&T>=16){
 if(T<19)base.push(['芙蓉亭',61,48,'r3_0'],[T>=9?'金莲房':'楼院',79,16,T>=9?'r2_4':'up1_7'],[T>=16?'工地':'花宅',91,33,T>=16?'s1_2':'@2'])
 else{base.push(['卧云亭',67,16,'r3_5'],['翡翠轩',66,45,'r3_6'],['葡萄架',67,73,'r3_4'],[T>=86?'旧房':'金莲房',79,10,T>=96?'r5_7':T>=91?'r5_3':T>=86?'r5_2':T>=29?'r2_5':'r2_4'],[T<19.5?'玩花楼':T>=62?'瓶儿故室':'瓶儿房',88,24,T<19.5?'r3_1':T>=96?'r5_6':T>=80?'r4_8':T>=65?'r4_5':T>=62?'r4_0':T>=30&&T<59?'r2_7':'r2_6'])
 if(T>=20&&T<96)base.push(['解当铺',66,92,T>=95?'r5_4':'r1_1'])
 if(T>=62&&T<67||T>=79.5&&T<80)base.push(['丧棚',29,54,T>=79?'r4_7':T>=63?'r4_2':'r4_1'])
 if(T>=73)base.push(['藏春坞',65,31,'suppplan_2'])}
 return base}
 return ({2:[['隔墙',17,58,'s1_0']],3:[['门面',50,86,T>=81?'s3_1':T>=33.5?'s2_5':T>=17.5&&T<19.5?'s2_1':'s1_8'],['仪门',52,55,'s1_5'],['后进',52,21,'s1_6']],4:[['门面',50,86,T>=81?'s3_8':T>=60?'s3_6':'s3_5'],['三间厅',52,55,'s3_2'],['后楼',52,21,'s3_3']],5:[['楼宅',52,36,'s4_1'],['帘下',46,80,'s4_3']],6:[['里间',56,25,'s5_1'],['茶局',48,72,'s5_0']],7:[['厨房',52,12,'s5_6'],['卧房',52,38,'s5_5'],['客位',52,68,'s5_4']],8:[['正房',51,20,'s6_2'],['西厢',23,48,T>=97?'s6_3':'s6_1'],['前厅',52,76,'s5_8']],9:[['卷棚',40,50,'s7_0'],['坟门',57,80,'s6_8']],10:[['殿宇',51,47,T>=89?'s7_6':'s7_4'],['寺后',57,13,'s7_8']],11:[['前窗',52,58,'s8_1']],12:[['倒座',50,75,'s8_4']],13:[['大厅',51,62,'s8_5'],['后堂',49,21,'s8_6']],14:[['正房',55,32,'s8_7']],15:[['公堂',48,50,'s9_0']],16:[['提刑院',50,45,'s9_2']],17:[['道院',50,31,'s9_4']],18:[['宴饮',48,54,'s9_5']],19:[['爱月轩',51,45,'s9_8']],20:[['房屋',51,37,'s10_1']]})[i]||[]
}
function placePlan(i){
 let obj=D.plans[i-1],key=planKey(i),h=stage(i)[1],pts=hotSpots(i),curr=(i==2&&T>=16?1:i)
 let fig=key?'<div class="lot">'+art(key,'',where(i)+'院落示意')+pts.map(([name,x,y,k])=>'<a style="left:'+x+'%;top:'+y+'%" href="'+(k[0]=='@'?url(T,2,0):url(T,curr,mapOf(curr),k))+'">'+esc(name)+'</a>').join('')+'</div>':''
 let r=routeByTime(i,obj)
 return '<section class="overview"><div class="row">'+tag(obj.level=='明写'?'原文有据 · 布局推绘':obj.level=='局部'?'局部关系 · 推绘':'格局未详')+'<b>'+esc(h)+'</b>'+(key?btn("showArt('"+key+"')",'看大图'):'')+'</div>'+fig+
 '<div class="pathList">'+r.map((x,j)=>'<span>'+esc(x)+'</span>').join('<i>·</i>')+'</div><p>'+esc(periodHint(i))+'</p><details><summary>全书布局依据 · '+obj.refs.length+' 处</summary><p>'+esc(obj.text)+'</p>'+refs(obj.refs)+'</details></section>'
}
function building(){
 let i=P,[k,l]=stage(i),rows=D.rooms.filter(x=>x[0]==i),hit=rows.find(x=>x[4]==focusRoom),live=rows.filter(roomAlive),hist=D.times.filter(x=>x[1].includes(i)),a=D.episodes.filter(x=>x[1]==i||x[14]?.includes(i)),sc=a.filter(x=>x[0]==ch()).sort(chrono),wear=D.looks.filter(x=>x[2]==i)
 let periods=groups([...(dates[i]||[]),...hist.map(e=>timeFor(e[0])),T]).sort((a,b)=>a-b)
 return '<div class="maphead">'+link(url(T,0,zone),'← 返回地图','chip')+'<div class="row">'+btn('directory()','换一处')+(i<=25?btn('chooseRoute('+i+','+(i==1?3:1)+')','从这里出发','primary'):'')+'</div></div><div class="row"><h1>'+esc(i==6&&T>=86?'王婆家 · 磨房':i==2&&T>=16?'花宅旧址':where(i))+'</h1>'+tag('第'+timeStr(T)+'回')+(a.length?btn("jumpLog()","此地纪事 · "+a.length+" 幅"):'')+'</div>'+
 '<div class="strip">'+periods.map(t=>link(url(t,i),timeStr(t)+'回 '+({1:{7:'玉楼西厢',14:'便门相通',31:'大厅西厢书房',73:'藏春坞添地炕',95:'来兴房新婚'},8:{87:'西厢三间'},27:{93:'临清酒楼',94:'第二间阁'}}[i]?.[t]||stage(i,t)[1]),t==T?'chip selected':'chip')).join('')+'</div>'+placePlan(i)+
 (hit?'<section id="picked" class="front">'+gallery(hit[4],hit[2],'第'+hit[1]+'回 · '+hit[3])+'<div>'+link(url(T,i),'收起近景，返回总图','chip')+source(hit[1])+'</div></section>':'')+
 (rows.length?'<h3>院落与房间</h3><div class="row">'+rows.map(r=>link(url(T,i,zone,r[4]),r[2],r[4]==focusRoom?'chip selected':'chip')).join('')+'</div>':'')+
 (sc.length?'<h2>第'+ch()+'回 · 在此发生</h2><div class="journalBody">'+sc.map(x=>storycard(x,true)).join('')+'</div>':'<p class="quiet">本回尚无此地专幅，可翻阅历回纪事。</p>')+
 chronicle('house',i)+'<h2>此期景物</h2><section class="front">'+gallery(k,l,'第'+timeStr(T)+'回 · 景物或局部参照')+'</section>'+
 (live.length?'<div class="grid rooms">'+live.map(roomCard).join('')+'</div>':'')+
 (rows.length>live.length?'<details><summary>其他时段与后来补见 · '+(rows.length-live.length)+'</summary><div class="grid rooms">'+rows.filter(x=>!roomAlive(x)).map(roomCard).join('')+'</div></details>':'')+
 (hist.length?'<details open><summary>此地沿革 · '+hist.length+'</summary>'+hist.map(historyRow).join('')+'</details>':'')+
 (wear.length?'<details><summary>此地全部衣冠 · '+wear.length+'</summary>'+allWear(wear,'wide')+'</details>':'')
}
function jumpLog(){$('#loghouse')?.scrollIntoView({block:'start'})}
function textMark(s,exact){
 let t=esc(s),used=new Set()
 for(let x of [...exact].sort((a,b)=>b[5].length-a[5].length)){
  let w=esc(x[5])
  if(!w||[...used].some(v=>v.includes(w)))continue
  t=t.replace(w,()=>'<mark>'+w+'</mark>');used.add(w)
 }
 return t
}
function readPassage(n=1,p=1){
 n=Math.min(100,Math.max(1,n));let r=D.chapters[n-1],s=r.full,sc=byStory(n)
 p=Math.max(1,Math.min(p,s.length))
 let all=sc,exact=all.filter(x=>x[6]==p)
 let nearest=[...all].sort((a,b)=>Math.abs(a[6]-p)-Math.abs(b[6]-p))[0]
 let prev=p>1?n+'/'+(p-1):n>1?n-1+'/'+D.chapters[n-2].full.length:'',next=p<s.length?n+'/'+(p+1):n<100?n+1+'/1':''
 return '<div class="row">'+link('#chapter/'+n,'← 本回图序','chip')+link('#stories/'+n,'百回目录','chip')+link(url(n,0,epAt(n)),'地图','chip')+'</div>'+
 head('崇祯本 · 第'+n+'回',r.title)+'<div class="row">'+link('#read/'+n+'/1','逐段读原书 · '+r.full.length+' 段','chip selected')+tag('本回 '+sc.length+' 幅')+btn("showArt('"+sc[0][3]+"')",'从第一幅读起')+'</div>'+
 '<div class="sceneNav">'+(prev?link('#read/'+prev,'← 上一段','chip'):'<span></span>')+
 '<select aria-label="跳到原文段落" onchange="location.hash=\'read/'+n+'/\' +this.value">'+seq(s.length,j=>'<option value="'+j+'" '+(j==p?'selected':'')+'>第 '+j+' / '+s.length+' 段　'+(all.some(x=>x[6]==j)?'有图 · ':'')+esc(s[j-1].slice(0,10))+'</option>')+'</select>'+
 (next?link('#read/'+next,'下一段 →','chip'):'<span></span>')+'</div><div class="reading"><section>'+
 (exact.length?'<b>本段取景 · '+exact.length+' 幅</b>'+exact.map(e=>storycard(e,true)).join(''):'<div class="note">这一段还没有独立取景。下图是本回第'+nearest[6]+'段的画面，供前后对读。</div>'+storycard(nearest,true))+
 '</section><section class="transcript">'+source(n)+'<p>'+textMark(s[p-1],exact)+'</p>'+passageRefs(n,p,s[p-1])+'<small>维基文库贡献者整理 · 崇祯本简体转换 · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></small></section></div>'+
 '<div class="row">'+(prev?link('#read/'+prev,'← 上一段','chip'):'')+(next?link('#read/'+next,'下一段 →','chip selected'):'')+'</div>'
}
function matches(q){
 let hits=[]
 D.chapters.forEach(r=>r.full.forEach((s,j)=>{let k=s.indexOf(q);if(k!=-1)hits.push([r.n,j+1,s.slice(Math.max(k-18,0),k+q.length+23)])}))
 return hits
}
function results(q){
 let a=matches(q),z=D.episodes.filter(e=>[e[2],e[4],e[5],e[8].join(' '),e[9].join(' '),e[10],e[11],e[1]?where(e[1]):''].join(' ').includes(q)).sort(chrono)
 return (z.length?'<h2>情节画 · '+z.length+'</h2><div class="journalBody">'+z.slice(0,6).map(x=>storycard(x,true)).join('')+'</div>'+(z.length>6?'<details><summary>其余 '+(z.length-6)+' 幅</summary><div class="journalBody">'+z.slice(6).map(x=>storycard(x,true)).join('')+'</div></details>':''):'')+
 (a.length?'<h2>崇祯本正文 · '+a.length+' 段</h2><details '+(a.length<=8?'open':'')+'><summary>查看原文命中，含对话、追叙和同名</summary><div class="footRefs">'+a.map(([n,j,s])=>link('#read/'+n+'/'+j,'第'+n+'回 · '+j+'段　…'+s+'…')).join('')+'</div></details>':'')
}
function pageCoverage(){
 let total=D.chapters.reduce((a,x)=>a+x.full.length,0),painted=new Set(D.episodes.map(x=>x[0]+'-'+x[6])).size
 return '<h2>逐段图文对照</h2><p>全书 '+total+' 个电子本段落中，'+painted+' 段有取景检字，另 '+(total-painted)+' 段尚无独立取景。一个段落有时包含多个动作，有时只是一句诗。段数不能表示已画全的事件数。</p><details><summary>逐回检查图与原文</summary><p>深色数字为已有取景的段落。点段号可以查原文。</p><label><input type="checkbox" onchange="this.closest(&quot;details&quot;).classList.toggle(&quot;gapsonly&quot;,this.checked)"> 只列尚未单独取景的段落</label>'+D.chapters.map(r=>{
 let sc=byStory(r.n),a=new Set(sc.map(x=>x[6]))
 return '<div class="record"><b>'+link('#chapter/'+r.n,'第 '+r.n+' 回　'+sc.length+' 幅')+'</b>　取景 '+a.size+' / '+r.full.length+' 段<div class="row">'+seq(r.full.length,j=>link('#read/'+r.n+'/'+j,j,'chip '+(a.has(j)?'selected':'')))+'</div></div>'
 }).join('')+'</details>'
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
 attachMap();if(focusRoom)requestAnimationFrame(()=>$('#picked')?.scrollIntoView({block:'start'}))
 }else if(view=='compare')page.innerHTML=series(+a,+b)
 else if(view=='people')page.innerHTML=peoplePage()
 else if(view=='locale'){
 let name=decodeURIComponent(a||'')
 page.innerHTML=link(url(T,0,zone),'← 舆图','chip')+head('卷中地点',name,'此处未另定地图坐标。点画面可看原文与相邻情节。')+chronicle('small',name)
 }
 else if(view=='figure')page.innerHTML=figure(decodeURIComponent(a||''))
 else if(view=='story'){
 let x=D.episodes.find(v=>v[3]===a);page.innerHTML=chapterPage(x?.[0]||1);if(x)showScene(x)
 }
 else if(view=='read')page.innerHTML=readPassage(+a||1,+b||1)
 else if(view=='person')page.innerHTML=personPage(D.people[a-1]?+a:1)
 else if(view=='stories')page.innerHTML=storyPage(+a||1)
 else if(view=='chapter')page.innerHTML=chapterPage(D.chapters[a-1]?+a:1)
 else if(view=='search')page.innerHTML=searchPage(decodeURIComponent(a||''))
 else page.innerHTML=auditPage()
 $$('nav a').forEach((el,i)=>el.classList.toggle('active',[['map'],['people','person','figure'],['stories','chapter','read','story'],['audit']][i].includes(view)))
 document.querySelector('nav a').href=url(T,0,zone)
 let chosen=$('.strip .selected');if(chosen){let strip=chosen.parentElement;strip.scrollLeft=chosen.offsetLeft-strip.offsetLeft-strip.clientWidth/2}
 document.title=(P&&view=='map'?where(P)+' · ':view=='map'?'第'+ch()+'回 · ':'')+'清河图志'
}
function peoplePage(){
 return head('人物别卷 · 三十六人','行迹与衣冠','点姓名，按回看行迹、同场人物、容貌与衣冠。')+
 '<section class="portraits">'+D.people.map(([name],i)=>{let ll=D.looks.filter(x=>x[0]==i+1);return '<a href="#person/'+(i+1)+'">'+art(i<6&&M['portrait1_'+i]?'portrait1_'+i:ll[0][5],'',name)+'<b>'+name+'</b><small>'+ll.length+' 套</small></a>'}).join('')+'</section>'+head('出现在画中的人物','其他人物行迹')+'<div class="row">'+namesLine(groups(D.episodes.flatMap(e=>e[8])).filter(n=>!personId(n)))+'</div>'+head('正文人名补检','更多人物','以下是字面命中，可查所在回次。此栏包括别号、称谓和未单独绘像的人物。')+'<div class="row">'+[...new Set(D.chapters.flatMap(y=>y.others))].map(qlink).join('')+'</div>'
}
let attestedOnly=false
function pickWardrobe(){attestedOnly=!attestedOnly;render()}
function personPage(i){
 let record=D.faces[i-1];let [name,aliases,src,face]=D.people[i-1],all=D.looks.filter(x=>x[0]==i),list=all.filter(v=>!attestedOnly||v[6]=='原文有据'||v[6]=='部分有据'),ns=D.chapters.filter(c=>c.names.includes(i))
 return '<div class="row">'+link('#people','← 全部人物','chip')+link('#compare/'+i,'逐回对照情节图','chip selected')+link('#person/'+(i==36?1:i+1),'下一位 →','chip')+'</div>'+
 '<section class="identity">'+art(refThumb(i),'',name)+'<div>'+head('衣冠别卷 · '+list.length+' 套',name,face)+
 '<div class="row">'+(src?src.split(',').map(n=>source(+n)).join(''):'')+'</div></div></section>'+
 '<p class="quiet">'+esc(record.inferred)+'</p><details><summary>原书形貌与身份依据 · '+record.refs.length+' 处</summary>'+refs(record.refs)+'</details>'+
 chronicle('actor',name)+chronicle('mention',name)+'<h2>分回衣冠</h2>'+
 '<div class="row">'+btn('pickWardrobe()',attestedOnly?'显示全部穿搭':'只看崇祯本有衣饰依据的图','primary')+'<small>当前 '+list.length+' / '+all.length+' 套。'+(attestedOnly?'含部分有据，补绘处见图注。':'含参绘和推定。')+'</small></div><br>'+(list.length?'':'<p>该人物暂未单列有明确衣饰依据的图。可切回全部穿搭查看推绘。</p>')+
 '<div class="fashion">'+list.map(x=>{let [id,n,b,t,v,k,r,w]=x;return '<article>'+gallery(k,t,'第'+n+'回 · '+where(b))+tag(r,r=='原文有据'?'':'muted')+'<p>'+v+'</p>'+(w.length?'<small>检字「'+w[0]+'」 · 正文第'+w[1]+'段</small>':'')+'<div class="row">'+toCh(n)+(b?toPlace(b,n,'进此地'):'')+source(n)+'</div></article>'}).join('')+'</div>'+
 '<h3>正文姓名与别称命中 · '+ns.length+' 回</h3><div class="row">'+ns.map(x=>toCh(x.n)).join('')+'</div>'
}
function storyPage(v){
 let start=(Math.ceil(Math.min(v,100)/10)-1)*10+1
 return head('崇祯本 · 每回入画','百回故事','全书共 '+D.episodes.length+' 幅情节画。选回看情节、同回衣冠和地点。按先后翻画，点图可连读，也可对照各回原文。')+
 '<div class="row pager">'+seq(10,j=>link('#stories/'+(10*j-9),(10*j-9)+'—'+10*j,10*j-9==start?'selected chip':'chip'))+'</div>'+
 '<div class="chapters">'+D.chapters.slice(start-1,start+9).map(y=>'<a href="#chapter/'+y.n+'">'+art(ep(y.n)[3],'',ep(y.n)[2])+'<b>第'+y.n+'回　'+ep(y.n)[2]+' · '+byStory(y.n).length+' 幅</b><small>'+y.title+'</small></a>').join('')+'</div>'
}
function witness(r){
 return '<div class="note"><b>原回检字</b>　崇祯本正文第'+r.witness[1]+'段，可查「'+r.witness[0]+'」。'+source(r.n)+'<br><small>对校本回目　'+r.alt+'　<a href="'+r.b+'" target="_blank" rel="noopener">词话本原卷 ↗</a></small></div>'
}
function chapterPage(n){
 let r=D.chapters[n-1],sc=D.episodes.filter(x=>x[0]==n),looks=D.looks.filter(x=>x[1]==n),rooms=D.rooms.filter(x=>x[1]==n),ev=D.times.filter(x=>parseInt(x[0])==n),bs=D.builds.map((b,i)=>b[2].includes(n)?toPlace(i+1,n):'').join('')
 return '<div class="row">'+link('#stories/'+n,'← 百回目录','chip')+(n>1?link('#chapter/'+(n-1),'上回','chip'):'')+(n<100?link('#chapter/'+(n+1),'下回','chip'):'')+
 link(url(n,0,epAt(n)),'此回地图 →','chip selected')+'</div>'+
 head('崇祯本 · 第'+n+'回',r.title)+'<div class="row">'+link('#read/'+n+'/1','逐段读原书 · '+r.full.length+' 段','chip selected')+tag('本回 '+sc.length+' 幅')+btn("showArt('"+sc[0][3]+"')",'从第一幅读起')+'</div>'+
 leadScenes('',n)+otherSpots(n)+'<div class="chapter"><div class="grid">'+sc.map(e=>storycard(e,true)).join('')+'</div><div><h3>地点与沿革</h3><div class="row">'+(bs||'本回地点另见原文')+'</div>'+ev.map(historyRow).join('')+witness(r)+'</div></div>'+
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
 let norm=s=>String(s).toLowerCase().replaceAll('經','经').replaceAll('濟','济').replaceAll('陳','陈').replaceAll('惠莲','蕙莲').replaceAll('緞','缎').replaceAll('段子','缎子').replaceAll('门慶','门庆').replaceAll('門','门').replaceAll('慶','庆').replaceAll('蓮','莲').replaceAll('吳','吴').replaceAll('兒','儿').replaceAll('綠','绿').replaceAll('鳳','凤')
 let has=s=>norm(s).includes(norm(q))
 let person=D.people.map((x,i)=>has(x.join(' '))?i+1:0).filter(Boolean),loc=D.builds.map((x,i)=>has(x[0]+' '+x[1])?i+1:0).filter(Boolean)
 let c=D.chapters.filter(r=>r.full.some(has)||has([r.title,r.alt,...r.others,...r.where,...r.dress].join(' '))||r.names.some(k=>person.includes(k))||D.episodes.some(x=>x[0]==r.n&&has(x.join(' '))))
 let rooms=D.rooms.filter(x=>has(x[2]+x[3])||loc.includes(x[0])),wear=D.looks.filter(x=>has(x[3]+x[4])||person.includes(x[0])),ts=D.times.filter(x=>has(x[2]+x[3]))
 return head('合检 · 图目与正文词条','「'+q+'」','可输入回数、地名、房间、姓名或衣料。检索范围包括百回正文、地点、图注与人物行迹。')+
 '<div class="row">'+person.map(k=>link('#person/'+k,who(k),'chip selected')).join('')+loc.map(i=>toPlace(i)).join('')+'</div><h2>相关回次 · '+c.length+'</h2><div class="row">'+c.map(y=>toCh(y.n)).join('')+'</div>'+
 results(q)+(wear.length?'<h2>衣冠 · '+wear.length+'</h2>'+allWear(wear,'wide'):'')+(rooms.length?'<h2>室内与陈设 · '+rooms.length+'</h2><div class="grid rooms">'+rooms.map(roomCard).join('')+'</div>':'')+
 (ts.length?'<h2>沿革 · '+ts.length+'</h2>'+ts.map(historyRow).join(''):'')+
 (!c.length&&!loc.length&&!person.length&&!ts.length&&!wear.length&&!rooms.length?'<p>暂未命中。试试「春梅」「紫纱」「绒线」「第十五回」。</p>':'')
}
function auditPage(){
 return '<div class="readable">'+head('读图凡例','版本与图证','据维基文库《金瓶梅》崇祯本一百回建图。万历词话本用于对校。每一回均保存两个来源的修订版本链接。')+
 '<h2>图上哪些能确定</h2><p>文字以崇祯本为先。见于正文的门面、层进、衣色和器物按回列入，画中比例、人物五官细部、没有记载的室内配置与颜色均有推绘。部分穿搭据词话本补绘并标注。绘画为 AI 辅助创作，借鉴《未尽》的工笔线描和淡彩，局部仍可能与文字有出入。</p><p>城里街巷、门牌位置和路线是便于游览的示意。玉皇庙在东门外，郊野图以分区示位。院落图不作测绘图使用，先后出现的宅名可用于跨回定位。地图上的局部画幅提示当前的营业、施工和仪式状态。</p>'+
 pageCoverage()+examples()+'<h2>人物对照</h2><p>情节画涉及已绘制设定的主要人物时，可在画下展开人物设定和衣饰对照。对照图保留建模时参照的形貌、年龄和着装依据。同一人在不同回次可能更衣、长大或留须。原书未说明的细节按推绘处理，同一事件中的人物也不一定在同一瞬间全部入镜。原著未说明时刻的，以章回和幕次为序。</p><h2>服饰依据</h2><p>服饰分原文有据、部分有据、参校与推绘。进入具体人物后，可只看底本有衣饰依据的图。服饰说明里的检字与段号用于回查，精确到配饰和针法仍须核对正文。</p><h2>校读记录</h2><p>两本逐回提取正文，保留短句，剔除导航及脚注。对照时简化字形，合并部分异写并去除非汉字，再逐回做序列比对。下表列出归一字数和差异块数。章回错位、删改和异体都可能形成差异，不能据此判作错字。尚未与刻本影印页逐字人工校勘。</p>'+
 '<p>例一，第1回以玉皇庙结义起笔，打虎另列副图。例二，第15回的沉香、绿、大红比甲分属李娇儿、孟玉楼、潘金莲。例三，第91回崇祯本写金梁冠和大红通袖袍，柳黄裙取自词话本。第96回分别列春梅入门与更衣后的两套衣裙。</p>'+
 '<p>已画 '+D.episodes.length+' 幅情节、'+D.people.length+' 位主要人物、'+D.looks.length+' 套衣冠、'+D.builds.length+' 处地点。正文提到的人物和地点多于图数，未逐一绘制全书每次出入和换装。图目内外均可按已收关键词检索。</p>'+
 '<div class="tablewrap"><table><thead><tr><th>回</th><th>崇祯本回目</th><th>底本</th><th>词话本</th><th>差异块</th></tr></thead><tbody>'+D.chapters.map(r=>'<tr><td>'+r.n+'</td><td>'+link('#chapter/'+r.n,r.title)+'</td><td><a target="_blank" href="'+r.a+'">'+r.nc+' ↗</a></td><td><a target="_blank" href="'+r.b+'">'+r.nw+' ↗</a></td><td>'+r.blocks+'</td></tr>').join('')+'</tbody></table></div><p>原著署兰陵笑笑生。电子转录来源为维基文库贡献者，各回链接指向固定修订。转录与其改编部分按 <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> 分享。</p></div>'
}
$('#finder').onsubmit=e=>{e.preventDefault();let v=$('#q').value.trim();if(v){let n=chapterNum(v);location.hash=n>=1&&n<=100?'chapter/'+n:'search/'+encodeURIComponent(v)}}
window.addEventListener('hashchange',()=>{if(!D)return;let a=location.hash.split('/');if(a[0]!='#map'||+a[2]!=P){zoom=1}if(tour&&a[0]=='#map'&&((+a[2]&&+a[2]!=tour.stops[tour.at])||+a[1]!=T||(!+a[2]&&a[3]&&+a[3]!=zone)))tour=null;render();scrollTo(0,0)})
modal.onclick=e=>{if(e.target===modal||e.target.closest('a'))modal.close()}
Promise.all(['data','frames'].map(k=>fetch(k+'.json?v=32').then(r=>r.json()))).then(([d,f])=>{D=d;M=f;render()}).catch(e=>{page.textContent='图册未能展开。请通过网页地址打开或刷新。';console.error(e)})
