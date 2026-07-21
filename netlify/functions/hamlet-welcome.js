'use strict';

// CUSTOMIZE: this is a stub. Every live -oid uses this pattern to (a) write
// the new signup into a database (Supabase, typically) and (b) send a
// welcome email (Resend is the ecosystem's usual choice, but any works).
// Right now it does neither — it just validates input and echoes success,
// so `signup.html` has something to call without erroring. Wire in your
// database + email provider before relying on it.

const { sanitize } = require('./ipi-sanitize');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { name, email } = JSON.parse(event.body || '{}');
    if (!name || !email) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing name or email' }) };
    }

    const { clean: cleanName, highRisk } = sanitize(name, 'name');
    if (highRisk) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid input' }) };
    }

    // TODO: write { name: cleanName, email } to your database here.
    // TODO: send a welcome email here (Resend, Postmark, whatever you use).

    console.log('New hamlet signup (not persisted — wire up a database):', cleanName, email);

    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  } catch (error) {
    console.error('Function Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Internal server error' }) };
  }
};
