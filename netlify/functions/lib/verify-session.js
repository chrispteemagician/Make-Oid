'use strict';

/**
 * verify-session.js — sign and verify Patreon session tokens
 * FeelFamous Ecosystem — reference pattern
 *
 * Added 2026-07-28 after a real, live bug: an earlier -oid's patreon-auth
 * returned a plain unsigned {isPro, tier} object that the client stored and
 * sent back on later requests. Anyone could forge {tier:'founder'} in
 * devtools and bypass Patreon entirely on any endpoint that trusted it.
 * This template's patreon-auth.js signs its response with these helpers so
 * that mistake can't be copy-pasted forward into every fork.
 *
 * If you add an endpoint that gates a real feature on session.tier (a gift
 * generator, an admin panel, anything a Founder-only), call verifySession()
 * on it FIRST and reject if it fails — don't trust tier/isPro on their own.
 */

const crypto = require('crypto');

function getSecret() {
  const secret = process.env.SESSION_SIGNING_SECRET || process.env.PATREON_CLIENT_SECRET;
  if (!secret) throw new Error('SESSION_SIGNING_SECRET (or PATREON_CLIENT_SECRET as a fallback) must be set');
  return secret;
}

function canonical({ tier, email, expires }) {
  return `${tier || ''}|${email || ''}|${expires || ''}`;
}

function signSession({ tier, email, expires }) {
  const secret = getSecret();
  const sig = crypto.createHmac('sha256', secret).update(canonical({ tier, email, expires })).digest('hex');
  return { tier, email, expires, sig };
}

function verifySession(session) {
  if (!session || typeof session !== 'object') return { ok: false, error: 'Missing session' };
  const { tier, email, expires, sig } = session;
  if (!sig) return { ok: false, error: 'Session not signed' };
  if (expires && Date.now() > expires) return { ok: false, error: 'Session expired' };

  const secret = getSecret();
  const expected = crypto.createHmac('sha256', secret).update(canonical({ tier, email, expires })).digest('hex');
  const a = Buffer.from(sig, 'hex');
  const b = Buffer.from(expected, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: 'Invalid signature' };
  }
  return { ok: true };
}

module.exports = { signSession, verifySession };
