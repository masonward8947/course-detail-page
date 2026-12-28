# 参考成品：周末陶艺入门课程详情页

无需构建，也不依赖第三方包。

## 启动

在本目录运行：

```bash
python3 -m http.server 8000
```

然后打开 http://localhost:8000 。

不要直接用 `file://` 打开 `index.html`，因为课时数据通过 `fetch` 读取 `data/lessons.json`。

## 需求对照

| 需求 | 实现位置 |
| --- | --- |
| 课程头部、学习目标、大纲、常见问题 | `index.html` |
| 桌面与手机布局 | `styles.css` |
| 章节展开和收起 | `app.js` 中的章节按钮 |
| 搜索课时并展开匹配章节 | `app.js` 的搜索输入 |
| 无结果空状态 | `#empty` |
| 勾选完成并写入 localStorage | `app.js` 的 `STORAGE_KEY` |
| 重置进度 | `#reset` |
| 只看未完成 | `#only-incomplete` |
| 3 个章节、9 个课时 | `data/lessons.json` |
