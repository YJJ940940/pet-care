# 暖爪宠物洗护单页网站

这是一个宠物洗护预约单页，已经加入轻量 Node 后端，用来接收前端预约表单并保存数据。

## 文件

- `index.html`：网站前端页面
- `assets/hero-pet-spa.png`：首页主视觉图片
- `server.js`：Node 后端服务，提供静态页面和预约 API
- `data/bookings.json`：预约数据保存位置，首次提交后自动生成

## 本地运行

```powershell
npm start
```

然后访问：

```text
http://127.0.0.1:3000
```

## API

提交预约：

```text
POST /api/bookings
```

请求 JSON 示例：

```json
{
  "petName": "布丁",
  "petType": "小型犬",
  "phone": "13800000000",
  "date": "2026-06-08",
  "service": "全护洗护套餐",
  "notes": "怕吹风"
}
```

查看已保存预约：

```text
GET /api/bookings
```

## 部署说明

GitHub Pages 只能托管静态前端，不能运行这个 Node 后端。加入后端后，需要部署到可以运行 Node 的平台，例如 Render、Railway、Fly.io、Vercel Serverless 或自己的云服务器。
