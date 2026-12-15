"use strict"

const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const icon = (name, cls = '') => `<svg aria-hidden="true" class="icon ${cls}"><use href="#${name}"/></svg>`
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]))
const pad = n => String(n).padStart(2, '0')
const asset = name => 'assets/' + name + '.webp'
const headings = ['home','world','city','people','history']
const reader = $('#reader'), finder = $('#finder'), paper = $('#paper')
const scenes = ['西区沿海','虹滨高中','月见丘']
const source = 'https://lxtasdqmcxqewjiknmco.supabase.co/functions/v1/hongbin-atlas'
let world, people, story = 0, spot = 3, mode = 0, scene = 0, year = 0
let previousHash = null, searchIndex = [], routeKey = '', readerDepth = 0, returning = false
const pressed = (sel, i) => all(sel).forEach((b,k)=>b.setAttribute('aria-pressed', String(i===k)))

function changeScene(dir) {
  scene = (scene + dir + scenes.length) % scenes.length
  all('.scenes img').forEach((img,i)=>img.classList.toggle('current',i===scene))
  $('#number').textContent = pad(scene+1)
  $('.meter i').style.transform = 'translateX('+100*scene+'%)'
  $('#place').textContent = scenes[scene]
  $('#home').dataset.scene = scene
}
$('#prevScene').onclick = () => changeScene(-1)
$('#nextScene').onclick = () => changeScene(1)
let touch
$('#home').addEventListener('touchstart',e=>{touch=e.touches[0]}, {passive:true})
$('#home').addEventListener('touchend', e=>{
  if(!touch) return
  const t=e.changedTouches[0], dx=touch.clientX-t.clientX
  if(Math.abs(dx)>70 && Math.abs(dx)>1.8*Math.abs(t.clientY-touch.clientY)) changeScene(Math.sign(dx))
  touch=null
}, {passive:true})
function menu(show) {
  $('#header').classList.toggle('expanded',show)
  $('#menu').setAttribute('aria-expanded',String(show))
  $('#menu').setAttribute('aria-label',show?'收起导航':'展开导航')
}
$('#menu').onclick = () => menu(!$('#header').classList.contains('expanded'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu')) menu(false)})
function scrollHeader(){
  const top = $('#home').getBoundingClientRect().bottom
  $('#header').classList.toggle('solid', top < 94)
  const active = headings.filter(id=>$('#'+id).getBoundingClientRect().top < innerHeight*.36 && !$('#'+id).closest('[hidden]')).at(-1)
  all('#nav a').forEach(a=>{if(a.hash==='#'+active) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current')})
}
addEventListener('scroll',scrollHeader,{passive:true})
addEventListener('resize',scrollHeader)
scrollHeader()
function setSound(on){
  $('#sound').setAttribute('aria-pressed',String(on))
  $('#sound').title = (on?'关闭':'开启')+'海浪声'
}
$('#sound').onclick=async()=>{
  $('#sound').disabled = true
  try { setSound(await window.toggleSea()) }
  finally {$('#sound').disabled=false}
}
addEventListener('pagehide',()=>{window.stopSea?.();setSound(false)})

function storyList(){
  $('#stories').innerHTML = world.stories.map((s,i)=>`<button data-story="${i}">${icon('spark')}<span>${s.category}</span>${icon('arrow')}</button>`).join('')
  $('#stories').onclick=e=>{const btn=e.target.closest('button');if(btn)showStory(+btn.dataset.story)}
  showStory(story)
}
function showStory(i){
  story=i
  const s=world.stories[i]
  pressed('#stories button',i)
  $('#preview').innerHTML=`<img src="${asset(s.img)}" alt=""><div><h3>${s.title}</h3><p>${s.lead}</p><a class="inlineLink" href="#read/${s.id}">阅读本篇 ${icon('arrow')}</a></div>`
}
function displayMap(){
  $('#tour').innerHTML=`<div class="mapGrid"><figure><div class="map"><img src="assets/map.svg" alt="虹川穿过城市流入大海的导览示意图">${world.places.map(([name,x,y],i)=>`<button data-point="${i}" aria-label="${name}" style="left:${x}%;top:${y}%"><span>${name}</span></button>`).join('')}</div><figcaption>虹滨市导览示意图　·　地点相对位置为示意</figcaption></figure><aside id="detail" aria-live="polite"></aside></div>`
  $('.map').onclick=e=>{const p=e.target.closest('button');if(p)chooseSpot(+p.dataset.point)}
  chooseSpot(spot)
}
function chooseSpot(i){
  const list = world.places
  spot=(i+list.length)%list.length
  pressed('.map button',spot)
  const [name,,,desc,text,img]=list[spot]
  $('#detail').innerHTML=`<div class="crop"><img src="${asset(img)}" alt=""></div><div class="info"><small>${icon('pin')}${desc}</small><h3>${name}</h3><p>${text}</p></div><div class="step"><span>${pad(spot+1)} / ${pad(list.length)}</span><button class="round" aria-label="上个地点">${icon('arrow','reverse')}</button><button class="round" aria-label="下个地点">${icon('arrow')}</button></div>`
  all('#detail button').forEach((b,k)=>{b.onclick=()=>{chooseSpot(k?spot+1:spot-1);all('#detail button')[k].focus({preventScroll:true})}})
}
function townList(){
  return '<div class="towns">'+world.towns.map(([name,tag,text])=>`<article><small>${icon('pin')}${tag}</small><h3>${name}</h3><p>${text}</p></article>`).join('')+'</div>'
}
function lines(filter=''){
  const match = filter.trim().toLowerCase()
  const found=world.lines.flatMap(([path,note],i)=>{
    if(!(`${i+1}号线${path}${note}`).toLowerCase().includes(match) || (/^\d+(号线?)?$/.test(match)&&parseInt(match)!==i+1))return []
    return [`<li><span class="lineNo">${i+1}号线</span><div><b>${path}</b><p>${note}</p></div></li>`]
  })
  return found.length?'<ul class="rail">'+found.join('')+'</ul>':'<p class="empty">没有匹配的线路。试试「春日桥」或「机场」。</p>'
}
function changeMode(i,filter=''){
  mode=i
  pressed('#modes button',mode)
  if(mode===0) displayMap()
  else if(mode===1) $('#tour').innerHTML='<p class="sub">从虹滨出发，搭一两个小时的火车就能抵达。</p>'+townList()
  else {
    $('#tour').innerHTML=`<div class="railQuery">${icon('magnify')}<input type="search" id="lineQuery" placeholder="输入站名、线路编号或目的地" aria-label="查询地铁线路"><a href="#read/transport">出行指南 ${icon('east')}</a></div><div id="railList" aria-live="polite"></div>`
    const q=$('#lineQuery')
    q.oninput=()=>{$('#railList').innerHTML=lines(q.value)}
    q.value=filter
    q.oninput()
  }
}
all('#modes button').forEach((b,i)=>{b.onclick=()=>changeMode(i)})
function portraits(){
  $('#portraits').innerHTML=people.map(p=>`<a href="#person/${p.id}" class="portrait ${p.id}"><div><img src="${asset(p.id)}" loading="lazy" alt="${p.name}立绘"></div><span class="identity"><small>${p.kana}</small><strong>${p.name}</strong><span>${p.house}　/　${p.level}</span>${icon('east')}</span></a>`).join('')
}
function timeline(){
  $('#years').innerHTML=world.history.map(([date,title],i)=>`<button data-year="${i}"><span>${date}</span>${title}</button>`).join('')
  $('#years').onclick=e=>{const b=e.target.closest('button');if(b)moment(+b.dataset.year)}
  moment(year)
}
function moment(i){
  year=(i+world.history.length)%world.history.length
  pressed('#years button',year)
  const track=$('#years'), active=track.children[year]
  if(track.scrollWidth>track.clientWidth){
    track.scrollLeft+=active.getBoundingClientRect().left-track.getBoundingClientRect().left-(track.clientWidth-active.clientWidth)/2
  }
  const [date,title,text]=world.history[year]
  $('#moment').innerHTML=`<small>${date}</small><h3>${title}</h3><p>${text}</p><div class="step"><a href="#read/past">人文历史 ${icon('east')}</a><button aria-label="上一段往事" class="round">${icon('arrow','reverse')}</button><button aria-label="下一段往事" class="round">${icon('arrow')}</button></div>`
  all('#moment button').forEach((b,k)=>{b.onclick=()=>{moment(k?year+1:year-1);all('#moment button')[k].focus({preventScroll:true})}})
}
const paragraphs=text=>text.split(/\n+/).map(t=>`<p>${t}</p>`).join('')
const block=([title,text])=>`<section><h3>${title}</h3>${paragraphs(text)}</section>`
function article(s){
  const next=world.stories[(world.stories.indexOf(s)+1)%world.stories.length]
  const extra={towns:()=>townList(),lines:()=>lines(),history:()=>world.history.slice(3,7).map(([d,t,p])=>block([d+'　'+t,p])).join('')}
  return `<article class="article"><div class="cover"><img src="${asset(s.img)}" alt=""><h2>${s.title}</h2></div><div class="prose"><p class="intro">${s.lead}</p>${s.blocks.map(block).join('')}
    ${s.extra?extra[s.extra]():''}
    ${s.hidden?`<details class="spoiler"><summary>墙外的真相<span>展开含剧透的记录</span></summary>${s.hidden.map(block).join('')}</details>`:''}
    <a class="next" href="#read/${next.id}">下一篇　${next.category} ${icon('arrow')}</a></div></article>`
}
function character(p){
  const next=people[(people.indexOf(p)+1)%people.length]
  return `<article class="character ${p.id}"><figure class="full"><img src="${asset(p.id)}" alt="${p.name}全身立绘"><a href="${asset(p.id)}" target="_blank" rel="noopener">查看原尺寸 ${icon('east')}</a></figure>
    <div class="bio prose"><small>${p.kana}　 /　 ${p.romaji}</small><h2>${p.name}</h2>
    <div class="facts"><span>${p.house}</span><span>高二至高三</span><span>${p.height} cm</span></div>
    <p class="intro">${p.intro}</p><dl><dt>魔法</dt><dd>${p.magic}　<b>${p.level}</b></dd><dt>选科</dt><dd>${p.subjects}</dd></dl>
    ${p.chapters.map(c=>block([c.title,c.text])).join('')}<section class="ties"><h3>相识的人</h3>
    ${p.ties.map(t=>{const link=people.find(o=>o.name===t.name);return `<div>${link?`<a href="#person/${link.id}">${t.name} ${icon('east')}</a>`:`<b>${t.name}</b>`}<p>${t.text}</p></div>`}).join('')}</section>
    <a class="next" href="#person/${next.id}">下一位　${next.name} ${icon('arrow')}</a></div></article>`
}
function openReader(label,kind,html){
  if(finder.open)finder.close()
  reader.className=kind
  $('#readerLabel').textContent=label
  paper.innerHTML=html
  if(!reader.open)reader.showModal()
  reader.scrollTop=0
  $('#reader .dismiss').focus({preventScroll:true})
}
function closeReader(){
  reader.close()
  if(routeKey){
    if(readerDepth>0 && previousHash!==null){
      returning=true
      history.go(-readerDepth)
      return
    }
    history.replaceState(null,'',location.pathname+location.search+(previousHash||''))
    routeKey=''
    readerDepth=0
  }
}
function route(event){
  if(!world)return
  const hash=location.hash
  const [type,value]=hash.slice(1).split('/')
  const person=people.find(p=>p.id===value), s=world.stories.find(p=>p.id===value)
  if((type==='person'&&person)||(type==='read'&&s)){
    readerDepth=event ? (history.state?.readerDepth ?? readerDepth+1) : 0
    history.replaceState({readerDepth},'')
    routeKey=hash
    if(type==='person')openReader('角色档案','profile',character(person))
    else openReader(s.category,'chapterReader',article(s))
    return
  }
  if(reader.open)reader.close()
  routeKey=''
  readerDepth=0
  previousHash=hash
  if(!returning && headings.includes(type))$('#'+type).scrollIntoView({block:'start'})
  returning=false
}
addEventListener('hashchange',route)
$('#credits').onclick=()=>openReader('关于本站','about',`<div class="prose"><h2>虹滨市</h2><p>本篇以 Hikari 的「虹滨市」七篇设定及四份角色档案为基础，整理这座虚构海滨城市的日常与历史。</p><p>风景与角色立绘由 AI 辅助绘制。原设未明确的服饰、配色和地点方位采用插画演绎。地图仅供故事导览。</p><p>原作设定　Hikari<br>网站制作　aemelon</p></div>`)
for(const d of [reader,finder]){
  const close=()=>d===reader?closeReader():finder.close()
  d.querySelector('.dismiss').onclick=close
  d.oncancel=e=>{e.preventDefault();close()}
  d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
}
function buildIndex(){
  const add=(title,cat,detail,action)=>searchIndex.push({title,cat,detail,action})
  searchIndex=[]
  people.forEach(p=>add(p.name,'角色档案',[p.romaji,p.kana,p.house,p.subjects,p.level,p.magic,p.height,p.intro,...p.chapters.flatMap(c=>[c.title,c.text]),...p.ties.flatMap(t=>[t.name,t.text])].join(' '),()=>location.hash='person/'+p.id))
  world.stories.forEach(s=>add(s.category,'世界设定',[s.title,s.lead,...s.blocks.flat(),...(s.hidden||[]).flat().filter((_,i)=>i%2===0)].join(' '),()=>location.hash='read/'+s.id))
  world.places.forEach(([n,,,tag,text],i)=>add(n,'市内地图',tag+' '+text,()=>{spot=i;changeMode(0);jumpTour()}))
  world.towns.forEach(([n,tag,text],i)=>add(n,'周围城市',tag+' '+text,()=>{changeMode(1);all('.towns article')[i].scrollIntoView({block:'center'})}))
  world.lines.forEach(([path,note],i)=>add((i+1)+'号线','地铁线路',path+' '+note,()=>{changeMode(2,String(i+1));jumpTour()}))
  world.history.forEach(([date,title,text],i)=>add(title,'虹滨往事',date+' '+text,()=>{moment(i);$('#moment').scrollIntoView({block:'center'})}))
}
function jumpTour(){$('#modes').scrollIntoView({block:'start'})}
function showResults(){
  const q=$('#query').value.trim().toLowerCase()
  const matches=searchIndex.map((r,i)=>({...r,i,pos:r.detail.toLowerCase().indexOf(q),rank:r.title.toLowerCase()===q?0:r.title.toLowerCase().includes(q)?1:r.cat.includes(q)?2:3})).filter(r=>r.rank<3||r.pos>=0).sort((a,b)=>a.rank-b.rank)
  const count=q?matches.length:Math.min(matches.length,7)
  $('#results').innerHTML=!searchIndex.length?'<p>正在读取档案…</p>':!count?'<p>没有找到相关记录。可以试试「银杏」或「瞬移」。</p>':`<p>${q?count+' 条结果':'推荐阅读'}</p>`+matches.slice(0,count).map(r=>{
    const start=Math.max(0,r.pos-9)
    return `<button data-result="${r.i}"><span>${r.title}<small>${r.cat}</small></span><em>${start?'…':''}${r.detail.slice(start,start+50)}</em></button>`
  }).join('')
  $('#results').scrollTop=0
}
$('#results').onclick=e=>{
  const b=e.target.closest('button')
  if(b){finder.close();searchIndex[+b.dataset.result].action()}
}
$('#query').oninput=showResults
$('#query').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault()
    $('#results button')?.click()
  }
}
$('#search').onclick=()=>{
  menu(false)
  $('#query').value=''
  showResults()
  finder.showModal()
  $('#query').focus()
}
addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false)
  if(e.key==='/'&&!reader.open&&!finder.open&&!e.ctrlKey&&!e.metaKey&&e.target.tagName!=='INPUT'){e.preventDefault();$('#search').click()}
})
async function fetchJSON(url,timeout){
  const r=await fetch(url,{signal:AbortSignal.timeout(timeout),credentials:'omit'})
  if(!r.ok)throw Error('请求失败')
  return r.json()
}
function checked(data){
  if(data?.world?.stories?.length!==7||data.people?.length!==4||data.world.lines?.length!==20)throw Error('档案不完整')
  // Escape external text once, before rendering the curated data templates.
  return JSON.parse(JSON.stringify(data),(key,val)=>typeof val==='string'?esc(val):val)
}
async function init(){
  $('#status').textContent='正在翻开虹滨的记录…'
  try{
    let bundle
    try{bundle=checked(await fetchJSON(source,2300))}
    catch{
      const [world,people]=await Promise.all(['world.json','people.json'].map(url=>fetchJSON(url,8000)))
      bundle=checked({world,people})
    }
    world=bundle.world; people=bundle.people
    storyList();changeMode(mode);portraits();timeline();buildIndex()
    $('#content').hidden=false
    $('#status').hidden=true
    if(finder.open)showResults()
    route();scrollHeader()
  }catch(err){
    console.error(err)
    $('#status').innerHTML='暂时无法读取档案。<button>重新加载</button>'
    $('#status button').onclick=init
  }
}
init()
