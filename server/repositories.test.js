import assert from 'node:assert/strict'
import test from 'node:test'
import { numericBool, readLAccess, saveUser } from './repositories.js'

test('numericBool converts checkbox state for PASSWRD.AUTHDIS decimal column', () => {
  assert.equal(numericBool(true), 1)
  assert.equal(numericBool(false), 0)
  assert.equal(numericBool(undefined), 0)
})

test('readLAccess treats populated datetime values as enabled access', () => {
  assert.equal(readLAccess(null), false)
  assert.equal(readLAccess(undefined), false)
  assert.equal(readLAccess(new Date('2026-05-20T09:00:00Z')), true)
})

test('saveUser rejects USERID values longer than PASSWRD.USERID varchar(8)', async () => {
  await assert.rejects(
    () => saveUser('OMODA', { userId: 'EN11515/1' }),
    /USERID ต้องไม่เกิน 8 ตัวอักษร/,
  )
})
