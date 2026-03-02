/*
  ==========================================
  QUAN LY VAT TU & SAN XUAT - Local Server
  Luu data tai thu muc goc chua file nay

  Cach chay:
    1. Cai Node.js tu https://nodejs.org
    2. Mo CMD/Terminal tai thu muc nay
    3. Go: node server.js
    4. Mo trinh duyet: http://localhost:3000
  ==========================================
*/

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = 3000;
const BASE = __dirname;
const DATA_DIR = path.join(BASE, 'data');
const UPLOAD_DIR = path.join(BASE, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'database.json');
const HTML_FILE = path.join(BASE, 'index.html');

// Ensure directories exist
[DATA_DIR, UPLOAD_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({
    users: [
      { id:"u1", username:"admin", password:"admin123", name:"Quản trị viên", role:"admin", permissions:["create_import","create_export","approve","view","edit","delete"] },
      { id:"u2", username:"nhapkho", password:"nhap123", name:"NV Nhập kho", role:"warehouse_in", permissions:["create_import","view"] },
      { id:"u3", username:"xuatkho", password:"xuat123", name:"NV Xuất kho", role:"warehouse_out", permissions:["create_export","view"] },
      { id:"u4", username:"audit", password:"audit123", name:"NV Kiểm đếm", role:"auditor", permissions:["approve","view"] },
      { id:"u5", username:"viewer", password:"view123", name:"NV Xem", role:"viewer", permissions:["view"] },
    ],
    materials: [],
    importSlips: [],
    exportSlips: [],
    damagedSlips: [],
  }, null, 2), 'utf8');
}

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Parse JSON body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

// Parse multipart/form-data for file upload
function parseMultipart(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      const buffer = Buffer.concat(chunks);
      const contentType = req.headers['content-type'] || '';
      const boundaryMatch = contentType.match(/boundary=(.+)/);
      if (!boundaryMatch) return resolve({ fields: {}, files: [] });

      const boundary = boundaryMatch[1];
      const bodyStr = buffer.toString('binary');
      const parts = bodyStr.split('--' + boundary).slice(1, -1);
      const fields = {};
      const files = [];

      for (const part of parts) {
        const [rawHeaders, ...rawBodyParts] = part.split('\r\n\r\n');
        const rawBody = rawBodyParts.join('\r\n\r\n').replace(/\r\n$/, '');
        const nameMatch = rawHeaders.match(/name="([^"]+)"/);
        const fileMatch = rawHeaders.match(/filename="([^"]+)"/);

        if (fileMatch && nameMatch) {
          const ext = path.extname(fileMatch[1]).toLowerCase() || '.bin';
          const filename = crypto.randomBytes(12).toString('hex') + ext;
          const filepath = path.join(UPLOAD_DIR, filename);
          fs.writeFileSync(filepath, Buffer.from(rawBody, 'binary'));
          files.push({
            fieldName: nameMatch[1],
            originalName: fileMatch[1],
            filename,
            path: `/uploads/${filename}`,
            size: rawBody.length,
          });
        } else if (nameMatch) {
          fields[nameMatch[1]] = rawBody;
        }
      }
      resolve({ fields, files });
    });
    req.on('error', reject);
  });
}

// MIME types
const MIME = {
  '.html':'text/html','.css':'text/css','.js':'application/javascript',
  '.json':'application/json','.png':'image/png','.jpg':'image/jpeg',
  '.jpeg':'image/jpeg','.gif':'image/gif','.webp':'image/webp',
  '.mp4':'video/mp4','.webm':'video/webm','.svg':'image/svg+xml',
  '.ico':'image/x-icon','.pdf':'application/pdf',
};

function sendJSON(res, data, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data));
}

function sendFile(res, filepath) {
  if (!fs.existsSync(filepath)) {
    res.writeHead(404); res.end('Not found'); return;
  }
  const ext = path.extname(filepath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  const stat = fs.statSync(filepath);
  res.writeHead(200, { 'Content-Type': mime, 'Content-Length': stat.size, 'Cache-Control': 'no-cache' });
  fs.createReadStream(filepath).pipe(res);
}

// ─── SERVER ───
const server = http.createServer(async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;

  // ─── Serve static files ───
  if (req.method === 'GET' && pathname === '/') {
    return sendFile(res, HTML_FILE);
  }
  if (req.method === 'GET' && pathname.startsWith('/uploads/')) {
    const fp = path.join(BASE, pathname);
    if (!fp.startsWith(UPLOAD_DIR)) { res.writeHead(403); res.end(); return; }
    return sendFile(res, fp);
  }

  // ─── API: Get all data ───
  if (req.method === 'GET' && pathname === '/api/data') {
    return sendJSON(res, readDB());
  }

  // ─── API: Save all data ───
  if (req.method === 'POST' && pathname === '/api/data') {
    const body = await parseBody(req);
    writeDB(body);
    return sendJSON(res, { ok: true });
  }

  // ─── API: Upload files ───
  if (req.method === 'POST' && pathname === '/api/upload') {
    const { fields, files } = await parseMultipart(req);
    return sendJSON(res, { ok: true, files });
  }

  // ─── API: Delete upload ───
  if (req.method === 'DELETE' && pathname.startsWith('/api/upload/')) {
    const filename = pathname.replace('/api/upload/', '');
    const fp = path.join(UPLOAD_DIR, filename);
    if (fp.startsWith(UPLOAD_DIR) && fs.existsSync(fp)) {
      fs.unlinkSync(fp);
      return sendJSON(res, { ok: true });
    }
    return sendJSON(res, { ok: false, error: 'Not found' }, 404);
  }

  // ─── API: List uploads ───
  if (req.method === 'GET' && pathname === '/api/uploads') {
    const files = fs.readdirSync(UPLOAD_DIR).map(f => ({
      filename: f,
      path: `/uploads/${f}`,
      size: fs.statSync(path.join(UPLOAD_DIR, f)).size,
    }));
    return sendJSON(res, { files });
  }

  // ─── API: Backup/Export ───
  if (req.method === 'GET' && pathname === '/api/backup') {
    const data = readDB();
    const backupName = `backup_${new Date().toISOString().slice(0,10)}.json`;
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="${backupName}"`,
    });
    res.end(JSON.stringify(data, null, 2));
    return;
  }

  // ─── API: Restore from backup ───
  if (req.method === 'POST' && pathname === '/api/restore') {
    const body = await parseBody(req);
    if (body.materials || body.users) {
      writeDB(body);
      return sendJSON(res, { ok: true });
    }
    return sendJSON(res, { ok: false, error: 'Invalid backup' }, 400);
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log('');
  console.log('  ==========================================');
  console.log('  [OK] Server dang chay!');
  console.log(`  [OK] Mo trinh duyet: http://localhost:${PORT}`);
  console.log('');
  console.log('  Thu muc luu tru:');
  console.log(`       ${BASE}`);
  console.log('       +-- server.js    (server)');
  console.log('       +-- index.html   (giao dien)');
  console.log('       +-- data/        (database JSON)');
  console.log('       +-- uploads/     (anh & video)');
  console.log('');
  console.log('  Nhan Ctrl+C de dung server');
  console.log('  ==========================================');
  console.log('');
});
