# Room & Hostel Finder on Windows

Open CMD in this folder and run both services with one command.

```cmd
node start-local.js
```

Open [Create an account](http://127.0.0.1:3000/register) or [Sign in](http://127.0.0.1:3000/login). Keep CMD open while using the site. Press Ctrl+C to stop it. This setup uses Node.js with built-in SQLite (tested with Node 26.13.1). If installing a fresh copy, run `npm ci` inside `frontend` first.

The `frontend` folder contains the Next.js site. Its account forms call the plain JavaScript API in `backend/server.js`. The launcher selects local auth. It stores accounts and sessions in `backend/data/accounts.sqlite`. The database is created on first start and persists across restarts.

The backend prints the request, HTTP status and result in CMD. Open [API health](http://127.0.0.1:4000/api/health) to see the JSON response and its CMD entry. To reset a local password, submit the account email on the forgot-password page and enter the one-time code printed in CMD. The code expires after ten minutes.

To run only the API, use `node backend/server.js` in the project folder. To use alternate ports with the combined launcher, set `BACKEND_PORT` and `FRONTEND_PORT` in CMD before starting it.

## VS Code port forwarding

1. In VS Code, open **Ports**, select **Forward a Port**, enter `3000`, and copy its **Forwarded Address**.
2. In a terminal at the project root, run `node start-local.js "YOUR_FORWARDED_ADDRESS"` with the full URL you copied. If the launcher is already running, stop it with Ctrl+C first. Use the new address when VS Code assigns a different URL.
3. Open the forwarded website. Add `/api/health` to that address to check the connection. A working link returns `"ok": true` from the backend and logs the request in the terminal.

Keep the terminal and port forwarding active while using the link. The browser uses the frontend port for pages, account forms and reviews. The frontend calls the Node API on port `4000` over loopback.

## Hostel directory routes

| URL | Destination |
| --- | --- |
| `/` | Home with city and hostel type links |
| `/properties` | Directory with city and category filters |
| `/properties/[slug]` | One hostel’s address, contact details, official source and directions |
| `/map` | Pakistan map with city markers and selectable hostels |
| `/compare` | Comparison of up to three selected hostels |

Click the search icon and enter a Pakistani city or town. The directory and map accept `city` and `category` query parameters. For example, open [hostels in Quetta](http://127.0.0.1:3000/properties?city=Quetta) or [girls hostels in Lahore](http://127.0.0.1:3000/properties?city=Lahore&category=girls-hostel). A map link can select a listing with `?hostel=slug`.

The Node API combines operator listings in `backend/hostels.json` with public city results from MyHostel.pk and the Pakistan OpenAlfa hostel directory. A city search returns up to 25 matches and caches results in the existing local SQLite database for 24 hours. New city lookups use the internet and require no API key. The API endpoint is [GET /api/hostels/search?city=Quetta](http://127.0.0.1:4000/api/hostels/search?city=Quetta).

Google Maps ratings show the score, review count, and a link to the matched place. The reviews section shows when the score was checked. To import or refresh ratings for a city in the local database, run `node backend/import-google-ratings.js Quetta`. Omit the city to check the saved directory. Changes appear on the next page load.
