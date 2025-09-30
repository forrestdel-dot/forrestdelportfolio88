import { Handler } from '@netlify/functions';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location?: string;
  description?: string;
  url?: string;
}

export const handler: Handler = async (event, context) => {
  // Enable CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const apiKey = process.env.GOOGLE_API_KEY;
    const calendarId = process.env.CALENDAR_ID;

    if (!apiKey || !calendarId) {
      throw new Error('Missing Google Calendar configuration');
    }

    const now = new Date().toISOString();
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?key=${apiKey}&timeMin=${now}&maxResults=10&singleEvents=true&orderBy=startTime`;

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Google Calendar API error: ${response.status}`);
    }

    const data = await response.json();

    const events: CalendarEvent[] = data.items?.map((item: any) => {
      const start = item.start?.dateTime || item.start?.date;
      const startDate = new Date(start);
      
      return {
        id: item.id,
        title: item.summary || 'Untitled Event',
        date: startDate.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        time: item.start?.dateTime 
          ? startDate.toLocaleTimeString('en-US', { 
              hour: 'numeric', 
              minute: '2-digit',
              hour12: true 
            })
          : 'All Day',
        location: item.location,
        description: item.description,
        url: item.htmlLink
      };
    }) || [];

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(events),
    };
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        error: 'Failed to fetch shows',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
    };
  }
};
