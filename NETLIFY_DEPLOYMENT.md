# Netlify Deployment Guide

## Quick Setup

1. **Connect to Netlify:**
   - Go to https://netlify.com
   - Connect your GitHub repository: `https://github.com/ASC41/FORREST`

2. **Build Settings:**
   - Build command: `vite build`
   - Publish directory: `dist/public`
   - Node version: 18

3. **Deploy:**
   - Click "Deploy site"
   - Your site will be live at `https://[random-name].netlify.app`

## What Changed for Netlify

✅ **Removed:** Backend Express server and Google Calendar API  
✅ **Added:** Static upcoming shows data (hardcoded)  
✅ **Added:** netlify.toml configuration  
✅ **Removed:** React Query dependencies  

## Adding Upcoming Shows

Edit `client/src/pages/home.tsx` around line 157:

```javascript
const upcomingShows: CalendarEvent[] = [
  {
    id: "1",
    title: "Live at The Venue",
    date: "2025-03-15", 
    time: "8:00 PM",
    location: "Nashville, TN",
    description: "Intimate acoustic performance"
  }
];
```

## Features That Still Work

✅ All videos with 30-second mobile loops  
✅ Album showcases with Spotify deep-links  
✅ Photo gallery with full-screen viewer  
✅ Mobile-optimized touch interactions  
✅ Direct EPK download  
✅ Enhanced mailto templates  
✅ Studio booking (Calendly modal)  

## Note

The project is now fully static and will work perfectly on Netlify!