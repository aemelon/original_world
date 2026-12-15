/* The diagram shares the city map's rail topology. Its geometry is diagrammatic:
   label axes, separation of parallel tracks, and bends are intentionally independent. */
;(() => {
  'use strict'
  // x, y, label direction, optional offset x/y. Distances in 1600 × 1020 page units.
  const stops = {
    虹滨站:[750,650,'nw',-21,-7], 千石路:[878,546,'se',7,4], 河岸西:[915,500,'n',0,-18], 春日桥:[1040,500,'s',0,5],
    镜町:[1150,500,'n',17,-8], 白鸟巷:[1150,557,'nw',-5,-8], 鱼见坂:[1150,650,'sw',3,15], 港区:[1230,730,'e',-1,-1],
    北城:[740,150,'sw',-5,5], 枫原:[740,235,'sw',-3,13], 北区:[740,340,'se',2,13], 市图书馆:[740,440,'se',-10,15],
    中区:[640,540,'nw',-36,-13], 朝日町:[820,720,'s',0,8], 港湾中央:[935,720,'n',0,-7], 船坞街:[1010,795,'e',0,9],
    港口:[1010,890,'s',0,6], 言叶广场:[750,540,'n',2,-7], 市政厅:[536,540,'s',-2,7], 金杏南街:[446,540,'n',0,-7],
    西区:[350,540,'s',-12,8], 西院:[350,415,'e',0,-1], 市立医院:[406,340,'s',0,5], 花园口:[500,340,'se',3,15],
    风早南:[620,340,'s',0,6], 北川门:[836,340,'e',1,3], 市民馆:[836,440,'e',11,-5], 千石西:[836,500,'nw',-7,-2],
    松风园:[640,140,'n',-2,-8], 风早:[545,235,'n',-17,-12], 虹滨高中:[500,405,'e',0,-1], 银杏街:[532,470,'s',-2,7],
    南中庭:[635,627,'w',0,16], 海风路:[698,725,'sw',7,15], 图书馆旧址:[506,725,'se',8,15], 港西天桥:[430,725,'s',0,7],
    杉树桥:[330,625,'n',0,-9], 西区沿海:[130,625,'w',-1,1], 北区西部:[260,335,'w',0,6], 观樱路:[360,235,'n',0,-9],
    松原台:[425,235,'s',0,7], 北苑:[825,235,'s',19,9], 中区北部:[980,305,'sw',-3,6], 东川口:[1030,305,'s',0,7],
    东区:[1250,365,'e',-1,9], 七十五:[1250,185,'e',0,5], 东区北部:[1080,195,'w',-2,1], 翠岚学园:[1160,275,'w',-9,-1],
    平川:[1060,375,'e',6,6], 文化中心:[946,390,'n',0,-7], 北门:[640,440,'w',-3,-9], 美术学院:[555,640,'w',-2,1],
    师范大学:[590,675,'s',4,6], 海运大厦:[874,785,'s',0,7], 虹川口:[1085,730,'n',-10,-8], 东港公园:[1155,730,'n',-8,-7],
    学府街:[405,580,'s',0,5], 小川:[504,580,'s',0,5], 学馆前:[750,595,'ne',0,-22], 文理学院:[850,595,'s',12,7],
    虹滨市实验中学:[945,595,'s',19,7], 大学东路:[1028,595,'n',0,-9], 玉泉:[1095,595,'n',3,-7], 东区南部:[1340,650,'nw',-3,-25],
    旧灯塔:[130,720,'s',0,5], 礁石滩:[260,720,'e',2,-9], 海岬:[345,805,'s',0,7], 听浪桥:[445,805,'n',0,-9],
    汐鸣区:[510,870,'s',0,5], 沙洲公园:[599,870,'s',-2,5], 临海大道:[750,870,'sw',3,15], 客运码头:[855,870,'n',-4,-7],
    海滨会展中心:[1155,810,'s',0,5], 千樱台:[470,191,'w',-2,1], 北麓:[470,140,'w',-3,9], 青叶坂:[540,65,'n',0,-9],
    榉木原:[680,65,'s',3,7], 望月台:[825,65,'e',1,-1], 月见丘:[825,150,'s',4,6], 东青町:[1250,550,'w',-3,-9],
    纸灯街:[1340,550,'e',2,-9], 星砂北:[1410,620,'se',4,6], 星砂浜:[1410,750,'s',0,6], 西郊:[82,220,'w',-2,1],
    西园新村:[135,273,'e',3,-1], 绿丘:[135,348,'w',-2,3], 森林公园:[260,445,'sw',-3,11], 薄雾区:[1340,275,'w',-3,-9],
    海雾大道:[1430,275,'n',-2,-9], 机场:[1480,395,'s',0,6], 西堤:[70,540,'s',-3,5], 霞浦:[155,540,'n',0,-7],
    水木町:[420,470,'n',0,-7], 东体育馆:[1250,455,'nw',-5,-3], 旧市街:[1410,455,'n',5,-7], 船见川:[1490,535,'s',0,5],
    会馆南:[540,788,'ne',4,-6], 南郊:[610,810,'ne',3,-6], 南郊工业园:[650,920,'s',0,5], 北岭:[384,54,'n',0,-6],
    山手:[438,108,'sw',-3,6], 风早北:[555,140,'s',-5,5], 铁道广场:[950,650,'s',0,5], 海边路:[750,774,'w',-3,9],
    海鲜市场:[1150,890,'e',0,1], 西山:[180,140,'w',-2,1], 山茶町:[260,220,'e',1,-1], 西区新城:[260,540,'sw',-3,15],
    白沙路:[260,625,'sw',-3,15], 钟楼:[1340,100,'n',0,-8], 琉璃町:[1340,210,'w',-2,7], 东区老城:[1340,455,'se',4,36],
    川北新城:[932,100,'s',0,5], 花田:[1120,100,'s',0,5], 机场东:[1540,300,'n',23,-11], 水上公园:[1540,620,'nw',-5,-6],
    潮见台:[1340,750,'s',0,5], 云雀湾:[1440,200,'sw',-3,6], 弥生町:[980,445,'n',0,-9], 春水东:[1095,445,'n',0,-9]
  }
  const bends = {
    1:{千石路:[[915,509]]},
    3:{西院:[[350,340]],千石西:[[836,564]]},
    4:{风早:[[500,280]],虹滨高中:[[500,438]],银杏街:[[565,470]],南中庭:[[635,650]],北城:[[730,140]],虹滨站:[[730,670],[730,693]]},
    5:{北苑:[[910,235]],东川口:[[1100,305],[1160,365]]},
    6:{平川:[[1045,390]],文化中心:[[886,390]],师范大学:[[648,675]],海风路:[[701,725]],海边路:[[761,785]],海运大厦:[[945,785],[1000,730]]},
    7:{西区:[[390,580]],小川:[[582,580]],中区:[[720,595]]},
    8:{客运码头:[[935,870]],船坞街:[[1020,795]],虹川口:[[1085,740]]},
    9:{千樱台:[[514,235]],风早:[[620,310]],风早南:[[680,280],[780,280]],青叶坂:[[470,135]]},
    11:{绿丘:[[232,445]],森林公园:[[260,450]]},
    12:{海雾大道:[[1480,325]]},
    13:{银杏街:[[610,470]],北门:[[695,385],[781,385]],市民馆:[[896,500]],镜町:[[1205,500]],河岸西:[[925,500]]},
    14:{师范大学:[[556,675]],图书馆旧址:[[506,788]],会馆南:[[562,810]],南郊:[[650,850]]},
    15:{松风园:[[656,156],[656,256]]},
    16:{东区老城:[[1400,395]]},
    17:{临海大道:[[770,890]]},
    20:{月见丘:[[875,100]]}
  }
  const badges = {
    1:[[984,500,2],[1150,600,5]],
    2:[[740,192,0],[874,720,6]],
    3:[[350,480,6],[836,380,12]],
    4:[[590,190,1],[381,676,11]],
    5:[[310,285,0],[883,235,5]],
    6:[[1120,235,0],[814,785,11]],
    7:[[457,580,1],[1260,650,9]],
    8:[[190,720,1],[905,870,8]],
    9:[[609,65,3],[781,150,0]],
    10:[[1250,412,2],[1410,677,6]],
    11:[[135,305,1]],
    12:[[1376,275,1]],
    13:[[105,540,0],[1450,495,14]],
    14:[[506,763,1]],
    15:[[410,80,0]],
    16:[[842,650,0],[1440,395,4]],
    17:[[750,818,1]],
    18:[[260,272,1]],
    19:[[1340,162,0],[1340,705,5]],
    20:[[990,100,1],[1540,480,5]]
  }

  const paper = '#fbfcfa'
  const ink = '#17334c'
  const sea = '#d7edf2'
  const board = `
    <rect width="1600" height="1020" fill="${paper}"/>
    <path d="M1000 -10V132Q1000 152 986 166L964 188Q950 202 950 222V312Q950 332 964 346L1024 406Q1040 422 1040 442V532Q1040 552 1054 566Q1068 580 1068 600V773Q1068 790 1080 802L1094 816Q1106 828 1106 848V927"
      stroke="#dfedf1" stroke-width="18" fill="none"/>
    <text fill="#7296a9" font-size="15" letter-spacing="6" transform="translate(974 246) rotate(-90)">虹川</text>
    <path fill="${sea}" d="M0 648L116 764H226L316 854H420L490 924H580L616 960H703L744 919H1190L1240 869H1370L1600 639V1020H0Z"/>
    <path d="M0 678L107 785H217L307 875H411L481 945H571L607 981H712L753 940H1199L1249 890H1379L1600 669" fill="none" stroke="#bbdfe7" stroke-width="2"/>
    <g fill="#7194a4">
      <path transform="translate(1515 394) rotate(45)" d="M-2 -12Q0 -20 2 -12L3 -5L15 3V6L2 2V10L7 14V16L0 14L-7 16V14L-2 10V2L-15 6V3L-3 -5Z"/>
      <path transform="translate(1060 906)" d="M-15 6H10L16 -3H2V-9H-5V-5H-13V-1H-18ZM4 -7H10V-14H4Z"/>
      <path transform="translate(1060 906)" d="M-20 11Q-16 8 -12 11T-4 11T4 11T12 11T20 11" fill="none" stroke="#7194a4" stroke-width="2"/>
    </g>
    <g transform="translate(46 40)">
      <circle cx="28" cy="28" r="28" fill="#1066a1"/>
      <path d="M11 31V18L19 13L28 23L37 13L45 18V31H39V21L28 33L17 21V31Z" fill="white"/>
      <path d="M10 38Q19 32 28 37T46 37M16 43Q21 40 28 43T40 43" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
      <text x="72" y="28" font-size="30" font-weight="700" letter-spacing="2">虹滨地铁线路图</text>
      <text x="73" y="53" font-size="15" font-weight="500" font-family="Arial, sans-serif" letter-spacing="1.4" fill="#557287">Nijihama Metro</text>
    </g>
    <g transform="translate(1534 75)" stroke="${ink}" stroke-width="1.8">
      <text font-family="Arial, sans-serif" font-size="15" font-weight="600" text-anchor="middle" stroke="none" y="-30">N</text>
      <circle r="15" stroke="#a8c1cd" fill="none"/>
      <path d="M0 -23L8 17L0 11L-8 17Z" fill="${paper}"/><path d="M0 -23L0 11L-8 17Z" fill="${ink}"/>
    </g>
    <g transform="translate(58 974)" font-size="16" font-weight="500">
      <circle r="5.5" fill="white" stroke="#1066a1" stroke-width="3.5"/>
      <text x="17" y="6">普通站</text>
      <circle cx="115" r="8" fill="white" stroke="${ink}" stroke-width="3"/>
      <text x="134" y="6">换乘站</text>
      <path d="M222 0H266" stroke="#708496" stroke-dasharray="10 6" stroke-width="5"/>
      <text x="279" y="6">规划线路</text>
    </g>
    <text x="1545" y="981" font-size="15" text-anchor="end" fill="#4b7489">导览示意图 · 部分车站与换乘为补绘 · 站距不按比例</text>`

  // Round only intermediate bends. Station centres are always interpolated exactly.
  function ribbon(start, via, end){
    const pts = [start, ...via, end]
    let path = 'M'+start[0]+' '+start[1]
    for(let i=1;i<pts.length-1;i++){
      const [x,y]=pts[i]
      const len = ([a,b]) => Math.hypot(a-x,b-y)
      const r = Math.min(17, len(pts[i-1])*.45, len(pts[i+1])*.45)
      const point = p => [x+(p[0]-x)*r/len(p), y+(p[1]-y)*r/len(p)].map(n=>+n.toFixed(1)).join(' ')
      if(r) path += 'L'+point(pts[i-1])+'Q'+x+' '+y+' '+point(pts[i+1])
    }
    return path+'L'+end[0]+' '+end[1]
  }

  const key=(n,a,b)=>[n,...[a,b].sort()].join('/')
  function diagram(rail, selected=0, journey=null, stationName=''){
    const {stations,lines}=rail
    const itinerary=new Set(), parts=new Set()
    const focusLine=lines[selected-1]
    const start=journey?.legs[0]?.stops[0], end=journey?.legs.at(-1)?.stops.at(-1)
    if(journey){
      for(const leg of journey.legs){
        leg.stops.forEach(name=>itinerary.add(name))
        leg.stops.slice(1).forEach((name,i)=>parts.add(key(leg.line,leg.stops[i],name)))
      }
    } else if(focusLine){
      focusLine.stops.forEach(name=>itinerary.add(name))
    }
    const dim=!!(journey||focusLine)
    const active=(id,a,b)=>journey?parts.has(key(id,a,b)):!focusLine||id===selected
    const point=(name,offset=0)=>{
      const [x,y,...label]=stops[name]||[stations[name].x,stations[name].y,'n']
      return [x+offset,y,...label]
    }
    const endpoints = []
    const segments=[]
    for(const line of lines){
      const {stops:names,color,id,planned}=line
      const markers=badges[id]||[]
      const numbered=markers.map(([x,y,index])=>`
        <g data-line="${id}" transform="translate(${x} ${y})" cursor="pointer" opacity="${active(id,names[index],names[index+1]) ? 1 : .22}">
          <circle r="15" stroke="white" stroke-width="2.5" fill="${color}"/>
          <text y="5.5" fill="white" font-family="Arial, sans-serif" text-anchor="middle" font-size="16" font-weight="700">${id}</text>
        </g>`).join('')
      endpoints.push(numbered)
      for(let i=1;i<names.length;i++){
        const a=names[i-1], b=names[i]
        const via=bends[id]?.[a] || []
        // Through stations on a common corridor use separate platforms.
        const leave=a==='中区'&&id===7 ? 25 : a==='虹滨站'&&id===1 ? 24 : a==='中区'&&id===4 ? -5 : 0
        const arrive=b==='中区'&&id===7 ? -18 : b==='中区'&&id===4 ? -5 : 0
        const d=ribbon(point(a,leave),via,point(b,arrive))
        const live = active(id,a,b)
        const style=planned?'stroke-linecap="butt" stroke-dasharray="11 7"':''
        const w=live&&dim ? 9:7
        segments.push({live,id,d,style,w,color})
      }
    }
    const layer=live=>{
      const entries=segments.filter(seg=>seg.live===live)
      return `<g opacity="${live?1:.16}" stroke-linejoin="round" stroke-linecap="round" fill="none">`+
       lines.map(line=>entries.filter(s=>s.id===line.id)).map(entries=>
       entries.map(({w,d})=>`<path stroke="white" stroke-width="${w+4}" d="${d}"/>`).join('')+
       entries.map(({id,d,style,w,color})=>`<g data-line="${id}" cursor="pointer">
          <path d="${d}" stroke-width="15" stroke="transparent"/>
          <path data-trace="${id}" d="${d}" ${style} stroke="${color}" stroke-width="${w}"/>
        </g>`).join('')).join('')+'</g>'
    }
    const nodes=Object.entries(stations).map(([name,station])=>{
      const [x,y,anchor,dx=0,dy=0]=point(name)
      const exchange=station.interchange, hub=name==='虹滨站', chosen=stationName===name
      const endpoint=name===start?'起':name===end?'终':''
      const muted=dim&&!itinerary.has(name)&&!chosen
      const line=lines[station.lines[0]-1]
      const color=exchange?ink:line.color
      const radius=hub?13:exchange?8:5.25
      const font=hub?23:exchange?19:17
      const offset=radius+7
      const h=anchor.includes('e')?1:anchor.includes('w')?-1:0
      const v=anchor.includes('s')?1:anchor.includes('n')?-1:0
      const tx=h*(v?offset*.7:offset)+dx
      const ty=v*(h?offset*.55:offset+4)+dy+font*.37
      return `<g transform="translate(${x} ${y})" data-station="${name}" cursor="pointer" opacity="${muted ? .39 : 1}">
        <circle r="15" fill="transparent"/>
        ${chosen&&!endpoint?`<circle r="${radius+7}" fill="#ffe57d" stroke="#d5922f" stroke-width="2"/>`:''}
        ${name==='中区' ? `<rect x="-27" y="-9" width="61" height="18" rx="9" fill="white" stroke="${ink}" stroke-width="3.25"/>`:
          hub ? `<rect x="-13" y="-13" width="50" height="26" rx="13" fill="white" stroke="${ink}" stroke-width="3.25"/><circle r="5" fill="${ink}"/><circle cx="24" r="5" fill="${ink}"/>`:
          `<circle r="${radius}" fill="white" stroke="${color}" stroke-width="${exchange?3.25:3}"/>`}
        <text text-anchor="${h>0?'start':h<0?'end':'middle'}" x="${tx}" y="${ty}" stroke="${chosen?'#ffec9c':paper}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" fill="${line.planned?'#637989':ink}" font-weight="${chosen||exchange?700:500}" font-size="${font}">${name}</text>
        ${endpoint?`<circle r="12" fill="${name===start?'#007961':'#b13951'}" stroke="white" stroke-width="2"/><text text-anchor="middle" y="5" fill="white" font-size="14" font-weight="700" paint-order="stroke">${endpoint}</text>`:''}
      </g>`
    })
    return `<g fill="${ink}" font-family="'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif">${board}${layer(false)}${layer(true)}${nodes.join('')}${endpoints.join('')}</g>`
  }
  diagram.point=name=>stops[name]?.slice(0,2)
  window.NijiDiagram=diagram
})()
