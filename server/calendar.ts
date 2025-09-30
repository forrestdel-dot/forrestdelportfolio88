import { google } from 'googleapis';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location?: string;
  description?: string;
  url?: string;
}

export class GoogleCalendarService {
  private calendar;

  constructor() {
    if (!process.env.GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY environment variable is required');
    }

    this.calendar = google.calendar({ 
      version: 'v3', 
      auth: process.env.GOOGLE_API_KEY 
    });
  }

  async getUpcomingEvents(maxResults: number = 10): Promise<CalendarEvent[]> {
    try {
      const calendarId = process.env.CALENDAR_ID;
      if (!calendarId) {
        throw new Error('CALENDAR_ID environment variable is required');
      }

      const now = new Date();
      const response = await this.calendar.events.list({
        calendarId,
        timeMin: now.toISOString(),
        maxResults,
        singleEvents: true,
        orderBy: 'startTime',
      });

      const events = response.data.items || [];
      
      return events.map(event => {
        const start = event.start?.dateTime || event.start?.date;
        
        // For all-day events, just use the date
        if (!event.start?.dateTime) {
          const dateOnly = new Date(start!);
          return {
            id: event.id!,
            title: event.summary || 'Untitled Event',
            date: dateOnly.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }),
            time: 'All Day',
            location: event.location || undefined,
            description: event.description || undefined,
            url: event.htmlLink || undefined
          };
        }

        // For timed events, extract the local time from the datetime string
        // The format is like "2025-07-31T21:00:00-07:00" where 21:00 is the local time
        const timeMatch = start!.match(/T(\d{2}):(\d{2}):/);
        let displayTime = 'Time TBD';
        
        if (timeMatch) {
          const hour = parseInt(timeMatch[1]);
          const minute = parseInt(timeMatch[2]);
          
          // Convert 24-hour to 12-hour format
          const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
          const ampm = hour >= 12 ? 'PM' : 'AM';
          const minuteStr = minute.toString().padStart(2, '0');
          
          displayTime = `${hour12}:${minuteStr} ${ampm}`;
        }
        
        const eventDate = new Date(start!);
        
        return {
          id: event.id!,
          title: event.summary || 'Untitled Event',
          date: eventDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          time: displayTime,
          location: event.location || undefined,
          description: event.description || undefined,
          url: event.htmlLink || undefined
        };
      });
    } catch (error) {
      console.error('Error fetching calendar events:', error);
      throw new Error('Failed to fetch calendar events');
    }
  }
}