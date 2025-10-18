import { parseIntent } from '../utils/geminiIntentParser.js';
import { createCalendarEvent, queryCalendarEvents } from '../utils/googleCalendar.js';

export async function listUpcomingEvents(req, res) {
  try {
    const rawTokens = req.body.tokens ?? req.body.userTokens;
    const userTokens = typeof rawTokens === 'string' ? JSON.parse(rawTokens) : rawTokens || null;
    const startDate = req.body.startDate || new Date().toISOString().split('T')[0];
    const endDate = req.body.endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    if (!userTokens) {
      return res.status(401).json({ error: 'Not authenticated', needsAuth: true });
    }

    const dateRange = { startDate, endDate };
    const calendarData = await queryCalendarEvents(dateRange, userTokens);

    return res.json({ success: true, calendarData });
  } catch (error) {
    console.error('List events error:', error);
    return res.status(500).json({ error: 'Failed to fetch events' });
  }
}

export async function processVoiceCommand(req, res) {
  try {
    const rawTokens = req.body.tokens ?? req.body.userTokens;
    const userTokens = typeof rawTokens === 'string' ? JSON.parse(rawTokens) : rawTokens || null;
    const text = req.body.text;

    if (!userTokens) {
      return res.status(401).json({ error: 'Not authenticated', needsAuth: true });
    }

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        error: 'No text provided',
        text: '',
        responseText: 'Sorry, I could not understand what you said.'
      });
    }

    const intent = await parseIntent(text);

    let responseText = intent.natural_reply || '';
    let calendarData = null;

    if (intent.intent === 'create_event') {
      calendarData = await createCalendarEvent(intent, userTokens);
      responseText = `All set — I scheduled "${intent.title || 'your event'}" on ${intent.date} at ${intent.time}.`;
      // Fallback to API message if needed
      if (!intent.title && calendarData?.message) responseText = calendarData.message;
    } else if (intent.intent === 'query_event') {
      const dateRange = {
        startDate: intent.date || new Date().toISOString().split('T')[0],
        endDate: intent.date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };
      calendarData = await queryCalendarEvents(dateRange, userTokens);

      // Build a conversational summary for the date (or range start)
      const day = dateRange.startDate;
      const events = calendarData?.events || [];
      if (intent.date) {
        if (events.length === 0) {
          responseText = `You have no events on ${day}.`;
        } else {
          const items = events.slice(0, 5).map(e => {
            const d = new Date(e.start);
            const when = isNaN(d.getTime()) ? '' : d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
            return when ? `${when} ${e.title}` : `${e.title}`;
          });
          responseText = `Here are your events for ${day}: ${items.join('; ')}.`;
        }
      } else {
        // Range (upcoming week)
        if (events.length === 0) {
          responseText = 'You have no upcoming events in the next few days.';
        } else {
          const first = events[0];
          const fd = new Date(first.start);
          const fstr = isNaN(fd.getTime()) ? '' : fd.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
          responseText = `You have ${events.length} upcoming ${events.length === 1 ? 'event' : 'events'}. Next is "${first.title}" ${fstr ? `on ${fstr}` : ''}.`;
        }
      }
    } else {
      responseText = 'I\'m not sure what you want me to do. You can ask me to create an event or check your calendar.';
    }

    res.json({
      success: true,
      transcription: text,
      intent: intent,
      responseText: responseText,
      calendarData: calendarData
    });

  } catch (error) {
    console.error('Voice processing error:', error);

    res.status(500).json({
      error: error.message || 'Failed to process voice command',
      transcription: '',
      responseText: 'Sorry, something went wrong while processing your request.'
    });
  }
}
