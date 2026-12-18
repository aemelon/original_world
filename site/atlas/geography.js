// Paint the text and illustrations separately from the street geometry.
// Destinations without an explicit coordinate use the station serving them.
;(() => {
  'use strict'
  const rail=window.NijiRail
  const info=[
    ['月见丘','lookout','月见丘'],['虹滨高中','school','虹滨高中'],['春日桥','bridge','春日桥'],
    ['虹滨站','station','虹滨站'],['旧灯塔','lighthouse','旧灯塔'],['虹滨港','port','港口'],
    ['星砂浜','sand','星砂浜'],['汐鸣区','beach','汐鸣区'],['薄雾区','fog','薄雾区']
  ]
  const extra=[
    ['风早学园','sakura','风早','校园与樱花','公园里的校园，老樱树一直开到校门口。雨空在这里念初中，最记得操场边飘落的花瓣。','ginkgo'],
    ['言叶广场','statue','言叶广场','城市记忆','姬野言叶的铜像立在广场中央。每逢魔法普及运动纪念日，讲台前总能看见几枝新鲜的花。','ginkgo'],
    ['虹滨国际机场','airport','机场','东郊机场','国内航线占了大多数。虹滨站出发的十六号线直达机场，去机场 25r，沿途站点 10r。','coast'],
    ['海鲜市场','market','海鲜市场','清晨的码头','十七号线的终点。渔船卸下当天的收获，港区的清晨就从叫卖声里醒过来。','coast'],
    ['翠岚学园','stadium','翠岚学园','东区通学线','十号线把七十五中学和翠岚学园连起来。初中毕业前，诗羽也曾考虑过来这里读书。','ginkgo'],
    ['虹滨市图书馆','museum','市图书馆','城市藏书','雨空常在这里翻阅虹滨地方史。两本书有出入的地方，她会带去和历史老师讨论。','ginkgo'],
    ['旧图书馆遗址','park','图书馆旧址','海边的草地','约三十年前，旧馆毁于冰火冲突。如今原址种了樱树，长椅旁只听得到风声。','ginkgo'],
    ['虹滨市实验中学','hydrangea','虹滨市实验中学','南部学校','沿着七号线去往城南，实验中学与多所学校分布在沿途。','ginkgo'],
    ['七十五中学','school','七十五','东区通学线','从北区出发可以循五号线往七十五方向，再沿十号线前往翠岚学园。','ginkgo'],
    ['旧电车遗迹','tram','西区沿海','昭和四十二年停运','曾经从虹滨站通往海边的有轨电车已经停运。旧轨有一半还留在沥青底下。','coast',290,564],
    ['虹川入海口','ferry','虹川口','虹滨村的起点','小渔村沿着河口两岸发展起来。有人说「虹滨」一名来自这里常见的彩虹。','coast',1016,712],
    ['虹川步道','sakura','河岸西','河边散步','虹川两岸有步行小径，春有樱花，秋有银杏。放学的傍晚正适合慢慢走一程。','coast',967,314]
  ]
  const destinations=world=>[...info.map((a,i)=>[...a,...world.places[i].slice(3)]),...extra].map(([name,key,stop,type,text,img,px,py],id)=>{
    const {x,y}=rail.stations[stop]
    return {id,name,key,stop,type,text,img,x:px??x,y:py??y}
  })

  const arts=window.NijiSymbols
  const draw=(type,x,y,size,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size/64}) translate(-32 -32)">${arts[type]}</g>`
  const mini=(key,size=42)=>`<svg aria-hidden="true" viewBox="0 0 64 64" width="${size}" height="${size}">${arts[key]}</svg>`
  const ships=[
    ['ferry',622,875,63],['cargo',1067,843,58],['yacht',273,758,42],['yacht',1310,812,40],
    ['yacht',110,537,33],['yacht',1532,554,31],['gull',389,821,22,7],['gull',416,809,16,-8],
    ['gull',1182,737,22,-14],['gull',1198,746,16,8],['plane',1480,345,32,-90],
    ['plane',1473,130,49,35],['cargo',1519,750,46],['yacht',88,294,29],
    ['gull',73,702,24,-3],['gull',1309,869,19,6],['gull',1327,863,15,-4]
  ]
  const landNames=[
    [322,403,'西 区'],[723,316,'北 区'],[581,472,'中 区'],[1171,426,'东 区'],
    [753,740,'南 郊'],[1120,630,'港 区']
  ]
  const terrain=[
    [315,75,'北 岭'],[1052,70,'东 部 丘 陵'],[149,273,'西 山'],[122,725,'礁 石 滩'],
    [827,860,'虹 滨 湾'],[1414,669,'东 海 岸'],[154,450,'西区新城'],[1315,446,'东区老城'],
    [697,208,'北 城'],[773,666,'港口联络区']
  ]
  // Detailed label layer, including invented street names for wayfinding.
  const streets=[
    [322,366,'西院大道',-8],[188,470,'西堤路',-11],[324,478,'西区南路',73],[260,421,'绿丘南街',-81],
    [400,426,'金杏街',0],[404,362,'学园西路',-25],[277,231,'山茶坂',43],[531,273,'观樱路',-82],
    [646,333,'北川通',84],[551,190,'松风路',0],[826,269,'北环路',8],[708,420,'广场北路',-4],
    [656,489,'站前大街',-82],[523,551,'西站通',14],[565,603,'海风路',9],[783,553,'铁道广场西路',-4],
    [751,463,'千石路',-79],[827,442,'河岸西路',-20],[963,481,'虹川东堤',40],[966,198,'川北桥',6],
    [1086,353,'平川通',-84],[1210,330,'七十五南街',-68],[1330,287,'海雾大道',-12],[1280,384,'机场西路',-10],
    [1353,468,'船见路',16],[1231,549,'星砂西街',-90],[1204,639,'潮见台南路',-23],[891,672,'船坞街',62],
    [615,681,'临海大道',17],[358,582,'西海岸线',-10],[514,654,'南城路',78],[146,555,'灯塔坂',42],
    [391,275,'花园口',-13],[770,238,'北苑西路',13],[1152,502,'玉泉东街',-80],[1005,622,'东港大桥',-5],
    [992,684,'入海大桥',-5],[716,629,'会馆路',14],[617,514,'虹滨站北口',-3],[716,574,'虹滨站南口',2]
  ]
  const compass=`<g transform="translate(120 868)" fill="#286979" stroke="#286979" text-anchor="middle">
    <circle r="52" fill="#f5fcf5" fill-opacity=".44" stroke-width="1.3"/><circle r="46" fill="none" stroke-dasharray="1 5.02" stroke-width="4"/>
    <path d="M-59 0H59M0 -60V59M-28 -28L28 28M28 -28L-28 28" fill="none" stroke-width="1"/>
    <path d="M0 -51L8 -8 43 0 8 8 0 43 -8 8 -43 0 -8 -8Z" fill="#fffcf0"/>
    <path d="M0 0V-51L-8 -8ZM0 0H43L8 -8ZM0 0V43L8 8ZM0 0H-43L-8 8Z"/>
    <circle r="4" fill="#fff8da"/><text y="-67" stroke="none" font-size="21" font-weight="600" font-family="Georgia,serif">N</text>
    </g>`
  function text(x,y,t,size,color,rot=0,edge='#fffdf4',stroke=4,weight=550) {
    return `<text transform="translate(${x} ${y}) rotate(${rot})" text-anchor="middle" y="${size*.35}" font-size="${size}" font-weight="${weight}" fill="${color}" stroke="${edge}" stroke-width="${stroke}" stroke-linejoin="round" paint-order="stroke">${t}</text>`
  }
  function base(zoom,names,metro,small=false) {
    const boats=ships.map(p=>draw(...p)).join('')
    const title=`<g fill="#235a73" text-anchor="middle">
      <text x="796" y="945" style="font:600 37px Harbor,'Songti SC',serif" letter-spacing="12">虹滨市</text>
      <path d="M540 930h138m227 0h138" stroke="#397788" stroke-width="1.5"/>
      <text x="796" y="979" font-family="Georgia,serif" font-size="19" letter-spacing="6">Nijihama</text>
      <text x="1316" y="936" fill="#287388" font-size="23" letter-spacing="12">太平洋</text>
      <text x="1312" y="963" font-size="14" letter-spacing="3">35° N　139° E</text></g>`
    const geo=names&&!metro&&!small?landNames.map(([x,y,t])=>text(x,y,t,zoom>=4.2?11:zoom>=2?17:24,'#795f50',0,'#fffcf0',5,650)).join('')+
      terrain.map(([x,y,t],i)=>text(x,y,t,zoom>=3?10:i<6?18:15,i<3?'#275d50':i<6?'#20657c':'#796b60',0,i<3?'#cce7be':i<6?'#bbefef':'#fff8ec',3.5)).join('')+
      text(890,160,'虹 川',zoom>=3?10:18,'#175f7f',64,'#c5f2f3',4)+text(1008,544,'虹 川',zoom>=3?10:17,'#175f7f',78,'#c5f2f3',4):''
    return `<g pointer-events="none">${geo}${boats}${compass}${title}</g>`
  }
  // Extra marker density at street scale. Prioritize the nine original sites.
  const wideMenu=[9,10,11,13,18]
  function places(list,zoom,names,current,small=false,keepFree=[]){
    const k=small?1.28:zoom<1.6?1:zoom<2.8?.78:zoom<4.2?.61:zoom<6?.44:.32
    const show=p=>(p.id===current||p.id<9||(!small&&wideMenu.includes(p.id))||zoom>=1.6)&&
      !keepFree.some(([x,y,w,h])=>Math.abs(x-p.x)<w+34*k&&Math.abs(y-p.y)<h+45*k)
    const blocked=[...landNames,...terrain].map(([x,y,t])=>[x,y,t.length*10,12]).concat(keepFree)
    const dest=list.filter(show).sort((a,b)=>Number(a.id===current)-Number(b.id===current)).map(p=>{
      const active=p.id===current, big=p.id<9
      const w=(big?61:50)*k, s=(small?30:big?23:20)*k
      const title=(p.id===11?'虹滨机场':p.id===16?'实验中学':p.name)
      const above=[2,11,14,16,19].includes(p.id)
      const labelY=(w/2+(small?14:10)*k)*(above?-1:1)
      const r=title.length*s*.52+7*k
      blocked.push([p.x,p.y,w*.6,w*.58],[p.x,p.y+labelY,r,s*.79])
      const selected=active?`<circle r="${w*.62}" stroke="#136c9a" stroke-width="${3*k}" fill="#ffffffdd"/><rect x="${-r}" y="${labelY-s*.73}" width="${r*2}" height="${s*1.5}" rx="${s*.5}" fill="#155888"/>`:''
      return `<g data-place="${p.id}" transform="translate(${p.x} ${p.y})" cursor="pointer"><title>${p.name}</title><circle r="${w*.62}" fill="transparent"/>${selected}${draw(p.key,0,0,w)}${names||active?text(0,labelY,title,s,active?'white':'#133e52',0,'#fffefa',active?0:6*k,650):''}</g>`
    }).join('')
    if(!names||zoom<1.75)return dest
    let fine=''
    for(const [x,y,t,a] of streets){
      const size=zoom>=6?5.5:zoom>=3?8:10
      const cos=Math.abs(Math.cos(a*Math.PI/180)),sin=Math.abs(Math.sin(a*Math.PI/180))
      const w=size*(t.length*cos+sin)*.52+1,h=size*(t.length*sin+cos)*.52+1
      if(blocked.some(([u,v,b,d])=>Math.abs(u-x)<w+b&&Math.abs(v-y)<h+d))continue
      fine+=text(x,y,t,size,'#6c604f',a,'#fffdee',size*.28)
      blocked.push([x,y,w,h])
    }
    return '<g pointer-events="none">'+fine+'</g>'+(zoom>=2.8?window.NijiPOI.draw(zoom,blocked,list.length,current):'')+dest
  }
  function tracks(selected,trip,current,zoom,names) {
    const {stations,lines}=rail
    const active=!!(trip||selected), listed=new Set(trip?trip.legs.flatMap(l=>l.stops):selected?lines[selected-1].stops:[])
    const pts=stops=>stops.map(n=>stations[n].x+','+stations[n].y).join(' ')
    const k=zoom<1.65?1:zoom<3?.78:.5
    const route=({stops,id,color,planned},on)=>`<g data-line="${id}" cursor="pointer" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <polyline points="${pts(stops)}" stroke="transparent" stroke-width="${19*k}"/>
      <polyline points="${pts(stops)}" stroke="#ffffff" stroke-width="${(on?12:9)*k}"/>
      <polyline points="${pts(stops)}" stroke="${color}" stroke-width="${(on?8:5.4)*k}" ${planned?'stroke-dasharray="12 9"':''}/></g>`
    let out='<rect width="1600" height="1020" fill="#fafcf7" opacity=".46" pointer-events="none"/>'
    out+='<g opacity="'+(active?.24:1)+'">'+lines.map(l=>route(l,false)).join('')+'</g>'
    if(trip)for(const leg of trip.legs)out+=route({...lines[leg.line-1],stops:leg.stops},true)
    else if(selected)out+=route(lines[selected-1],true)
    // Place labels in free regions around each symbol, in importance order.
    const keys=Object.keys(stations)
    const start=trip?.legs[0]?.stops[0], end=trip?.legs.at(-1)?.stops.at(-1)
    const reserved=[]
    const isFree=([x,y,w,h])=>x-w>2&&x+w<1598&&y>h&&reserved.every(([u,v,b,d])=>Math.abs(x-u)>w+b||Math.abs(y-v)>h+d)
    const importance=n=>n===current||n===start||n===end?0:listed.has(n)?1:!stations[n].added?2:stations[n].lines.length>1?3:4
    keys.sort((a,b)=>importance(a)-importance(b))
    for(const name of keys) {
      const {x,y,lines:ids}=stations[name]
      const hub=stations[name].interchange, on=listed.has(name), r=(hub?7.4:5)*k
      const color=hub?'#164563':lines[ids[0]-1].color
      if(name===start||name===end){
        const first=name===start
        reserved.push([x,y,15*k,15*k])
        out+=`<g transform="translate(${x} ${y})" cursor="pointer" data-station="${name}"><title>${name}</title><circle r="${15*k}" fill="${first?'#08765b':'#bc3c49'}" stroke="white" stroke-width="${2*k}"/>${text(0,0,first?'起':'终',17*k,'white',0,'none',0,700)}</g>`
        continue
      }
      reserved.push([x,y,r,r])
      out+=`<g transform="translate(${x} ${y})" cursor="pointer" data-station="${name}" opacity="${active&&!on&&name!==current?.46:1}"><title>${name}</title><circle r="${14*k}" fill="transparent"/>${name===current?`<circle r="${r+6*k}" fill="#fdd178" stroke="#e5993b" stroke-width="2"/>`:''}<circle r="${r}" fill="white" stroke="${color}" stroke-width="${3*k}"/>${hub?`<circle r="${2.6*k}" fill="${color}"/>`:''}</g>`
    }
    if(names||current)for(const name of keys){
      const {x,y}=stations[name], rank=importance(name)
      if(rank>0&&(!names||(active&&rank>1&&zoom<2.6)))continue
      if(rank>2&&zoom<1.6||rank>3&&zoom<2)continue
      const s=(rank<3?20:16)*k, w=name.length*s*.52+3*k, h=s*.65
      let box
      for(const [dx,dy] of [[0,-1],[0,1],[1,0],[-1,0],[1,-1],[-1,-1],[1,1],[-1,1]]){
        const gap=(rank===0?19:10)*k
        const b=[x+dx*(w+gap),y+dy*(h+gap),w,h]
        if(isFree(b)){box=b;break}
      }
      if(!box)continue
      reserved.push(box)
      out+=`<g data-station="${name}" cursor="pointer">${text(box[0],box[1],name,s,'#103551',0,rank===0?'#ffe395':'#fff',5*k,rank<2?700:550)}</g>`
    }
    // Long stretches between stops leave room for roundels. Prefer sites
    // clear of other lines, then use any gap clear of stations and labels.
    const visible=trip?trip.legs.map(l=>({...lines[l.line-1],stops:l.stops})):selected?[lines[selected-1]]:lines
    const segments=visible.flatMap(({id,stops})=>stops.slice(1).map((name,i)=>{
      const {x,y}=stations[stops[i]],dx=stations[name].x-x,dy=stations[name].y-y
      return {id,x,y,dx,dy,len:Math.hypot(dx,dy)}
    }))
    for(const {id,color} of visible){
      const r=14*k,candidates=[]
      for(const seg of segments.filter(s=>s.id===id))for(const t of [.5,.34,.66,.22,.78]){
        const x=seg.x+t*seg.dx,y=seg.y+t*seg.dy
        if(!isFree([x,y,r+2*k,r+2*k]))continue
        const crowded=segments.some(s=>{
          if(s.id===id)return false
          const a=x-s.x,b=y-s.y,u=Math.max(0,Math.min(1,(a*s.dx+b*s.dy)/(s.len*s.len)))
          return Math.hypot(a-u*s.dx,b-u*s.dy)<r+6*k
        })
        candidates.push({x,y,score:seg.len*Math.min(t,1-t)-(crowded?300:0)})
      }
      if(!candidates.length)continue
      const {x,y}=candidates.sort((a,b)=>b.score-a.score)[0]
      reserved.push([x,y,r+3*k,r+3*k])
      out+=`<g transform="translate(${x} ${y})" cursor="pointer" data-line="${id}"><title>${id} 号线</title><circle r="${r}" stroke="#fff" stroke-width="${2.5*k}" fill="${color}"/>${text(0,0,id,16*k,'white',0,'none',0,750)}</g>`
    }
    return out
  }
  function legend(metro){
    const key=metro?
      `<circle cx="7" r="5" fill="white" stroke="#25869d" stroke-width="3"/><text x="21">普通站</text>
       <circle cx="104" r="7" fill="white" stroke="#164563" stroke-width="3"/><circle cx="104" r="2.5"/><text x="120">换乘站</text>
       <path d="M198 0h34" stroke="#667384" stroke-width="4" stroke-dasharray="7 6"/><text x="244">规划线</text>`:
      `<path d="M0 0h27" stroke="#bd934e" stroke-width="9"/><path d="M0 0h27" stroke="#ffdb9b" stroke-width="7"/><text x="38">干道</text>
       <path d="M94 0h31" stroke="#5c7783" stroke-width="8"/><path d="M94 0h31" stroke="#fff" stroke-width="4" stroke-dasharray="5 10"/><text x="136">铁路</text>
       <path d="M197 0h29" stroke="#21798a" stroke-width="3" stroke-dasharray="5 7"/><text x="238">航线</text>`
    return `<g font-size="16" font-weight="550" fill="#184e62" dominant-baseline="central" transform="translate(211 941)">
      ${key}<text y="32" font-size="14" letter-spacing="1">${metro?'地铁叠图 · 部分车站与换乘为补绘':'全市导览 · 地形街道与设施为示意'}</text></g>`
  }
  window.NijiGeography={destinations,mini,base,places,tracks,legend}
})()
