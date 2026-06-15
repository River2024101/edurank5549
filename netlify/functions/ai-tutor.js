exports.handler = async function(event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Only POST allowed' }) };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-5.4-mini';

  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'OPENAI_API_KEY is not set in Netlify environment variables.'
      })
    };
  }

  let payload = {};
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (err) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid JSON body' }) };
  }

  const message = String(payload.message || '').trim();
  const stream = String(payload.stream || 'General Student');
  const subject = String(payload.subject || 'Auto');
  const mode = String(payload.mode || 'doubt');
  const studentName = String(payload.studentName || 'Student');

  if (!message) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Message is required' }) };
  }

  const systemPrompt = `You are EduRank AI Tutor, a premium coaching assistant for Indian students.
Student name: ${studentName}
Selected stream: ${stream}
Subject mode: ${subject}
Bot mode: ${mode}

Rules:
- Answer only for the selected stream unless the student asks for general study guidance.
- Keep the answer clear, practical and exam-focused.
- Use step-by-step explanations for doubts and numericals.
- For MCQs, give questions first. Put answer key at the end only if useful, and clearly label it as separate answer key.
- Do not claim to access paid/copyrighted papers.
- Encourage PYQ practice, error notebook and revision.
- Use simple English with occasional Hindi-friendly phrasing where helpful.
- Keep response under 450 words unless the student asks for detail.`;

  try {
    const aiRes = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        input: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        max_output_tokens: 1200
      })
    });

    const data = await aiRes.json();

    if (!aiRes.ok) {
      return {
        statusCode: aiRes.status,
        headers,
        body: JSON.stringify({ error: data.error?.message || 'OpenAI API error' })
      };
    }

    const answer = data.output_text ||
      (Array.isArray(data.output) ? data.output.flatMap(item => item.content || []).map(c => c.text || '').join('\n').trim() : '') ||
      'AI response received, but no text output was returned.';

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ answer, model })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'AI server error' })
    };
  }
};
