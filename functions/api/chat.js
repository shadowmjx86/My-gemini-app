export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { history, password, model } = await request.json();

    if (!env.APP_PASSWORD || password !== env.APP_PASSWORD) {
      return new Response(JSON.stringify({ error: 'Incorrect password.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'GEMINI_API_KEY is missing in Cloudflare settings.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const ALLOWED_MODELS = ['gemini-2.5-flash', 'gemini-2.5-pro'];
    const selectedModel = ALLOWED_MODELS.includes(model) ? model : 'gemini-2.5-flash';

    const url = `https://googleapis.com{selectedModel}:generateContent?key=${env.GEMINI_API_KEY}`;

    const apiResponse = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: history }),
    });

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || 'Gemini API error.' }), {
        status: apiResponse.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message || 'Server error.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
if (!env.APP_PASSWORD) {
  return new Response(JSON.stringify({ error: 'APP_PASSWORD is NOT loaded in Cloudflare!' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
}
if (password.trim() !== env.APP_PASSWORD.trim()) {
  return new Response(JSON.stringify({ error: 'Password did not match.' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
}

