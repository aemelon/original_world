// The portrait crop is shared by the cast index, the place links and the SVG pins.
// Face centres are measured on the full 1024 × 1536 cutouts.
;(() => {
  'use strict'
  const art={
    amazora:[468,161,'#315e83','#d7eaf6'],
    haruka:[515,164,'#9f552b','#ffead6'],
    chiharu:[438,170,'#405499','#dae6ff'],
    utaha:[460,161,'#9c405c','#ffe1e5'],
    rina:[477,145,'#635399','#e6e0fa'],
    ren:[438,163,'#427349','#e0edd6'],
    mikan:[485,165,'#1b7176','#d8f1ed'],
    asagao:[478,145,'#495c8a','#e0eafa']
  }
  const src=id=>'assets/'+id+'.webp?v=cast2'
  const url=(p,i=-1)=>'#city/cast'+(p?'/'+p.id+(i<0?'':'/'+(i+1)):'')
  function face(p){
    const [x,y,,color]=art[p.id]
    return `<span class="cast-face" style="background:${color}"><img src="${src(p.id)}" style="left:${50-x/3.3}%;top:${50-y/3.3}%" alt=""></span>`
  }
  function profile(p){
    return `<div class="profile-map">
      <a href="${url(p)}"><svg class="icon" aria-hidden="true"><use href="#pin"/></svg>在地图上看她的日常 <span>${p.spots.length} 处 ↗</span></a>
      <div>${p.spots.map((s,i)=>`<a href="${url(p,i)}" title="${s.title}">${s.place}${s.sample?' ＊':''}</a>`).join('')}</div>
      ${p.spots.some(s=>s.sample)?'<small>＊ 依兴趣选取的地点，供故事导览。</small>':''}</div>`
  }
  function create(people,places){
    const entries=people.map(p=>{
      const visits=p.spots.map((s,i)=>{
        // The other 琴房 is near 风早, away from the high school.
        const point=places.find(q=>q.name===s.place&&(q.name!=='琴房'||q.stop==='虹滨高中'))
        if(!point)throw Error('未定位的角色地点 '+s.place)
        return {...s,i,point,p}
      })
      return {...p,visits}
    })
    const spots=entries.flatMap(p=>p.visits)
    const find=id=>entries.find(p=>p.id===id)
    // One vignette per person in the overview. Each entry opens all their places.
    const overview=entries.map(p=>p.visits[({haruka:1,mikan:1,asagao:1})[p.id]||0])
    const button=v=>`data-cast="${v.p.id}" data-visit="${v.i}"`
    const match=(v,loc)=>v.point===loc||v.point.stop===loc
    const tag=v=>v.sample?'导览取景':v.kind
    function related(loc,skip){
      const list=spots.filter(v=>v.p.id!==skip&&match(v,loc))
        .filter((v,i,all)=>i===all.findIndex(a=>a.p===v.p))
      if(!list.length)return ''
      return `<div class="cast-near"><p class="group-name">${skip?'也在这里':'相关人物'}<span>${list.length} 人</span></p><div>${list.map(v=>`<button ${button(v)} title="${tag(v)} · ${v.title}">${face(v.p)}${v.p.name}${v.sample?'＊':''}</button>`).join('')}</div>
        ${list.some(v=>v.sample)?'<small>＊ 依角色兴趣选取的地点</small>':''}</div>`
    }
    const row=p=>`<button class="a-row cast-row" data-cast="${p.id}">${face(p)}<span><b>${p.name}</b><small>${p.visits.slice(0,2).map(v=>v.place).join(' · ')}</small></span><i>${p.visits.length} 处</i></button>`
    function sidebar(person,index){
      if(!person)return `<div class="cast-heading"><h3>她们的虹滨</h3><p>选择头像，看看她常去的地方与旧日回忆。</p></div>${entries.map(row).join('')}<p class="a-caption">图上为每人选了一处故事地点。导览取景按兴趣补绘，位置均为示意。</p>`
      const {id,name,house,visits}=person
      const at=visits[index]
      const jump=(i,caption)=>`<button data-cast="${id}" data-visit="${(i+visits.length)%visits.length}">${caption}</button>`
      const card=at?`<div class="cast-story">
        <div class="cast-loc"><small>${tag(at)} · ${index+1} / ${visits.length}</small><button data-place="${at.point.id}">${at.place} ↗</button></div>
        <h3>${at.title}</h3><p>${at.text}</p>
        ${at.sample?'<small>这处取景依喜好或往事选定，原设未指定具体地点。</small>':''}
        <div class="cast-move">${jump(index-1,'← 上一处')}<button data-cast="${id}">看全部</button>${jump(index+1,'下一处 →')}</div>
        <div class="cast-actions"><button data-station="${at.point.stop}">${at.point.stop.endsWith('站')?at.point.stop:at.point.stop+'站'}</button>
        ${at.point.stop!=='虹滨高中'?`<button data-campus="${at.point.stop}">查到校路线 ↗</button>`:''}</div>
        ${related(at.point,id)}</div>`:''
      return `<div class="cast-panel ${id}">
        <div class="cast-nav"><button data-cast="">← 全部人物</button><a href="#person/${id}">角色档案 ↗</a></div>
        <div class="cast-id">${face(person)}<span><b>${name}</b><small>${house}　·　${visits.length} 处足迹</small></span></div>
        ${card}<div class="cast-stops">${visits.map(v=>`<button ${button(v)} aria-pressed="${index===v.i}"><i>${v.i+1}</i><span><b>${v.place}</b><small>${v.title}</small></span><em>${tag(v)}</em></button>`).join('')}</div>
        ${!at?'<p class="a-caption">点击地点读故事。“导览取景”按兴趣或往事补绘，原设未指定具体去处。</p>':''}</div>`
    }
    function bounds(person,index,width,height){
      const at=person?.visits[index]
      if(at)return [at.point.x,at.point.y,width<560?6:3.4]
      const points=(person?.visits||overview).map(v=>v.point)
      const xs=points.map(v=>v.x),ys=points.map(v=>v.y)
      const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys)
      const margin=width<540?50:94
      const scale=Math.min(width/1600,height/1020)||1
      let z=Math.min((width-2*margin)/(b-a||1),(height-2*margin)/(d-c||1))/scale
      return [(a+b)/2,(c+d)/2,Math.min(person?4.4:1.7,z)]
    }
    // Lay out the labels in screen units. Short leaders keep even the neighbouring
    // school, canteen and music room accessible without moving their map anchors.
    function paint(person,index,cam,scale,width,height,names,files={}){
      const all=!person, small=width<560, tiny=width<360
      const list=person?.visits||overview
      const k=scale*cam.z || 1
      const items=list.map(v=>({...v,x:(v.point.x-cam.x)*k,y:(v.point.y-cam.y)*k}))
      const taken=[],leaders=[],pins=[]
      const dirs={amazora:[.55,-1],haruka:[.75,-1],chiharu:[-.8,1],utaha:[.3,1],rina:[.48,1],ren:[-1,-.55],mikan:[-.42,-1],asagao:[.15,-1]}
      const box=(x,y,w,h)=>({x,y,w,h})
      const intersects=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w+3&&Math.abs(a.y-b.y)<a.h+b.h+3
      const clipped=(x,r,max)=>Math.min(max-r-8,Math.max(-max+r+8,x))
      const visible=v=>Math.abs(v.x)<=width/2&&Math.abs(v.y)<=height/2
      const current=items.find(v=>v.i===index)
      const sorted=items.filter(visible).sort((a,b)=>Number(b===current)-Number(a===current))
      for(const v of sorted){
        const {x,y,p,i}=v, [cx,cy,col,bg]=art[p.id],chosen=v===current
        const label=all?p.name:v.place
        const fs=small?(tiny?10:11):14
        const r=all?(small?tiny?15:18:27):chosen?(small?19:27):(small?11:14)
        const portrait=all||chosen
        const w=Math.max(r+2,names?fs*label.length*.5+7:0),h=r+(names?fs*.66:2)
        const [dx,dy]=all?dirs[p.id]:[0,-1]
        let best, cost=Infinity
        for(let n=0;n<6;n++)for(let j=0;j<16;j++){
          const a=Math.atan2(dy,dx)+Math.PI/8*j,dist=Math.hypot(Math.cos(a)*w,Math.sin(a)*h)+11+n*(small?13:19)
          const tx=clipped(x+Math.cos(a)*dist,w,width/2),ty=clipped(y+Math.sin(a)*dist,h,height/2)
          const b=box(tx,ty,w,h)
          const penalty=10000*taken.filter(other=>intersects(b,other)).length+
            180*sorted.filter(s=>intersects(b,box(s.x,s.y,2,2))).length+
            Math.hypot(tx-x,ty-y)+14*(1-Math.cos(Math.PI/8*j))
          if(penalty<cost){best=b;cost=penalty}
        }
        taken.push(best)
        const tx=best.x,ty=best.y
        const color=chosen||all?col:'#25506e'
        leaders.push(`<path d="M${x} ${y}L${tx} ${ty}" stroke="white" stroke-width="4"/><path d="M${x} ${y}L${tx} ${ty}" stroke="${color}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="4" fill="${color}" stroke="#fff" stroke-width="1.8"/>`)
        const clip='head-'+p.id
        // A pattern keeps the entire cutout out of the pin's hit bounds.
        const head=portrait?`<defs><pattern id="${clip}" patternUnits="userSpaceOnUse" x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" viewBox="${cx-165} ${cy-165} 330 330">
          <image href="${files[p.id]||src(p.id)}" width="1024" height="1536"/></pattern></defs>
          <circle r="${r+2}" fill="${bg}" stroke="${color}" stroke-width="2.3"/>
          <circle r="${r}" fill="url(#${clip})"/>`:
          `<circle r="${r}" fill="${col}"/><text fill="white" y="4.5" font-size="13" font-weight="700">${i+1}</text>`
        pins.push(`<g transform="translate(${tx} ${ty})" ${all?'data-cast="'+p.id+'"':button(v)} cursor="pointer" class="cast-pin">
          <title>${p.name} · ${v.place} · ${tag(v)}</title>
          <rect x="${-w}" y="${-h}" height="${2*h}" width="${2*w}" fill="transparent"/>
          <g transform="translate(0 ${r-h})"><circle r="${r+4}" fill="white"/>${head}</g>
          ${names?`<rect x="${-w}" y="${h-fs-8}" width="${w*2}" height="${fs+9}" rx="${fs*.65}" fill="${color}" stroke="#fff" stroke-width="1.4"/>
          <text fill="#fff" font-size="${fs}" font-weight="600" y="${h-4-fs*.15}">${label}</text>`:''}</g>`)
      }
      return `<rect width="1600" height="1020" fill="#fffcf6" opacity=".17" pointer-events="none"/>
      <g text-anchor="middle" transform="translate(${cam.x} ${cam.y}) scale(${1/k})"><g pointer-events="none">${leaders.join('')}</g>${pins.join('')}</g>`
    }
    async function exported(person,index,names){
      const portraits=person?[person]:entries
      const files={}
      await Promise.all(portraits.map(async p=>{
        const response=await fetch(src(p.id))
        if(!response.ok)throw Error('Missing portrait')
        const blob=await response.blob()
        files[p.id]=await new Promise((resolve,reject)=>{
          const reader=new FileReader()
          reader.onload=()=>resolve(reader.result)
          reader.onerror=reject
          reader.readAsDataURL(blob)
        })
      }))
      return paint(person,person&&index<0?0:index,{x:800,y:510,z:1},1,1600,1020,names,files)
    }
    return {entries,find,overview,related,sidebar,row,bounds,paint,exported}
  }
  window.NijiCast={create,url,profile,src}
})()
