# Employee Access Setup

Mock UI สำหรับตั้งค่าสิทธิ์พนักงานในระบบ DMS (Dealer Management System) สร้างจาก SQL Profiler trace รองรับฐานข้อมูล OMODA และ GWM

## ภาพรวม

แอปนี้ช่วยจัดการ 3 ตารางหลักใน SQL Server ตามลำดับขั้นตอนการ setup:

| ขั้นที่ | หน้า | ตาราง SQL |
|--------|------|-----------|
| 1 | Setup รหัสพนักงาน | `OFFICER` |
| 2 | Setup รหัสผ่านเข้าระบบ | `PASSWRD` |
| 3 | ตรวจสอบ/ปรับปรุง Userid | `MENUTRN` |

เมื่อไม่มีการเชื่อมต่อฐานข้อมูล แอปจะทำงานด้วยข้อมูล mock เพื่อให้ทดสอบ UI ได้โดยไม่ต้องเปิด SQL Server

## Tech Stack

- **Frontend**: React 19 + Vite + Lucide React
- **Backend**: Node.js + Express 5
- **Database**: Microsoft SQL Server (`mssql`)
- **Dev runner**: `concurrently`

## เริ่มต้นใช้งาน

### 1. ติดตั้ง dependencies

```bash
npm install
```

### 2. ตั้งค่า environment variables

สร้างไฟล์ `.env.local` ที่ root ของโปรเจค:

```env
SQL_SERVER=LOCALHOST
SQL_USER=sa
SQL_PASSWORD=yourpassword
SQL_PORT=1433

# optional
API_PORT=5174
CLIENT_ORIGIN=http://127.0.0.1:5173
SQL_CONNECTION_TIMEOUT_MS=30000
SQL_COMMAND_TIMEOUT_MS=0
SQL_POOL_MAX=1
```

### 3. รันในโหมด development

```bash
npm run dev
```

- Frontend: http://127.0.0.1:5173
- API: http://127.0.0.1:5174

ถ้าต้องการรันแยก:

```bash
npm run dev:client   # Vite dev server
npm run dev:server   # Express API
```

### 4. Build สำหรับ production

```bash
npm run build
```

## API Endpoints

| Method | Path | คำอธิบาย |
|--------|------|----------|
| GET | `/api/health` | ตรวจสอบสถานะ server |
| GET | `/api/:db/bootstrap` | โหลด departments, locations, officers, users |
| GET | `/api/:db/users` | รายชื่อ users ทั้งหมด |
| POST | `/api/:db/officers` | บันทึก/แก้ไข OFFICER |
| DELETE | `/api/:db/officers/:code` | ลบ OFFICER |
| POST | `/api/:db/users` | บันทึก/แก้ไข PASSWRD |
| GET | `/api/:db/rights/:userId` | ดึง MENUTRN ของ user |
| POST | `/api/:db/rights/:userId/copy-department` | copy สิทธิ์จาก template แผนก (SETMNUTR) |
| POST | `/api/:db/rights/:userId/add-missing` | เพิ่มเมนูที่ขาดจาก MENUMST |
| PATCH | `/api/:db/rights/:userId/:systemCode/:menuCode` | toggle สิทธิ์ (access/edit/insert/delete) |

`:db` คือชื่อฐานข้อมูล — รองรับ `OMODA` และ `GWM`

## โครงสร้างโปรเจค

```
employee-access-setup/
├── server/
│   ├── index.js          # Express app และ routes
│   ├── db.js             # Connection pool สำหรับ mssql
│   ├── dbConfig.js       # ตั้งค่า SQL Server, allowlist ฐานข้อมูล
│   ├── repositories.js   # Query functions
│   ├── dbConfig.test.js
│   └── repositories.test.js
├── src/
│   ├── App.jsx           # Main UI (3 steps + components)
│   ├── App.css           # Styles
│   ├── main.jsx          # React entry point
│   └── index.css         # Global styles
├── public/
├── index.html
└── package.json
```

## รันเทสต์

```bash
npm test
```

## ฐานข้อมูลที่รองรับ

- `OMODA`
- `GWM`

เพิ่มฐานข้อมูลใหม่ได้ที่ `server/dbConfig.js` → `ALLOWED_DATABASES`
