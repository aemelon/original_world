/* Neighbourhood map annotations, drawn on land at predetermined anchors.
 * The fifth field is the label's side. Keep this direction when space runs
 * out so a displaced label cannot drift over the water or onto a building.
 */
;(() => {
  'use strict'
  const district = [
    [169,112,'trail','西山登山口','e'],
    [323,133,'park','山茶花园','e'],
    [527,85,'walk','青叶步道','w'],
    [681,114,'park','松风公园','w'],
    [811,130,'camera','望月台','e'],
    [997,120,'trail','东岭登山口','w'],
    [1141,171,'park','水鸟公园','e'],
    [1274,153,'spa','琉璃温泉','w'],
    [147,250,'park','西郊森林公园','e'],
    [276,205,'lake','西山游船','e'],
    [346,270,'shop','绿丘超市','w'],
    [394,315,'clinic','市立医院','s'],
    [488,205,'camera','樱花坡','w'],
    [611,200,'bus','北城客运站','e'],
    [731,244,'bank','虹滨银行','w'],
    [857,227,'park','川北公园','w'],
    [1016,220,'shop','花田商场','w'],
    [1111,240,'sport','学园球场','e'],
    [1342,221,'cafe','雾隐咖啡','e'],
    [1478,308,'camera','海雾观景点','e'],
    [252,330,'cafe','山茶茶房','e'],
    [313,347,'park','绿丘公园','e'],
    [369,369,'book','西院书局','s'],
    [493,324,'food','学生食堂','e'],
    [588,318,'park','镜湖公园','w'],
    [669,319,'music','北川音乐厅','n'],
    [758,362,'post','市民邮局','e'],
    [809,287,'clinic','北区诊所','e'],
    [998,362,'park','东川公园','e'],
    [1118,360,'book','平川书店','e'],
    [1243,355,'bus','学园巴士站','e'],
    [1338,340,'hotel','空港旅馆','e'],
    [161,402,'park','西堤公园','e'],
    [104,494,'camera','沿海铁路','e'],
    [213,508,'clinic','西区诊所','e'],
    [269,464,'bank','西区银行','e'],
    [393,475,'bus','学府街站','w'],
    [439,397,'game','银杏街音游厅','e'],
    [522,448,'hall','市政厅','s'],
    [585,390,'post','中区邮局','e'],
    [632,467,'shop','中区百货','s'],
    [747,403,'cafe','千石果茶','e'],
    [798,478,'book','虹川旧书店','n'],
    [878,431,'walk','河岸步道','s'],
    [1016,387,'food','桥东拉面','e'],
    [1097,463,'market','白鸟商店街','e'],
    [1218,406,'sport','东体育馆','e'],
    [1410,439,'bus','机场巴士','e'],
    [1476,393,'plane','候机楼','e'],
    [1351,521,'park','船见公园','e'],
    [1251,508,'bank','东区银行','e'],
    [1182,570,'clinic','玉泉医院','e'],
    [1036,551,'lake','玉泉游船','e'],
    [932,565,'food','铁道食堂','e'],
    [762,528,'music','剧场','w'],
    [616,540,'bus','虹滨站西广场','s'],
    [565,551,'sport','大学田径场','s'],
    [453,556,'park','杉树公园','e'],
    [331,556,'lake','白沙湖','e'],
    [245,614,'dock','西岸码头','e'],
    [430,670,'camera','听浪桥','w'],
    [558,630,'hall','南区会馆','e'],
    [652,661,'park','南湖公园','e'],
    [727,603,'game','朝日街机厅','e'],
    [818,644,'hall','海运大厦','e'],
    [1023,662,'walk','东港步道','e'],
    [1090,712,'dock','东港客运站','w'],
    [1231,613,'spa','潮见温泉','e'],
    [723,718,'bus','南郊公交站','e'],
    [655,768,'dock','西部货运区','w'],
    [813,740,'dock','客运码头','s'],
    [971,705,'market','生鲜早市','s']
  ]
  const street = [
    [204,151,'camera','溪谷','e'],
    [380,161,'cafe','山手烘焙','w'],
    [475,154,'walk','千樱小径','e'],
    [587,131,'shop','松风便民店','e'],
    [773,102,'camera','山顶','e'],
    [976,182,'walk','东川堤岸','e'],
    [1201,139,'camera','湖畔亭','e'],
    [1296,251,'food','琉璃甜品','e'],
    [176,312,'bus','西园站','e'],
    [323,231,'post','西园邮局','e'],
    [396,228,'food','松原食堂','e'],
    [577,213,'park','风早花园','e'],
    [564,270,'music','琴房','e'],
    [671,264,'lake','镜湖栈桥','e'],
    [732,179,'shop','北苑便利店','e'],
    [761,310,'food','北川便当','e'],
    [883,253,'cafe','河堤茶室','e'],
    [1010,285,'bus','东川口站','e'],
    [1079,306,'book','学园书局','e'],
    [1173,242,'food','七十五食堂','e'],
    [1260,280,'post','海雾邮局','w'],
    [1404,280,'bus','空港东站','e'],
    [137,383,'market','西堤菜市','w'],
    [240,410,'shop','霞浦便利店','w'],
    [284,416,'walk','绿丘步道','s'],
    [333,315,'food','西院甜品','w'],
    [412,313,'sport','足球场','e'],
    [459,372,'music','琴房','e'],
    [521,377,'shop','杏叶便利店','e'],
    [555,418,'bank','市政厅支行','e'],
    [617,418,'cafe','言叶茶屋','e'],
    [672,470,'exit','广场南口','e'],
    [687,378,'book','地方史阅览室','e'],
    [718,484,'food','学馆食堂','w'],
    [796,362,'camera','虹川花径','e'],
    [829,423,'shop','春日便利店','w'],
    [977,428,'exit','春日桥东口','e'],
    [1056,433,'game','镜町音游厅','w'],
    [1117,415,'post','白鸟邮局','w'],
    [1225,461,'cafe','青町茶室','e'],
    [1284,419,'market','老城商店街','e'],
    [1320,512,'food','纸灯小馆','w'],
    [1446,345,'exit','机场北口','e'],
    [1451,512,'walk','水上步道','e'],
    [185,528,'food','海岬食堂','e'],
    [311,528,'book','白沙书店','e'],
    [349,598,'camera','轨道遗迹','e'],
    [399,533,'market','学府早市','w'],
    [495,509,'book','小川文具','e'],
    [566,509,'music','校园剧场','w'],
    [637,593,'shop','海风便利店','e'],
    [659,574,'exit','南口','e'],
    [709,532,'food','站前便当','e'],
    [823,553,'sport','实验球场','e'],
    [872,528,'bus','大学东路站','s'],
    [972,526,'shop','东路超市','w'],
    [1110,537,'walk','玉泉东岸','e'],
    [1194,501,'game','鱼见街机厅','e'],
    [1266,560,'shop','星砂便利店','e'],
    [1334,566,'cafe','海岸咖啡','e'],
    [493,678,'cafe','汐鸣冰室','e'],
    [575,705,'walk','沙洲步道','e'],
    [647,715,'shop','南湖超市','w'],
    [770,691,'bus','会展南站','e'],
    [884,707,'dock','西货运码头','e'],
    [908,635,'bank','港湾支行','e'],
    [1093,651,'cafe','海运茶室','w'],
    [1165,605,'food','港区食堂','e'],
    [786,445,'bus','千石路口东','s'],
    [338,218,'school','青岚丘初中部','e'],
    [1087,211,'school','若叶台初中部','e']
  ]

  // Pictograms on a 20-unit roundel. Align thin white lines at street scale.
  const icons = {
    school: ['#3376a4', 'M3 8L10 4L17 8L10 12ZM6 10V14Q10 17 14 14V10M17 8V13'],
    trail: ['#397f59', 'M3 15L8 5L13 15ZM11 10L14 7L17 15H13M7 9L9 10L10 9'],
    park: ['#408744', 'M10 16V12M7 12C4 12 3 8 6 7C6 2 13 2 14 7C17 8 16 12 13 12ZM6 16H14'],
    walk: ['#387f65', 'M11 4H12.3M6 10L7 8L11 7L10 11L13 13L14 16M10 11L6 16M11 7L13 10H16'],
    camera: ['#a05489', 'M4 7H7L9 5H12L13 7H16V15H4ZM13 11A3 3 0 1 1 7 11A3 3 0 1 1 13 11Z'],
    spa: ['#b25575', 'M4 12Q5 16 10 16Q15 16 16 12M6 10C8 8 4 7 6 5M10 10C12 7 8 7 10 4M14 10C16 8 12 7 14 5'],
    lake: ['#21879e', 'M3 15Q5 17 7 15Q9 17 11 15Q13 17 17 15M4 11H16L14 13H6ZM10 4L5 9H10ZM12 6L14 9H12Z'],
    shop: ['#a55286', 'M4 7H16L15 15H5ZM8 8V6A2 2 0 1 1 12 6V8'],
    clinic: ['#cf4f61', 'M8 4H12V8H16V12H12V16H8V12H4V8H8Z',true],
    bus: ['#3375ad', 'M5 5Q5 4 7 4H13Q15 4 15 5V14H5ZM5 10H15M7 14V16M13 14V16M8 12H8.1M12 12H12.1'],
    bank: ['#536fb0', 'M4 8L10 4L16 8ZM6 10V14M10 10V14M14 10V14M4 16H16'],
    sport: ['#238975', 'M4 10A6 6 0 1 0 16 10A6 6 0 1 0 4 10M5 6Q11 8 10 16M15 14Q10 11 10 4'],
    cafe: ['#a05c34', 'M4 8H13V12Q13 15 9 15H8Q4 15 4 12ZM13 8H15Q18 10 15 12H13M7 4V5M10 4V5'],
    book: ['#6d63a7', 'M10 7Q7 5 4 5V14Q7 14 10 16Q13 14 16 14V5Q13 5 10 7V16'],
    food: ['#c56830', 'M5 4V8Q5 10 7 10Q9 10 9 8V4M7 4V16M14 4Q11 6 12 11H14V16Z'],
    music: ['#9860ab', 'M8 13V6L15 4V12M8 13A2 2 0 1 1 4 13A2 2 0 1 1 8 13M15 12A2 2 0 1 1 11 12A2 2 0 1 1 15 12'],
    post: ['#cc5b42', 'M4 5H16M4 9H16M10 9V16'],
    hotel: ['#7462b8', 'M4 6V15M16 15V11H4M5 8H7M10 11V8H14Q16 8 16 11'],
    game: ['#9a53b8', 'M5 7Q10 5 15 7L17 13Q17 16 13 12H7Q3 16 3 13ZM6 9.5H9M7.5 8V11M13 9H13.2'],
    hall: ['#647289', 'M5 15V5H15V15ZM8 8H8.2M12 8H12.2M8 11H8.2M12 11H12.2M10 13V15'],
    market: ['#bc7441', 'M4 9L6 5H14L16 9Q15 11 13 9Q10 11 7 9Q5 11 4 9ZM5 10V15H15V10'],
    plane: ['#4e73a5', 'M11 4V8L16 12V13L11 11V14L13 16H7L9 14V11L4 13V12L9 8V4Z',true],
    dock: ['#2c7c92', 'M10 8A2 2 0 1 1 10 4A2 2 0 1 1 10 8V16M4 11Q5 15 10 16Q15 15 16 11M7 10H13'],
    exit: ['#2674ae', 'M11 4H5V16H11M8 10H16M13 7L16 10L13 13']
  }

  const kinds={
    school:'学校',trail:'登山',park:'公园',walk:'散步',camera:'观景',spa:'温泉',lake:'湖畔',
    shop:'购物',clinic:'医疗',bus:'公交',bank:'银行',sport:'运动',cafe:'咖啡与茶',
    book:'书店与阅读',food:'餐饮',music:'音乐与演出',post:'邮局',hotel:'住宿',
    game:'游戏',hall:'公共建筑',market:'商店街与市场',plane:'航空',dock:'码头',exit:'出入口'
  }
  const all=district.concat(street)
  function symbol(kind){
    const [color,d,solid]=icons[kind]
    return `<g stroke="#fff" stroke-linejoin="round" stroke-linecap="round"><circle cx="10" cy="10" r="10" fill="${color}" stroke-width="2"/><path d="${d}" stroke-width="${solid?.75:1.7}" fill="${solid?'#fff':'none'}"/></g>`
  }
  // Metro proximity refers to the street plan, never to the line diagram.
  function index(offset,stationNames,stations){
    return all.map(([x,y,key,name],i)=>{
      const d=n=>(stations[n].x-x)**2+(stations[n].y-y)**2
      const stop=stationNames.reduce((a,b)=>d(a)<=d(b)?a:b)
      return {id:i+offset,x,y,key,name,type:kinds[key],stop,facility:true}
    })
  }
  function mini(key,size=40){
    return `<svg width="${size}" height="${size}" viewBox="-4 -4 28 28" aria-hidden="true">${symbol(key)}</svg>`
  }
  function draw(zoom,blocked,offset,current){
    const near = zoom >= 4.2, close = zoom >= 6
    const points = near ? all : district
    const size = close ? 3.8 : near ? 5.2 : 7.2
    const scale = close ? .26 : near ? .36 : .51
    const radius = close ? 3.2 : near ? 4.35 : 5.9
    const gap = close ? 4.1 : near ? 5.5 : 7.6
    const occupied = blocked.slice()
    const fits = ([x,y,w,h]) => occupied.every(([px,py,pw,ph]) =>
      Math.abs(px-x) >= w+pw+1.2 || Math.abs(py-y) >= h+ph+1.2
    )
    let result = '<g stroke-linejoin="round" stroke-linecap="round" font-family="Noto Sans SC,Microsoft YaHei,sans-serif" font-weight="550" font-size="' + size + '" text-anchor="middle">'
    for (const [i,[x,y,kind,name,side]] of points.entries()) {
      const w=name.length*size*.52+1, h=size*.6+1.2
      const dx=side==='e'?w+gap:side==='w'?-w-gap:0
      const dy=side==='s'?h+gap:side==='n'?-h-gap:0
      const point=[x,y,radius,radius], label=[x+dx,y+dy,w,h]
      if (!fits(point) || !fits(label)) continue
      occupied.push(point,label)
      const id=i+offset, active=id===current
      result += `<g data-place="${id}" transform="translate(${x} ${y})" cursor="pointer"><title>${name} · ${kinds[kind]}</title>
        <circle r="${radius*1.28}" fill="${active?'#ffe38a':'transparent'}" stroke="${active?'#13547b':'none'}" stroke-width=".65"/>
        <g transform="scale(${scale}) translate(-10 -10)">${symbol(kind)}</g>
        <rect x="${dx-w}" y="${dy-h}" width="${w*2}" height="${h*2}" rx="${size*.5}" fill="${active?'#155888':'transparent'}"/>
        <text x="${dx.toFixed(2)}" y="${(dy+size*.34).toFixed(2)}" fill="${active?'white':'#344e5b'}" stroke="${active?'none':'#fffef8'}" stroke-width="${close?1.25:near?1.65:2.3}" paint-order="stroke">${name}</text></g>`
    }
    return result+'</g>'
  }
  window.NijiPOI={draw,index,mini}
})()
