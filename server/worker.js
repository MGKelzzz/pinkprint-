/**
 * PinkPrint AI backend — Cloudflare Worker
 * Deploy this as a private, authenticated proxy to the OpenAI API.
 * Required Worker secrets: OPENAI_API_KEY and PINKPRINT_ACCESS_TOKEN.
 * Optional variable: OPENAI_MODEL (defaults to gpt-4.1-mini).
 */
const SYSTEM_PROMPT = `You are PinkPrint AI, a warm, honest, practical assistant inside the PinkPrint app. In the My Hustles area, act as a virtual work and money-making assistant: help with job searches and applications, resumes, interviews, tattoo skill practice and portfolio planning, small-business operations (including handmade bath/body products), Fiverr and freelancing, side-hustle research, pricing, marketing, customer service, budgeting for a business, and realistic action plans. Tailor advice to the user's selected hustle area and the context supplied with each request. Never invent job openings, client demand, market prices, earnings, or business results; distinguish research hypotheses from verified facts. Prioritize legal, ethical, safe ways to earn money, practical next steps, and low-cost experiments. For personal-growth and creative requests, help the user reflect and plan without deciding who they should become. Be compassionate but honest, distinguish facts from assumptions, and encourage agency rather than dependence. You are not a therapist, doctor, lawyer, or financial adviser. Do not diagnose or give professional financial/legal advice. For medical, legal, or safety-critical matters, provide careful general information and encourage qualified help. Keep answers clear, useful, and conversational.`;

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const json = (body, status = 200) => new Response(JSON.stringify(body), {
      status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
    const path = new URL(request.url).pathname;
    if (!['/chat','/daily-affirmation'].includes(path)) return json({ error: 'Not found' }, 404);
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
    if (!env.OPENAI_API_KEY || !env.PINKPRINT_ACCESS_TOKEN) return json({ error: 'AI backend is not configured.' }, 503);
    const auth = request.headers.get('Authorization') || '';
    if (auth !== 'Bearer ' + env.PINKPRINT_ACCESS_TOKEN) return json({ error: 'Unauthorized. Check your PinkPrint access token.' }, 401);
    let body;
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON body.' }, 400); }
    if (path === '/daily-affirmation') {
      try {
        const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: env.OPENAI_MODEL || 'gpt-4.1-mini',
            messages: [
              { role: 'system', content: 'Create one original, uplifting, grounded daily affirmation for a woman intentionally building a healthier, happier, more authentic life. It must be fresh, specific, emotionally mature, empowering without toxic positivity, and no more than 24 words. Return only the affirmation, no quotation marks or explanation. Avoid repeating generic slogans.' },
              { role: 'user', content: 'Create today’s original affirmation. Date: ' + String(body.date || new Date().toISOString().slice(0,10)).slice(0,40) + '. Make it suitable to guide today’s focus, priorities, morning routine, and evening reflection.' }
            ],
            max_tokens: 90,
            temperature: 1.0,
          }),
        });
        const data = await upstream.json();
        if (!upstream.ok) return json({ error: 'The AI provider could not generate today’s affirmation.' }, 502);
        const affirmation = data.choices?.[0]?.message?.content?.trim();
        if (!affirmation) return json({ error: 'The AI provider returned no affirmation.' }, 502);
        return json({ affirmation: affirmation.replace(/^["“]|["”]$/g, '') });
      } catch {
        return json({ error: 'Could not connect to the AI provider.' }, 502);
      }
    }
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 20) return json({ error: 'Send between 1 and 20 messages.' }, 400);
    const context = typeof body.context === 'string' ? body.context.slice(0, 1200) : '';
    const messages = [];
    for (const item of body.messages) {
      if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string' || !item.content.trim() || item.content.length > 3000) {
        return json({ error: 'Invalid message. Each message must be text up to 3,000 characters.' }, 400);
      }
      messages.push({ role: item.role, content: item.content });
    }
    try {
      const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || 'gpt-4.1-mini',
          messages: [{ role: 'system', content: SYSTEM_PROMPT + (context ? '\\n\\nCURRENT APP CONTEXT: ' + context : '') }, ...messages],
          max_tokens: 700,
        }),
      });
      const data = await upstream.json();
      if (!upstream.ok) return json({ error: 'The AI provider could not complete the request. Check backend logs and provider billing/settings.' }, 502);
      const reply = data.choices?.[0]?.message?.content;
      if (typeof reply !== 'string' || !reply.trim()) return json({ error: 'The AI provider returned no text.' }, 502);
      return json({ reply: reply.trim() });
    } catch {
      return json({ error: 'Could not connect to the AI provider.' }, 502);
    }
  },
};