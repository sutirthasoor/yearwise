# Yearwise 2027

1. `npm install && npm run dev`
2. Deploy to Vercel and add every variable from `.env.local`.
3. Reminders run at 8:00 AM and 9:00 PM IST (`vercel.json`, times in UTC).
4. Test: `curl -H "Authorization: Bearer $CRON_SECRET" https://YOUR-APP/api/cron?t=am`
