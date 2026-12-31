'use strict'
const keep=v=>{try{localStorage.setItem('qh-bookmark',JSON.stringify(v))}catch{}}
const getPos=()=>{try{let v=JSON.parse(localStorage.getItem('qh-bookmark'));if(v&&D.chapters[v.n-1]?.full[v.p-1])return v}catch{}}
const bookHref=(n,p=1,k='')=>'#book/'+n+'/'+p+(k?'/'+k:'')
const fromPainting=x=>bookHref(x[0],x[6],x[3])
let bookWatch=null
function leaveBook(){
 if(bookWatch){bookWatch.disconnect();bookWatch=null}
}
function gotoInk(el){
 if(!el)return
 el.scrollIntoView({block:'start'})
}
function setFont(delta){
 let e=$('.bookSheet')
 if(!e)return
 let size=Math.min(30,Math.max(16,parseInt(getComputedStyle(e).getPropertyValue('--bsize'))+delta))
 e.style.setProperty('--bsize',size+'px')
 try{localStorage.setItem('qh-type',size)}catch{}
}
function setLayout(v){
 let root=$('.bookSheet'),at=$('#bpara')?.value
 root.dataset.layout=v
 try{localStorage.setItem('qh-layout',v)}catch{}
 gotoInk(document.getElementById('p'+at))
}
function prose(s,hits){
 let last=0,html=''
 for(let [a,b] of hits.sort((x,y)=>x[0]-y[0])){
   if(b<=last)continue
   a=Math.max(last,a);html+=esc(s.slice(last,a))+'<mark>'+esc(s.slice(a,b))+'</mark>';last=b
 }
 return html+esc(s.slice(last))
}
function ill(x,ordinal){
 let [n,b,title,k,desc,w,p,ord,who,mentioned,spot,when,note]=x
 if(ordinal)ord=ordinal
 let tagLine=[spot||(b?where(b):''),when].filter(Boolean).join(' · ')
 const here=b?toPlace(b,storyMoment(x)):spot?extraPlace(spot):''
 const refs=mentioned.length?'<div class="row"><small>另有提及</small>'+namesLine(mentioned)+'</div>':''
 return '<figure id="i-'+k+'" class="leaf"><button type="button" class="inkimage" aria-label="放大画面 '+esc(title)+'" onclick="showArt(&quot;'+k+'&quot;)">'+art(k,'',title)+'</button><figcaption><small>第'+n+'回　图 '+ord+(tagLine?'　'+esc(tagLine):'')+'</small><b>'+esc(title)+'</b><span>'+esc(desc)+'</span>'+(note?'<em>'+esc(note)+'</em>':'')+'<div class="row">'+here+namesLine(who)+'</div>'+refs+'<div class="row">'+link('#story/'+k,'详看此图 ↗','leafLink')+'</div></figcaption></figure>'
}
function bookParagraph(n,p,s,frames,ordinals){
 // Source positions are exact quotation starts in Unicode code units. Group only
 // when the matching clauses end together or share a span of the quoted text.
 const slots=new Map()
 for(let x of frames){
  let start=s.indexOf(x[5])
  if(start<0||!x[5])continue
  let end=start+x[5].length
  if(!/[。！？；，、：」]/u.test(s[end-1])){
    let tail=s.slice(end).match(/^[^。！？；，：」]*[。！？；，：」][」』”]*/u)
    end=tail?end+tail[0].length:s.length
  }
  while(end<s.length&&/[。！？；，：」』”]/u.test(s[end]))end++
  if(!slots.has(end))slots.set(end,[])
  slots.get(end).push([start,start+x[5].length,x])
 }
 const beats=[]
 for(const [end,ls] of [...slots].sort((a,b)=>a[0]-b[0])){
   let start=Math.min(...ls.map(item=>item[0]))
   while(beats.length && beats[beats.length-1][0]>start){
     const earlier=beats.pop()[1]
     start=Math.min(start,...earlier.map(item=>item[0]))
     ls.unshift(...earlier)
   }
   beats.push([end,ls])
 }
 let pos=0,out=''
 for(let [end,ls] of beats){
   let hits=ls.map(([a,b])=>[Math.max(0,a-pos),b-pos])
   out+='<div class="bookBeat"><div class="words">'+prose(s.slice(pos,end),hits)+'</div><div class="inkpane">'+ls.sort((a,b)=>a[0]-b[0]).map(q=>ill(q[2],ordinals?.get(q[2][3]))).join('')+'</div></div>';pos=end
 }
 if(pos<s.length)out+='<div class="bookBeat"><div class="words">'+esc(s.slice(pos))+'</div></div>'
 return '<section class="bookP" id="p'+p+'" data-p="'+p+'"><a class="folio" href="#read/'+n+'/'+p+'" aria-label="第'+p+'段校读">'+p+'</a>'+out+'</section>'
}
function readBook(num,p0,key){
 let prev=getPos(),n=D.chapters[+num-1]?+num:prev?.n||1,r=D.chapters[n-1],p=r.full[+p0-1]?+p0:!num&&prev?+prev.p:1
 const frames=byStory(n),pr=new Map()
 if(!frames.some(x=>x[3]===key))key=''
 const ordinals=new Map(frames.map((x,i)=>[x[3],i+1]))
 frames.forEach(e=>{if(!pr.has(e[6]))pr.set(e[6],[]);pr.get(e[6]).push(e)})
 let layout='inline',size=21
 try{let v=localStorage.getItem('qh-layout');if(['inline','split','text'].includes(v))layout=v;size=Math.min(30,Math.max(16,+localStorage.getItem('qh-type')||21))}catch{}
 if(key)layout='inline'
 let options=(vals,v)=>vals.map(([a,b])=>'<option value="'+a+'" '+(a==v?'selected':'')+'>'+esc(b)+'</option>').join('')
 let choose=(id,label,fn,opts)=>'<select id="'+id+'" aria-label="'+label+'" onchange="'+fn+'">'+opts+'</select>'
 const chapterURL=t=>'#book/'+t
 let prevCh=n>1?link(chapterURL(n-1),'‹ 上一回','chip'):'',nextCh=n<100?link(chapterURL(n+1),'下一回 ›','chip selected'):''
 let select=choose('bchap','图文共读回目',"location.hash='book/'+this.value",options(D.chapters.map(c=>[c.n,'第'+c.n+'回　'+c.title]),n))
 let jump=choose('bpara','共读段落',"location.hash='book/"+n+"/'+this.value",options(r.full.map((s,i)=>[i+1,'第'+(i+1)+'段'+(pr.has(i+1)?' · '+pr.get(i+1).length+'图':'')+'　'+s.slice(0,12)]),p))
 let mode=choose('breadmode','阅读方式','setLayout(this.value)',options([['inline','随文插图'],['split','图文并排'],['text','只看原文']],layout))
 let resume=prev&&(prev.n!=n||prev.p!=p)?link(bookHref(prev.n,prev.p),'续读第'+prev.n+'回第'+prev.p+'段','chip'):''
 let main='<article class="bookSheet" style="--bsize:'+size+'px" data-layout="'+layout+'"><div class="bookHead"><small>金 瓶 梅　 ·　崇 祯 本　 /　第 '+n+' 回</small><h1>'+r.title.split(/\s+/).map(t=>'<span>'+esc(t)+'</span>').join('')+'</h1><div class="row">'+resume+toCh(n)+link(url(key?storyMoment(frames.find(x=>x[3]===key)):paragraphMoment(n,p),0,epAt(n)),'同回地图','chip')+source(n)+'</div></div>'+
 '<div class="bookBar">'+select+jump+mode+btn('setFont(-2)','字−')+btn('setFont(2)','字＋')+'</div>'+
 '<div class="bookInfo">'+tag('主要情节 '+frames.length+' 幅')+'<span>'+r.full.length+' 段原文</span>'+link('#chapter/'+n,'看本回图册','chip')+'</div>'+
 '<nav class="mainIndex" aria-label="本回主要情节">'+frames.map((x,i)=>link(fromPainting(x),String(i+1).padStart(2,'0')+'　'+x[2])).join('')+'</nav>'+
 '<div class="bookBody">'+r.full.map((s,i)=>bookParagraph(n,i+1,s,pr.get(i+1)||[],ordinals)).join('')+'</div>'+
 '<div class="row bookEnd">'+prevCh+link('#stories/'+n,'百回目录','chip')+nextCh+'</div><div class="colophon">维基文库贡献者整理 · 崇祯本电子文本简体转换　<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>。浅色标记对应取景原句。衣色、器物及未详处有推绘。</div></article>'
 requestAnimationFrame(()=>{
   if(view!='book')return
   let item=key&&document.getElementById('i-'+key)
   if(item){item.closest('.bookBeat').classList.add('is-pointed');gotoInk(item.closest('.bookBeat'))}
   else if(p>1||p0)gotoInk(document.getElementById('p'+p))
   if(!('IntersectionObserver' in window))return
   bookWatch=new IntersectionObserver(es=>{
    if(view!='book')return
    let current=es.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top).at(-1)
    if(current){let currentP=+current.target.dataset.p;$('#bpara').value=currentP;keep({n,p:currentP})}
   },{rootMargin:'-16% 0px -72% 0px',threshold:0})
   $$('.bookP').forEach(q=>bookWatch.observe(q))
 })
 return main
}
function likeness(){
 return '<section class="duo">'+[[14,'阔面棱棱','双目直竖，远望处犹如两点明星','脸侧和下颌棱角分明。浓平眉、鼻形和日晒肤色依画法推定。',1,43,'lian1_5'],[1,'头圆项短','两目雌雄，眉生二尾','额高，颏部方中带圆。眉尾分叉与鼻根浅纹为画法，原著未明记哪边眼睛更大。',29,10,'ep1_1']].map(([i,l,s,desc,n,p,k])=>{
 let key=i===14?'wuFace':'portrait1_0',x=D.episodes.find(x=>x[3]===k)
 return '<article><div class="duoTitle"><h2>'+who(i)+'</h2>'+link('#compare/'+i,'逐回对照 ↗','chip')+'</div>'+art(key,'',who(i))+'<h3>'+l+'</h3><p>'+s+'</p><small>'+esc(desc)+'</small><div class="row">'+link(bookHref(n,p),'原文 · 第'+n+'回','chip')+link('#person/'+i,'行迹与衣冠','chip')+'</div><button class="plate" onclick="showArt(&quot;'+k+'&quot;)">'+art(k,'',x[2])+'<strong>'+esc(x[2])+'</strong></button></article>'
 }).join('')+'</section>'+pairedScenes()+costumeChange()
}
function costumeChange(){
 const before=D.looks.find(l=>l[5]==='xiAtHome')
 const after=D.looks.find(l=>l[5]==='xiToTemple')
 const item=(suit,label)=>{
   return '<article><h3>'+label+'</h3><button class="plate" type="button" onclick="showArt(&quot;'+suit[5]+'&quot;)">'+art(suit[5],'',suit[3])+'</button><small>'+esc(suit[4])+'</small>'+link(bookHref(1,27),'对照原文 ↗','chip')+'</article>'
 }
 return '<section class="xiPair"><h2>西门庆赴会前后</h2><p>十月初三，西门庆请会友吃了早饭，临出门又换了一身。两套衣冠都沿用高额、分叉眉尾和方圆下颏。</p><div class="duo">'+item(before,'在家待客')+item(after,'更衣上庙')+'</div></section>'
}
function pairedScenes(){
 let pic=(k,t)=>{
   let x=D.episodes.find(x=>x[3]===k)
   return '<article><button class="plate" type="button" onclick="showArt(&quot;'+k+'&quot;)">'+art(k,'',x[2])+'<strong>'+esc(x[2])+'</strong></button><div><small>第'+x[0]+'回　·　第'+x[6]+'段</small><p>'+t+'</p>'+link(fromPainting(x),'对照原句 ↗','chip')+'</div></article>'
 }
 return '<section class="pairedScenes"><h2>两人在同一幅画里</h2>'+
 pic('add18_0','酒楼上咬着手指的是西门庆。看他高额、眉尾分叉，和街上骑白马的武松对照。武松脸宽，下颌棱角分明，头巾上簪着两朵银花。书里写西门庆隔街看他，两人没有在此相识。')+
 '<h2>武松初到清河时多大</h2><p>第一回有两种说法。街上写武松“二十四五年纪”，后来潘金莲当面问起，他却说“虚度二十八岁”。这两处相隔很近，画中沿用同一张年轻面孔。</p><div class="row">'+link(bookHref(1,43),'街上的描写','chip')+link(bookHref(1,57),'武松自报年纪','chip')+'</div>'+
 '<h2>武松重回清河</h2><article>'+art('wuElder','','第八十七回的武松')+'<div><small>第八十七回　·　第十二至十三段</small><p>王婆说武松有了胡茬，潘金莲又从帘内看出他发胖了。画中保留早年的宽颏和直视的双眼，面颊、颈项和须髭随之变化。</p><div class="row">'+link(bookHref(87,12),'看胡茬的描写','chip')+link(bookHref(87,13),'看身形的描写','chip')+'</div></div></article>'+
 pic('lian29_10','武松到王婆家兑银时，画中穿的是褐衣，额上裹帻。帻见于上次来访的描写，衣色和这天的装束据前文推绘。')+'</section>'
}

// A model describes a face. An outfit belongs to a particular scene.
function periodFace(i,n,x){
 const k=x?.[3],p=x?.[6]??0
 if(i===14)return n>=87?'wuElder':'wuFace'
 if(i===4){
  // 17.23 starts at the sickbed but ends with recovery. Prefer a scene's quote.
  if(n===17&&p===23){
   const body=D.chapters[16].full[22],a=x?.[5],pos=a?body.indexOf(a):-1
   if(pos<0||pos<body.indexOf('精神复旧'))return 'bingBrief'
  }
  if(n===60||n===61&&p<24)return 'bingBrief'
  if(n===61||n===62||k==='lian23_2')return 'bingIll'
 }
 if(i===1&&n===79&&(!x||p>=17))return 'xiIll'
 if(i===2&&n===100&&(!x||p>=32))return 'moonOlder'
 if(i===6&&n&&n<=85)return 'chunYoung'
 if(i<=6)return 'portrait1_'+(i-1)
 if(i===9){
  if(n===92&&p>=25||n===93&&p<=13||n===96)return 'jingPoor'
  if(n===93||n===94)return n===93&&p<19?'cb3_3':'cb3_4'
  if(n===97)return p>=24?'cb3_6':'cb3_5'
  if(n>=98)return 'cb3_7'
 }
 if(i===12&&n>=95)return n===100&&p>=45?'cb5_3':'cb5_2'
 if(i===23&&n&&n<56)return 'changEarly'
 if(i===23&&n>=61)return 'cb8_3'
 if(i===27&&n&&n<98)return 'aiYoung'
 if(i===27&&n===100&&p>=25)return 'cb9_5'
 if(i===30&&n&&n<25)return 'wangEarly'
 if(i===35&&n&&n<31)return 'guanBaby'
 if(i===21&&n>=98)return 'hanOlder'
 if(i===30&&n>=90)return 'wangReturn'
 const outfits=D.looks.filter(l=>l[0]===i&&(!n||l[1]<=n))
 // A later likeness can identify the person, never their outfit in this scene.
 if(!outfits.length)return D.looks.find(l=>l[0]===i)?.[5]||''
 if(i===36||i===35)return (n?outfits.at(-1):outfits[0])[5]
 if(i===7&&k==='lian27_4')return 'jiaoWhite'
 if(i===24&&n>=99)return n===99?'cb8_6':'cb8_7'
 if(i===11&&n>=98)return 'wear4_3'
 if(i===32&&n>=96)return 'cb10_5'
 return outfits[0][5]
}
function faceUseNote(i,n,x,l){
 const key=periodFace(i,n,x)
 if(!key||key===l?.[5])return ''
 const row=D.looks.find(v=>v[5]===key&&v[0]===i)
 if(row&&row[1]!==n)return '借第'+row[1]+'回同人形象辨认五官，不能据此推定本幕衣着或年龄。'
 if(i===4&&n===61&&x?.[6]===18)return '重阳赴席时带病，回房后才跌伤。'
 return '头像仅供辨认，不能据此推定本幕衣着或年龄。'
}
function matchedLook(all,i,n,k,x){
 const id=x?.[3],p=x?.[6]||0,find=key=>all.find(l=>l[5]===key&&l[1]===n)
 if(i===14){
  if(n===87)return find('cb5_7')
  if(n===10&&/发配|铁叶团头枷/.test(k))return find('cb5_6')
  if(n===9&&/守灵|孝服|灵桌/.test(k))return find('cb5_5')
  if(n===1)return /白马|银花|赐酒|三杯酒|受赏/.test(k)?find('wuAward'):/猛虎|打虎|景阳冈/.test(k)?find('cb5_4'):null
  return n===2&&/油靴|毡笠|绿色|雪天/.test(k)?find('wuSnow'):null
 }
 if(i===1&&n===68)return p>=21?find('xiSilk'):p>=11?find('xiVelvet'):null
 if(i===1&&n===7)return id==='add2_0'?find('ca1_1'):null
 if(i===1&&n===77)return ['lian26_4','ep9_4'].includes(id)?find('ca1_7'):null
 if(i===1&&n===79)return p>=17?find('ca1_9'):null
 if(i===2&&n===91&&p<21||i===3&&n===87&&id!=='ep10_5')return null
 if(i===4&&n===14&&p<13||i===4&&n===19&&p<28||i===4&&n===59&&p<28)return null
 if(i===5&&n===91&&!['ep12_8','ep11_0'].includes(id))return null
 if(i===6&&n===29)return p===26?find('ca6_2'):p===33?find('ca6_1'):null
 if(i===6&&n===89)return ['ep10_7','add26_0'].includes(id)?find('ca6_5'):null
 if(i===6&&n===96)return p>=9?find('ca6_8'):p>=7?find('ca6_7'):null
 if(i===7&&n===80)return id==='lian27_4'?find('jiaoWhite'):id==='ep9_7'?find('cb1_3'):null
 if(i===8&&n===90&&id!=='ep10_8')return null
 if(i===27&&n===98)return p>=15?find('cb9_4'):null
 if(i===27&&n===100)return p>=25&&p<28?find('cb9_5'):null
 if(i===36&&n===100)return p>=32&&p<43?find('cb6_7'):null
 if(i===36&&n===89)return p===14?find('wear4_6'):null
 if(i===9&&n===93)return p>=19?find('cb3_4'):p>13?find('cb3_3'):null
 if(i===9&&n===97)return p>=24?find('cb3_6'):p>=8?find('cb3_5'):null
 if(i===12&&n===100&&p<45||i===28&&n===91)return null
 if(i===30&&n===90&&id!=='lian30_9')return null
 const same=all.filter(l=>l[1]===n&&l[6]!=='词话参绘')
 if(!x)return same.length===1?same[0]:null
 const here=same.filter(l=>!l[2]||l[2]===x[1])
 return here.find(l=>l[7]?.[1]===p)||here.find(l=>!l[7]?.length&&k.includes(l[3]))||null
}
const faceMilestones={
 1:[['portrait1_0',29,10,'高额、方圆下颏'],['xiIll',79,17,'梳头时昏晕，病容为推绘']],
 2:[['portrait1_1',29,12,'圆脸、杏眼与眼下痣'],['moonOlder',100,32,'携子避兵，白发与细纹为推绘']],
 4:[['portrait1_3',13,4,'花家相见'],['bingBrief',17,23,'久候成病'],['portrait1_3',17,24,'病愈，盛妆出见'],['portrait1_3',29,20,'后来相面，眼光如醉'],['bingBrief',61,18,'重阳带病赴宴，尚未跌伤'],['bingIll',61,25,'重阳夜病重']],
 6:[['chunYoung',29,26,'当值，眉浓、眼圆、双痣'],['portrait1_5',89,20,'重逢时身量长大，面如满月']],
 9:[['cb3_0',3,11,'初叙十七岁，衣着取后文'],['jingPoor',93,12,'落难，未受赠冬衣'],['cb3_4',93,19,'入道后梳洗换装'],['jingPoor',96,23,'再度落难'],['cb3_6',97,24,'簪金花迎亲']],
 14:[['wuFace',1,43,'初到清河，阔面棱棱'],['wuElder',87,12,'重归清河，胡茬与发胖']],
 21:[['cb7_6',33,4,'满面春风'],['hanOlder',98,16,'须鬓掺白']],
 23:[['changEarly',1,32,'结义时同游，须发与衣色推绘'],['cb8_2',56,7,'当掉皮袄后，补丁破口推绘']],
 27:[['aiYoung',37,5,'帖子写十五岁，发式见上段'],['cb9_4',98,15,'临清再见，二十多岁'],['cb9_5',100,25,'寻亲途中，惨淡衣衫']],
 35:[['guanBaby',30,19,'初生，甚是白净'],['cb11_4',31,20,'满月，面白唇红'],['cb11_5',39,21,'寄名道装']],
 30:[['wangEarly',22,7,'押银出发，胖瘦为推绘'],['cb2_6',25,8,'远行归来，雪娥说他黑胖了'],['wangReturn',90,9,'重逢时雪娥又说他发胖']],
 36:[['cb6_5',79,43,'初生'],['wear4_6',89,14,'周岁'],['cb6_7',100,32,'十五岁避兵']]
}
const sceneExamples={
 1:'add18_0 add2_0 lian11_0 lian23_5 lian23_6 lian23_7 add12_3 lian26_4 ep9_4 lian27_3 add26_11',
 2:'lian21_6 lian22_6 ep10_2 ep10_7 lian31_2 lian34_9',
 3:'ep1_1 lian8_6 add7_3 lian14_1 lian17_10 add10_7 ep8_0 add12_10 lian29_3',4:'lian5_0 lian5_4 lian5_8 add3_6 lian6_7 ep2_7 lian14_7 ep5_8 lian20_6 lian20_8 ep7_6 add23_9 lian21_6 lian23_2',
 5:'ep1_6 lian31_2 lian31_3',6:'ep4_1 lian29_3 ep10_3 ep10_4 add26_0 ep10_7 add16_10 lian32_9',
 7:'lian21_6 lian27_4 ep9_7',8:'lian30_9 lian30_10',9:'lian22_6 ep11_2 lian31_10 lian32_11 lian33_3',
 11:'lian11_11 lian21_0 ep11_7',12:'add9_5 lian34_9 lian34_11',13:'lian1_2 lian27_3',14:'ep12_1 add18_0 lian1_5 lian4_3 lian29_10 lateGate',
 15:'ep1_3 lian2_3 lian29_10',16:'add2_0 ep1_6 ep10_3',18:'lian6_7',19:'add18_0 lian7_11 lian12_7 add6_7 add9_7 lian18_8 add10_2 lian19_5 ep7_1 lian23_5 lian23_7',
 20:'add18_0 lian7_11 lian12_7 add9_7',21:'lian11_8 lian27_9 lian27_10',22:'add14_5',23:'lian18_8 add10_2 lian19_5 ep7_1',24:'lian34_3',26:'ep12_7 lian23_7 add12_3',
 27:'lian13_0 add12_8 add17_3 lian33_11 lian34_7',28:'lian30_8 lian31_3',30:'lian9_1 lian30_9 lian30_10',32:'lian29_3 ep11_4 lian32_9 lian34_9',
 33:'lian22_0 ep8_0',34:'ep5_8 add11_3',35:'add22_4 lian20_5 lian20_6',36:'ep9_6 lian34_9 ep12_0'
}
function facePicture(key,caption){
 return '<button type="button" class="fimage" onclick="openBox(this.nextElementSibling.innerHTML)" aria-label="放大'+esc(caption)+'">'+art(key,'',caption)+'</button><template><div class="light">'+art(key,'',caption)+'<h2>'+esc(caption)+'</h2></div></template>'
}
function modelPicker(i,j,slot){
 return '<select aria-label="'+(slot===1?'选择人物':'并排对照人物')+'" onchange="location.hash='+"'#faces/'+"+(slot===1?"this.value+("+j+"&&Number(this.value)!=="+j+"?'/"+j+"':'')":"("+i+"+'/'+this.value)")+'">'+(slot===2?'<option value="0">再选一人并排看</option>':'')+D.faces.filter(f=>slot===1||f.id!==i).map(f=>'<option value="'+f.id+'" '+(f.id===(slot===1?i:j)?'selected':'')+'>'+esc(f.name)+'</option>').join('')+'</select>'
}
function faceScenes(rows,check=false){
 return '<div class="fmScenes">'+rows.map(x=>{
  let k=x[3],a=D.portraitAudit,issue=a.issues[k],note=issue||a.explained[k]||(check&&x[12])
  return '<article>'+gallery(k,x[2],'第'+x[0]+'回 · 第'+x[7]+'幕')+'<div class="row">'+link(fromPainting(x),'读原段 ↗','chip')+(issue?tag('存疑','muted'):a.added.includes(k)?tag('新补情节'):a.recut.includes(k)?tag('已裁边'):a.repainted.includes(k)?tag('已重绘'):a.retitled.includes(k)?tag('已校题'):'')+'</div>'+(note?'<p>'+esc(note)+'</p>':'')+'</article>'
 }).join('')+'</div>'
}
function modelBlock(i,duo){
 let f=D.faces[i-1],all=D.looks.filter(l=>l[0]===i),moments=faceMilestones[i],xs=D.episodes.filter(x=>x[8].includes(f.name)),keys=(sceneExamples[i]||'').split(' '),selected=xs.filter(x=>keys.includes(x[3]))
 let base=refThumb(i),src=f.refs
 return '<section class="faceBlock"><div class="fmIntro">'+facePicture(base,f.name)+'<div><h2>'+esc(f.name)+'</h2><p>'+esc(f.attested||'现有引文未细写五官，画中面貌依人物设定。')+'</p><small>推绘与辨认　'+esc(f.inferred)+'</small><div class="row">'+link('#person/'+i,'行迹与衣冠','chip')+link('#compare/'+i,'相关情节 '+xs.length+' 幅','chip')+'</div></div></div>'+
 '<details><summary>查原文依据 · '+src.length+' 处</summary><div class="row">'+src.map(([n,t,p])=>link(bookHref(n,p),'第'+n+'回 · '+t,'chip')).join('')+'</div></details>'+
 (moments?'<h3>分期形貌</h3><div class="fmStages">'+moments.map(([k,n,p,label])=>'<article>'+facePicture(k,f.name+' · '+label)+'<b>'+esc(label)+'</b>'+link(bookHref(n,p),'第'+n+'回 · 第'+p+'段 ↗')+'</article>').join('')+'</div>':'')+
 '<h3>'+(selected.length?'情节对照':'相关情节 · 名单不等于入画')+'</h3>'+faceScenes(selected.length?selected:xs.slice(0,4))+
 '<h3>衣饰变化 · '+all.length+' 套</h3>'+(all.some(l=>l[6]==='词话参绘')?'<p>“词话参绘”供版本对照。崇祯本此处没有写出这些衣饰细节。</p>':'')+'<div class="fmStages fmWear">'+all.map(l=>'<article>'+gallery(l[5],l[3],'第'+l[1]+'回 · '+l[6])+(l[7].length?link(bookHref(l[1],l[7][1]),'「'+l[7][0]+'」 ↗'):'')+'<small>'+esc(l[4])+'</small></article>').join('')+'</div></section>'
}
function portraitPage(i,j){
 if(!D.faces[i-1])i=4
 if(!D.faces[j-1]||j===i)j=0
 return '<div class="fm">'+head('人物别卷　／　形貌与衣冠','分期辨人','先看眉眼、脸型与体态，再对照年岁、病容和换装。点击画面放大，点击回次核读原文。')+
 '<div class="row">'+link('#people','全部人物','chip')+link('#checks','复核记录','chip selected')+link('#models','武松与西门庆','chip')+link('#faces/3/6','金莲与春梅','chip')+link('#faces/4/5','瓶儿与玉楼','chip')+link('#faces/19/20','应伯爵与谢希大','chip')+'</div>'+
 '<div class="fmPick">'+modelPicker(i,j,1)+modelPicker(i,j,2)+'</div><div class="fmPair '+(j?'two':'')+'">'+modelBlock(i,j)+(j?modelBlock(j,i):'')+'</div></div>'
}
function checksPage(kind,chapter){
 const a=D.portraitAudit,issues=Object.keys(a.issues)
 const items=[['issues','存疑',issues],['repainted','重绘',a.repainted],['added','补图',a.added],['recut','裁边',a.recut],['retitled','校题',a.retitled],['explained','取景说明',Object.keys(a.explained)],['all','全部',D.episodes.map(x=>x[3])]].filter(g=>g[2].length)
 if(!items.some(g=>g[0]===kind))kind=items[0][0]
 let rows=D.episodes.filter(x=>items.find(g=>g[0]===kind)[2].includes(x[3]))
 if(chapter)rows=rows.filter(x=>x[0]===chapter)
 return '<div class="fm">'+head('百回图志　／　人物复核','逐图记录','复核原画 '+a.screened+' 幅，重绘 '+a.repainted.length+' 幅，另补 '+a.added.length+' 幅，合计 '+D.episodes.length+' 幅。重绘与校题可重叠。远景、遮挡和细小痣点无法逐一确认。')+
 '<div class="row">'+link('#faces/4','← 分期辨人','chip')+items.map(([id,l,ks])=>link('#checks/'+id,l+' '+ks.length,'chip'+(id===kind?' selected':''))).join('')+
 '<select aria-label="按回次筛选" onchange="location.hash='+"'#checks/"+kind+"/'+this.value"+'"><option value="0">全部章回</option>'+D.chapters.map(y=>'<option value="'+y.n+'" '+(y.n===chapter?'selected':'')+'>第'+y.n+'回</option>').join('')+'</select></div>'+(rows.length?faceScenes(rows,true):'<p>本回没有此类记录。</p>')+'</div>'
}

// Chapter-specific evidence. Plans show relative positions rather than surveyed coordinates.
const spaceLinks=(n,p,t)=>link(bookHref(n,p),t||('第'+n+'回 · 第'+p+'段'),'chip')
function mapEvidence(){
 if(zone===2)return '<p class="geoNote">收录异地与路途。景阳冈只据书中的沧州路定位，县界未定。</p>'
 const previous=zone===0&&T<39?link(url(T,7,0),'韩宅旧居 · 牛皮街未定点','chip'):''
 return '<div class="geoNote">'+(zone===1?'郊图合绘南郊与东郊。杨宅出南门，门楼朝北。玉皇庙取道东门。'+spaceLinks(39,6,'出东门的原文'):'宅院相邻、隔墙、临街等关系可据原文。道路曲折和距离为推绘。'+previous)+'</div>'
}
function stage(i,t=T){
 if(i===1||i===2&&t>=16.2){
  if(t>=17.2&&t<18.2)return ['s1_3','停工闭门']
  if(t>=16&&t<16.2)return ['s1_1','议建，旧墙尚在']
  if(t>=17&&t<17.2)return ['ex4_1','玩花楼在建']
  if(t>=18.2&&t<19)return t<18.8?['ex4_1','复工，尚未上梁']:['s1_4','卷棚上梁']
  if(t>=62&&t<62.2)return ['r2_6','瓶儿病中，未封房']
  if(t>=62.2&&t<62.5)return ['','瓶儿故去，未封房']
  if(t>=62.5&&t<62.8)return ['r4_0','锁床房，未搭棚']
  if(t>=62.8&&t<63.5)return ['r4_1','天井五间大棚']
  if(t>=79.4&&t<79.5)return ['','西门庆故去，尚未搭棚']
  if(t>=100.3&&t<100.5)return ['houseYuan100','前后倒锁避兵']
  if(t>=100.5)return ['r5_8','返家开门，园未记修复']
  if(t>=96)return ['ex3_8','园墙欹损，楼下空锁']
  if(t>=82&&t<85&&i===1)return ['r5_0','楼上供观音，稍间存药']
  if(t>=79.5&&t<80)return ['r4_7','西门庆身后另搭丧棚']
  if(t>=19&&t<20)return ['houseYuan19',t<19.5?'园工告竣':'瓶儿迁入新楼']
  if(t>=13&&t<14)return ['','隔墙往来，梯凳分置两侧']
 }
 if(i===5&&[6,7,8].includes(Math.floor(t)))return ['',t<8?'楼上灵床 · 一盏琉璃灯':'悬挂佛像，百日除灵']
 if(i===5&&t>=1&&t<6)return ['s4_1','两院楼宅']
 if(i===7&&t<33)return ['','牛皮街旧居 · 后回补见']
 if(i===8&&t<86)return ['ex1_7','守备府 · 春梅尚未入府']
 if(i===9&&t<35)return ['s6_6','扩建前']
 if(i===27&&t>=93&&t<98)return ['','临官河酒楼 · 绿栏杆']
 if(i===4&&t>=33.8&&t<58.2)return ['s3_2','交接看屋 · 三间厅与后楼']
 if(i===4&&t>=58.2&&t<58.5)return ['','修盖土库，装画牌面']
 if(i===4&&t>=58.5&&t<59.2)return ['s3_5','三间门面油漆装新，尚未开张']
 if(i===4&&t>=59.2&&t<60.5)return ['s3_3','后楼卸货，尚未开张']
 if(i===4&&t>=77.2&&t<81)return t<77.8?['s3_6','书院改客坐']:['s3_7','缎铺书房']
 if(i===4&&t<58.2)return ['','对门旧宅 · 三间厅与后楼']
 if(i===1&&t>=65&&t<67)return ['','回灵留棚']
 return stageSource(i,t)
}
function roomMoment(v){return ({s1_2:16.2,s1_3:17.2,s1_4:18.8,s2_0:17.5,s2_1:18.5,s2_2:19.2,s2_4:33.2,s2_5:33.5,s3_0:79.2,s3_3:59.2,s3_4:58.5,s3_5:58.5,s3_6:60.5,s3_7:77.8,s2_8:77.5,s7_2:59.8,s10_1:59.3,r4_0:62.5,r4_1:62.8,r4_2:63.5,r4_3:63.5,r4_4:63.5,s6_5:100.1,s8_0:100.3,r4_7:79.5,r5_8:100.5,r2_6:19.5,s3_2:33.8})[v[4]]||v[1]}
function roomAlive(v){
 const k=v[4],n=v[1]
 const spans={
  r1_1:[20,95],r1_3:[31,32],r1_4:[19,96],r1_5:[19,96],r1_6:[17,101],r1_8:[7,81],
  r2_1:[1,80],r2_2:[7,91],r2_3:[1,90],r2_6:[19.5,62.2],r4_0:[62.5,65],r4_1:[62.8,63.5],r4_2:[63.5,67],r4_3:[63.5,67],r4_4:[63.5,67],r2_7:[30,59.5],
  r3_0:[1,16.2],r3_1:[19,96],r3_2:[19,96],r3_3:[19,96],r3_4:[19,96],r3_5:[19,96],r3_6:[19,96],r3_7:[19,96],
  r4_8:[80,81],r5_0:[82,96],r5_1:[82,96],r5_8:[100.5,101],up1_7:[1,16.2],up1_8:[20,96],suppplan_2:[73,96],
  s1_0:[13,14],s1_1:[14,16.2],s1_2:[16.2,17.2],s1_3:[17.2,18.2],s1_4:[18.8,19],s2_0:[17.5,18.5],s2_1:[18.5,19.2],s2_2:[19.2,20],s2_3:[20,33.2],s2_4:[33.2,33.5],s3_0:[79.2,79.4],s6_5:[100.1,100.2],s8_0:[100.3,100.5],
  s2_5:[33.5,78],s2_8:[77.5,81],s3_2:[33.8,81],s3_3:[59.2,81],s3_4:[58.5,81],s3_5:[58.5,60.5],s3_6:[60.5,81],s7_2:[59.8,60],s3_7:[77.8,81],
  s4_0:[1,2],s4_1:[1,101],s4_3:[1,101],s4_4:[6,8],s4_8:[1,86],s5_0:[1,86],s5_1:[3,86],s5_2:[86,88],
  s6_1:[87,94],suppplan_8:[87,94],s6_2:[94,101],s6_6:[1,35],s7_5:[57,89],
  s8_7:[89,92],s9_0:[1,101],s9_2:[31,101],s10_1:[59.3,62],hall17:[1,101]
 }
 if(k==='s1_7')return ch()===15
 if(k==='up1_8'&&(T>=62.2&&T<67||T>=79.4))return false
 if(k==='r2_6'&&T>=30&&T<59.5)return false
 if(k==='r1_2'&&T>=82)return false
 if(spans[k])return spans[k][0]<=T&&T<spans[k][1]
 return previousRoomAlive(v)
}
function planKey(i,t=T){
 if(i===1||i===2&&t>=16.2){
  if(t>=100.3&&t<100.5)return 'houseYuan100'
  if(t>=19&&t<20)return 'houseYuan19'
  if(t>=17.2&&t<18.2)return 'yuan2'
  if(t>=62.2&&t<63.5)return t<62.8?'garden':'bingerTent'
  if(t>=79.4&&t<81)return t<79.5?'garden':'qingTent'
 }
 if(i===5)return 's4_1'
 if(i===3)return t<14?'':t<17.5?'lionHome':t<18.5?'lionOpen':t<19.2?'lionMed':t<33.5?'lionHome':t<77.5?'lionSilk':t<78?'lionFloss':t<81?'lionBroc':'lionHome'
 if(i===4)return t<31?'':t<58.2?'qiaoHouse':t<58.5?'qiaoBuild':t<59.2?'qiaoFront':t<60.5?'qiaoGoods':t<81?'qiaoShop':'qiaoSold'
 if(i===6&&t<86||i===7&&t<39||i===9&&t<48||i===10&&t<89||i===13&&t<72||i===27&&t<98||i===20&&t<61||i===17&&t<39)return ''
 if(i===8&&t>=94&&t<97)return 'zplan1_6'
 return previousKey(i,t)
}
function periodHint(i){
 if(i===3&&T>=14)return '依第15回倒推三重院落。门面四间，仪门内有两厢、三间客坐和梢间，后进三间卧房、一间厨房，后墙紧靠乔皇亲花园。开铺的左右位置和各进尺度为推绘。'
 if(i===4&&T>=31)return '依第33回回推仪门、三间厅与第二层楼，临街三间据第58回。书院及土库的方位未详。'+(T>=77.2&&T<81?'温秀才搬出后书院改为客坐。':'')+(T>=81?'交屋后仍据旧格局示意。':'')

 if(i===7&&T<39)return '牛皮街旧居只知在县东街牛皮小巷，后门逆水塘。第38回还在商议买房。'
 if(i===7&&T>=39)return '房屋四层依次向里，非四层高楼。'+(T>=48?'第48回添盖两间平房。图示在原宅右侧，原文未明方向。':'')
 if(i===1||i===2&&T>=16.2){
  if(T>=100.3)return T<100.5?'月娘避兵，前后门户倒锁。':'月娘归家开门。书中只说家产器物未失，未交代修园。'
  if(T>=79.5&&T<81)return '家中再度披孝搭棚。间数未详，不沿用李瓶儿丧棚的五间和双门。'
  if(T>=82&&T<96)return '西门庆身后，大厅仪门平日关着。旧宅图只示位置。金莲楼上中间供观音，两边稍间存放生药香料。'
  if(T>=62&&T<62.2)return '李瓶儿病中。此时床房尚未上锁，天井也未搭棚。'
  if(T>=62.2&&T<62.5)return '李瓶儿病故。原文稍后才写锁门、搭棚。'
  if(T>=62.5&&T<62.8)return '床房上锁，炕屋另留。此时天井尚未搭棚。'
  if(T>=62.8&&T<63.5)return '天井先搭五间大棚。两门夹影壁、罩棚和榜棚在第63回第9段才出现。'
  if(T>=79.4&&T<79.5)return '西门庆故去。原文第42段才写家中披孝搭棚。'
  if(T>=19&&T<20)return '新园与玩花楼已落成，门首解当铺到第二十回才开。'
  if(T>=17.2&&T<18.2)return '工匠撤去，家中大门紧闭。第十八回复工上梁。'
  if(T>=16.2&&T<17.2)return T<16.5?'拆墙筑基，扩建花园。':'玩花楼装修将完，卷棚尚未安磉。'
  if(T>=18.2&&T<19)return T<18.8?'花园照旧还盖。卷棚尚未上梁。':'工匠回来，卷棚上梁。'
  if(T>=73&&T<79.5)return '藏春坞添地炕，墙外烧火。第67回另写藏春阁书房，按原称分列。'
 }
 if(i===3)return '从临街楼到第三重卧房，按第十五回的记述排布。开铺、关铺和赏灯随回次变化。'
 if(i===4)return '进仪门见三间厅，第二层是楼。七间五层说的是乔家迁往东大街的新居。'
 if(i===5)return '原书明确两层四间、两个小院。门、楼梯和小院的确切方位未写。第87回重设灵位在明间，楼层未明。'
 if(i===6&&T<86)return '王婆与武家间壁。水帘下望见武家门首，内室可关门。相邻方向未载。'
 if(i===8)return T<86?'后回补见府中格局。此时春梅未入府。':T<94?'春梅居西厢三间，孙二娘居东厢。':T<97?'春梅迁正房五间。':'西厢三间收拾作敬济婚房，西书房另见。'
 if(i===12)return '杨宅在南门外。门楼坐南朝北，画面从临门一侧看进去，画面上方不代表北方。'
 if(i===17)return '庙在东门外。第1回十兄弟穿过第二重殿后转侧门入道院。第39回的醮坛属于临时布置。'
 if(i===27)return '依山临官河，楼上绿栏杆第93回已有记载。第98回另记重修。'
 return previousHint(i)
}
function routeByTime(i,p){
 if(i===7&&T<39)return ['县东街','牛皮小巷','后门逆水塘']
 if(i===10&&T>=89)return ['山门','观音殿接祖师堂','鬼母位通罗汉殿','方丈与禅堂','寺后墓地']
 if(i===3||i===4||i===6&&T<86||i===17&&T<39)return []
 if(i===9&&T<48)return T<35?['祖茔','尚未扩建']:['庄上起建','第48回始详新貌']
 if(i===8&&T<86)return ['守备府','前厅、班直房据后文补见']
 if(i===1&&T>=79.5&&T<81)return ['宅门','家中披孝搭棚','灵柩出南门']
 if(i===1&&T>=16.2&&T<19)return ['旧园','花宅旧址',T<16.5?'拆墙筑基':T<17.2?'玩花楼在建':T<18.2?'停工闭门':T<18.8?'复工':'卷棚上梁']
 return previousRoute(i,p)
}
function roomURL(k,curr){
 if(k==='@2')return url(T,2,0)
 const r=D.rooms.find(v=>v[4]===k)
 return r?url(T,r[0],mapOf(r[0]),k):url(T,curr,mapOf(curr))
}
function hotSpots(i){
 if(!planKey(i))return []
 let list=previousSpots(i)
 if(i===3){
  const front=T<17.5?'':T<18.5?'s2_0':T<19.2?'s2_1':T<20?'s2_2':T<33.2?'s2_3':T<33.5?'s2_4':T<77.5?'s2_5':T<81?'s2_8':'s3_1'
  const label=({'s2_0':'二间铺面','s2_1':'药铺','s2_2':'闭门','s2_3':'守夜','s2_4':'存丝','s2_5':'绒线铺','s2_8':'丝绵铺','s3_1':'关铺'})[front]
  list=[['后进',48,14,'s1_6'],['客坐',52,36,'s1_7'],['仪门两厢',25,54,'s1_5'],['临街楼上',64,69,T>=79.2&&T<79.4?'s3_0':T>=42&&T<43?'s2_6':'s1_8'],[label,26,87,front]]
 }
 if(i===4)list=[['后楼',49,22,'s3_3'],['厅与楼梯',49,52,'s3_2'],['土库',14,48,'s3_4'],[T<60.5?'前铺装修':T<81?'缎铺':'交屋',46,83,T<60.5?'s3_5':T<81?'s3_6':'s3_8']]
 if((i===1||i===2)&&T>=62.8&&T<63.5)list.push(['五间棚',29,56,'r4_1'])

 if(i===2&&T<16.2)list=T<13?[]:[[T<14?'隔墙':'便门',66,58,T<14?'s1_0':'s1_1']]
 if(i===5)list=[['后楼',51,15,'s4_1'],['临街帘下',50,86,'s4_3']]
 if(i===14&&T>=92)list=[['布铺',39,78,'up1_6'],['正房',48,23,'suppplan_4']]
 if(i===6&&T>=86)list=[['磨盘',58,65,'suppplan_0'],['里间',60,22,'s5_2']]
 if(i===8&&T>=94&&T<97)list=[['春梅正房',50,18,'s6_2'],['前厅',52,75,'s5_8']]
 if(i===1||i===2&&T>=16.2){
  list=list.map(([name,x,y,k])=>{
   if(k==='s1_2')k=T<17.2?'s1_2':T<18.2?'s1_3':T<18.8?'':'s1_4'
   if(k==='up1_7')return ['旧宅',28,42,k]
   if(k==='r1_3'&&ch()!==31)return ['厅院',29,40,T<16.2?'up1_7':'up1_8']
   if(k==='r2_4'||k==='r2_5')x=79
   if(k==='r1_1'&&T>=95)k='r5_4'
   return [name,x,y,k]
  })
  if(T>=100.3&&T<100.5)list=[]
  if(T>=96)list=list.filter(a=>['r5_7','r5_6'].includes(a[3]))
  if(T>=82&&T<96)list.push(['楼上供佛',79,21,'r5_0'])
 }
 return list.filter(([name,x,y,k])=>k==='@2'||D.rooms.some(r=>r[4]===k&&roomAlive(r)))
}
function drawBands(rows){
 return '<div class="bands">'+rows.map(row=>'<div class="band">'+row.map(cell=>{
  let [title,k]=cell.split('|')
  const room=k&&D.rooms.find(v=>v[4]===k)
  return room&&roomAlive(room)?link(roomURL(k,room[0]),title):'<span>'+esc(title)+'</span>'
 }).join('')+'</div>').join('')+'</div>'
}
function relationStrip(i){
 let title='院落关系',note='由下往上读，临街在下。格子只示相对位置，带下划线处可进屋。',rows=[],cite=[]
 if(i===1||i===2&&T>=16.2){
  title='原文所见 · 宅与园'
  note='分组说明原文中的相邻与通行关系。院墙、门窗和建筑比例为推绘。穿园经过的各处不能逐项当作七进。'
  rows=[['后边第四层 · 家眷起居|r2_0'],[T>=9&&T<86?'前园 · 金莲楼院|'+(T>=29?'r2_5':'r2_4'):'前园楼院',T<14?'隔墙花宅':T<16.2?'花宅 · 墙上通便门|s1_1':T<19?'旧宅并园施工|'+(T<17.2?'s1_2':T<18.2?'s1_3':T<18.8?'':'s1_4'):T<19.5?'新楼|r3_1':T<62.2?'邻院 · 瓶儿房|'+(T>=30&&T<59.5?'r2_7':'r2_6'):T<62.5?'瓶儿故室 · 未锁':'瓶儿故室|'+(T<65?'r4_0':T<80?'r4_5':T<96?'r4_8':'r5_6')]]
  cite=[[1,16],[13,18]]
  if(T>=19&&T<96){
   rows.push(['聚景堂 · 大卷棚|r3_2','翡翠轩 · 小卷棚|r3_6','藏春坞|'+(T>=73?'suppplan_2':'r3_3')])
   cite.push([34,4],[27,27])
   if(T>=73)cite.push([73,4])
  }
  if(T>=62.8&&T<67){
   rows.push(T<63.5?['天井 · 五间大棚|r4_1']:['门|r4_2','影壁|r4_2','门|r4_2'])
   if(T>=63.5)rows.push(['前厨房罩棚|r4_3','门首榜棚|r4_4'])
   cite.push([62,37]);if(T>=63.5)cite.push([63,9])
  }
  if(T>=79.5&&T<81){rows.push(['披孝搭棚 · 规模未载|r4_7']);cite.push([79,42])}
  if(T>=82&&T<96){
   rows.push(['稍间 · 生药香料|r5_1','楼上中间 · 观音|r5_0','稍间 · 生药香料|r5_1'])
   cite.push([82,13],[82,16])
  }
  if(T>=96){rows.push(['金莲楼下 · 两座厨柜|r5_7','瓶儿楼下 · 空锁|r5_6']);cite.push([96,10],[96,11])}
  if(T>=100.3)cite.push(T<100.5?[100,32]:[100,45])
  if(T<100.3||T>=100.5)rows.push(T<20?['门面五间 · 其中有生药铺|r1_0']:['生药铺|r1_0',T<95?'门首新开解当铺两间|r1_1':'当铺只收本赎讨|r5_4'])
  else rows.push(['前后门户倒锁'])
 }else if(i===2){
  if(T<13)return ''
  rows=T<14?[['西门宅 · 踏桌凳|s1_0','墙','花宅 · 安梯|s1_0']]:[['西门宅','墙上便门|s1_1','花宅']]
  cite=[[13,14]];if(T>=14)cite.push([14,5])
  note='第十三回从西门家越墙往花宅。两宅在图中的左右仅为示意。'
 }else if(i===3){
  title='狮子街宅 · 四间门面，三重进深'
  rows=[['后墙紧靠乔皇亲花园'],['第三重 · 三间卧房|s1_6','厨房一间|s1_6'],['过道'],['厢房|s1_5','三间客坐 · 一间梢间|s1_7','厢房|s1_5'],['仪门|s1_5'],['临街是楼 · 门面四间|'+(T===15?'s1_8':T===42?'s2_6':T>=79.2&&T<79.4?'s3_0':'')]]
  cite=[[15,5]]
  const store=T>=81?'关铺|s3_1':T>=78?'绒线铺、绸绢铺|s2_8':T>=77.5?'绸绢、绒线、丝绵兼售|s2_8':T>=33.5?'绒线铺|s2_5':T>=33.2?'空房存丝|s2_4':T>=20?'留人看守|s2_3':T>=19.2?'药铺关闭|s2_2':T>=18.5?'生药铺|s2_1':T>=17.5?'打开两间门面|s2_0':''
  if(store)rows.push([store])
  if(T>=33.2)cite.push([33,4])
  if(ch()===42)cite.push([42,7])
  if(T>=77.5)cite.push([77,10])
  if(T>=78)cite.push([78,34])
 }else if(i===4){
  title='对门旧宅 · 看屋所见'
  rows=[['第二层是楼 · 两边有栏杆的陡梯|s3_2'],['仪门内三间厅|s3_2'],['仪门']]
  if(T>=58.2&&T<81){
   rows.unshift([T<58.5?'后边另收拾书院 · 拟请温秀才':T<77.2?'后边书院 · 温秀才居住':'温秀才迁出 · 书院改客坐']);cite.push([58,22])
   if(T>=77.2)cite.push([77,5])
   if(T>=77.8){rows.push(['缎铺书房 · 与书院关系未详|s3_7']);cite.push([77,24])}
   if(T<58.5)rows.push(['修盖土库','装画牌面'])
   else{
    rows.unshift([T<59.2?'后楼拟堆货':'后楼堆货|s3_3','楼下拟装厢房三间、土库搁缎子|s3_4'])
    rows.push([T<60.5?'临街三间油漆装新|s3_5':'临街三间开缎铺|s3_6'])
    cite.push([58,28]);if(T>=59.2)cite.push([59,4]);if(T>=60.5)cite.push([60,7])
   }
  }
  cite.push([33,7],[33,13])
  note='旧宅以看屋的次序为准。后楼、书院和货栈只记用途，不另推总进数。'
 }else if(i===5){
  title='武家 · 与王婆间壁'
  const k=T>=87?'s4_7':T===9?'s4_6':T===8?'s4_5':T>=6&&T<8?'s4_4':''
  rows=[['第二层是楼|s4_1','两个小院|s4_1'],['临街帘下|s4_3',T<86?'隔壁 · 王婆茶坊|s5_0':'隔壁 · 王婆磨房|suppplan_0']]
  if(k)rows.unshift([D.rooms.find(r=>r[4]===k)[2]+'|'+k])
  cite=[[1,55],[1,59]]
  if(T>=87)cite.push([87,15])
  note='此处只画县门前典得的楼宅。左右和进出次序为推绘。'
 }else if(i===6&&T<86){
  title='王婆茶坊 · 由街入内'
  rows=[['内房 · 有床|s5_1'],['可关的房门|s5_1'],['茶局 · 茶锅与桌子|s5_0'],['水帘下凳子|s4_8','可望武家门首|s4_3']]
  cite=[[1,59],[5,8]]
 }else if(i===7){
  if(T<39){rows=[['后门逆水塘'],['牛皮小巷旧宅 · 格局未载']];cite=[[33,17],[38,5]]}
  else{rows=[['第四重 · 厨房|s5_6'],['第三重 · 住房|s5_5'],['第二重 · 供奉佛像祖先|s5_4'],['第一重 · 客位|hanGuest'],['石桥东 · 门面两间|s5_3']];cite=[[39,4]];if(T>=48)cite.push([48,12])}
 }else if(i===8&&T>=86){
  rows=[['五间正房'+(T>=94?' · 春梅|s6_2':'')],[T>=97?'西厢 · 婚房|s6_3':T<94?'西厢 · 春梅|s6_1':'西厢','后堂|s6_0','东厢 · 孙二娘'],['前厅|s5_8']]
  cite=[[87,8]];if(T>=94)cite.push([94,8]);if(T>=97)cite.push([97,26])
 }else if(i===17){
  title='玉皇庙 · 从山门到道院'
  rows=[['第二重殿后转侧门','道院三间敞厅|hall17'],['后殿 · 老君倚青牛'],['两廊','正殿 · 三清','两廊'],['白石甬道','白石甬道','白石甬道'],['东门外 · 八字赭墙门']]
  cite=[[1,29],[1,30],[1,32],[39,6]]
  note='由下向上读。转入道院的方向未详。第一回结义在道院，第三十九回另设醮坛。'
 }else if(!planKey(i)&&i!==30){
  const r=routeByTime(i,D.plans[i-1])
  if(!r.length)return ''
  rows=r.slice().reverse().map(t=>[t]);cite=D.plans[i-1].refs.slice(0,3).map(([n,s,p])=>[n,p])
  note='根据原文排列可辨认的空间。未明确的朝向、间数和距离不定。'
 }else return ''
 return '<div class="spatial"><h3>'+title+'</h3>'+drawBands(rows)+'<small>'+note+'</small><div class="geoRefs">'+[...new Set(cite.map(([n,p])=>spaceLinks(n,p)))].join('')+'</div></div>'
}
function roomEvidence(r){
 const entries=D.plans[r[0]-1].refs.filter(x=>x[0]===r[1])
 const paragraphs={r5_0:[13],r5_1:[13],s4_4:[7,13],s4_5:[22,26],s4_7:[15],r4_5:[20],r2_8:[4],s2_7:[7],s7_4:[25,29],s7_8:[12],s8_0:[33],s5_2:[22,24],s9_4:[20],r3_8:[5,24],s1_0:[14],suppplan_3:[7]}
 const chosen=entries.filter(x=>paragraphs[r[4]]?paragraphs[r[4]].includes(x[2]):r[3].includes(x[1])||r[2].split(/[ ·]/).some(t=>t.length>=2&&x[1].includes(t)))
 return (M[r[4]]&&D.roomPlans[r[4]]?'<div class="roomSchematic">'+drawBands(D.roomPlans[r[4]])+'</div>':'')+'<div class="roomCite">'+(chosen.length?chosen.slice(0,3).map(([n,t,p])=>'<p><q>'+esc(t)+'</q>'+spaceLinks(n,p)+'</p>').join(''):link(bookHref(r[1],1),'对照第'+r[1]+'回原文','chip'))+'<small>器物样式、门窗朝向和比例，原文未明写处均为推绘。</small></div>'
}


function series(i,p){
 i=D.people[i-1]?i:1
 let name=who(i),f=D.faces[i-1],a=D.episodes.filter(x=>x[8].includes(name)),sz=24,total=Math.max(1,Math.ceil(a.length/sz))
 p=Math.max(Math.min(p||1,total),1)
 let batch=a.slice((p-1)*sz,p*sz),pages=total>1?'<div class="row">'+seq(total,k=>link('#compare/'+i+'/'+k,(k-1)*sz+1+'–'+Math.min(k*sz,a.length),p===k?'chip selected':'chip'))+'</div>':''
 return '<div class="row">'+link('#person/'+i,'← '+name+'的行迹与衣冠','chip')+'<select aria-label="切换对照人物" onchange="location.hash=\'compare/\'+this.value">'+D.people.map((x,j)=>'<option value="'+(j+1)+'" '+(i===j+1?'selected':'')+'>'+esc(x[0])+'</option>').join('')+'</select></div>'+
 '<div class="study"><aside class="exemplar"><h2>'+esc(name)+'</h2>'+art(refThumb(i,batch[0]?.[0],batch[0])||refThumb(i),'',name)+'<small>'+esc(faceUseNote(i,batch[0]?.[0],batch[0],null))+'</small>'+'<p>'+esc(f.attested||'原文未细写五官。')+'</p>'+link('#faces/'+i,'分期辨人','chip')+'<details><summary>哪些是推绘</summary>'+esc(f.inferred)+'</details></aside>'+
 '<section><h2>逐回对照 · '+a.length+' 幅</h2><p>按回次排列与此人有关的事件。群像或一连串动作只画其中一刻，点开可读经过、对照衣饰和原句。</p>'+pages+'<div class="contactsheet">'+
 batch.map(x=>'<button class="plate" onclick="showArt(\''+x[3]+'\')" title="'+esc(x[4])+'">'+art(x[3],'',x[4])+'<strong>'+esc(x[2])+'</strong><small>第'+x[0]+'回 · '+x[7]+'幕　'+esc(x[10]||where(x[1]))+'</small></button>').join('')+'</div>'+pages+'</section></div>'
}
function examples(){
 return '<h2>回看改绘细节</h2><div class="contactsheet">'+[['ep2_4','花子虚二十四岁'],['add21_1','坐瓷凉墩的是金莲'],['ep8_2','夜间炼度所戴的金冠'],['lian29_7','斗牌时王婆不在场'],['ep11_0','红罗盖袱和金宝瓶']].map(([k,c])=>{
 let x=D.episodes.find(v=>v[3]===k)
 return '<button class="plate" onclick="showArt(\''+k+'\')">'+art(k,'',c)+'<small>第'+x[0]+'回</small><strong>'+esc(c)+'</strong></button>'
 }).join('')+'</div>'
}

function localRefs(rs){
 return '<div class="footRefs">'+rs.map(([n,word,p])=>'<div class="citeRow">'+link(p?'#read/'+n+'/'+p:'#chapter/'+n,'第'+n+'回'+(p?' · '+p+'段':'')+'　「'+word+'」')+source(n)+'</div>').join('')+'</div>'
}
function leadScenes(s,n){
 let a=byStory(n),boxes=a.filter(x=>x[1]!==0).map(x=>x[1]),who=groups(a.flatMap(x=>x[8])).filter(k=>personId(k))
 return '<section class="chapterLead"><div class="row"><small>循地点</small>'+groups(boxes).map(k=>toPlace(k,storyMoment(a.find(x=>x[1]==k)),where(k))).join('')+'</div><div class="row"><small>看人物</small>'+namesLine(who)+'</div></section>'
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
 (refs.length?'<h3>这段提到的建筑</h3><div class="journalBody">'+refs.map(r=>'<a href="'+url(paragraphMoment(n,p),r.id,mapOf(r.id))+'">'+((planKey(r.id,paragraphMoment(n,p))||stage(r.id,paragraphMoment(n,p))[0])?art(planKey(r.id,paragraphMoment(n,p))||stage(r.id,paragraphMoment(n,p))[0]):'<span>查看建筑关系</span>')+'<b>'+esc(r.name)+'</b><small> '+esc(r.level)+'</small></a>').join('')+'</div>':'')+
 (rooms.length?'<div class="grid rooms">'+rooms.map(roomCard).join('')+'</div>':'')+'</div>'
}
function moreAt(i,n){
 let data=byStory(n).filter(x=>(x[14]||[]).includes(i))
 return data.length?'<div class="note">本回在别处提及此地，相关画面按讲述地点收录。</div><div class="journalBody">'+data.map(y=>storycard(y,true)).join('')+'</div>':''
}
function previousRoute(i,ob){
 const list=ob.route||[]
 if(i===1){
 let first=['门面五间，纵深七进','仪门','大厅']
 if(T<16.2)return [...first,T<9?'旧园楼院（后见）':'金莲住楼下三间','芙蓉亭（第10回见）',T<14?'隔墙为花宅':'便门通花宅']
 if(T<19)return [...first,'旧园',T<16.5?'拆花宅扩园':T<17.2?'玩花楼在建':T<18.2?'撤匠停工':T<18.8?'复工':'卷棚上梁']
 if(T>=96)return [...first,'倾圮园墙','旧楼空房',T>=100.3?T>=100.5?'返家开门':'阖门避兵':'残存厨柜']
 return [...first,'鹿顶钻山','花园角门','木香棚','小卷棚翡翠轩']
 }
 if(i===2&&T>=16.2)return ['花宅旧址',T<19?'并址施工':'已经并入西门宅花园']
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
function placeAvailable(i,n){return !(i==2&&n>=16.2||i==6&&n>=86)}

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
 (moments[n]?stamps.filter(s=>Math.floor(s[0])==n).map(([t,v])=>link(url(t),v.split('·')[1],t==T?'chip selected':'chip')).join(''):'')+'</div>'+link('#chapter/'+n,r.title,'chname')+'</div>'+
 '<div class="slider"><input type="range" aria-label="时间轴" min="1" max="100" value="'+n+'" oninput="document.getElementById(\'rangeLabel\').textContent=\'第\'+this.value+\'回\'" onchange="goTime(this.value)"><small id="rangeLabel">第'+n+'回</small></div><div class="hops">'+[[1,'结义'],[9,'入宅'],[15,'观灯'],[16.2,'扩园'],[19,'新园'],[33.5,'绒线铺'],[60.5,'缎铺'],[63.5,'扩棚'],[79.5,'家变'],[91,'再嫁'],[96,'重游'],[100.5,'重开']].map(([t,l])=>link(url(t,P,P?zone:epAt(Math.floor(t))),Math.floor(t)+' '+l,t==T?'active':'')).join('')+'</div></div>'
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
 let [d,ids,l,s]=v,t=timeFor(d),i=view==='map'&&ids.includes(P)?P:ids[0],phase=moments[Math.floor(t)]?.find(r=>r[0]===t&&r[4].includes(i)&&r[3])
 return '<div class="record '+(t==T?'here':'')+'">'+link(url(t,i,mapOf(i)),'第'+Math.floor(t)+'回 · '+l)+'<p>'+esc(s)+'</p><small>'+ids.map(i=>toPlace(i,t)).join('')+(phase?spaceLinks(Math.floor(t),phase[2],'第'+phase[2]+'段原文'):'')+'</small></div>'
}
function home(){
 let h=zone==0?'清河县城':zone==1?'近郊山川':'外埠行旅'
 let current=D.times.filter(e=>timeFor(e[0])==T||!moments[ch()]&&parseInt(e[0])==ch())
 return '<div class="maphead"><div class="row"><h1>'+h+'</h1>'+[0,1,2].map((z,i)=>link(url(T,0,z),['城内','城郊','外埠'][i],z==zone?'selected chip':'chip')).join('')+'</div><div class="row">'+btn('directory()','地点录')+btn('chooseRoute()','寻路漫游','primary')+'</div></div>'+
 mapView()+mapEvidence()+'<div class="under"><span>街巷位置按叙事推绘 · 点宅院或地名入内</span>'+source(ch())+'</div>'+
 '<div class="row herePlaces">'+groups(byStory(ch()).filter(x=>x[1]).map(x=>x[1])).map(i=>toPlace(i,T,where(i)+' · '+byStory(ch()).filter(x=>x[1]==i).length+'幅')).join('')+'</div>'+otherSpots(ch())+(current.length?current.map(historyRow).join(''):'<p class="quiet">本回未另记房屋改造，沿用上一时段的格局。可进入建筑翻查此前与此后的陈设。</p>')+
 '<details><summary>各地沿革 · '+D.times.length+' 条</summary>'+D.times.map(historyRow).join('')+'</details>'
}
function directory(){
 openBox('<div class="reader">'+head('图中地点','入门看院')+btn('openPlaceIndex()','按地点查纪事')+[0,1,2].map((z,i)=>'<h3>'+['城内','郊野','外埠'][i]+'</h3><div class="row">'+D.builds.map((x,j)=>mapOf(j+1)==z?toPlace(j+1):'').join('')+'</div>').join('')+otherSpots()+'</div>')
}
function previousRoomAlive(r){
 let [b,n,t,d,k]=r
 let ends={r2_4:29,r2_5:86,r2_6:62,r2_7:59,r4_0:65,r4_1:63,r4_2:67,r4_3:67,r4_4:67,r4_5:80,r4_7:81,r5_2:91,r5_3:96,up1_7:19,s1_0:14,s1_1:16,s1_2:17,s1_3:18,s1_4:19,s2_0:18,s2_1:19.5,s2_2:33,s2_3:33,s2_4:33.5,s2_5:81,s2_8:81,s3_5:60,s3_6:81,s4_0:2,s4_2:3,s4_4:8,s5_2:87,s6_6:35,s6_7:48,s7_5:89,s10_1:62}
 if(['s1_7','s1_8','s2_6','s2_7','s3_0','s4_5','s4_6','s4_7','s7_3','s7_4','s9_1','s9_3','r3_8','r4_6','r2_8'].includes(k))return n==ch()
 let start=({s2_0:17.5,s2_2:19.5,s2_5:33.5,r4_7:79.5,r5_8:100.5})[k]||n
 if(b==6&&T>=86&&['s4_8','s5_0','s5_1'].includes(k))return false;if(b==7&&T<39)return false;if(b==2&&T>=16.2&&k=='up1_7')return false;if(b==1&&['r1_2','r1_3','r1_6','r1_7','r2_0','r2_1','r2_3'].includes(k))start=1;if(b==1&&['r1_4','r1_5','r3_1','r3_2','r3_3','r3_4','r3_5','r3_6','r3_7'].includes(k))start=19;if(k=='r2_2')start=7;if(k=='r2_6')start=19.5;if(['s1_5','s1_6'].includes(k))start=1;if(k=='s4_1')start=1;if(k=='s6_1')start=86;return T>=start&&T<(ends[k]||101)
}
function roomCard(v){
 let [b,n,t,d,k]=v
 return '<article class="room">'+gallery(k,t,'第'+n+'回 · '+(roomAlive(v)?'此期可看':'别期图证'))+'<small>'+esc(d)+'</small><div class="row">'+link(url(roomMoment(v),b,zone,k),'转到本回','chip')+source(n)+'</div></article>'
}
function previousKey(i,t=T){
 if(i==1||i==2&&t>=16.2)return t<16.2?'yuan1':t<19?'yuan2':t>=96?'yuan3':t>=63.5&&t<67?'yuan4':'garden'
 if(i==17&&t<39)return 'hall17'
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
function previousHint(i){
 if(i==1||i==2&&T>=16.2){
 return T<16.2?'楼院、芙蓉亭据第9、10回回看。花宅仍在墙外。'+(T>=14?'两宅新通便门。':''):T<19?(['旧墙已拆，园址在建。','匠人撤去，尚未完工。','工匠重回，继续上梁。'][ch()-16]||'扩园中'):T>=96?'园墙欹损。旧房只见残存家具。'+(T>=100.3?T>=100.5?'返家重开。':'全家锁门避兵。':''):T>=79.5?'西门庆身后，参看锁房、歇业和各房去留。':T>=62.8&&T<67?'天井临时搭棚。各类丧棚按回次增撤。':T>=73?'藏春坞已添地炕，墙外烧火。':'新园与旧宅合看。大卷棚为聚景堂，三间小卷棚为翡翠轩。'
 }
 if(i==6&&T>=86)return '第86回才交代王婆已不卖茶。驴、石磨、罗柜为原文所记，布置为推绘。'
 if(i==13&&T<72)return '从扁食巷后门入宅所见。节义堂在后，大厅世忠堂另见第72回。'
 if(i==14&&T>=92)return '三间正房的用途已改，大姐改住耳房，门首另开布铺。'
 if(i==7&&T<39)return '这是第39回起的石桥东新居。旧居在牛皮街，两处不能合看。'
 if(i==7&&T>=48)return '自第48回又盖两间平房，位置不详。'
 if(i==8)return T<94?'春梅初入府居西厢，后文可补知有三间。':T<97?'春梅迁正房五间。':'西厢三间改作敬济婚房，西书院留作书房。'
 if(i==4&&T<31||i==20&&T<60.8)return '下图依后来所见绘制，未将后来业主和用途提前。'
 return '后回可互证的部分沿用。门窗数量、比例和方位请以图下原文为准。'
}
function previousSpots(i){
 if(i==6&&T>=86)return [['磨盘',58,65,'suppplan_0'],['里间',60,22,'s5_2']]
 if(i==7&&T>=48)return [['厨房',41,9,'s5_6'],['卧房',41,28,'s5_5'],['供奉间',41,47,'s5_4'],['客位',41,79,'hanGuest'],['门面',41,93,'s5_3'],['新添平房',70,33,'suppplan_1']]
 if(i==13&&T<72)return [['夹道',24,46,'suppplan_3'],['后堂',80,20,'s8_6']]
 if(i==14&&T>=92)return [['布铺',39,78,'up1_6'],['正房',48,23,'s8_7']]
 if(i==27&&T>=98)return [['楼上',50,29,'suppplan_5']]
 if(i==29)return [['倒座',20,59,'suppplan_6']]
 let base=[['仪门',29,70,'r1_2'],['大厅',29,39,'r1_3'],['上房',29,12,'r2_0'],['厨房',9,30,'r1_7'],['生药铺',23,91,'r1_0']]
 if(i==1||i==2&&T>=16.2){
 if(T<19)base.push(['芙蓉亭',61,48,'r3_0'],[T>=9?'金莲房':'楼院',79,16,T>=9?'r2_4':'up1_7'],[T>=16.2?'工地':'花宅',91,33,T>=16.2?'s1_2':'@2'])
 else{base.push(['卧云亭',67,16,'r3_5'],['翡翠轩',66,45,'r3_6'],['葡萄架',67,73,'r3_4'],[T>=86?'旧房':'金莲房',79,10,T>=96?'r5_7':T>=91?'r5_3':T>=86?'r5_2':T>=29?'r2_5':'r2_4'],[T<19.5?'玩花楼':T>=62.2?'瓶儿故室':'瓶儿房',88,24,T<19.5?'r3_1':T>=96?'r5_6':T>=80?'r4_8':T>=65?'r4_5':T>=62.5?'r4_0':T>=30&&T<59.5?'r2_7':'r2_6'])
 if(T>=20&&T<96)base.push(['解当铺',66,92,T>=95?'r5_4':'r1_1'])
 if(T>=62.8&&T<67||T>=79.5&&T<80)base.push(['丧棚',29,54,T>=79?'r4_7':T>=63.5?'r4_2':'r4_1'])
 if(T>=73)base.push(['藏春坞',65,31,'suppplan_2'])}
 return base}
 return ({2:[['隔墙',17,58,'s1_0']],3:[['门面',50,86,T>=81?'s3_1':T>=33.5?'s2_5':T>=33.2?'s2_4':T>=20?'s2_3':T>=19.2?'s2_2':T>=18.5?'s2_1':T>=17.5?'s2_0':'s1_8'],['仪门',52,55,'s1_5'],['后进',52,21,'s1_6']],4:[['门面',50,86,T>=81?'s3_8':T>=60.5?'s3_6':'s3_5'],['三间厅',52,55,'s3_2'],['后楼',52,21,'s3_3']],5:[['楼宅',52,36,'s4_1'],['帘下',46,80,'s4_3']],6:[['里间',56,25,'s5_1'],['茶局',48,72,'s5_0']],7:[['厨房',52,12,'s5_6'],['卧房',52,24,'s5_5'],['供奉间',52,46,'s5_4'],['客位',52,78,'hanGuest'],['门面',52,94,'s5_3']],8:[['正房',51,20,'s6_2'],['西厢',23,48,T>=97?'s6_3':'s6_1'],['前厅',52,76,'s5_8']],9:[['卷棚',40,50,'s7_0'],['坟门',57,80,'s6_8']],10:[['殿宇',51,47,T>=89?'s7_6':'s7_4'],['寺后',57,13,'s7_8']],11:[['前窗',52,58,'s8_1']],12:[['倒座',50,75,'s8_4']],13:[['大厅',51,62,'s8_5'],['后堂',49,21,'s8_6']],14:[['正房',55,32,'s8_7']],15:[['公堂',48,50,'s9_0']],16:[['提刑院',50,45,'s9_2']],17:[['道院敞厅',50,31,'hall17']],18:[['宴饮',48,54,'s9_5']],19:[['爱月轩',51,45,'s9_8']],20:[['房屋',51,37,'s10_1']]})[i]||[]
}
function placePlan(i){
 let obj=D.plans[i-1],key=planKey(i),h=stage(i)[1],pts=hotSpots(i),curr=(i==2&&T>=16.2?1:i)
 let fig=key?'<div class="lot">'+art(key,'',where(i)+'院落示意')+pts.map(([name,x,y,k])=>'<a style="left:'+x+'%;top:'+y+'%" href="'+roomURL(k,curr)+'">'+esc(name)+'</a>').join('')+'</div>':''
 let r=routeByTime(i,obj)
 return '<section class="overview"><div class="row">'+tag(obj.level=='明写'?'原文有据 · 布局推绘':obj.level=='局部'?'局部关系 · 推绘':'格局未详')+'<b>'+esc(h)+'</b>'+(key?btn("showArt('"+key+"')",'看大图'):'')+'</div>'+fig+relationStrip(i)+
 '<div class="pathList">'+r.map((x,j)=>'<span>'+esc(x)+'</span>').join('<i>·</i>')+'</div><p>'+esc(periodHint(i))+'</p><details><summary>全书布局依据 · '+obj.refs.length+' 处</summary><p>'+esc(obj.text)+'</p>'+refs(obj.refs)+'</details></section>'
}
function building(){
 let i=P,[k,l]=stage(i),rows=D.rooms.filter(x=>x[0]==i),live=rows.filter(roomAlive),hit=live.find(x=>x[4]==focusRoom),hist=D.times.filter(x=>x[1].includes(i)),a=D.episodes.filter(x=>x[1]==i||x[14]?.includes(i)),sc=a.filter(x=>x[0]==ch()).sort(chrono),wear=D.looks.filter(x=>x[2]==i)
 let periods=groups([...(dates[i]||[]),...hist.map(e=>timeFor(e[0])),T]).sort((a,b)=>a-b)
 return '<div class="maphead">'+link(url(T,0,zone),'← 返回地图','chip')+'<div class="row">'+btn('directory()','换一处')+(i<=25&&!(i===7&&T<39)?btn('chooseRoute('+i+','+(i==1?3:1)+')','从这里出发','primary'):'')+'</div></div><div class="row"><h1>'+esc(i==6&&T>=86?'王婆家 · 磨房':i==2&&T>=16.2?'花宅旧址':where(i))+'</h1>'+tag('第'+timeStr(T)+'回')+(a.length?btn("jumpLog()","此地纪事 · "+a.length+" 幅"):'')+'</div>'+
 '<div class="strip">'+periods.map(t=>link(url(t,i),timeStr(t)+'回 '+({1:{7:'玉楼西厢',14:'便门相通',31:'大厅西厢书房',73:'藏春坞添地炕',95:'来兴房新婚'},8:{87:'西厢三间'},27:{93:'临清酒楼',94:'第二间阁'}}[i]?.[t]||stage(i,t)[1]),t==T?'chip selected':'chip')).join('')+'</div>'+placePlan(i)+
 (hit?'<section id="picked" class="front">'+gallery(hit[4],hit[2],'第'+hit[1]+'回 · '+hit[3])+'<div>'+link(url(T,i),'收起近景，返回总图','chip')+source(hit[1])+'</div>'+roomEvidence(hit)+'</section>':'')+
 (live.length?'<h3>此期院落与房间</h3><div class="row">'+live.map(r=>link(url(T,i,zone,r[4]),r[2],r[4]==focusRoom?'chip selected':'chip')).join('')+'</div>':'')+
 (sc.length?'<h2>第'+ch()+'回 · 在此发生</h2><div class="journalBody">'+sc.map(x=>storycard(x,true)).join('')+'</div>':'<p class="quiet">本回尚无此地专幅，可翻阅历回纪事。</p>')+
 chronicle('house',i)+(k&&k!==planKey(i)?'<h2>此期景物</h2><section class="front">'+gallery(k,l,'第'+timeStr(T)+'回 · 景物或局部参照')+'</section>':'')+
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

 let prev=p>1?n+'/'+(p-1):n>1?n-1+'/'+D.chapters[n-2].full.length:'',next=p<s.length?n+'/'+(p+1):n<100?n+1+'/1':''
 return '<div class="row">'+link('#chapter/'+n,'← 本回图序','chip')+link('#stories/'+n,'百回目录','chip')+link(url(paragraphMoment(n,p),0,epAt(n)),'地图','chip')+'</div>'+
 head('崇祯本 · 第'+n+'回',r.title)+'<div class="row">'+link(bookHref(n,1),'图文共读','chip selected')+link('#read/'+n+'/1','校读原文 · '+r.full.length+' 段','chip selected')+tag('本回 '+sc.length+' 幅')+btn("showArt('"+sc[0][3]+"')",'从第一幅读起')+'</div>'+
 '<div class="sceneNav">'+(prev?link('#read/'+prev,'← 上一段','chip'):'<span></span>')+
 '<select aria-label="跳到原文段落" onchange="location.hash=\'read/'+n+'/\' +this.value">'+seq(s.length,j=>'<option value="'+j+'" '+(j==p?'selected':'')+'>第 '+j+' / '+s.length+' 段　'+(all.some(x=>x[6]==j)?'有图 · ':'')+esc(s[j-1].slice(0,10))+'</option>')+'</select>'+
 (next?link('#read/'+next,'下一段 →','chip'):'<span></span>')+'</div><div class="reading"><section>'+
 (exact.length?'<b>本段取景 · '+exact.length+' 幅</b>'+exact.map(e=>storycard(e,true)).join(''):'<div class="note">此段可阅读原文，本回插图按主要情节编排。</div>'+link(bookHref(n,p),'读这段与全回插图','chip'))+
 '</section><section class="transcript">'+source(n)+'<p>'+textMark(s[p-1],exact)+'</p>'+passageRefs(n,p,s[p-1])+'<small>维基文库贡献者整理 · 崇祯本简体转换 · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></small></section></div>'+
 '<div class="row">'+(prev?link('#read/'+prev,'← 上一段','chip'):'')+(next?link('#read/'+next,'下一段 →','chip selected'):'')+'</div>'
}
function matches(q){
 let hits=[]
 D.chapters.forEach(r=>r.full.forEach((s,j)=>{let k=foldText(s).indexOf(foldText(q));if(k!=-1)hits.push([r.n,j+1,s.slice(Math.max(k-18,0),k+q.length+23)])}))
 return hits
}
function results(q){
 let a=matches(q),z=D.episodes.filter(e=>foldText([e[2],e[4],e[5],e[8].join(' '),e[9].join(' '),e[10],e[11],e[1]?where(e[1]):''].join(' ')).includes(foldText(q))).sort(chrono)
 return (z.length?'<h2>情节画 · '+z.length+'</h2><div class="journalBody">'+z.slice(0,6).map(x=>storycard(x,true)).join('')+'</div>'+(z.length>6?'<details><summary>其余 '+(z.length-6)+' 幅</summary><div class="journalBody">'+z.slice(6).map(x=>storycard(x,true)).join('')+'</div></details>':''):'')+
 (a.length?'<h2>崇祯本正文 · '+a.length+' 段</h2><details '+(a.length<=8?'open':'')+'><summary>查看原文命中，含对话、追叙和同名</summary><div class="footRefs">'+a.map(([n,j,s])=>link(bookHref(n,j),'第'+n+'回 · '+j+'段　…'+s+'…')).join('')+'</div></details>':'')
}
function pageCoverage(){
 let total=D.chapters.reduce((a,x)=>a+x.full.length,0),painted=new Set(D.episodes.map(x=>x[0]+'-'+x[6])).size
 return '<h2>逐段图文对照</h2><p>全书 '+total+' 个电子本段落中，'+painted+' 段有取景检字，另 '+(total-painted)+' 段尚无独立取景。一个段落有时包含多个动作，有时只是一句诗。段数不能表示已画全的事件数。</p><details><summary>逐回检查图与原文</summary><p>深色数字为已有取景的段落。点段号可以查原文。</p><label><input type="checkbox" onchange="this.closest(&quot;details&quot;).classList.toggle(&quot;gapsonly&quot;,this.checked)"> 只列尚未单独取景的段落</label>'+D.chapters.map(r=>{
 let sc=byStory(r.n),a=new Set(sc.map(x=>x[6]))
 return '<div class="record"><b>'+link('#chapter/'+r.n,'第 '+r.n+' 回　'+sc.length+' 幅')+'</b>　取景 '+a.size+' / '+r.full.length+' 段<div class="row">'+seq(r.full.length,j=>link('#read/'+r.n+'/'+j,j,'chip '+(a.has(j)?'selected':'')))+'</div></div>'
 }).join('')+'</details>'
}
function render(){
 installMoments()
 leaveBook()
 cancelAnimationFrame(frameId)
 if(modal.open)modal.close()
 let [m,a,b,c,d]=location.hash.slice(1).split('/');view=m||'map'
 if(view!='map'){tour=null;play=false}
 if(view=='map'){
 T=Math.max(1,Math.min(100.5,Number(a)||15));P=D.builds[b-1]?+b:0;zone=P?mapOf(P):+c||0;focusRoom=d||''
 if(tour&&T<39&&tour.stops.includes(7)){tour=null;play=false}
 if(tour&&!P)zone=tour.points[tour.seg].length-1
 if(P&&tour)play=false
 page.innerHTML=timeline()+placeIndex()+'<div class="split"><section class="mainview">'+(P?building():home())+'</section>'+sidePanel()+'</div>'
 attachMap();if(focusRoom)requestAnimationFrame(()=>$('#picked')?.scrollIntoView({block:'start'}))
 }else if(view=='compare')page.innerHTML=series(+a,+b)
 else if(view=='book')page.innerHTML=readBook(a,b,c)
 else if(view=='faces')page.innerHTML=portraitPage(+a,+b)
 else if(view=='checks')page.innerHTML=checksPage(a,+b)
 else if(view=='models')page.innerHTML=head('人物形貌 · 原文与推绘','武松与西门庆')+likeness()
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
 $$('#nav a').forEach((el,i)=>el.classList.toggle('active',[['map'],['people','person','figure','compare','models','faces','checks'],['stories','chapter','read','story'],['book'],['audit']][i].includes(view)))
 document.querySelector('#nav a').href=url(T,0,zone)
 let chosen=$('.strip .selected');if(chosen){let strip=chosen.parentElement;strip.scrollLeft=chosen.offsetLeft-strip.offsetLeft-strip.clientWidth/2}
 document.title=(view=='book'?('图文共读 · 第'+$('#bchap').value+'回 '+$('.bookHead h1').textContent+' · '):view=='faces'?'分期辨人 · ':view=='checks'?'人物复核 · ':view=='models'?'武松与西门庆 · ':P&&view=='map'?where(P)+' · ':view=='map'?'第'+ch()+'回 · ':'')+'清河图志'
}
function peoplePage(){
 return head('人物别卷 · 三十六人','行迹与衣冠','点姓名，按回看行迹、同场人物、容貌与衣冠。')+link('#faces/4','分期辨人','chip selected')+link('#checks','人物复核记录','chip')+
 link('#models','对照武松与西门庆','chip selected')+'<section class="portraits">'+D.people.map(([name],i)=>{let ll=D.looks.filter(x=>x[0]==i+1);return '<a href="#person/'+(i+1)+'">'+art((i<6&&M['portrait1_'+i]||i===13&&M.wuFace)?refThumb(i+1):ll[0][5],'',name)+'<b>'+name+'</b><small>'+ll.length+' 套</small></a>'}).join('')+'</section>'+head('出现在画中的人物','其他人物行迹')+'<div class="row">'+namesLine(groups(D.episodes.flatMap(e=>e[8])).filter(n=>!personId(n)))+'</div>'+head('正文人名补检','更多人物','以下是字面命中，可查所在回次。此栏包括别号、称谓和未单独绘像的人物。')+'<div class="row">'+[...new Set(D.chapters.flatMap(y=>y.others))].map(qlink).join('')+'</div>'
}
let attestedOnly=false
function pickWardrobe(){attestedOnly=!attestedOnly;render()}
function personPage(i){
 let record=D.faces[i-1];let [name,aliases,src,face]=D.people[i-1],all=D.looks.filter(x=>x[0]==i),list=all.filter(v=>!attestedOnly||v[6]=='原文有据'||v[6]=='部分有据'),ns=D.chapters.filter(c=>c.names.includes(i))
 return '<div class="row">'+link('#people','← 全部人物','chip')+([1,14].includes(i)?link('#models','对照武松与西门庆','chip'):'')+link('#faces/'+i,'分期辨人','chip')+link('#compare/'+i,'逐回对照情节图','chip selected')+link('#person/'+(i==36?1:i+1),'下一位 →','chip')+'</div>'+
 '<section class="identity">'+art(refThumb(i),'',name)+'<div>'+head('衣冠别卷 · '+list.length+' 套',name,face)+
 '<div class="row">'+(src?src.split(',').map(n=>source(+n)).join(''):'')+'</div></div></section>'+
 '<p class="quiet">'+esc(record.inferred)+'</p><details><summary>原书形貌与身份依据 · '+record.refs.length+' 处</summary>'+refs(record.refs)+'</details>'+
 chronicle('actor',name)+chronicle('mention',name)+'<h2>分回衣冠</h2>'+
 '<div class="row">'+btn('pickWardrobe()',attestedOnly?'显示全部穿搭':'只看崇祯本有衣饰依据的图','primary')+'<small>当前 '+list.length+' / '+all.length+' 套。'+(attestedOnly?'含部分有据，补绘处见图注。':'含参绘和推定。')+'</small></div><br>'+(list.length?'':'<p>该人物暂未单列有明确衣饰依据的图。可切回全部穿搭查看推绘。</p>')+
 '<div class="fashion">'+list.map(x=>{let [id,n,b,t,v,k,r,w]=x;return '<article>'+gallery(k,t,'第'+n+'回 · '+where(b))+tag(r,r=='原文有据'?'':'muted')+'<p>'+v+'</p>'+(w.length?link(bookHref(n,w[1]),'「'+w[0]+'」 · 第'+w[1]+'段','chip'):'')+'<div class="row">'+toCh(n)+(b?toPlace(b,wearMoment(x),'进此地'):'')+source(n)+'</div></article>'}).join('')+'</div>'+
 '<h3>正文姓名与别称命中 · '+ns.length+' 回</h3><div class="row">'+ns.map(x=>toCh(x.n)).join('')+'</div>'
}
function storyPage(v){
 let start=(Math.ceil(Math.min(v,100)/10)-1)*10+1
 return head('崇祯本 · 每回入画','百回故事','全书共 '+D.episodes.length+' 幅主要情节图。选回看情节、同回衣冠和地点。按先后翻画，点图可连读，也可对照各回原文。')+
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
 head('崇祯本 · 第'+n+'回',r.title)+'<div class="row">'+link(bookHref(n,1),'图文共读','chip selected')+link('#read/'+n+'/1','校读原文 · '+r.full.length+' 段','chip selected')+tag('本回 '+sc.length+' 幅')+btn("showArt('"+sc[0][3]+"')",'从第一幅读起')+'</div>'+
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
 let norm=foldText,needle=norm(q)
 let has=s=>norm(s).includes(needle)
 let person=D.people.map((x,i)=>has(x.join(' '))?i+1:0).filter(Boolean),loc=D.builds.map((x,i)=>has(x[0]+' '+x[1])?i+1:0).filter(Boolean)
 let c=D.chapters.filter(r=>r.full.some(has)||has([r.title,r.alt,...r.others,...r.where,...r.dress].join(' '))||r.names.some(k=>has(who(k)))||D.episodes.some(x=>x[0]==r.n&&has(x.join(' '))))
 let rooms=D.rooms.filter(x=>has(x[2]+x[3])||loc.includes(x[0])),wear=D.looks.filter(x=>has(x[3]+x[4])||has(who(x[0]))),ts=D.times.filter(x=>has(x[2]+x[3]))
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
 '<p>例一，第1回依叙事顺序画结义、打虎、兄弟相认等七幕。例二，第15回的沉香、绿、大红比甲分属李娇儿、孟玉楼、潘金莲。例三，第91回崇祯本写金梁冠和大红通袖袍，柳黄裙取自词话本。第96回分别列春梅入门与更衣后的两套衣裙。</p>'+
 '<p>已画 '+D.episodes.length+' 幅情节、'+D.people.length+' 位主要人物、'+D.looks.length+' 套衣冠、'+D.builds.length+' 处地点。正文提到的人物和地点多于图数，未逐一绘制全书每次出入和换装。图目内外均可按已收关键词检索。</p>'+
 '<div class="tablewrap"><table><thead><tr><th>回</th><th>崇祯本回目</th><th>底本</th><th>词话本</th><th>差异块</th></tr></thead><tbody>'+D.chapters.map(r=>'<tr><td>'+r.n+'</td><td>'+link('#chapter/'+r.n,r.title)+'</td><td><a target="_blank" href="'+r.a+'">'+r.nc+' ↗</a></td><td><a target="_blank" href="'+r.b+'">'+r.nw+' ↗</a></td><td>'+r.blocks+'</td></tr>').join('')+'</tbody></table></div><p>原著署兰陵笑笑生。电子转录来源为维基文库贡献者，各回链接指向固定修订。转录与其改编部分按 <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> 分享。</p></div>'
}
$('#finder').onsubmit=e=>{e.preventDefault();let v=$('#q').value.trim();if(v){let n=chapterNum(v);location.hash=n>=1&&n<=100?'chapter/'+n:'search/'+encodeURIComponent(v)}}
window.addEventListener('hashchange',()=>{if(!D)return;let a=location.hash.split('/');if(a[0]!='#map'||+a[2]!=P){zoom=1}if(tour&&a[0]=='#map'&&((+a[2]&&+a[2]!=tour.stops[tour.at])||+a[1]!=T||(!+a[2]&&a[3]&&+a[3]!=zone)))tour=null;render();scrollTo(0,0)})
modal.onclick=e=>{if(e.target===modal||e.target.closest('a'))modal.close()}
Promise.all(['data','frames'].map(k=>fetch(k+'.json?v=35').then(r=>r.json()))).then(([d,f])=>{D=d;M=f;render()}).catch(e=>{page.textContent='图册未能展开。请通过网页地址打开或刷新。';console.error(e)})
