// Nijihama's metro. Coordinates are shared with the street atlas (1600 × 1020).
;(function () {
  'use strict'

  // Only these names were explicitly identified as stops in the transport notes.
  const sourceStops = new Set([
    '虹滨站','千石路','春日桥','港区','北城','中区','港口','西区','北区','风早','西区沿海',
    '北区西部','中区北部','东区','东区北部','东区南部','七十五','翠岚学园','机场','海鲜市场'
  ])

  const positions = {
    虹滨站:[672,540], 千石路:[770,442], 河岸西:[814,398], 春日桥:[928,398], 镜町:[1068,398],
    白鸟巷:[1140,470], 鱼见坂:[1140,542], 港区:[1146,620],
    北城:[700,175], 枫原:[648,227], 北区:[648,288], 市图书馆:[648,382], 中区:[590,440],
    朝日町:[734,602], 港湾中央:[818,602], 船坞街:[912,696], 港口:[912,745],
    言叶广场:[672,440], 市政厅:[502,440], 金杏南街:[424,440], 西区:[324,440], 西院:[324,351],
    市立医院:[387,288], 花园口:[482,288], 风早南:[566,298], 北川门:[716,288],
    市民馆:[716,354], 千石西:[716,442],
    松风园:[590,175], 风早:[540,230], 虹滨高中:[448,337], 银杏街:[504,393], 南中庭:[590,540],
    海风路:[618,594], 图书馆旧址:[482,594], 港西天桥:[410,594], 杉树桥:[324,508], 西区沿海:[205,572],
    北区西部:[270,273], 观樱路:[354,189], 松原台:[434,189], 北苑:[762,216], 中区北部:[842,300],
    东川口:[1000,300], 东区:[1176,354], 七十五:[1220,212],
    东区北部:[1080,174], 翠岚学园:[1130,276], 平川:[1052,354], 文化中心:[876,354],
    北门:[590,344], 美术学院:[548,491], 师范大学:[548,540], 海运大厦:[818,648],
    虹川口:[952,650], 东港公园:[1080,610],
    学府街:[424,496], 小川:[490,480], 学馆前:[672,476], 文理学院:[742,506],
    虹滨市实验中学:[839,506], 大学东路:[954,506], 玉泉:[1060,506], 东区南部:[1230,535],
    旧灯塔:[176,612], 礁石滩:[278,594], 海岬:[324,594], 听浪桥:[398,668], 汐鸣区:[496,724],
    沙洲公园:[600,724], 临海大道:[708,718], 客运码头:[804,690], 海滨会展中心:[1080,680],
    千樱台:[476,166], 北麓:[476,110], 青叶坂:[532,54], 榉木原:[640,54], 望月台:[752,54], 月见丘:[752,143],
    东青町:[1240,444], 纸灯街:[1296,474], 星砂浜:[1296,612],
    西郊:[142,180], 西园新村:[206,244], 绿丘:[206,322], 森林公园:[264,380],
    薄雾区:[1286,296], 海雾大道:[1375,296], 机场:[1420,375],
    西堤:[120,440], 霞浦:[206,440], 水木町:[378,393], 弥生町:[868,452], 春水东:[1014,452], 东体育馆:[1180,398], 旧市街:[1360,420], 船见川:[1360,490],
    会馆南:[548,640], 南郊:[553,690], 南郊工业园:[745,745],
    北岭:[350,70], 山手:[408,128], 风早北:[540,155],
    铁道广场:[912,532],
    海边路:[676,650], 海鲜市场:[970,745],
    西山:[240,110], 山茶町:[280,150], 西区新城:[280,440], 白沙路:[280,528],
    钟楼:[1240,137], 琉璃町:[1296,193], 东区老城:[1296,398], 星砂北:[1296,536],
    川北新城:[850,112], 花田:[1050,112], 云雀湾:[1395,137], 机场东:[1450,282], 水上公园:[1456,450], 潮见台:[1212,590]
  }

  const routes = [
    ['#dd3845', '虹滨站 千石路 河岸西 春日桥 镜町 白鸟巷 鱼见坂 港区'],
    ['#1364c3', '北城 枫原 北区 市图书馆 中区 虹滨站 朝日町 港湾中央 船坞街 港口'],
    ['#159453', '虹滨站 学馆前 言叶广场 中区 市政厅 金杏南街 西区 西院 市立医院 花园口 风早南 北区 北川门 市民馆 千石西 虹滨站'],
    ['#f18a19', '北城 松风园 风早 花园口 虹滨高中 银杏街 中区 南中庭 虹滨站 海风路 图书馆旧址 港西天桥 杉树桥 白沙路 西区沿海'],
    ['#813eb3', '北区西部 观樱路 松原台 风早 枫原 北苑 中区北部 东川口 东区 七十五'],
    ['#008f95', '东区北部 翠岚学园 平川 文化中心 市民馆 市图书馆 北门 中区 美术学院 师范大学 海风路 海边路 海运大厦 虹川口 东港公园 港区'],
    ['#d2448d', '西区 学府街 小川 中区 学馆前 文理学院 虹滨市实验中学 大学东路 玉泉 鱼见坂 东区南部'],
    ['#139dd6', '西区沿海 旧灯塔 礁石滩 海岬 听浪桥 汐鸣区 沙洲公园 临海大道 客运码头 船坞街 虹川口 海滨会展中心 港区'],
    ['#8ba22b', '北城 月见丘 望月台 榉木原 青叶坂 北麓 千樱台 风早 风早南 北苑 北城'],
    ['#ab592c', '七十五 翠岚学园 东区 东体育馆 东青町 纸灯街 星砂北 星砂浜'],
    ['#4856ac', '西郊 西园新村 绿丘 森林公园 西区'],
    ['#088451', '东区 薄雾区 海雾大道 机场'],
    ['#e06038', '西堤 霞浦 西区新城 西区 水木町 银杏街 北门 市民馆 河岸西 弥生町 春水东 镜町 东体育馆 东区老城 旧市街 船见川'],
    ['#8e4884', '师范大学 图书馆旧址 会馆南 南郊 南郊工业园'],
    ['#248b77', '北岭 山手 北麓 风早北 松风园 北区'],
    ['#5b4198', '虹滨站 铁道广场 鱼见坂 东青町 东区老城 机场'],
    ['#aa3553', '虹滨站 海边路 临海大道 港口 海鲜市场'],
    ['#b79010', '西山 山茶町 北区西部 森林公园 西区新城 白沙路 礁石滩'],
    ['#3f7fa4', '钟楼 琉璃町 薄雾区 东区老城 纸灯街 东区南部 潮见台'],
    ['#667384', '月见丘 川北新城 花田 钟楼 云雀湾 机场东 水上公园 星砂浜']
  ]
  const stations = Object.fromEntries(Object.entries(positions).map(([name,[x,y]]) =>
    [name,{ x,y,lines:[],added:!sourceStops.has(name) }]
  ))
  const lines = routes.map(([color,list],i) => {
    const id = i+1
    const stops = list.split(' ')
    for (const name of new Set(stops)) stations[name].lines.push(id)
    return {id,color,stops,planned:id===20}
  })
  for (const station of Object.values(stations)) {
    station.interchange = station.lines.filter(id => !lines[id-1].planned).length > 1
  }

  // The repeated terminus closes the loop on lines 3 and 9. Each edge is
  // bidirectional. Planned services have a visible trace but no routable edges.
  const network = new Map()
  function connect(from, to, line) {
    if (!network.has(from)) network.set(from, [])
    network.get(from).push({name: to, line, key: line + '/' + to})
  }
  for (const {id, stops, planned} of lines) {
    if (planned) continue
    for (let i=1; i<stops.length; i++) {
      connect(stops[i-1], stops[i], id)
      connect(stops[i], stops[i-1], id)
    }
  }

  // No timetable exists. Weight a transfer like three stops, breaking ties in
  // favour of fewer changes. Keep separate arrivals for each incoming line.
  const priority = (a,b) => a.score - b.score || a.transfers - b.transfers
  function plan(from, to) {
    if (!network.has(from) || !network.has(to)) return null
    const pending = [{name:from, line:0, score:0, transfers:0, count:0}]
    const best = new Map()
    while (pending.length) {
      pending.sort(priority)
      const current = pending.shift()
      if (current.line && best.get(current.key) !== current) continue
      if (current.name === to) {
        const legs = []
        for (let at=current; at.parent; at=at.parent) {
          if (legs[0]?.line !== at.line) legs.unshift({line:at.line, stops:[at.name]})
          legs[0].stops.unshift(at.parent.name)
        }
        return {legs, count:current.count, transfers:current.transfers}
      }
      for (const edge of network.get(current.name)) {
        const change = current.line !== 0 && current.line !== edge.line
        const transfers = current.transfers + Number(change)
        const count = current.count + 1
        const next = {...edge, parent:current, count, transfers, score:count + 3*transfers}
        const prev = best.get(edge.key)
        if (prev && priority(prev,next) <= 0) continue
        best.set(edge.key,next)
        pending.push(next)
      }
    }
    return null
  }

  window.NijiRail = {stations, lines, plan}
})()
