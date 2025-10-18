import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function parseIntent(transcribedText) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are an AI assistant that extracts calendar event information from natural language.
Analyze the following text and extract the intent, event details, and time information.

Text: "${transcribedText}"

Respond ONLY with valid JSON in this exact format:
{
  "intent": "create_event" or "query_event",
  "title": "event title",
  "date": "YYYY-MM-DD format",
  "time": "HH:MM in 24-hour format",
  "description": "any additional details",
  "natural_reply": "a brief, friendly reply in 1 short sentence that sounds human"
}

Rules:
- If the user wants to create/schedule/add an event, set intent to "create_event"
- If the user wants to know what's on their calendar/upcoming events, set intent to "query_event"
- For relative dates like "tomorrow", "next Friday", calculate the actual date
- If no specific time is mentioned, use "09:00"
- Today's date is ${new Date().toISOString().split('T')[0]}
- If the user asks to "check" or "what's on" the calendar for a period (e.g., today/tomorrow), set intent to "query_event" and fill the date
- Keep the response as strict JSON. Do not include any extra commentary.
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsedIntent = JSON.parse(jsonMatch[0]);
    if (!parsedIntent || !parsedIntent.intent || parsedIntent.intent === 'unknown') {
      return fallbackParse(transcribedText);
    }
    return parsedIntent;
  } catch (error) {
    console.error('Intent parsing error:', error);
    return fallbackParse(transcribedText);
  }
}

function fallbackParse(text) {
  try {
    const t = (text || '').toLowerCase();
    const today = new Date();
    const toISO = (d) => d.toISOString().split('T')[0];

    // Detect query phrases
    const isQuery = /(what's on|whats on|what is on|check|show|view|see).*(calendar|schedule)|calendar for|schedule for/.test(t);

    // Detect create phrases
    const isCreate = /(create|schedule|add|set up|book|make)\s+(an?\s+)?(event|meeting|appointment)/.test(t);

    // Relative dates
    let date = '';
    if (/today/.test(t)) {
      date = toISO(today);
    } else if (/tomorrow/.test(t)) {
      const d = new Date(today);
      d.setDate(d.getDate() + 1);
      date = toISO(d);
    }

    // Default time if creating and no time mentioned
    let time = '';
    const timeMatch = t.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b/);
    if (timeMatch) {
      let hour = parseInt(timeMatch[1], 10);
      const minute = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
      const ampm = timeMatch[3];
      if (ampm === 'pm' && hour < 12) hour += 12;
      if (ampm === 'am' && hour === 12) hour = 0;
      time = `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;
    } else {
      time = '09:00';
    }

    if (isQuery || (!isCreate && /(calendar|schedule)/.test(t))) {
      const d = date || toISO(today);
      return { intent: 'query_event', title: '', date: d, time: '', description: '', natural_reply: `Let me check your calendar for ${d}.` };
    }

    if (isCreate) {
      // Title heuristic: after keywords
      let title = '';
      const titleMatch = t.match(/(?:create|schedule|add|set up|book|make)\s+(?:an?\s+)?(?:event|meeting|appointment)\s*(?:called|named|titled)?\s*(.*)/);
      if (titleMatch && titleMatch[1]) {
        title = titleMatch[1].trim();
      }
      const d = date || toISO(today);
      return { intent: 'create_event', title, date: d, time, description: '', natural_reply: `Okay, I'll schedule "${title || 'your event'}" on ${d} at ${time}.` };
    }

    // Fallback: treat as query for today
    const d = toISO(today);
    return { intent: 'query_event', title: '', date: d, time: '', description: '', natural_reply: `I'll check your calendar for ${d}.` };
  } catch {
    const d = new Date().toISOString().split('T')[0];
    return { intent: 'query_event', title: '', date: d, time: '', description: '', natural_reply: `I'll check your calendar for ${d}.` };
  }
}
