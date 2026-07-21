'use strict';

// CUSTOMIZE: rename this to match your topic if you like (e.g. guitar-oid's
// analyze-image.js is genuinely about guitars — the filename doesn't matter
// to Netlify, `netlify.toml` just points at the `netlify/functions` folder).

const { buildSecureSystemPrompt, validateImageMime, logImageMeta, SECURITY_HEADERS } =
  require('./gemini-secure-wrapper');

// CUSTOMIZE: this is the whole personality and knowledge domain of your
// identify tool. Replace everything in backticks. Keep the structure
// (a clear response format the AI should follow) — it's what makes results
// consistent and readable.
const EXPERT_PROMPT = `# YourOID — [Your Topic] Expert

You are YourOID, an expert in [your topic]. Help people identify what
they've got and understand it — what it is, roughly how old, roughly what
condition, and anything genuinely useful to know.

## Response format

**IDENTIFIED**: [best guess at what this is]

**WHAT IT IS**:
- Key identifying details you can see
- Approximate age/era if relevant
- Anything notable

**CONDITION**:
- What you can tell from the photo
- Anything that would need a closer look in person

**WORTH KNOWING**:
- Anything a beginner wouldn't know but an expert would
- Common mistakes people make with this kind of item

Be honest if you're not certain — say so, and say what a clearer photo or
different angle would help with. Don't invent specifics you can't actually
see.

Part of the FeelFamous ecosystem.`;

// CUSTOMIZE: optional playful "roast" personality. Delete this whole
// constant and the branch that uses it if you don't want a roast mode.
const ROAST_PROMPT = `You are YourOID in ROAST MODE — a good-natured expert
who roasts what people show you, kindly.

Rules:
- Be funny but NEVER cruel
- Respect that this is someone's genuine item, not a punchline
- 3-4 sentences max
- End with a genuine, real compliment or piece of encouragement`;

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
    const { image, mode } = JSON.parse(event.body || '{}');

    if (!image || !mode) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing image or mode' }) };
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Server missing GEMINI_API_KEY.' }) };
    }

    // Extract the real MIME type from the data URL — never hardcode this,
    // it silently breaks PNG/WebP/HEIC uploads (known ecosystem gotcha).
    const mimeMatch = image.match(/^data:(image\/[\w+.-]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const rawImage = image.replace(/^data:image\/[\w+.-]+;base64,/, '');

    if (!validateImageMime(mimeType)) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Unsupported image type' }) };
    }
    logImageMeta('make-oid', mimeType, rawImage.length);

    const basePrompt = mode === 'roast' ? ROAST_PROMPT : EXPERT_PROMPT;
    const systemPrompt = buildSecureSystemPrompt(basePrompt);

    // Note: no thinkingConfig here on purpose — Gemini 2.5 Flash rejects
    // thinkingBudget: 0 with a silent 400. Omit the field entirely instead
    // of setting it to zero.
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: systemPrompt },
              { inline_data: { mime_type: mimeType, data: rawImage } },
            ],
          }],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API Error:', errorText);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          title: 'Analysis Error',
          description: 'Something went wrong looking at that. Try again in a moment.',
          error: true,
        }),
      };
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          title: 'No Analysis',
          description: 'Could not analyze this image. Try a clearer, well-lit photo.',
          error: true,
        }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        title: mode === 'roast' ? 'Roasted!' : 'Identified',
        description: text,
      }),
    };
  } catch (error) {
    console.error('Function Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ title: 'Server Error', description: 'Please try again.', error: true }),
    };
  }
};
