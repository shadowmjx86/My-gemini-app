import { GoogleGenAI } from '@google/genai';

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { history, password, model } = await request.json();

    // 1. Check password on the server
    if (!env.APP_PASSWORD || password !== env.APP_PASSWORD) {
      return new Response(JSON.stringify({ error: 'Incorrect password.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 2. Initialize Gemini with your Cloudflare secret
    const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    
    // Use valid Gemini models (fallback to gemini-2.5-flash)
    const ALLOWED_MODELS = ['gemini-2.5-flash', 'gemini-2.5-pro'];
    const selectedModel = ALLOWED_MODELS.includes(model) ? model : 'gemini-2.5-flash';

    // 3. Generate response
    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: history,
    });

    return new Response(JSON.stringify({ reply: response.text }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message || 'Failed to fetch AI response.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
