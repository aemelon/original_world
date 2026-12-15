# 虹滨市

[访问虹滨市](https://aemelon.github.io/original_world/)　·　[个人站](https://aemelon.github.io/)　·　[Re: 幻律杯](https://aemelon.github.io/remrc/)

Hikari 的原创世界观。七篇设定、角色档案、地点示意图、地铁索引和城市年表都能在站内浏览。用 `/` 搜索，按 Esc 关闭阅读。可以直接分享 [结城雨空档案](https://aemelon.github.io/original_world/#person/amazora) 和 [墙内的晴天](https://aemelon.github.io/original_world/#read/wall) 等链接。

## 运行

在仓库根目录执行 `npx --yes serve site`，用浏览器打开终端显示的 localhost 地址。可使用任意能正确返回 SVG 类型 `image/svg+xml` 的静态服务器。浏览器要通过 HTTP 读取 JSON。

## 内容与发布

- `site/world.json` 收录七篇主题文章、市内九处地点、周边六市、二十条地铁线路及八段往事。20 号线仍在规划建设中。图上地点仅作导览示意。
- `site/people.json` 保存四位学生的日常、魔法及关系。插画依设定绘制，部分造型与场景细节为美术演绎。
- `site/assets/` 含三张风景、四张处理后的透明立绘、矢量地图及遵循 [SIL OFL](site/assets/OFL.txt) 的 Noto Serif SC 字体子集。
- 网站由 GitHub Pages 托管。推送至 main 后，工作流检查资源并仅发布 `site/`。原始资料与本地创作稿未纳入公开仓库。
- `supabase/functions/hongbin-atlas` 为独立的只读 Edge Function。它从本仓库 main 的两个固定 JSON 并发读取，缓存 60 秒，返回 `{world,people}`。不会访问私有文档或代取访客提供的 URL。当代理失败或响应过慢时，网页使用同次发布的静态副本。
- 仅代理源码变更时才需要在已登录且关联到正确项目的 Supabase CLI 中运行 `supabase functions deploy hongbin-atlas --no-verify-jwt --use-api`。站点不需要私密凭据。
