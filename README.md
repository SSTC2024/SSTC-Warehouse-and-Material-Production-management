# 📦 Quản Lý Vật Tư & Sản Xuất

## Cài đặt (chỉ 1 lần)

1. **Cài Node.js** — Tải tại [https://nodejs.org](https://nodejs.org), chọn bản LTS, cài bình thường (Next > Next > Finish)

2. **Tải về** — Copy toàn bộ thư mục này vào máy tính

## Cách chạy

### Windows:
- Nhấp đúp file **`START.bat`** → Trình duyệt tự mở

### Mac/Linux:
- Mở Terminal tại thư mục này
- Gõ: `bash START.sh`

### Hoặc chạy thủ công:
```
cd đường_dẫn_thư_mục
node server.js
```
Rồi mở trình duyệt: **http://localhost:3000**

## Cấu trúc thư mục

```
📁 QuanLyVatTu/
├── server.js        ← Server (KHÔNG SỬA)
├── index.html       ← Giao diện (KHÔNG SỬA)
├── START.bat        ← Click để chạy (Windows)
├── START.sh         ← Click để chạy (Mac/Linux)
├── README.md        ← File này
├── 📁 data/         ← Database JSON (TỰ TẠO)
│   └── database.json
└── 📁 uploads/      ← Ảnh & Video (TỰ TẠO)
    ├── abc123.jpg
    ├── def456.mp4
    └── ...
```

## Dữ liệu lưu ở đâu?

| Loại | Vị trí | Ghi chú |
|------|--------|---------|
| Database | `data/database.json` | Tất cả phiếu, vật tư, tài khoản |
| Ảnh/Video | `uploads/` | File gốc, không nén |

## Backup

- Trên Dashboard có nút **"💾 Tải Backup Database"** → tải file JSON
- Hoặc copy cả thư mục `data/` + `uploads/` ra nơi khác

## Tài khoản mặc định

| Username | Mật khẩu | Vai trò |
|----------|----------|---------|
| admin | admin123 | Quản trị viên |
| nhapkho | nhap123 | Nhập kho |
| xuatkho | xuat123 | Xuất kho |
| audit | audit123 | Kiểm đếm / Duyệt |
| viewer | view123 | Chỉ xem |

## Lưu ý

- Server chỉ chạy trên 1 máy (localhost). Nếu muốn nhiều máy truy cập qua mạng LAN, thay `localhost` bằng IP máy chủ
- Tắt server = nhấn `Ctrl+C` trong cửa sổ CMD
- KHÔNG xóa thư mục `data/` và `uploads/` — sẽ mất dữ liệu
