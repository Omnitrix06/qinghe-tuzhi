# 清河图志

[在线读图](https://omnitrix06.github.io/qinghe-tuzhi/)　·　[第十五回观灯](https://omnitrix06.github.io/qinghe-tuzhi/#map/15/3/0)　·　[第九十六回旧园](https://omnitrix06.github.io/qinghe-tuzhi/#map/96/1/0)　·　[衣冠谱](https://omnitrix06.github.io/qinghe-tuzhi/#people)　·　[百回校读](https://omnitrix06.github.io/qinghe-tuzhi/#audit)

《金瓶梅》崇祯本读者地图与分回图册。页面使用静态 HTML、CSS 和原生 JavaScript，插画以 WebP 图版保存。所有内容可以通过普通静态服务器浏览。

## 图册

- 城中及近郊 25 个地点可点选与寻路。另列 5 个外埠场景。
- 87 条时间记录按回次展开，部分回次还可切换前后段。
- 138 个室内、院落和陈设视图，36 位主要人物的 148 套衣冠，108 幅情节画。视图数含历史状态与局部，不等同于独立房间的数量。
- 通过回数、图目、衣饰、人名、正文索引词检索。正文检字会命中转述与回忆。未绘人物也可在索引中查找。

## 版本和界限

原著署兰陵笑笑生。底本为维基文库贡献者整理的[崇祯本](https://zh.wikisource.org/wiki/金瓶梅_(崇禎本))。参校[万历词话本](https://zh.wikisource.org/wiki/金瓶梅詞話（萬曆本）)。校读页及 data.json 逐回保留两份电子本的固定修订链接。网页中的转录衍生内容遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，有简繁转换和分词编排。

电子文本逐回做字符序列比对。差异可能来自改写、异体和回目差别，尚未逐字人工核验刻本影印页。图中时间用章节表示。地图、建筑比例与寻路为文学场景推绘。AI 辅助绘制的静态插画采用中国工笔线描和淡彩，借鉴《未尽》的美术语言。人物面貌、衣纹与室内物件可能有出入，未经原文明确的细节不作为版本依据。每回至少选绘一景，尚未覆盖全部情节、登场者和换装。

## 本地运行

在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，浏览器打开 [本地主页](http://127.0.0.1:8000/)。
