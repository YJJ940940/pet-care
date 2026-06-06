# 暖爪宠物洗护单页网站

这是一个纯静态 HTML 单页面网站，可直接部署到 GitHub Pages、Netlify、Vercel 或 Cloudflare Pages。

## 文件

- `index.html`：网站入口
- `assets/hero-pet-spa.png`：首页主视觉图片

## 本地预览

直接双击 `index.html`，或在本目录运行：

```powershell
python -m http.server 8000
```

然后访问：

```text
http://127.0.0.1:8000
```

## 部署建议

最简单的公网部署方式：

1. 新建一个 GitHub 仓库，例如 `pet-care`
2. 上传本目录所有文件
3. 在仓库 `Settings > Pages` 中选择从 `main` 分支部署
4. 等待生成 `https://你的用户名.github.io/pet-care/`
