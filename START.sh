#!/bin/bash
echo ""
echo "  ╔══════════════════════════════════════════╗"
echo "  ║  QUẢN LÝ VẬT TƯ & SẢN XUẤT              ║"
echo "  ║  Đang khởi động server...                  ║"
echo "  ╚══════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "  ❌ Chưa cài Node.js!"
    echo "  📥 Tải tại: https://nodejs.org"
    exit 1
fi

echo "  ✅ Node.js OK"
echo "  🚀 Server: http://localhost:3000"
echo "  ⛔ Nhấn Ctrl+C để dừng"
echo ""

# Auto open browser
(sleep 2 && open http://localhost:3000 2>/dev/null || xdg-open http://localhost:3000 2>/dev/null) &

node server.js
