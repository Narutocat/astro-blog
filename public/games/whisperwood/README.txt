森语旅人 · Whisperwood HD-2D 网页原型（博客交接包）
==================================================

1. 入口文件
- index.html（单文件自包含 HTML5 Canvas 原型，内置全部样式、脚本、场景与角色数据，可直接静态托管或 iframe 嵌入）

2. 主角精灵表（沧海龙女·澜音，studio_64 + topdown4）
- lanyin_walk_topdown4_128.png（1024×512，128×128/格，HD-2D 高清版）
- lanyin_walk_topdown4_64.png（512×256，64×64/格，studio_64 标准版）
- lanyin_walk_topdown4.meta.json（元数据与质检信息）
- 行序：Row 0 = S（南/正），Row 1 = E（东/右），Row 2 = N（北/背），Row 3 = W（西/左，由 E 镜像）
- 帧数：每方向 8 帧（9 FPS）
- 显示规格：目标显示高度 targetH = 64px，实际显示缩放 scale = 0.5（基于 128px 高清格），脚底锚点 foot_y = 120（对应显示偏移 60px）

3. 操作按键
- WASD / 方向键：四向移动
- Shift：冲刺
- E / Enter / Space / 点击：与 NPC 对话交互
- L：切换光影（晨雾森林 / 暮光灯火 / 萤火夜色）
- M：开关环境音效
- Z：切换 1.5× 细节放大
- T：原地循环播放当前朝向走路动画
