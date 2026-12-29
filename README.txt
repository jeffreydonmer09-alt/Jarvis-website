J.A.R.V.I.S Hybrid Website — starter project

WHAT WORKS
- Recreated JARVIS mobile interface and animated radar
- Live clock/date
- Battery status where browser supports it
- Weather from Open-Meteo using optional browser location permission
- Browser speech recognition where supported; spoken replies
- Local commands: time, date/day, help/commands, weather
- AI fallback through a private server endpoint, with web search enabled

IMPORTANT SETUP
1. This project needs a Node.js host that can run a server (not static-only hosting).
2. A parent/guardian should create and manage the AI provider account, API key, usage limits and billing.
3. Copy .env.example to .env and put the API key in .env on the SERVER only.
4. Never paste an API key into public website code, a browser, a screenshot, or this chat.
5. Install dependencies with: npm install
6. Start with: npm start
7. Open the server's HTTPS website URL on Android/iPhone.

The API key is never sent to the browser. API usage is billed separately from a ChatGPT subscription. Set a spending limit/usage alert with the adult managing the account.

LIMITATIONS
- AI replies require a configured OpenAI API key and internet access.
- Weather requires location permission; if denied, the rest of the site still works.
- Speech recognition support varies by browser/device.
- Folder/file actions and phone/device control are visual placeholders and are NOT connected.
- For public hosting, use HTTPS and configure host-level access/rate limits as appropriate.
