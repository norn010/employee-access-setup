import { getPool, sql } from './db.js'

const charTrueValues = new Set(['Y', 'T', '1', 'TRUE'])

function dbBool(value) {
  return charTrueValues.has(String(value ?? '').trim().toUpperCase())
}

function boolChar(value) {
  return value ? 'Y' : 'N'
}

export function numericBool(value) {
  return value ? 1 : 0
}

export function readLAccess(value) {
  return Boolean(value)
}

function writeLAccess(value) {
  return value ? new Date() : null
}

function assertMaxLength(label, value, maxLength) {
  if (String(value || '').length > maxLength) {
    const error = new Error(`${label} ต้องไม่เกิน ${maxLength} ตัวอักษร`)
    error.statusCode = 400
    throw error
  }
}

function menuBool(value) {
  return value ? 'T' : 'F'
}

function officerRow(row) {
  return {
    code: row.CODE?.trim() || '',
    name: row.NAME?.trim() || '',
    depCode: row.DEPCODE?.trim() || '',
    memo1: row.MEMO1?.trim() || '',
    system: row.SYSTEM?.trim() || '',
    locat: row.LOCAT?.trim() || '',
    offType: row.OFFTYPE?.trim() || '',
    superv: row.SUPERV?.trim() || '',
    notActive: dbBool(row.NOT_ACTIVE),
    starId: row.STARID?.trim() || '',
  }
}

function userRow(row) {
  return {
    userId: row.USERID?.trim() || '',
    password: row.PASSWD?.trim() || '',
    employeeCode: row.CUSCOD?.trim() || '',
    username: row.USERNAME?.trim() || '',
    locat: row.LOCAT?.trim() || '',
    depCode: row.DEPCODE?.trim() || row.DEPRT?.trim() || '',
    level: row.LEVEL_1?.trim() || '3',
    expDate: row.EXPDATE ? new Date(row.EXPDATE).toISOString().slice(0, 10) : '',
    flags: {
      srhActv: dbBool(row.SRHACTV),
      seeCost: dbBool(row.SEECOST),
      editDisc: dbBool(row.EDITDISC),
      editPric: dbBool(row.EDITPRIC),
      editJob: dbBool(row.EDITJOB),
      authDis: Number(row.AUTHDIS || 0) > 0,
      laccess: readLAccess(row.LACCESS),
      lk: dbBool(row.LK),
      act: dbBool(row.ACT),
      seeComitn: dbBool(row.SEE_COMITN),
      editCred: dbBool(row.EDITCRED),
    },
  }
}

function rightRow(row) {
  return {
    userId: row.USERID?.trim() || '',
    system: row.SYSTEMCOD?.trim() || '',
    code: row.MENUCODE?.trim() || '',
    desc: row.MENUDESC?.trim() || '',
    access: dbBool(row.M_ACCESS),
    edit: dbBool(row.M_EDIT),
    insert: dbBool(row.M_INSERT),
    delete: dbBool(row.M_DELETE),
    order: row.MORDER?.trim() || '',
  }
}

export async function getBootstrap(database) {
  const [departments, locations, officers, users] = await Promise.all([
    listDepartments(database),
    listLocations(database),
    listOfficers(database),
    listUsers(database),
  ])
  return { departments, locations, officers, users }
}

export async function listDepartments(database) {
  const pool = await getPool(database)
  const result = await pool.request().query(`
    SELECT DEPCODE, DEPNAME, SERVICE
    FROM DEPMAST
    ORDER BY DEPCODE
  `)
  return result.recordset.map((row) => ({
    code: row.DEPCODE?.trim() || '',
    name: row.DEPNAME?.trim() || '',
    service: row.SERVICE?.trim() || '',
  }))
}

export async function listLocations(database) {
  const pool = await getPool(database)
  const result = await pool.request().query(`
    SELECT LOCATCD, LOCATNM, SHORTL
    FROM INVLOCAT
    ORDER BY LOCATCD
  `)
  return result.recordset.map((row) => ({
    code: row.LOCATCD?.trim() || '',
    name: row.LOCATNM?.trim() || '',
    short: row.SHORTL?.trim() || '',
  }))
}

export async function listOfficers(database) {
  const pool = await getPool(database)
  const result = await pool.request().query(`
    SELECT TOP (500)
      CODE, NAME, DEPCODE, MEMO1, SYSTEM, PICT, LOCAT, OFFTYPE, SUPERV, NOT_ACTIVE, STARID
    FROM OFFICER
    ORDER BY CODE
  `)
  return result.recordset.map(officerRow)
}

export async function saveOfficer(database, officer) {
  const pool = await getPool(database)
  await pool.request()
    .input('code', sql.VarChar(8), officer.code)
    .input('name', sql.VarChar(50), officer.name)
    .input('depCode', sql.VarChar(2), officer.depCode || '')
    .input('locat', sql.VarChar(5), officer.locat || '')
    .input('offType', sql.VarChar(2), officer.offType || '')
    .input('superv', sql.VarChar(8), officer.superv || '')
    .input('starId', sql.VarChar(30), officer.starId || '')
    .input('notActive', sql.VarChar(1), boolChar(officer.notActive))
    .query(`
      IF EXISTS (SELECT 1 FROM OFFICER WHERE CODE = @code)
      BEGIN
        UPDATE OFFICER
        SET NAME = @name,
            DEPCODE = @depCode,
            LOCAT = @locat,
            OFFTYPE = @offType,
            SUPERV = @superv,
            STARID = @starId,
            NOT_ACTIVE = @notActive
        WHERE CODE = @code
      END
      ELSE
      BEGIN
        INSERT INTO OFFICER (CODE, NAME, DEPCODE, LOCAT, OFFTYPE, SUPERV, STARID, NOT_ACTIVE)
        VALUES (@code, @name, @depCode, @locat, @offType, @superv, @starId, @notActive)
      END
    `)
}

export async function deleteOfficer(database, code) {
  const pool = await getPool(database)
  await pool.request()
    .input('code', sql.VarChar(8), code)
    .query('DELETE FROM OFFICER WHERE CODE = @code')
}

export async function listUsers(database, search = '') {
  const pool = await getPool(database)
  const request = pool.request().input('search', sql.VarChar(30), `${search}%`)
  const result = await request.query(`
    SELECT TOP (500)
      USERID, PASSWD, CUSCOD, USERNAME, LOCAT, DEPRT, LEVEL_1, SYSTEMCOD, UPDATE1,
      UPDBY, SRHACTV, LOCKCONTNO, DEPCODE, EXPDATE, SEECOST, EDITDISC, EDITPRIC,
      AUTHDIS, TIME1, EDITJOB, LACCESS, LK, ACT, SEE_COMITN, EDITCRED
    FROM PASSWRD
    WHERE (@search = '%' OR USERID LIKE @search)
    ORDER BY USERID
  `)
  return result.recordset.map(userRow)
}

export async function saveUser(database, user) {
  assertMaxLength('USERID', user.userId, 8)
  assertMaxLength('PASSWD', user.password, 8)
  assertMaxLength('CUSCOD/รหัสพนักงาน', user.employeeCode, 8)
  assertMaxLength('USERNAME', user.username, 40)

  const pool = await getPool(database)
  const request = pool.request()
    .input('userId', sql.VarChar(8), user.userId)
    .input('password', sql.VarChar(8), user.password)
    .input('employeeCode', sql.VarChar(8), user.employeeCode)
    .input('username', sql.VarChar(40), user.username)
    .input('locat', sql.VarChar(5), user.locat || '')
    .input('level', sql.VarChar(1), user.level || '3')
    .input('depCode', sql.VarChar(2), user.depCode || '')
    .input('expDate', sql.DateTime, user.expDate || null)
    .input('srhActv', sql.VarChar(1), boolChar(user.flags?.srhActv))
    .input('seeCost', sql.VarChar(1), boolChar(user.flags?.seeCost))
    .input('editDisc', sql.VarChar(1), boolChar(user.flags?.editDisc))
    .input('editPric', sql.VarChar(1), boolChar(user.flags?.editPric))
    .input('editJob', sql.VarChar(1), boolChar(user.flags?.editJob))
    .input('authDis', sql.Decimal(6, 2), numericBool(user.flags?.authDis))
    .input('laccess', sql.DateTime, writeLAccess(user.flags?.laccess))
    .input('lk', sql.VarChar(1), boolChar(user.flags?.lk))
    .input('act', sql.VarChar(1), boolChar(user.flags?.act))
    .input('seeComitn', sql.VarChar(1), boolChar(user.flags?.seeComitn))
    .input('editCred', sql.VarChar(1), boolChar(user.flags?.editCred))

  await request.query(`
    IF EXISTS (SELECT 1 FROM PASSWRD WHERE USERID = @userId)
    BEGIN
      UPDATE PASSWRD
      SET PASSWD = @password,
          CUSCOD = @employeeCode,
          USERNAME = @username,
          LOCAT = @locat,
          LEVEL_1 = @level,
          SRHACTV = @srhActv,
          DEPCODE = @depCode,
          EXPDATE = @expDate,
          SEECOST = @seeCost,
          EDITDISC = @editDisc,
          EDITPRIC = @editPric,
          AUTHDIS = @authDis,
          EDITJOB = @editJob,
          LACCESS = @laccess,
          LK = @lk,
          ACT = @act,
          SEE_COMITN = @seeComitn,
          EDITCRED = @editCred
      WHERE USERID = @userId
    END
    ELSE
    BEGIN
      INSERT INTO PASSWRD
        (USERID, PASSWD, CUSCOD, USERNAME, LOCAT, LEVEL_1, SRHACTV, DEPCODE,
         EXPDATE, SEECOST, EDITDISC, EDITPRIC, AUTHDIS, EDITJOB, LACCESS, LK,
         ACT, SEE_COMITN, EDITCRED)
      VALUES
        (@userId, @password, @employeeCode, @username, @locat, @level, @srhActv, @depCode,
         @expDate, @seeCost, @editDisc, @editPric, @authDis, @editJob, @laccess, @lk,
         @act, @seeComitn, @editCred)
    END
  `)
}

export async function listRights(database, userId) {
  if (!userId) return []
  const pool = await getPool(database)
  const result = await pool.request()
    .input('userId', sql.VarChar(8), userId)
    .query(`
      SELECT USERID, SYSTEMCOD, MENUCODE, MENUDESC, M_ACCESS, M_EDIT, M_INSERT, M_DELETE, MORDER
      FROM MENUTRN
      WHERE USERID = @userId
      ORDER BY MORDER, SYSTEMCOD, MENUCODE
    `)
  return result.recordset.map(rightRow)
}

export async function copyRightsFromDepartment(database, userId, depCode) {
  const pool = await getPool(database)
  await pool.request()
    .input('userId', sql.VarChar(8), userId)
    .input('depCode', sql.VarChar(2), depCode)
    .query(`
      DELETE FROM MENUTRN WHERE USERID = @userId;

      INSERT INTO MENUTRN (USERID, SYSTEMCOD, MENUCODE, MENUDESC, M_ACCESS, M_EDIT, M_DELETE, M_INSERT)
      SELECT @userId, SYSTEMCOD, MENUCODE, MENUDESC, M_ACCESS, M_EDIT, M_DELETE, M_INSERT
      FROM SETMNUTR
      WHERE DEPCOD = @depCode;
    `)
}

export async function addMissingRight(database, userId) {
  const pool = await getPool(database)
  await pool.request()
    .input('userId', sql.VarChar(8), userId)
    .query(`
      INSERT INTO MENUTRN (USERID, SYSTEMCOD, MENUCODE, MENUDESC, M_ACCESS, M_EDIT, M_DELETE, M_INSERT)
      SELECT TOP (1) @userId, M.SYSTEMCOD, M.MENUCODE, M.MENUDESC, 'F', 'F', 'F', 'F'
      FROM MENUMST M
      WHERE NOT EXISTS (
        SELECT 1
        FROM MENUTRN T
        WHERE T.USERID = @userId
          AND T.SYSTEMCOD = M.SYSTEMCOD
          AND T.MENUCODE = M.MENUCODE
      )
      ORDER BY M.SYSTEMCOD, M.MENUCODE;
    `)
}

export async function updateRight(database, userId, systemCode, menuCode, patch) {
  const allowed = {
    access: 'M_ACCESS',
    edit: 'M_EDIT',
    insert: 'M_INSERT',
    delete: 'M_DELETE',
  }
  const entries = Object.entries(patch).filter(([key]) => allowed[key])
  if (entries.length === 0) return

  const setSql = entries.map(([key]) => `${allowed[key]} = @${key}`).join(', ')
  const request = (await getPool(database)).request()
    .input('userId', sql.VarChar(8), userId)
    .input('systemCode', sql.VarChar(5), systemCode)
    .input('menuCode', sql.VarChar(15), menuCode)

  entries.forEach(([key, value]) => request.input(key, sql.VarChar(1), menuBool(value)))

  await request.query(`
    UPDATE MENUTRN
    SET ${setSql}
    WHERE USERID = @userId
      AND SYSTEMCOD = @systemCode
      AND MENUCODE = @menuCode
  `)
}
