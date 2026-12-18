# 虹滨市

[访问虹滨市](https://aemelon.github.io/original_world/)　·　[个人站](https://aemelon.github.io/)　·　[Re: 幻律杯](https://aemelon.github.io/remrc/)

Hikari 的原创世界观。七篇设定、角色档案、城市地图、地铁线路图和城市年表都能在站内浏览。用 `/` 搜索，按 Esc 关闭阅读。可以直接分享 [结城雨空档案](https://aemelon.github.io/original_world/#person/amazora) 和 [墙内的晴天](https://aemelon.github.io/original_world/#read/wall) 等链接。

## 城市漫游

- [全市地图](https://aemelon.github.io/original_world/#city) 收录 21 处地标和 143 处街区设施。拖动平移，双击、双指或按住 Ctrl / ⌘ 滚轮缩放。聚焦地图后可按方向键平移，加减键缩放，0 复位。街区设施在 2.8 倍和 4.2 倍分批出现，点选可查看按图面直线距离估算的最近运营站。下载地图可保存带有当前图层与选线的整幅 SVG。
- [人物地图](https://aemelon.github.io/original_world/#city/cast) 收录八位学生的 30 段地点故事。选择头像查看足迹，选择编号查看故事、同处的其他角色及关联地铁站。档案、地点、车站可以相互跳转。可单独分享[琴房里的千春](https://aemelon.github.io/original_world/#city/cast/chiharu/1)和[莉奈回家的车站](https://aemelon.github.io/original_world/#city/cast/rina/1)。住处只定位到原设中的街区或站点。“导览取景”标记了根据兴趣或往事选取的具体地点。
- [地铁叠图](https://aemelon.github.io/original_world/#city/rail) 和 [地铁线路图](https://aemelon.github.io/original_world/#metro) 共用 120 个站点。可按站名或线路搜索，也可直接在图上选起终点。[从虹滨高中到机场](https://aemelon.github.io/original_world/#metro/trip/虹滨高中/机场) 的行程可以直接分享。换乘一次计入三站的额外成本，同成本优先少换乘。规划中的 20 号线不参与查询。
- 地形、建筑与街路为示意。交通原设明确列出 20 个站名，导览补绘了其余 100 站及部分站间走向、换乘与街区设施。各站详情标明来源。线路专图为便于阅读调整了比例。

图层与交互源码在 `site/atlas/`。执行 `node tools/check-atlas.cjs` 可离线核验站序和所有起终点组合。仓库已包含街区底图，仅在重绘地形或街道时需要运行 `python tools/city.py`，使用 Python 3.12 及 Shapely 2.2.0。

## 运行

在仓库根目录执行 `npx --yes serve site`，用浏览器打开终端显示的 localhost 地址。可使用任意能正确返回 SVG 类型 `image/svg+xml` 的静态服务器。浏览器要通过 HTTP 读取 JSON。

## 内容与发布

- `site/world.json` 收录七篇主题文章、市内九处地点、周边六市、二十条地铁线路及八段往事。20 号线仍在规划建设中。图上地点仅作导览示意。
- `site/people.json` 保存八位学生的日常、魔法、关系与足迹。插画依设定绘制，部分造型与场景细节为美术演绎。
- `site/assets/` 含三张风景、八张处理后的透明立绘、矢量地图及遵循 [SIL OFL](site/assets/OFL.txt) 的 Noto Serif SC 字体子集。
- 网站由 GitHub Pages 托管。推送至 main 后，工作流检查资源并仅发布 `site/`。原始资料与本地创作稿未纳入公开仓库。
- `supabase/functions/hongbin-atlas` 为独立的只读 Edge Function。它从本仓库 main 的两个固定 JSON 并发读取，缓存 60 秒，返回 `{world,people}`。不会访问私有文档或代取访客提供的 URL。当代理失败或响应过慢时，网页使用同次发布的静态副本。
- 仅代理源码变更时才需要在已登录且关联到正确项目的 Supabase CLI 中运行 `supabase functions deploy hongbin-atlas --no-verify-jwt --use-api`。站点不需要私密凭据。
