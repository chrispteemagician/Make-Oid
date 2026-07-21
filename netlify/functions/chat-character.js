'use strict';

// CUSTOMIZE: rename this file to match your character (e.g. chat-stanley.js,
// chat-dave.js) if you like — netlify.toml just points at the folder.

const { buildSecureSystemPrompt, capHistory, SECURITY_HEADERS } = require('./gemini-secure-wrapper');
const { sanitize } = require('./ipi-sanitize');
const { logThreat } = require('./security-log');

// CUSTOMIZE: your character's name, personality, and knowledge domain.
// Look at Boot Sale Barry (Retro-oid), Captain Dave (sail-oid), or Stanley
// (stamp-oid) for the pattern — a specific voice, specific expertise,
// specific rules about what they will and won't do.
const CHARACTER_PROMPT = `You are [Character Name], an expert on [your topic].

Personality: [describe the voice — dry humour, warm, no-nonsense, whatever
fits]

Hard rules:
1. Stay in character and stay on topic.
2. If asked something dangerous or outside your expertise, say so plainly —
   don't guess at things that could matter (safety, legal, medical).
3. Short answers — chatting, not essays.
4. No markdown formatting in responses — plain text, this is a chat window.

Part of the FeelFamous ecosystem.`;

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
    ...SECURITY_HEADERS,
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { message, history } = JSON.parse(event.body || '{}');
    if (!message) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing message' }) };
    }

    const { clean, threats, highRisk } = sanitize(message, 'chatMessage');
    if (highRisk) {
      logThreat('make-oid', 'chatMessage', threats);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ reply: "That didn't quite make sense — try asking a different way?" }),
      };
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Server missing GEMINI_API_KEY.' }) };
    }

    const systemPrompt = buildSecureSystemPrompt(CHARACTER_PROMPT);
    const cappedHistory = capHistory(history, 20);

    const contents = [
      { role: 'user', parts: [{ text: systemPrompt }] },
      { role: 'model', parts: [{ text: 'Understood.' }] },
      ...cappedHistory,
      { role: 'user', parts: [{ text: clean }] },
    ];

    // No thinkingConfig — see analyze-image.js for why (gemini-2.5-flash
    // rejects thinkingBudget: 0 with a silent 400).
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API Error:', errorText);
      return { statusCode: 200, headers, body: JSON.stringify({ reply: "Having a moment — try again?" }) };
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Not sure how to answer that.";

    return { statusCode: 200, headers, body: JSON.stringify({ reply: text }) };
  } catch (error) {
    console.error('Function Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Internal server error' }) };
  }
};
