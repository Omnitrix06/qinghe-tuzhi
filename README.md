# 清河图志

[清河舆图](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#map/15)　[西门宅布局](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#map/1/1/0)　[按回读图](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#chapter/1)　[人物卷](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#people)　[校读记录](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#audit)

《金瓶梅》崇祯本百回插画地图。舆图和人物分卷，可以从一处宅院追到一个人，也可以从一件小事读回原文。

## 读图

- 城内、近郊有25处地点可点选和寻路，另列5处外埠场景。其余街巷和旅途中未单独定位的地点可从章回进入。
- 进入住宅先看院落关系。切换回次，可查看各时期的宅院、房间、当回衣装和此地纪事。没有足够依据时只画有据的局部。全册列94条沿革和147幅院内、房间或陈设视图，包含同一处的不同阶段。
- 百回共828幅情节图，每回8至16幅。点开可用方向键连读，循地点、人物和回次跳转，也可查底本取景段落。只出现在传话、追叙等语境里的人物尽量另列。
- 36位主要人物收录154套衣冠。可[逐回对照武松](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#compare/14)，也可从场景下方展开人物设定和衣饰依据。图中的定妆、年龄和表情仍需逐幅核看。
- 在检索框输入回数、人名、宅院、衣料或正文短语。字面命中包含转述、同名和回忆。电子本共2652段，717段有独立画面取景，另1935段可阅读、检索与前后对照。段落和事件并非一一对应，尚未画齐每件事。

## 核对示例

[武松夜守灵桌](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#story/lian3_9)　[金莲坐豆青凉墩](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#story/add21_1)　[王婆家磨房](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#map/86/6/0)　[孝哥儿清明归家](https://omnitrix06.github.io/qinghe-tuzhi/?v=32#story/add26_1)

本版逐回核验了图号和正文检字。对人物年龄、面貌、衣冠、道具和空间关系做了分组审图与重绘。文字有据不等于画中每处形制、花纹及人物站位都已证实。部分场面取事发前后、器物或人物反应，详细经过可读对应原文。路线、地图方位、房屋比例、未载明的室内陈设及五官细节含推绘。AI 辅助绘制的静态插画采用中国工笔线描和淡彩，借鉴《未尽》的美术语言。

## 版本和署名

原著署兰陵笑笑生。以维基文库贡献者整理的[崇祯本](https://zh.wikisource.org/wiki/金瓶梅_(崇禎本))为底本，参校[万历词话本](https://zh.wikisource.org/wiki/金瓶梅詞話（萬曆本）)。各回固定修订链接见校读页与 data.json。正文按电子本分段、简繁转换、检字和编排。转录和衍生内容遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。两本逐回做字符序列比对，仍需对照刻本影印页做人工校勘。服饰参照词话本的条目另有标识。

## 本地浏览

网页采用静态 HTML、CSS 和原生 JavaScript。图版以 WebP 保存，页面按 frames.json 指定的范围显示选定画格。单独打开整张图版可能看到已被替换的旧稿。

在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，浏览器打开[本地主页](http://127.0.0.1:8000/)。
