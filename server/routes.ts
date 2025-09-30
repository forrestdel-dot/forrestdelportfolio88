import type { Express } from "express";
import { createServer, type Server } from "http";
import { GoogleCalendarService } from "./calendar";

export async function registerRoutes(app: Express): Promise<Server> {
  // Calendar API endpoint
  app.get('/api/calendar/events', async (req, res) => {
    try {
      // Only initialize calendar service if environment variables are present
      if (!process.env.GOOGLE_API_KEY || !process.env.CALENDAR_ID) {
        return res.json([]);
      }

      const calendarService = new GoogleCalendarService();
      const events = await calendarService.getUpcomingEvents(10);
      res.json(events);
    } catch (error) {
      console.error('Calendar API error:', error);
      res.status(500).json({ error: 'Failed to fetch calendar events' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
