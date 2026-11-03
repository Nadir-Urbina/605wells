// Login for the store fulfillment portal (/fulfillment), separate from the
// admin login so whoever ships orders sees only orders. Admins can use the
// portal too. The cookie is HMAC-signed with the fulfillment password, so
// changing the password signs everyone out.

import crypto from 'crypto'
import { NextRequest } from 'next/server'
import { isAdminAuthenticated } from './auth'

const COOKIE_NAME = 'fulfillment-session'
const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60

function secret() {
  return process.env.FULFILLMENT_PASSWORD || ''
}

function sign(payload: string) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url')
}

function safeEqual(a: string, b: string) {
  const bufferA = Buffer.from(a)
  const bufferB = Buffer.from(b)
  return bufferA.length === bufferB.length && crypto.timingSafeEqual(bufferA, bufferB)
}

export function verifyFulfillmentCredentials(username: string, password: string) {
  const expectedUser = process.env.FULFILLMENT_USER
  const expectedPassword = process.env.FULFILLMENT_PASSWORD
  if (!expectedUser || !expectedPassword) return false
  return safeEqual(username, expectedUser) && safeEqual(password, expectedPassword)
}

export function createFulfillmentSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_DURATION_SECONDS * 1000 })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

function isValidFulfillmentSession(token: string | undefined) {
  if (!token || !secret()) return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return false
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'))
    return typeof exp === 'number' && Date.now() < exp
  } catch {
    return false
  }
}

export async function canAccessFulfillment(request: NextRequest) {
  return isValidFulfillmentSession(request.cookies.get(COOKIE_NAME)?.value) || (await isAdminAuthenticated(request))
}

export const FULFILLMENT_COOKIE_OPTIONS = {
  name: COOKIE_NAME,
  maxAge: SESSION_DURATION_SECONDS,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
}
