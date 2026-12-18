/* The three atlas views use the same destination, line and route selections. */
;(() => {
  'use strict'
  const W=1600,H=1020
  const rail=window.NijiRail, art=window.NijiGeography, diagram=window.NijiDiagram
  const {stations,lines}=rail
  const names=Object.keys(stations)
  const original=names.filter(n=>!stations[n].added).length
  const running=names.filter(n=>stations[n].lines.some(id=>id!==20)).sort((a,b)=>a.localeCompare(b,'zh-Hans-CN'))
  const paths={
    search:'M17 17l5 5M10.5 18A7.5 7.5 0 1 1 10.5 3a7.5 7.5 0 0 1 0 15Z',
    full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    exit:'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
    file:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    plus:'M4 12h16M12 4v16',minus:'M4 12h16',
    home:'M12 2v4m0 12v4M2 12h4m12 0h4M19 12a7 7 0 1 0-14 0 7 7 0 1 0 14 0M10 12h4',
    left:'M20 12H4m7-7-7 7 7 7', right:'M9 5l7 7-7 7',
    swap:'M7 20V4L3 8M17 4v16l4-4',
    close:'M6 6l12 12M18 6 6 18',
    layers:'M2 8l10-5 10 5-10 5ZM3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5',
    metro:'M6 16h12q2 0 2-3V6q0-4-8-4T4 6v7q0 3 2 3ZM4 10h16M6 6h12M8 13h1m6 0h1M9 16l-5 6m11-6 5 6M6 20h12',
    cast:'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 3a4 4 0 0 1 0 8m1 3a6 6 0 0 1 4 5v2',
    route:'M5 7a2 2 0 1 0 0-4 2 2 0 1 0 0 4Zm14 14a2 2 0 1 0 0-4 2 2 0 1 0 0 4ZM7 5h10a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h10',
    pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    link:'M10 7h7v7M17 7 6 18'
  }
  const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`
  const tool=(id,symbol,label,show=false)=>`<button data-do="${id}" aria-label="${label}" title="${label}">${ic(symbol)}${show?'<span>'+label+'</span>':''}</button>`
  const chip=id=>`<i class="mn ${id===20?'future':''}" style="--line-ink:${lines[id-1].color}">${id}</i>`
  const linked=id=>`<button class="line-button" data-line="${id}" aria-label="${id}号线">${chip(id)}${id}号线${id===20?' · 规划':''}</button>`
  const limited=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))

  window.NijiAtlas=(world,people,townList,notify)=>{
    const landmarks=art.destinations(world)
    const facilities=window.NijiPOI.index(landmarks.length,running,stations)
    const places=[...landmarks,...facilities]
    const cast=window.NijiCast.create(people,places)
    let member=null,visit=-1
    const placeHash=p=>p.facility?'#city/poi/'+(p.id-landmarks.length+1):'#city/place/'+encodeURIComponent(p.name)
    const panel=document.querySelector('#atlas')
    const $=q=>panel.querySelector(q)
    const url='assets/map.svg?v=2'
    $('#mapActions').innerHTML=tool('save','file','下载地图',true)+tool('expand','full','全屏',true)
    $('#tour').innerHTML=`
      <div class="a-frame">
        <div class="canvas-side">
          <div class="a-canvas" tabindex="0" role="region" aria-label="虹滨市地图。方向键平移，加减键缩放，数字零复位">
            <svg class="plate" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1020" width="1600" height="1020" font-family="Noto Sans SC, Microsoft YaHei, sans-serif"><image width="1600" height="1020" href="${url}"/><g class="ink"></g><g class="cast-ink"></g></svg>
          </div>
          <div class="a-controls">
            <button data-do="rail" aria-pressed="false">${ic('layers')}地铁叠图</button>
            <button data-do="labels" aria-pressed="true">地名</button>
            <div class="rail-key"><i></i>车站<i></i>换乘<i></i>规划</div>
            <div class="zoom-set">${tool('home','home','全图')}<output aria-label="缩放比例">100%</output>${tool('minus','minus','缩小')}${tool('plus','plus','放大')}</div>
          </div>
        </div>
        <aside class="a-info" aria-label="地图索引">
          <nav class="a-tabs" aria-label="地图工具">
            <button data-tab="explore">${ic('pin')}地点</button>
            <button data-tab="cast">${ic('cast')}人物</button>
            <button data-tab="lines">${ic('metro')}线路</button>
            <button data-tab="plan">${ic('route')}换乘</button>
          </nav>
          <div class="a-panel"></div>
        </aside>
      </div>
      <div class="a-meta"><div class="a-legend"></div>
      <details class="a-note"><summary>导览示意 · 制图说明</summary><p>虹滨市的地形、街道、建筑与街边设施按设定补绘。放大到 2.8 倍可见街区设施，4.2 倍可见全部 ${facilities.length} 处标注。街区设施的最近站按图面直线距离估算。人物地图里的头像代表故事地点。“导览取景”按角色爱好与经历选取，住处只标到街区或车站。</p><p>1 至 19 号线运营，虚线表示规划中的 20 号线。原设点名的 ${original} 站标为「原设站名」。其余 ${names.length-original} 站及部分站间走向与换乘关系为导览补绘。地铁图为方便阅读调整了站距与方位。</p><p>拖动平移，双击或双指缩放。鼠标移到图上，按住 Ctrl 或 ⌘ 滚轮缩放。下载的 SVG 保留整幅地图、当前图层及选线。</p></details></div>
      <div class="a-towns" hidden><p class="sub">从虹滨出发，搭一两个小时的火车就能抵达。</p>${townList()}</div>
      <div class="a-toast" role="status"></div>`
    const canvas=$('.a-canvas'), svg=$('.plate'), content=$('.a-panel'), ink=$('.ink')
    const storyInk=$('.cast-ink')
    const cam={x:W/2,y:H/2,z:1}
    let view='city', layer=false, labels=true, tab='explore', place=null, stop='', line=0, trip=null
    let from='', to='', picking='', showAll=false, showFacilities=false, toastTimer, detailLevel=-1
    const point=name=>view==='metro'?diagram.point(name):[stations[name].x,stations[name].y]
    const message=t=>{
      const node=$('.a-toast')
      node.textContent=t
      clearTimeout(toastTimer)
      toastTimer=setTimeout(()=>node.textContent='',3200)
    }
    const pressed=(sel,on)=>$(sel).setAttribute('aria-pressed',String(on))
    const highlighted=()=>stop||(tab==='plan'&&!trip?(picking==='to'?from:to):'')
    function redraw(){
      if(view==='towns')return
      const geo=view==='city'
      const small=canvas.clientWidth>0&&canvas.clientWidth<565&&cam.z<1.6
      svg.querySelector('image').style.display=geo?'':'none'
      if(tab==='cast'){
        const reserve=(member?.visits||cast.overview).map(({point:{x,y}})=>{
          const radius=(canvas.clientWidth<560?35:50)/(scale()*cam.z)
          return [x,y,radius,radius*1.25]
        })
        const context=cam.z>=2.8?art.places(landmarks,cam.z,labels,null,false,reserve):''
        ink.innerHTML=art.base(cam.z,labels,false,small)+'<g opacity=".78">'+context+'</g>'
      }else ink.innerHTML=geo?
        art.base(cam.z,labels,layer,small)+(layer?art.tracks(line,trip,highlighted(),cam.z,labels):art.places(landmarks,cam.z,labels,place,small))
        :diagram(rail,line,trip,highlighted())
      pressed('[data-do=rail]',layer)
      pressed('[data-do=labels]',labels)
      $('.rail-key').hidden=geo&&!layer
      $('.a-legend').innerHTML=tab==='cast'?
        '<span>人物足迹</span><span>点选图中标记，展开故事</span>':!geo?
        '<span>19 条运营线</span><span>45 座换乘站</span><span>20 号线规划中</span>':
        '<span class="forest-key">山林与公园</span><span class="street-key">干道</span><span class="train-key">铁路</span><span class="ferry-key">航线</span>'
    }
    function scale(){
      const {width,height}=canvas.getBoundingClientRect()
      return Math.min(width/W,height/H)||1
    }
    function camera(repaint=false){
      // Clamp in screen space, including the letterbox on narrow devices.
      const s=scale()*cam.z
      const bx=Math.min(W/2,canvas.clientWidth/(2*s))
      const by=Math.min(H/2,canvas.clientHeight/(2*s))
      cam.x=limited(cam.x,bx,W-bx);cam.y=limited(cam.y,by,H-by)
      svg.setAttribute('viewBox',[cam.x-W/2/cam.z,cam.y-H/2/cam.z,W/cam.z,H/cam.z].join(' '))
      const tier=[1.6,1.65,1.75,2,2.6,2.8,3,4.2,6].filter(n=>cam.z>=n).length
      if(repaint||tier!==detailLevel&&view==='city')redraw()
      if(tab==='cast'&&view==='city'&&canvas.clientWidth){
        storyInk.innerHTML=cast.paint(member,visit,cam,scale(),canvas.clientWidth,canvas.clientHeight,labels)
      }else if(storyInk.firstChild)storyInk.replaceChildren()
      detailLevel=tier
      const pct=Math.round(cam.z*100)+'%'
      if($('output').textContent!==pct)$('output').textContent=pct
      $('[data-do=minus]').disabled=cam.z<=1
      $('[data-do=plus]').disabled=cam.z>=10
    }
    function frame(x=W/2,y=H/2,z=1){
      Object.assign(cam,{x,y,z:limited(z,1,10)})
      camera(true)
    }
    function magnify(f,dx=0,dy=0){
      const z=limited(cam.z*f,1,10)
      const d=(1/cam.z-1/z)/scale()
      cam.x+=dx*d;cam.y+=dy*d;cam.z=z;camera()
    }
    function fit(stops){
      const pts=stops.map(point)
      const x=pts.map(p=>p[0]),y=pts.map(p=>p[1])
      const a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y)
      const z=Math.min(canvas.clientWidth/(b-a+172),canvas.clientHeight/(d-c+140))/scale()
      frame((a+b)/2,(c+d)/2,Math.min(canvas.clientWidth<560?4:2.6,z))
    }
    function focus(){
      if(view==='towns')return
      if(tab==='cast')frame(...cast.bounds(member,visit,canvas.clientWidth,canvas.clientHeight))
      else if(trip)fit(trip.legs.flatMap(l=>l.stops))
      else if(stop)frame(...point(stop),canvas.clientWidth<560?4:2.25)
      else if(line)fit(lines[line-1].stops)
      else if(place!==null){
        const p=places[place], small=canvas.clientWidth<560
        frame(p.x,p.y,p.facility?(small?10:5.5):(small?3.8:2))
      }
      else frame()
    }

    function saveHash(){
      let h='#'+view
      if(view!=='towns'){
        if(tab==='cast')h=window.NijiCast.url(member,visit)
        else if(trip)h+='/trip/'+encodeURIComponent(from)+'/'+encodeURIComponent(to)
        else if(stop)h+='/station/'+encodeURIComponent(stop)
        else if(line)h+='/line/'+line
        else if(place!==null)h=placeHash(places[place])
        else if(tab==='plan')h+='/plan'
        else if(view==='city'&&layer)h+='/rail'
      }
      if(location.hash!==h)history.replaceState(null,'',h)
      notify(h)
    }
    function clearSelection(){
      stop='';place=null;line=0;trip=null;picking='';member=null;visit=-1
    }
    function render(reset=true,write=true){
      panel.dataset.view=view
      for(const item of panel.querySelectorAll('[data-view]'))item.setAttribute('aria-pressed',String(item.dataset.view===view))
      $('.a-frame').hidden=$('.a-meta').hidden=view==='towns'
      $('.a-towns').hidden=view!=='towns'
      $('[data-do=save]').hidden=view==='towns'
      if(view!=='towns'){
        sidebar()
        reset?focus():camera(true)
      }
      if(write)saveHash()
    }
    function changeView(next){
      if(view===next)return
      if(next==='towns'){clearSelection();tab='explore';layer=false}
      if(next==='metro'){
        if(place!==null){stop=places[place].stop;place=null}
        if(tab==='cast')leaveCast()
        if(tab==='explore')tab='lines'
        layer=true
      }
      if(next==='city'){
        layer=!!(line||stop||trip||tab==='plan')
        if(!layer)tab='explore'
      }
      view=next;render()
    }
    function leaveCast(){
      const related=member?.visits[visit]?.point
      clearSelection();tab='lines'
      if(related)stop=related.stop
    }
    function selectCast(id,index){
      clearSelection();view='city';layer=false;tab='cast';labels=true
      member=cast.find(id)||null
      if(member?.visits[index])visit=Number(index)
      render()
    }
    function selectPlace(id){
      clearSelection();view='city';layer=false;place=id;tab='explore'
      if(places[id].facility)labels=true
      render()
    }
    function selectLine(id){
      clearSelection();tab='lines';layer=true;line=id;render()
    }
    function selectStation(name){
      if(!Object.hasOwn(stations,name))return
      if(tab==='plan'&&(picking||!trip)){
        if(!running.includes(name)){message('这座车站仍在规划中，请另选运营站。');return}
        const field=picking||(!from?'from':'to')
        chooseEnd(field,name)
        return
      }
      clearSelection();tab='lines';layer=true;stop=name;render()
    }
    function chooseEnd(field,name){
      if(field==='from')from=name
      else to=name
      clearSelection();tab='plan';layer=true
      if(from&&to&&from!==to)trip=rail.plan(from,to)
      if(!from||!to)picking=from?'to':'from'
      if(!trip&&from===to&&from)message('起点和终点相同，请更换其中一站。')
      render(!!trip)
    }
    function tabSelect(type){
      clearSelection();tab=type
      if(tab==='explore'||tab==='cast'){view='city';layer=false;labels=true}
      else layer=true
      if(tab==='plan'&&from&&to&&from!==to)trip=rail.plan(from,to)
      render()
    }
    function stopActions(name){
      if(!running.includes(name))return '<p class="a-caption">规划站暂未开通，无法用于换乘。</p>'
      return `<div class="end-actions"><button data-start="${name}">从这里出发</button><button data-end="${name}">到这里去 ${ic('route')}</button></div>`
    }
    function lineRow(l){
      const last=l.stops.at(-1)
      return `<button data-line="${l.id}" class="a-row">${chip(l.id)}<span><b>${l.id} 号线${l.planned?' · 规划中':''}</b><small>${l.stops[0]===last?world.lines[l.id-1][0].split(' — ').slice(0,2).join(' · ')+' 环线':l.stops[0]+' — '+last}</small></span>${ic('right')}</button>`
    }
    function placeRow(p){
      const icon=p.facility?window.NijiPOI.mini(p.key):art.mini(p.key,40)
      return `<button data-place="${p.id}" class="a-row">${icon}<span><b>${p.name}</b><small>${p.type}${p.facility?' · '+p.stop:''}</small></span>${ic('right')}</button>`
    }
    function stationRow(n,id){
      const st=stations[n]
      return `<button class="a-station" data-station="${n}"><b>${n}</b><span>${st.lines.filter(l=>l!==id).map(chip).join('')}</span></button>`
    }
    function searchList(term){
      term=term.trim()
      const num=term.match(/^(\d+)(号线?)?$/)
      if(!term){
        if(tab==='explore')return `<div class="list-pick"><button data-do="sights" aria-pressed="${!showFacilities}">地标 · ${landmarks.length}</button><button data-do="nearby" aria-pressed="${showFacilities}">街区 · ${facilities.length}</button></div>`+
          (showFacilities?facilities:landmarks).map(placeRow).join('')
        return `<div class="list-pick"><button data-do="show-lines" aria-pressed="${!showAll}">全部线路</button><button data-do="show-stops" aria-pressed="${showAll}">车站索引</button></div>`+
          (showAll?[...names].sort((a,b)=>a.localeCompare(b,'zh-Hans-CN')).map(n=>stationRow(n)).join(''):lines.map(lineRow).join(''))
      }
      const byPerson=cast.entries.filter(p=>(p.name+p.kana+p.romaji+p.house+p.magic).toLowerCase().includes(term.toLowerCase()))
      const byPlace=landmarks.filter(p=>(p.name+p.type).includes(term))
      const byPoi=facilities.filter(p=>(p.name+p.type).includes(term))
      const byStop=names.filter(name=>name.includes(term))
      const byLine=lines.filter(l=>num?+num[1]===l.id:l.stops.some(n=>n.includes(term))||world.lines[l.id-1].join('').includes(term))
      const group=(arr,label,fn)=>arr.length?'<p class="group-name">'+label+'</p>'+arr.map(fn).join(''):''
      return group(byPerson,'人物',cast.row)+group(byPlace,'地点',placeRow)+group(byStop,'车站',n=>stationRow(n))+group(byPoi,'街区设施',placeRow)+group(byLine,'线路',lineRow)||'<p class="a-caption">没有匹配的地点或线路。试试「春日桥」或「4 号线」。</p>'
    }
    function back(t){return `<button data-do="back" class="a-back">${ic('left')}${t}</button>`}
    function placePane(p){
      const distance=q=>Math.hypot(q.x-p.x,q.y-p.y)
      const nearby=facilities.filter(q=>q!==p).sort((a,b)=>distance(a)-distance(b)).slice(0,4)
      const station=`<button class="near" data-station="${p.stop}">${ic('metro')}${p.facility?'图上最近站':'关联站'} · ${p.stop} ${ic('right')}</button>
        <div class="change-lines">${stations[p.stop].lines.map(linked).join('')}</div>${stopActions(p.stop)}`
      const around='<p class="group-name">附近街区</p>'+nearby.map(placeRow).join('')
      if(p.facility)return `${back('全部地点')}<div class="a-copy"><div class="a-name">${window.NijiPOI.mini(p.key,48)}<div><small>${p.type} · 导览补绘</small><h3>${p.name}</h3></div></div>${cast.related(p)}${station}${around}</div>`
      const relation={1:['#city/cast','打开人物地图'],2:['#person/amazora','结城雨空的档案'],3:['#read/transport','车站与列车'],4:['#read/past','回望旧灯塔'],9:['#person/amazora','雨空的初中时光'],10:['#read/past','广场的来历'],11:['#read/wall','国境之外'],15:['#read/past','旧馆事故']}
      const [href,link]=relation[p.id]||['#read/towns','周围城市群']
      return `${back('全部地点')}<div class="a-copy"><div class="a-name">${art.mini(p.key,48)}<div><small>${p.type}</small><h3>${p.name}</h3></div></div><p>${p.text}</p>
        <a href="${href}">${link} ${ic('link')}</a>
        ${cast.related(p)}${station}
        <div class="a-prev"><button data-place="${(p.id+landmarks.length-1)%landmarks.length}">上个地点</button><button data-place="${(p.id+1)%landmarks.length}">下个地点</button></div>${around}</div>`
    }
    function linePane(l){
      const len=new Set(l.stops).size
      const isLoop=l.stops[0]===l.stops.at(-1)
      return `${back('线路总览')}<div class="a-copy"><div class="a-name">${chip(l.id)}<div><small>${l.planned?'规划中 · 尚未开通':isLoop?'环线运营':'运营中'}　${len} 站</small><h3>${l.id} 号线</h3></div></div><p>${world.lines[l.id-1][1]}</p>
        <div class="line-stops ${l.planned?'dashed':''}" style="--track:${l.color}">${l.stops.map(n=>stationRow(n,l.id)).join('')}</div>
        <a href="#read/transport">交通与票价 ${ic('link')}</a></div>`
    }
    function stopPane(n){
      const st=stations[n], close=places.filter(p=>p.stop===n)
      return `${back('车站与线路')}<div class="a-copy"><small>${st.added?'导览补绘站':'原设站名'} · ${running.includes(n)?(st.interchange?'换乘站':'普通站'):'规划站'}</small>
        <h3>${n}</h3><div class="change-lines">${st.lines.map(linked).join('')}</div>${stopActions(n)}${cast.related(n)}
        ${close.length?`<p class="group-name">在附近</p>${close.map(placeRow).join('')}`:''}
        <p class="group-name">相邻车站</p>${st.lines.map(id=>{
          const a=lines[id-1].stops, i=a.indexOf(n), loop=a[0]===a.at(-1)
          const near=[i>0?a[i-1]:loop?a.at(-2):'',a[i+1]].filter(Boolean)
          return `<div class="neighbors">${chip(id)}${near.map(v=>'<button data-station="'+v+'">'+v+'</button>').join(' / ')}</div>`
        }).join('')}</div>`
    }
    function planner(){
      const input=(label,field,value)=>`<label>${label}<select data-field="${field}" aria-label="${label}车站"><option value="">选择车站</option>${running.map(n=>'<option'+(value===n?' selected':'')+'>'+n+'</option>').join('')}</select></label>`
      return `<div class="a-plan"><div class="trip-fields">${input('起点','from',from)}${input('终点','to',to)}${tool('swap','swap','对调起终点')}</div>
        <div class="trip-ops"><button data-do="pick-from" aria-pressed="${picking==='from'}">图选起点</button><button data-do="pick-to" aria-pressed="${picking==='to'}">图选终点</button><button data-do="clear-trip">清空</button></div>
        ${picking?'<p class="pick-hint">请点地图上的车站作为'+(picking==='from'?'起点':'终点')+'。</p>':''}
        ${trip?`<h3>${trip.count} 站　${trip.transfers?'换乘 '+trip.transfers+' 次':'直达'}</h3>
          ${trip.legs.map((leg,i)=>`<div class="leg">${chip(leg.line)}<div><b>${i?'换乘 ':''}${leg.line} 号线</b><p>${leg.stops[0]} → ${leg.stops.at(-1)}</p><details><summary>途经 ${leg.stops.length-1} 站</summary>${leg.stops.slice(1).join('　·　')}</details></div></div>`).join('')}`:
        `<p>${from&&from===to?'起终点为同一站，请换一个目的地。':'选择起点和终点，查看线路、经停站与换乘地点。'}</p>
          <p class="group-name">试试这些行程</p><button class="example" data-sample="0">虹滨高中 → 机场 ${ic('right')}</button><button class="example" data-sample="1">春日桥 → 旧灯塔 ${ic('right')}</button>`}
        <p class="a-caption">按乘坐站数与换乘次数推荐路线，每次换乘按三站计算。仅使用已开通线路。</p></div>`
    }
    function sidebar(){
      for(const b of panel.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.tab))
      if(tab==='cast')content.innerHTML=cast.sidebar(member,visit)
      else if(tab==='plan')content.innerHTML=planner()
      else if(place!==null)content.innerHTML=placePane(places[place])
      else if(line)content.innerHTML=linePane(lines[line-1])
      else if(stop)content.innerHTML=stopPane(stop)
      else {
        content.innerHTML=`<label class="a-find">${ic('search')}<input id="lineQuery" type="search" autocomplete="off" placeholder="搜索人物、地点、车站或线路" aria-label="搜索人物、地点、车站或线路"></label><div id="railList">${searchList('')}</div>`
        $('#lineQuery').oninput=e=>{$('#railList').innerHTML=searchList(e.target.value.replaceAll(' ',''))}
        $('#lineQuery').onkeydown=e=>{
          if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#railList button')?.click()}
        }
      }
      content.scrollTop=0
    }
    async function download(){
      const save=$('[data-do=save]')
      save.disabled=true
      const snapshot={view,layer,labels,line,trip,stop:highlighted(),place,member,visit,tab}
      try{
        const {view,layer,labels,line,trip,stop,place,member,visit,tab}=snapshot
        let picture
        if(view==='metro')picture=diagram(rail,line,trip,stop)
        else{
          const res=await fetch(url)
          if(!res.ok)throw Error('No map')
          const base=await res.text()
          const z=4.2
          picture=base.slice(base.indexOf('>')+1,base.lastIndexOf('</svg>'))+art.base(z,labels,layer)
          if(tab==='cast'){
            picture+=await cast.exported(member,visit,labels)
            picture+=`<g fill="#184e62"><text x="210" y="927" font-size="24" font-weight="600">${member?member.name+'的足迹':'她们的虹滨'}</text><text x="210" y="955" font-size="14">人物地图 · 部分地点为导览取景</text></g>`
          }else picture+=(layer?art.tracks(line,trip,stop,z,labels):art.places(landmarks,z,labels,place))+art.legend(layer)
        }
        const title='虹滨市'+(tab==='cast'?'人物地图'+(member?' · '+member.name:''):view==='metro'?'地铁线路图':layer?'地铁交通叠图':'全市地图')
        const doc=`<svg xmlns="http://www.w3.org/2000/svg" width="4800" height="3060" viewBox="0 0 1600 1020" font-family="Noto Sans SC,Microsoft YaHei,sans-serif" stroke-linejoin="round" stroke-linecap="round"><title>${title}</title><desc>城市导览示意。原设未明确的道路、车站与换乘为补绘，20 号线未开通。</desc>${picture}</svg>`
        if(new DOMParser().parseFromString(doc,'image/svg+xml').querySelector('parsererror'))throw Error('Invalid map')
        const link=document.createElement('a')
        link.download=title+'.svg'
        link.href=URL.createObjectURL(new Blob([doc],{type:'image/svg+xml;charset=utf-8'}))
        document.body.append(link);link.click();link.remove()
        setTimeout(()=>URL.revokeObjectURL(link.href),20000)
        message('已生成整幅 SVG 矢量地图')
      }catch{message('地图未能生成，请检查网络后重试。')}
      finally{save.disabled=false}
    }
    let scrollYBefore
    function expand(on){
      if(on===panel.classList.contains('expanded-map'))return
      if(on)scrollYBefore=scrollY
      panel.classList.toggle('expanded-map',on)
      document.body.classList.toggle('atlas-expanded',on)
      $('[data-do=expand]').outerHTML=tool('expand',on?'exit':'full',on?'退出全屏':'全屏',true)
      if(!on)window.scrollTo({top:scrollYBefore,behavior:'instant'})
      if(view!=='towns')camera(true)
      $('[data-do=expand]').focus({preventScroll:true})
    }
    const actions={
      home:()=>frame(),plus:()=>magnify(1.5),minus:()=>magnify(1/1.5),
      expand:()=>expand(!panel.classList.contains('expanded-map')),save:download,
      rail:()=>{
        layer=!layer
        if(!layer){clearSelection();tab='explore'}
        else if(tab==='cast'){leaveCast();render();return}
        else {tab='lines';if(place!==null){stop=places[place].stop;place=null}}
        render(false)
      },
      labels:()=>{labels=!labels;camera(true)},
      back:()=>tabSelect(tab),
      'clear-trip':()=>{from='';to='';tabSelect('plan')},
      'pick-from':()=>{picking='from';trip=null;render(false)},
      'pick-to':()=>{picking='to';trip=null;render(false)},
      swap:()=>{[from,to]=[to,from];chooseEnd('to',to)},
      'show-lines':()=>{showAll=false;sidebar()},
      'show-stops':()=>{showAll=true;sidebar()},
      sights:()=>{showFacilities=false;sidebar()},
      nearby:()=>{showFacilities=true;sidebar()}
    }
    function hoverCast(e){
      if(tab!=='cast'||e.pointerType==='touch')return
      const node=e.target.closest('.cast-pin,.cast-row,.cast-stops button')
      if(!node||node.contains(e.relatedTarget))return
      for(const other of panel.querySelectorAll('.cast-pin,.cast-row,.cast-stops button')){
        if(other.dataset.cast===node.dataset.cast&&other.dataset.visit===node.dataset.visit){
          other.classList.toggle('is-lit',e.type==='pointerover'||e.type==='focusin')
        }
      }
    }
    for(const type of ['pointerover','pointerout','focusin','focusout'])panel.addEventListener(type,hoverCast)
    panel.addEventListener('change',e=>{
      if(e.target.dataset.field)chooseEnd(e.target.dataset.field,e.target.value)
    })
    panel.addEventListener('click',e=>{
      const el=e.target.closest('[data-cast],[data-line],[data-place],[data-station],button,a')
      if(!el)return
      if(el.tagName==='A'){expand(false);return}
      const d=el.dataset
      if(d.cast!==undefined)selectCast(d.cast,d.visit)
      else if(d.campus){from=d.campus;chooseEnd('to','虹滨高中')}
      else if(d.do)actions[d.do]?.()
      else if(d.tab)tabSelect(d.tab)
      else if(d.view)changeView(d.view)
      else if(d.place!==undefined)selectPlace(+d.place)
      else if(d.station)selectStation(d.station)
      else if(d.line)selectLine(+d.line)
      else if(d.start||d.end){
        from=d.start||'';to=d.end||''
        chooseEnd(from?'from':'to',from||to)
      }
      else if(d.sample!==undefined){
        const pair=[['虹滨高中','机场'],['春日桥','旧灯塔']][+d.sample]
        from=pair[0];chooseEnd('to',pair[1])
      }
    })
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!document.querySelector('dialog[open]'))expand(false)
    })
    const pointers=new Map()
    const gesture=()=>{
      const [a,b]=[...pointers.values()]
      if(!b)return a
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.hypot(a.x-b.x,a.y-b.y)}
    }
    const offset=(x,y)=>{
      const r=canvas.getBoundingClientRect()
      return [x-r.left-r.width/2,y-r.top-r.height/2]
    }
    let moved=false, origin
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      if(!pointers.size){moved=false;origin=[e.clientX,e.clientY]}
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(pointers.size>1)moved=true
    })
    canvas.addEventListener('pointermove',e=>{
      if(!pointers.has(e.pointerId))return
      const last=gesture()
      if(Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>5)moved=true
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(!moved)return
      if(!canvas.hasPointerCapture(e.pointerId))canvas.setPointerCapture(e.pointerId)
      canvas.classList.add('dragging')
      const now=gesture()
      const s=scale()*cam.z
      cam.x-=(now.x-last.x)/s;cam.y-=(now.y-last.y)/s
      if(last.gap>0&&now.gap)magnify(now.gap/last.gap,...offset(now.x,now.y))
      else camera()
    })
    const lift=e=>{pointers.delete(e.pointerId);if(!pointers.size)canvas.classList.remove('dragging')}
    window.addEventListener('pointerup',lift)
    window.addEventListener('pointercancel',lift)
    canvas.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault()}},true)
    canvas.addEventListener('wheel',e=>{
      if(!(e.ctrlKey||e.metaKey||panel.classList.contains('expanded-map')))return
      e.preventDefault()
      magnify(Math.exp(-limited(e.deltaY*(e.deltaMode===1?16:1),-160,160)*.0026),...offset(e.clientX,e.clientY))
    },{passive:false})
    canvas.addEventListener('dblclick',e=>{if(!e.target.closest('[data-station],[data-line],[data-place],[data-cast]'))magnify(1.65,...offset(e.clientX,e.clientY))})
    canvas.addEventListener('keydown',e=>{
      const key=e.key
      if(['+','=','-','0'].includes(key)){
        e.preventDefault()
        if(key==='0')frame();else magnify(key==='-'?1/1.4:1.4)
      }
      if(key.startsWith('Arrow')){
        e.preventDefault()
        const step=68/scale()/cam.z
        if(key==='ArrowLeft')cam.x-=step
        if(key==='ArrowRight')cam.x+=step
        if(key==='ArrowUp')cam.y-=step
        if(key==='ArrowDown')cam.y+=step
        camera()
      }
    })
    new ResizeObserver(()=>{if(canvas.clientWidth)camera(true)}).observe(canvas)
    function open(hash){
      const [type,kind,a,b]=hash.slice(1).split('/').map(s=>{try{return decodeURIComponent(s)}catch{return ''}})
      view=type==='metro'||type==='towns'?type:'city'
      clearSelection();layer=view==='metro';tab=layer?'lines':'explore'
      $('.a-frame').hidden=view==='towns'
      if(kind==='cast'){
        view='city';layer=false;tab='cast';labels=true
        member=cast.find(a)||null
        if(member?.visits[Number(b)-1])visit=Number(b)-1
      }else if(kind==='line'&&lines[Number(a)-1]){
        layer=true;tab='lines';line=Number(a)
      }else if(kind==='place'&&landmarks.some(p=>p.name===a)){
        view='city';layer=false;place=landmarks.find(p=>p.name===a).id;tab='explore'
      }else if(kind==='poi'&&facilities[Number(a)-1]){
        view='city';layer=false;labels=true;place=facilities[Number(a)-1].id;tab='explore'
      }else if(kind==='rail'){layer=true;tab='lines'}
      else if(kind==='station'&&Object.hasOwn(stations,a)){
        layer=true;tab='lines';stop=a
      }else if(kind==='plan'||kind==='trip'){
        layer=true;tab='plan'
        from=running.includes(a)?a:'';to=running.includes(b)?b:''
        if(from&&to&&from!==to)trip=rail.plan(from,to)
      }
      render(true,false)
      panel.scrollIntoView({block:'start'})
    }
    function go(hash){
      if(location.hash===hash)open(hash)
      else location.hash=hash
    }
    function index(add){
      add('人物地图','城市漫游','八位学生的校园、常去地点和回忆',()=>go('#city/cast'))
      for(const p of cast.entries)for(const v of p.visits)add(p.name+' · '+v.place,'人物足迹',v.title+' '+v.text,()=>go(window.NijiCast.url(p,v.i)))
      for(const p of landmarks)add(p.name,'全市地图',p.type+' '+p.text,()=>go(placeHash(p)))
      for(const n of names)add(n,'地铁站',stations[n].lines.map(id=>id+'号线').join(' · '),()=>go('#metro/station/'+encodeURIComponent(n)))
      for(const p of facilities)add(p.name,'街区设施',p.type+' · '+p.stop,()=>go(placeHash(p)))
      world.towns.forEach(([n,tag,text],i)=>add(n,'周围城市',tag+' '+text,()=>{
        view='towns';clearSelection();render()
        panel.querySelectorAll('.towns article')[i].scrollIntoView({block:'center'})
      }))
      world.lines.forEach(([path,note],i)=>add((i+1)+'号线','地铁线路',path+' '+note+' '+lines[i].stops.join(' '),()=>go('#metro/line/'+(i+1))))
    }
    render(true,false)
    return {index,open}
  }
})()
