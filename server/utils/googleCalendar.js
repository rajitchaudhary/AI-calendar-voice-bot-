import { google } from 'googleapis';
import { getOAuth2Client } from './auth.js';

export async function createCalendarEvent(eventDetails, userTokens) {
  try {
    const oauth2Client = getOAuth2Client();
    oauth2Client.setCredentials(userTokens);

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const startDateTime = new Date(`${eventDetails.date}T${eventDetails.time}:00`);
    const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000);

    const event = {
      summary: eventDetails.title,
      description: eventDetails.description || '',
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'America/New_York',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'America/New_York',
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
    });

    return {
      success: true,
      message: `Event "${eventDetails.title}" created successfully for ${eventDetails.date} at ${eventDetails.time}`,
      eventId: response.data.id,
      eventLink: response.data.htmlLink
    };
  } catch (error) {
    console.error('Calendar creation error:', error);
    throw new Error('Failed to create calendar event');
  }
}

export async function queryCalendarEvents(dateRange, userTokens) {
  try {
    const oauth2Client = getOAuth2Client();
    oauth2Client.setCredentials(userTokens);

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const timeMin = dateRange.startDate
      ? new Date(`${dateRange.startDate}T00:00:00`).toISOString()
      : new Date().toISOString();

    const timeMax = dateRange.endDate
      ? new Date(`${dateRange.endDate}T23:59:59`).toISOString()
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: timeMin,
      timeMax: timeMax,
      maxResults: 10,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = response.data.items;

    if (!events || events.length === 0) {
      return {
        success: true,
        message: 'No events found for the specified time range',
        events: []
      };
    }

    const eventsList = events.map(event => ({
      title: event.summary,
      start: event.start.dateTime || event.start.date,
      end: event.end.dateTime || event.end.date,
      description: event.description || ''
    }));

    const message = `You have ${events.length} event(s): ${eventsList.map(e => `${e.title} on ${new Date(e.start).toLocaleString()}`).join(', ')}`;

    return {
      success: true,
      message: message,
      events: eventsList
    };
  } catch (error) {
    console.error('Calendar query error:', error);
    throw new Error('Failed to query calendar events');
  }
}
