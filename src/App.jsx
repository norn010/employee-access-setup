import { useEffect, useMemo, useState } from 'react'
import {
  BadgeCheck,
  Building2,
  Check,
  ClipboardList,
  Copy,
  Database,
  KeyRound,
  LockKeyhole,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react'
import './App.css'

const departments = [
  { code: 'GM', name: 'General Management', service: 'N' },
  { code: 'SV', name: 'Service', service: 'Y' },
  { code: 'SL', name: 'Sales', service: 'N' },
  { code: 'AC', name: 'Accounting', service: 'N' },
]

const locations = [
  { code: '01', name: 'สำนักงานใหญ่', short: 'HQ' },
  { code: '04', name: 'ศูนย์บริการ', short: 'SV' },
  { code: 'AL', name: 'เห็นทุกสาขา', short: 'ALL' },
]

const initialOfficers = [
  {
    code: '11414',
    name: 'หัวหน้างานตัวอย่าง',
    depCode: 'GM',
    locat: '01',
    offType: 'AL',
    superv: '',
    starId: 'ST-11414',
    notActive: false,
  },
  {
    code: 'NORN777',
    name: 'หนอน เทพซ่า',
    depCode: 'GM',
    locat: '01',
    offType: 'AL',
    superv: '11414',
    starId: '',
    notActive: false,
  },
]

const initialUsers = [
  {
    userId: 'NO777/4',
    password: 'NORN777',
    employeeCode: 'NORN777',
    username: 'หนอน เทพซ่า',
    locat: '01',
    depCode: 'GM',
    level: '3',
    expDate: '',
    flags: {
      srhActv: false,
      seeCost: false,
      editDisc: false,
      editPric: false,
      editJob: false,
      authDis: false,
      laccess: true,
      lk: false,
      act: false,
      seeComitn: false,
      editCred: false,
    },
  },
]

const menuMaster = [
  { system: 'SYS04', code: 'Dawnpay1', desc: 'สร้าง Dawnpay กรณียกเลิกใบเสร็จ', order: '03000500' },
  { system: 'SYS04', code: 'FM910', desc: 'Setup รหัสพนักงาน', order: '03000910' },
  { system: 'SYS04', code: 'Fpassinp1', desc: 'Setup รหัสผ่านเข้าระบบ', order: '03000920' },
  { system: 'SYS04', code: 'FChkmenu', desc: 'ตรวจสอบและปรับปรุง Userid', order: '03000930' },
  { system: 'SYS31', code: 'SVM310', desc: 'ออกใบส่งสินค้า/ใบกำกับ/ใบแจ้งหนี้', order: '31000310' },
]

const departmentRights = {
  GM: ['FM910', 'Fpassinp1', 'FChkmenu', 'SVM310'],
  SV: ['SVM310'],
  SL: ['SVM310'],
  AC: ['Dawnpay1', 'SVM310'],
}

const initialRights = [
  { userId: 'NO777/4', system: 'SYS04', code: 'Dawnpay1', desc: 'สร้าง Dawnpay กรณียกเลิกใบเสร็จ', access: false, edit: false, insert: false, delete: false, order: '03000500' },
  { userId: 'NO777/4', system: 'SYS04', code: 'FM910', desc: 'Setup รหัสพนักงาน', access: true, edit: true, insert: true, delete: false, order: '03000910' },
  { userId: 'NO777/4', system: 'SYS04', code: 'Fpassinp1', desc: 'Setup รหัสผ่านเข้าระบบ', access: true, edit: true, insert: true, delete: false, order: '03000920' },
]

const blankOfficer = {
  code: '',
  name: '',
  depCode: 'GM',
  locat: '01',
  offType: 'AL',
  superv: '11414',
  starId: '',
  notActive: false,
}

const blankUser = {
  userId: '',
  password: '',
  employeeCode: '',
  username: '',
  locat: '01',
  depCode: 'GM',
  level: '3',
  expDate: '',
  flags: {
    srhActv: true,
    seeCost: false,
    editDisc: true,
    editPric: true,
    editJob: true,
    authDis: false,
    laccess: true,
    lk: true,
    act: false,
    seeComitn: true,
    editCred: true,
  },
}

const steps = [
  { id: 'employee', title: 'Setup รหัสพนักงาน', table: 'OFFICER', icon: Users },
  { id: 'password', title: 'Setup รหัสผ่านเข้าระบบ', table: 'PASSWRD', icon: LockKeyhole },
  { id: 'rights', title: 'ตรวจสอบ/ปรับปรุง Userid', table: 'MENUTRN', icon: ShieldCheck },
]

const databaseOptions = ['OMODA', 'GWM']

const flagLabels = [
  ['laccess', 'Help แบบ Interactive'],
  ['srhActv', 'เห็นต้นทุน'],
  ['lk', 'ใช้ Hot-Key ส่วนลดหน้ารับเงิน'],
  ['editDisc', 'แก้ไขราคาขายได้'],
  ['editPric', 'แก้ไขส่วนลดได้'],
  ['editJob', 'อนุญาตให้แก้ไขใบสั่งซ่อม'],
  ['authDis', 'อนุญาตให้เห็นใบสำคัญ User อื่น'],
  ['seeComitn', 'เห็นในส่วน Commission ในขายไฟแนนซ์'],
  ['editCred', 'มีสิทธิ์ขายเป็นแบบเครดิต'],
  ['seeCost', 'เห็นราคาทุน'],
]

async function apiRequest(database, path, options = {}) {
  const response = await fetch(`/api/${database}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || `Request failed: ${response.status}`)
  }
  return data
}

function App() {
  const [database, setDatabase] = useState('OMODA')
  const [departmentOptions, setDepartmentOptions] = useState(departments)
  const [locationOptions, setLocationOptions] = useState(locations)
  const [activeStep, setActiveStep] = useState('employee')
  const [officers, setOfficers] = useState(initialOfficers)
  const [users, setUsers] = useState(initialUsers)
  const [rights, setRights] = useState(initialRights)
  const [officerForm, setOfficerForm] = useState(blankOfficer)
  const [userForm, setUserForm] = useState(blankUser)
  const [rightsUserId, setRightsUserId] = useState('NO777/4')
  const [toast, setToast] = useState('พร้อมทำงาน')
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const selectedUser = users.find((user) => user.userId === rightsUserId)
  const currentRights = rights
    .filter((right) => right.userId === rightsUserId)
    .sort((a, b) => a.order.localeCompare(b.order))
  const enabledRightsCount = currentRights.filter(
    (right) => right.access || right.edit || right.insert || right.delete,
  ).length

  const tableSummary = useMemo(
    () => [
      { label: 'พนักงาน', value: officers.length, table: 'OFFICER' },
      { label: 'User login', value: users.length, table: 'PASSWRD' },
      { label: 'สิทธิ์ที่เปิดจริง', value: enabledRightsCount, table: 'MENUTRN' },
    ],
    [enabledRightsCount, officers.length, users.length],
  )

  useEffect(() => {
    let isActive = true

    async function loadBootstrap() {
      setIsLoading(true)
      try {
        const data = await apiRequest(database, '/bootstrap')
        if (!isActive) return

        setDepartmentOptions(data.departments.length ? data.departments : departments)
        setLocationOptions(data.locations.length ? data.locations : locations)
        setOfficers(data.officers)
        setUsers(data.users)
        setIsConnected(true)
        setRightsUserId((current) => {
          if (data.users.some((user) => user.userId === current)) return current
          return data.users[0]?.userId || ''
        })
        setToast(`เชื่อมต่อฐานข้อมูล ${database} แล้ว`)
      } catch (error) {
        if (!isActive) return
        setDepartmentOptions(departments)
        setLocationOptions(locations)
        setOfficers(initialOfficers)
        setUsers(initialUsers)
        setRights(initialRights)
        setRightsUserId('NO777/4')
        setIsConnected(false)
        setToast(`ต่อฐาน ${database} ไม่สำเร็จ ใช้ข้อมูลตัวอย่าง: ${error.message}`)
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadBootstrap()
    return () => {
      isActive = false
    }
  }, [database])

  useEffect(() => {
    if (!isConnected || !rightsUserId) return
    let isActive = true

    async function loadRights() {
      try {
        const data = await apiRequest(database, `/rights/${encodeURIComponent(rightsUserId)}`)
        if (isActive) setRights(data)
      } catch (error) {
        if (isActive) setToast(`โหลดสิทธิ์ ${rightsUserId} ไม่สำเร็จ: ${error.message}`)
      }
    }

    loadRights()
    return () => {
      isActive = false
    }
  }, [database, isConnected, rightsUserId])

  async function saveOfficer() {
    if (!officerForm.code.trim() || !officerForm.name.trim()) {
      setToast('กรอกรหัสพนักงานและชื่อพนักงานก่อนบันทึก')
      return
    }

    if (isConnected) {
      try {
        await apiRequest(database, '/officers', {
          method: 'POST',
          body: JSON.stringify(officerForm),
        })
      } catch (error) {
        setToast(`บันทึก OFFICER ไม่สำเร็จ: ${error.message}`)
        return
      }
    }

    setOfficers((items) => {
      const exists = items.some((item) => item.code === officerForm.code)
      if (exists) {
        return items.map((item) => (item.code === officerForm.code ? officerForm : item))
      }
      return [...items, officerForm]
    })
    setToast(`บันทึก OFFICER: ${officerForm.code} ลง ${isConnected ? database : 'mock'} แล้ว`)
  }

  function selectOfficer(code) {
    const officer = officers.find((item) => item.code === code)
    if (officer) {
      setOfficerForm(officer)
      setToast(`โหลดข้อมูลพนักงาน ${code}`)
    }
  }

  async function removeOfficer() {
    if (!officerForm.code) return
    if (isConnected) {
      try {
        await apiRequest(database, `/officers/${encodeURIComponent(officerForm.code)}`, {
          method: 'DELETE',
        })
      } catch (error) {
        setToast(`ลบ OFFICER ไม่สำเร็จ: ${error.message}`)
        return
      }
    }
    setOfficers((items) => items.filter((item) => item.code !== officerForm.code))
    setToast(`ลบ OFFICER: ${officerForm.code}`)
    setOfficerForm(blankOfficer)
  }

  function fillUserFromEmployee(code) {
    const officer = officers.find((item) => item.code === code)
    if (!officer) return
    setUserForm((current) => ({
      ...current,
      employeeCode: officer.code,
      password: current.password || officer.code,
      username: officer.name,
      locat: officer.locat,
      depCode: officer.depCode,
    }))
    setToast(`ดึงข้อมูลจาก OFFICER: ${officer.code}`)
  }

  async function saveUser() {
    if (!userForm.userId.trim() || !userForm.password.trim() || !userForm.employeeCode.trim()) {
      setToast('กรอก UserID, รหัสผ่าน และรหัสพนักงานก่อนบันทึก')
      return
    }
    if (userForm.userId.length > 8) {
      setToast('USERID ใน PASSWRD เป็น varchar(8): กรุณาใช้ไม่เกิน 8 ตัวอักษร เช่น EN1515/1')
      return
    }
    if (userForm.password.length > 8 || userForm.employeeCode.length > 8) {
      setToast('รหัสผ่านและรหัสพนักงานต้องไม่เกิน 8 ตัวอักษรตาม PASSWRD')
      return
    }

    const payload = {
      ...userForm,
      username:
        userForm.username || officers.find((item) => item.code === userForm.employeeCode)?.name || '',
    }

    if (isConnected) {
      try {
        await apiRequest(database, '/users', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      } catch (error) {
        setToast(`บันทึก PASSWRD ไม่สำเร็จ: ${error.message}`)
        return
      }
    }

    setUsers((items) => {
      const exists = items.some((item) => item.userId === payload.userId)
      if (exists) {
        return items.map((item) => (item.userId === payload.userId ? payload : item))
      }
      return [...items, payload]
    })

    if (isConnected) {
      try {
        const nextRights = await apiRequest(
          database,
          `/rights/${encodeURIComponent(payload.userId)}/copy-department`,
          {
            method: 'POST',
            body: JSON.stringify({ depCode: payload.depCode }),
          },
        )
        setRights(nextRights)
      } catch (error) {
        setToast(`บันทึก PASSWRD แล้ว แต่ copy สิทธิ์ไม่สำเร็จ: ${error.message}`)
      }
    } else {
      seedDefaultRights(payload.userId, payload.depCode)
    }
    setRightsUserId(payload.userId)
    setToast(`บันทึก PASSWRD และเตรียม MENUTRN สำหรับ ${payload.userId}`)
  }

  function seedDefaultRights(userId, depCode) {
    const allowedCodes = departmentRights[depCode] || []
    const seeded = menuMaster
      .filter((menu) => allowedCodes.includes(menu.code))
      .map((menu) => ({
        userId,
        system: menu.system,
        code: menu.code,
        desc: menu.desc,
        access: true,
        edit: menu.code !== 'Dawnpay1',
        insert: menu.code !== 'Dawnpay1',
        delete: false,
        order: menu.order,
      }))

    setRights((items) => [...items.filter((item) => item.userId !== userId), ...seeded])
  }

  async function copyRightsFromDepartment() {
    if (!selectedUser) {
      setToast('เลือก UserID จาก PASSWRD ก่อน')
      return
    }
    if (isConnected) {
      try {
        const nextRights = await apiRequest(
          database,
          `/rights/${encodeURIComponent(selectedUser.userId)}/copy-department`,
          {
            method: 'POST',
            body: JSON.stringify({ depCode: selectedUser.depCode }),
          },
        )
        setRights(nextRights)
        setToast(`อัปเดต MENUTRN จาก SETMNUTR แผนก ${selectedUser.depCode}`)
      } catch (error) {
        setToast(`copy สิทธิ์จากแผนกไม่สำเร็จ: ${error.message}`)
      }
      return
    }
    seedDefaultRights(selectedUser.userId, selectedUser.depCode)
    setToast(`อัปเดต MENUTRN จาก SETMNUTR แผนก ${selectedUser.depCode}`)
  }

  async function addMissingMenu() {
    if (!selectedUser) return
    if (isConnected) {
      try {
        const nextRights = await apiRequest(
          database,
          `/rights/${encodeURIComponent(selectedUser.userId)}/add-missing`,
          { method: 'POST' },
        )
        setRights(nextRights)
        setToast('เพิ่มเมนูที่ขาดจาก MENUMST แล้ว')
      } catch (error) {
        setToast(`เพิ่มเมนูที่ขาดไม่สำเร็จ: ${error.message}`)
      }
      return
    }
    const existing = new Set(currentRights.map((item) => item.code))
    const nextMenu = menuMaster.find((menu) => !existing.has(menu.code))
    if (!nextMenu) {
      setToast('ไม่มีเมนูที่ขาดแล้ว')
      return
    }
    setRights((items) => [
      ...items,
      {
        userId: selectedUser.userId,
        system: nextMenu.system,
        code: nextMenu.code,
        desc: nextMenu.desc,
        access: false,
        edit: false,
        insert: false,
        delete: false,
        order: nextMenu.order,
      },
    ])
    setToast(`เพิ่มเมนู ${nextMenu.code} เข้า MENUTRN`)
  }

  async function toggleRight(menuCode, field) {
    const target = rights.find((item) => item.userId === rightsUserId && item.code === menuCode)
    const nextValue = !target?.[field]

    if (isConnected && target) {
      try {
        await apiRequest(
          database,
          `/rights/${encodeURIComponent(rightsUserId)}/${encodeURIComponent(target.system)}/${encodeURIComponent(menuCode)}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ [field]: nextValue }),
          },
        )
      } catch (error) {
        setToast(`ปรับสิทธิ์ ${menuCode} ไม่สำเร็จ: ${error.message}`)
        return
      }
    }

    setRights((items) =>
      items.map((item) =>
        item.userId === rightsUserId && item.code === menuCode
          ? { ...item, [field]: !item[field] }
          : item,
      ),
    )
    setToast(`อัปเดต MENUTRN.${field} ของ ${menuCode}`)
  }

  function renderActiveStep() {
    if (activeStep === 'employee') {
      return (
        <EmployeeSetup
          departments={departmentOptions}
          locations={locationOptions}
          officers={officers}
          form={officerForm}
          setForm={setOfficerForm}
          onSave={saveOfficer}
          onSelect={selectOfficer}
          onDelete={removeOfficer}
          onReset={() => setOfficerForm(blankOfficer)}
        />
      )
    }

    if (activeStep === 'password') {
      return (
        <PasswordSetup
          departments={departmentOptions}
          locations={locationOptions}
          officers={officers}
          users={users}
          form={userForm}
          setForm={setUserForm}
          onLookupEmployee={fillUserFromEmployee}
          onSave={saveUser}
          onReset={() => setUserForm(blankUser)}
        />
      )
    }

    return (
      <RightsSetup
        users={users}
        rightsUserId={rightsUserId}
        setRightsUserId={setRightsUserId}
        selectedUser={selectedUser}
        rights={currentRights}
        enabledRightsCount={enabledRightsCount}
        onToggleRight={toggleRight}
        onCopyDepartment={copyRightsFromDepartment}
        onAddMissing={addMissingMenu}
      />
    )
  }

  return (
    <div className="appShell">
      <aside className="sidebar" aria-label="ลำดับการ setup">
        <div className="brandBlock">
          <div className="brandIcon">
            <KeyRound size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="eyebrow">DMS Security Setup</p>
            <h1>จัดการพนักงานและสิทธิ์</h1>
          </div>
        </div>

        <nav className="stepNav">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <button
                key={step.id}
                className={`stepButton ${activeStep === step.id ? 'active' : ''}`}
                type="button"
                onClick={() => setActiveStep(step.id)}
              >
                <span className="stepNumber">{index + 1}</span>
                <Icon size={18} aria-hidden="true" />
                <span>
                  <strong>{step.title}</strong>
                  <small>{step.table}</small>
                </span>
              </button>
            )
          })}
        </nav>

        <div className="tableMap">
          <div className="sectionTitle">
            <Database size={18} aria-hidden="true" />
            ตารางที่ใช้
          </div>
          <dl>
            <div>
              <dt>OFFICER</dt>
              <dd>ข้อมูลพนักงาน</dd>
            </div>
            <div>
              <dt>PASSWRD</dt>
              <dd>User login และ flag สิทธิ์</dd>
            </div>
            <div>
              <dt>MENUTRN</dt>
              <dd>สิทธิ์เมนูต่อ UserID</dd>
            </div>
          </dl>
        </div>
      </aside>

      <main className="mainArea">
        <header className="topBar">
          <div>
            <p className="eyebrow">Mock UI จาก SQL Profiler trace</p>
            <h2>{steps.find((step) => step.id === activeStep)?.title}</h2>
          </div>
          <div className="topControls">
            <label className="databaseSelect">
              <span>ฐานข้อมูล</span>
              <select
                value={database}
                disabled={isLoading}
                onChange={(event) => setDatabase(event.target.value)}
              >
                {databaseOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <div className={`toast ${isConnected ? 'connected' : 'offline'}`} role="status">
              <BadgeCheck size={18} aria-hidden="true" />
              {isLoading ? 'กำลังเชื่อมต่อฐานข้อมูล...' : toast}
            </div>
          </div>
        </header>

        <section className="summaryGrid" aria-label="สรุปข้อมูล">
          {tableSummary.map((item) => (
            <div className="summaryItem" key={item.table}>
              <span>{item.table}</span>
              <strong>{item.value}</strong>
              <small>{item.label}</small>
            </div>
          ))}
        </section>

        {renderActiveStep()}
      </main>
    </div>
  )
}

function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

function FormActions({ onSave, onReset, onDelete }) {
  return (
    <div className="actions">
      <button className="primaryButton" type="button" onClick={onSave}>
        <Save size={18} aria-hidden="true" />
        บันทึก
      </button>
      <button className="secondaryButton" type="button" onClick={onReset}>
        <RotateCcw size={18} aria-hidden="true" />
        ยกเลิก
      </button>
      {onDelete && (
        <button className="dangerButton" type="button" onClick={onDelete}>
          <Trash2 size={18} aria-hidden="true" />
          ลบ
        </button>
      )}
    </div>
  )
}

function EmployeeSetup({
  departments,
  locations,
  officers,
  form,
  setForm,
  onSave,
  onSelect,
  onDelete,
  onReset,
}) {
  return (
    <section className="workGrid">
      <div className="panel formPanel">
        <div className="panelHeader">
          <div>
            <p className="eyebrow">ตารางหลัก: OFFICER</p>
            <h3>Setup รหัสพนักงาน</h3>
          </div>
          <Users size={22} aria-hidden="true" />
        </div>

        <div className="formGrid">
          <Field label="รหัสพนักงาน">
            <input
              value={form.code}
              onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })}
              placeholder="เช่น NORN777"
            />
          </Field>
          <Field label="ชื่อพนักงาน">
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="ชื่อ-นามสกุล"
            />
          </Field>
          <Field label="รหัสแผนก">
            <select
              value={form.depCode}
              onChange={(event) => setForm({ ...form, depCode: event.target.value })}
            >
              {departments.map((department) => (
                <option key={department.code} value={department.code}>
                  {department.code} - {department.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="ประจำสาขา">
            <select
              value={form.locat}
              onChange={(event) => setForm({ ...form, locat: event.target.value })}
            >
              {locations.map((location) => (
                <option key={location.code} value={location.code}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="รหัสหัวหน้างาน">
            <select
              value={form.superv}
              onChange={(event) => setForm({ ...form, superv: event.target.value })}
            >
              <option value="">ไม่มีหัวหน้างาน</option>
              {officers.map((officer) => (
                <option key={officer.code} value={officer.code}>
                  {officer.code} - {officer.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="STAR ID">
            <input
              value={form.starId}
              onChange={(event) => setForm({ ...form, starId: event.target.value })}
              placeholder="รหัสจากระบบภายนอก"
            />
          </Field>
        </div>

        <fieldset className="choiceGroup">
          <legend>กลุ่มพนักงาน</legend>
          {[
            ['GN', 'พนักงานทั่วไป'],
            ['SA', 'S.A'],
            ['TC', 'ช่าง'],
            ['SL', 'เซลล์'],
            ['AL', 'เห็นทุกสาขา'],
          ].map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="offType"
                value={value}
                checked={form.offType === value}
                onChange={(event) => setForm({ ...form, offType: event.target.value })}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        <label className="toggleLine">
          <input
            type="checkbox"
            checked={form.notActive}
            onChange={(event) => setForm({ ...form, notActive: event.target.checked })}
          />
          <span>หยุดใช้งานพนักงานนี้</span>
        </label>

        <FormActions onSave={onSave} onReset={onReset} onDelete={onDelete} />
      </div>

      <div className="panel tablePanel">
        <div className="panelHeader">
          <div>
            <p className="eyebrow">Lookup</p>
            <h3>รายชื่อ OFFICER</h3>
          </div>
          <Search size={22} aria-hidden="true" />
        </div>
        <DataTable
          searchable
          searchPlaceholder="ค้นหารหัสพนักงาน / ชื่อ / แผนก / สาขา"
          columns={['CODE', 'NAME', 'DEPCODE', 'LOCAT', 'OFFTYPE', 'SUPERV', 'STARID']}
          rows={officers.map((officer) => [
            officer.code,
            officer.name,
            officer.depCode,
            officer.locat,
            officer.offType,
            officer.superv || '-',
            officer.starId || '-',
          ])}
          onRowClick={(row) => onSelect(row[0])}
        />
      </div>
    </section>
  )
}

function PasswordSetup({
  departments,
  locations,
  officers,
  users,
  form,
  setForm,
  onLookupEmployee,
  onSave,
  onReset,
}) {
  function handleEmployeeCodeChange(value) {
    const normalized = value.toUpperCase()
    const officer = officers.find((item) => item.code === normalized)
    if (officer) {
      onLookupEmployee(officer.code)
      return
    }
    setForm({ ...form, employeeCode: normalized })
  }

  return (
    <section className="workGrid">
      <div className="panel formPanel">
        <div className="panelHeader">
          <div>
            <p className="eyebrow">ตารางหลัก: PASSWRD</p>
            <h3>Setup รหัสผ่านเข้าระบบ</h3>
          </div>
          <LockKeyhole size={22} aria-hidden="true" />
        </div>

        <div className="formGrid">
          <Field label="รหัสประจำตัว / UserID">
            <input
              value={form.userId}
              maxLength={8}
              onChange={(event) => setForm({ ...form, userId: event.target.value.toUpperCase() })}
              placeholder="ไม่เกิน 8 ตัว เช่น NO777/4"
            />
          </Field>
          <Field label="รหัสผ่าน">
            <input
              value={form.password}
              maxLength={8}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="รหัสผ่านเริ่มต้น"
            />
          </Field>
          <Field label="รหัสพนักงาน" hint="อ้างอิง OFFICER.CODE และบันทึกลง PASSWRD.CUSCOD">
            <div className="inputWithButton">
              <input
                value={form.employeeCode}
                maxLength={8}
                list="officer-code-options"
                onChange={(event) => handleEmployeeCodeChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') onLookupEmployee(form.employeeCode)
                }}
                placeholder="พิมพ์รหัส เช่น NN789"
              />
              <datalist id="officer-code-options">
                {officers.map((officer) => (
                  <option key={officer.code} value={officer.code} label={officer.name} />
                ))}
              </datalist>
              <button type="button" aria-label="ดึงข้อมูลพนักงาน" onClick={() => onLookupEmployee(form.employeeCode)}>
                <Search size={18} aria-hidden="true" />
              </button>
            </div>
          </Field>
          <Field label="ชื่อผู้ใช้งาน">
            <input
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
            />
          </Field>
          <Field label="ประจำสาขา">
            <select
              value={form.locat}
              onChange={(event) => setForm({ ...form, locat: event.target.value })}
            >
              {locations.map((location) => (
                <option key={location.code} value={location.code}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="ประจำแผนก">
            <select
              value={form.depCode}
              onChange={(event) => setForm({ ...form, depCode: event.target.value })}
            >
              {departments.map((department) => (
                <option key={department.code} value={department.code}>
                  {department.code} - {department.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="วันหมดอายุการใช้งาน">
            <input
              type="date"
              value={form.expDate}
              onChange={(event) => setForm({ ...form, expDate: event.target.value })}
            />
          </Field>
        </div>

        <fieldset className="choiceGroup">
          <legend>ระดับ Authorize</legend>
          {[
            ['1', 'Executive'],
            ['2', 'Manager/Asst.'],
            ['3', 'Staff/Officer'],
          ].map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="level"
                value={value}
                checked={form.level === value}
                onChange={(event) => setForm({ ...form, level: event.target.value })}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        <div className="checkboxGrid">
          {flagLabels.map(([key, label]) => (
            <label key={key} className="toggleLine">
              <input
                type="checkbox"
                checked={form.flags[key]}
                onChange={(event) =>
                  setForm({
                    ...form,
                    flags: { ...form.flags, [key]: event.target.checked },
                  })
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <FormActions onSave={onSave} onReset={onReset} />
      </div>

      <div className="panel tablePanel">
        <div className="panelHeader">
          <div>
            <p className="eyebrow">PASSWRD</p>
            <h3>User ที่มีในระบบ</h3>
          </div>
          <UserCog size={22} aria-hidden="true" />
        </div>
        <DataTable
          searchable
          searchPlaceholder="ค้นหา USERID / รหัสพนักงาน / ชื่อผู้ใช้งาน"
          columns={['USERID', 'CUSCOD', 'USERNAME', 'LOCAT', 'DEPCODE', 'LEVEL_1']}
          rows={users.map((user) => [
            user.userId,
            user.employeeCode,
            user.username,
            user.locat,
            user.depCode,
            user.level,
          ])}
          onRowClick={(row) => {
            const nextUser = users.find((user) => user.userId === row[0])
            if (nextUser) setForm(nextUser)
          }}
        />
      </div>
    </section>
  )
}

function RightsSetup({
  users,
  rightsUserId,
  setRightsUserId,
  selectedUser,
  rights,
  enabledRightsCount,
  onToggleRight,
  onCopyDepartment,
  onAddMissing,
}) {
  return (
    <section className="rightsLayout">
      <div className="panel">
        <div className="panelHeader">
          <div>
            <p className="eyebrow">ตารางหลัก: MENUTRN</p>
            <h3>ตรวจสอบและปรับปรุง Userid</h3>
          </div>
          <ClipboardList size={22} aria-hidden="true" />
        </div>

        <div className="toolbar">
          <Field label="Update เฉพาะ Userid">
            <select value={rightsUserId} onChange={(event) => setRightsUserId(event.target.value)}>
              {users.map((user) => (
                <option key={user.userId} value={user.userId}>
                  {user.userId} - {user.username}
                </option>
              ))}
            </select>
          </Field>
          <button className="secondaryButton" type="button" onClick={onCopyDepartment}>
            <Copy size={18} aria-hidden="true" />
            Copy จากแผนก
          </button>
          <button className="secondaryButton" type="button" onClick={onAddMissing}>
            <Plus size={18} aria-hidden="true" />
            เพิ่มเมนูที่ขาด
          </button>
        </div>

        {selectedUser && (
          <div className="userStrip">
            <span>PASSWRD.USERID: {selectedUser.userId}</span>
            <span>ชื่อ: {selectedUser.username}</span>
            <span>แผนก: {selectedUser.depCode}</span>
            <span>สาขา: {selectedUser.locat}</span>
            <span>สิทธิ์เปิด: {enabledRightsCount} / แถวทั้งหมด: {rights.length}</span>
          </div>
        )}

        <SearchableRightsTable rights={rights} onToggleRight={onToggleRight} />
      </div>

      <div className="mappingBand">
        <div>
          <Building2 size={20} aria-hidden="true" />
          <strong>ลำดับการทำงานจริง</strong>
        </div>
        <p>
          เลือก User จาก PASSWRD แล้วตรวจ MENUTRN ตาม USERID + SYSTEMCOD + MENUCODE
          ถ้าต้องเติมสิทธิ์จากแผนก ระบบจะอ้าง template จาก SETMNUTR/MENUMST แล้วเขียนกลับ MENUTRN
        </p>
      </div>
    </section>
  )
}

function SearchableRightsTable({ rights, onToggleRight }) {
  const [query, setQuery] = useState('')
  const filteredRights = filterRows(
    rights.map((right) => [
      right.system,
      right.code,
      right.desc,
      right.access,
      right.edit,
      right.insert,
      right.delete,
      right,
    ]),
    query,
  ).map((row) => row[7])

  return (
    <>
      <div className="tableSearch">
        <Search size={18} aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ค้นหารหัสระบบ / รหัสเมนู / ชื่อเมนู"
        />
      </div>
      <div className="rightsTableWrap">
          <table className="rightsTable">
            <thead>
              <tr>
                <th>รหัสระบบ</th>
                <th>รหัสเมนู</th>
                <th>ชื่อเมนู</th>
                <th>M_ACCESS</th>
                <th>M_EDIT</th>
                <th>M_INSERT</th>
                <th>M_DELETE</th>
              </tr>
            </thead>
            <tbody>
              {filteredRights.map((right) => (
                <tr key={`${right.system}-${right.code}`}>
                  <td>{right.system}</td>
                  <td>{right.code}</td>
                  <td>{right.desc}</td>
                  {['access', 'edit', 'insert', 'delete'].map((field) => (
                    <td key={field}>
                      <button
                        className={`checkCell ${right[field] ? 'checked' : ''}`}
                        type="button"
                        aria-label={`${right.code} ${field}`}
                        onClick={() => onToggleRight(right.code, field)}
                      >
                        {right[field] && <Check size={16} aria-hidden="true" />}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
    </>
  )
}

function filterRows(rows, query) {
  const keyword = query.trim().toLowerCase()
  if (!keyword) return rows
  return rows.filter((row) =>
    row.some((cell) => String(cell ?? '').toLowerCase().includes(keyword)),
  )
}

function DataTable({ columns, rows, onRowClick, searchable = false, searchPlaceholder = 'ค้นหาในตาราง' }) {
  const [query, setQuery] = useState('')
  const filteredRows = filterRows(rows, query)

  return (
    <>
      {searchable && (
        <div className="tableSearch">
          <Search size={18} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
          />
        </div>
      )}
      <div className="dataTableWrap">
        <table className="dataTable">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row) => (
              <tr key={row.join('-')} onClick={() => onRowClick?.(row)}>
                {row.map((cell, index) => (
                  <td key={`${cell}-${index}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default App
