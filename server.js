const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  response.end(JSON.stringify(payload));
}

function readRequestBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1_000_000) {
        reject(new Error("请求内容过大。"));
        request.destroy();
      }
    });

    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

async function readBookings() {
  try {
    const content = await fs.readFile(BOOKINGS_FILE, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

async function saveBooking(payload) {
  const booking = {
    id: crypto.randomUUID(),
    petName: String(payload.petName || "").trim(),
    petType: String(payload.petType || "").trim(),
    phone: String(payload.phone || "").trim(),
    date: String(payload.date || "").trim(),
    service: String(payload.service || "").trim(),
    notes: String(payload.notes || "").trim(),
    createdAt: new Date().toISOString()
  };

  if (!booking.petName || !booking.phone || !booking.date || !booking.service) {
    const error = new Error("请填写宠物名字、联系电话、预约日期和服务类型。");
    error.statusCode = 400;
    throw error;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  const bookings = await readBookings();
  bookings.push(booking);
  await fs.writeFile(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), "utf8");

  return booking;
}

async function handleBookings(request, response) {
  if (request.method === "OPTIONS") {
    return sendJson(response, 204, {});
  }

  if (request.method === "GET") {
    const bookings = await readBookings();
    return sendJson(response, 200, { bookings });
  }

  if (request.method !== "POST") {
    return sendJson(response, 405, { message: "Method Not Allowed" });
  }

  try {
    const body = await readRequestBody(request);
    const payload = JSON.parse(body || "{}");
    const booking = await saveBooking(payload);
    return sendJson(response, 201, { message: "预约提交成功。", booking });
  } catch (error) {
    return sendJson(response, error.statusCode || 500, {
      message: error.message || "服务器错误，请稍后再试。"
    });
  }
}

async function serveStatic(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(ROOT_DIR, requestedPath));

  if (!filePath.startsWith(ROOT_DIR)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();

    response.writeHead(200, {
      "Content-Type": mimeTypes[ext] || "application/octet-stream"
    });
    response.end(file);
  } catch (error) {
    if (error.code === "ENOENT") {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not Found");
      return;
    }

    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Server Error");
  }
}

const server = http.createServer((request, response) => {
  if (request.url.startsWith("/api/bookings")) {
    handleBookings(request, response);
    return;
  }

  serveStatic(request, response);
});

server.listen(PORT, () => {
  console.log(`Pet care site is running at http://127.0.0.1:${PORT}`);
});
