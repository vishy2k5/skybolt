<h1 align="center"><img src="docs/logo.svg" alt="Skybolt" width="220"></h1>

<p align="center">A self-hosted family wall calendar for a Raspberry Pi touchscreen. It syncs two-way with Google Calendar, shows the weather, and runs a Skylight-style chore board, all without any third-party app or cloud service seeing your data.</p>

![Week view of the calendar](docs/screenshots/calendar-week.png)

## Contents
- [Features](#features)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Google Calendar](#google-calendar)
- [Deploy on a Raspberry Pi](#deploy-on-a-raspberry-pi)
- [Updating a deployed Pi](#updating-a-deployed-pi)
- [Security and privacy](#security-and-privacy)
- [API](#api)
- [Development](#development)
- [Roadmap](#roadmap)
- [License](#license)

## Features
- **Calendar.** Day, week and month views. Add, edit and delete events by tapping. Repeating events (daily, weekly, monthly, yearly) and all-day events and birthdays are supported.
- **Two-way Google Calendar sync.** Uses your own Google Cloud project with incremental sync. Edits on the wall reach Google within seconds, and changes made on a phone show up within two minutes.
- **Chores.** A full-screen board with a column per person and a shared "Everyone" column, a progress ring per person, and a week strip to pick the day. Chores can be timed or all-day, can repeat daily or weekly, and are ticked off per day.
- **Shopping lists.** Two lists side by side: *Groceries* and *To order* (things to buy online). Type an item and tap Add, tap the circle when you've got it, tap the name to edit or move it to the other list. Under each add box are one-tap suggestions of things you've bought before, narrowed as you type, so a wall-screen keyboard is rarely needed. On Groceries, tapping Add with nothing typed opens a picker of ready-made items by aisle (vegetables, fruit, rice and grains, dals, meat and poultry, dairy and eggs, spices, pantry), each with its own icon: tap a few and they go straight on the list. You can also make items of your own with an icon you choose; they stay in the picker under *My items*. Adding something that is already on the list does not duplicate it, and checked items stay at the bottom until you tap Clear (an Undo bar appears for a few seconds). A cart button in the header shows how many things are left.
- **Family members.** Each person gets a color that carries through the calendar and the chore board.
- **Screensaver and photo frame.** After a few idle minutes the screen becomes a calm ambient dashboard: a big clock and, on cards that cross-fade, what's up next, chore progress per person, the week ahead and the forecast. If you add photos, it alternates with a full-screen slideshow that keeps the time and your next event in the corner. The background follows the time of day and dims at night. Tap anywhere to open today's calendar.
- **Weather.** Current conditions, hourly and 7-day forecast from [Open-Meteo](https://open-meteo.com/). No account or API key.
- **Built-in on-screen keyboard.** Designed for the wall touchscreen, so you can type without attaching a keyboard. Phones use their own keyboard.
- **Touch scrolling.** Drag any scrollable area with a finger and it follows and coasts. Chromium's own touch panning does not work in the Pi's Wayland kiosk, so the page handles it itself (`ui/js/touchscroll.js`).
- **Kiosk mode.** A systemd service and a full-screen Chromium kiosk that starts at boot and restarts nightly to keep memory low.
- **Lean.** Plain HTML, CSS and JavaScript with no framework and no build step. Python backend with SQLite and five dependencies.

## Screenshots
| Chores | On-screen keyboard |
| --- | --- |
| ![Chore board with a column per person](docs/screenshots/chores.png) | ![On-screen keyboard while adding a chore](docs/screenshots/on-screen-keyboard.png) |

| Screensaver: dashboard | Screensaver: photo frame (sample artwork) |
| --- | --- |
| ![Screensaver showing the clock, weather and up-next events](docs/screenshots/screensaver.png) | ![Screensaver photo with the time and next event in the corner](docs/screenshots/photo-frame.png) |

## How it works
```
 Google Calendar  <--sync-->  Backend (FastAPI + SQLite)  <--HTTP API-->  UI (HTML/CSS/JS)
                                      ^                                      |
                                      |                         Chromium kiosk on the Pi,
                               Open-Meteo (weather)             or a phone browser
```
- **Backend** runs as a background service, talks to Google and Open-Meteo, stores data in SQLite and serves a local HTTP API. It never draws the screen.
- **UI** is a static web page served by the backend. It only talks to the backend API, so either side can move to another device later.
- **Chores, shopping lists and members** live in SQLite on the device. They are not synced to Google.

```
backend/skybolt/   FastAPI app: events, chores, shopping, members, weather, Google sync
backend/tests/     pytest suite
ui/                index.html, style.css and ES modules under js/
deploy/            install.sh, update.sh, kiosk script and systemd units
```

## Quick start
Requires [uv](https://docs.astral.sh/uv/) (Python 3.11 or newer is installed for you).
```sh
./run.sh            # starts http://127.0.0.1:8000 (installs dependencies on first run)
./run.sh seed       # in another terminal: load demo data (once)
uv run pytest       # run the tests
```
Interactive API docs are at http://127.0.0.1:8000/docs. Screens can be opened directly: `/?view=month`, `/?open=weather`, `/?open=chores`, `/?open=shopping`, `/?open=settings`, `/?open=add`.

## Configuration
Settings come from environment variables or a `.env` file in the project root. Copy [.env.example](.env.example) to `.env` and change what you need. Everything is optional.

| Variable | Default | Purpose |
| --- | --- | --- |
| `SKYBOLT_HOST` | `127.0.0.1` | Address to listen on. See [Security and privacy](#security-and-privacy) before changing. |
| `SKYBOLT_PORT` | `8000` | Port to listen on. |
| `SKYBOLT_ALLOWED_HOSTS` | none | Extra host names Skybolt may be opened by, comma-separated. `localhost` and IP addresses always work. |
| `SKYBOLT_DB_PATH` | `data/skybolt.db` | SQLite database location. |
| `SKYBOLT_LAT`, `SKYBOLT_LON` | New York | Coordinates for the weather. |
| `SKYBOLT_LOCATION_NAME` | `Home` | Label shown with the weather. |
| `SKYBOLT_UNITS` | `imperial` | `imperial` or `metric`. Can also be switched in the weather panel. |
| `SKYBOLT_TIMEZONE` | system | IANA time zone, used for repeating Google events. |
| `SKYBOLT_GOOGLE_SYNC_SECONDS` | `120` | Seconds between background Google syncs; `0` disables it. |
| `SKYBOLT_SECRET_KEY` | generated | Key that encrypts the stored Google sign-in. Generated into `data/secret.key` if empty. |
| `SKYBOLT_GOOGLE_CREDENTIALS` | `credentials.json` | Optional OAuth client file, as an alternative to pasting it in Settings. |
| `SKYBOLT_PHOTOS_DIR` | `data/photos` | Folder of pictures for the screensaver slideshow. |
| `SKYBOLT_PHOTO_MAX` | `1600` | Longest side, in pixels, of the resized copies shown on screen. |

## Google Calendar
Skybolt uses your own Google Cloud project, so no other service sees your data.

1. Open Skybolt on the Pi at http://localhost:8000 and go to **Settings > Google Calendar**.
2. Follow the five steps shown there. Each has a direct link. You create a free Google Cloud project, enable the Calendar API, publish the app and create a **Desktop app** client.
3. Paste the Client ID and secret into the boxes and sign in.

Publish the app ("In production", not "Testing") in step 4, otherwise Google signs you out every seven days. Sign-in details are stored encrypted in `data/`.

## Deploy on a Raspberry Pi
**Developed on:** a Raspberry Pi 5 (4 GB) running Raspberry Pi OS (Debian 13 "Trixie") with the desktop (labwc), Chromium and [uv](https://docs.astral.sh/uv/), driving a 10.1" touchscreen. The UI is sized for 1024x600 and scales to 1280x800.

```sh
git clone https://github.com/vishy2k5/skybolt.git
cd skybolt
deploy/install.sh backend     # systemd service on 127.0.0.1:8000, starts at boot
deploy/install.sh kiosk-on    # full-screen browser now and at every desktop login
deploy/install.sh kiosk-off   # back to the normal desktop
deploy/install.sh uninstall   # remove the services (keeps data/)
```
- **Auto-login.** For a wall display, enable desktop auto-login: `sudo raspi-config nonint do_boot_behaviour B4`.
- **Nightly restart.** The kiosk browser restarts at 04:00 to keep memory use low.
- **Touch scrolling.** Built in, and active only on the Pi's own screen (page loaded from `127.0.0.1`); phones keep their native scrolling. Add `?ts=0` to the URL to turn it off.
- **Screensaver.** Starts after 5 idle minutes (change or turn it off, and choose what it shows, in **Settings > Screensaver**, which also has a Preview button). Like the keyboard it runs only on the Pi's own screen. URL options: `?ss=0` disables it, `?open=screensaver` shows it right away.
- **Leaving the kiosk.** The kiosk takes over the screen. Closing the browser only reloads it, so run `deploy/install.sh kiosk-off` to get the desktop back.
- **On-screen keyboard.** Built in (`ui/js/keyboard.js`); no system keyboard is needed. It appears on the Pi's own screen only, not on phones. Add `?kb=1` or `?kb=0` to the URL to force it on or off.
- **Logs.** `journalctl -u skybolt -f`.
- **After changing `.env`:** `sudo systemctl restart skybolt`.

## Photos in the screensaver
Skybolt shows pictures from a folder on the Pi. There is no upload page, so nothing about your photos is reachable from the network: you copy them yourself, over SSH on the same network or [Tailscale](https://tailscale.com/).

```sh
# from your computer (use your own user, Pi name and path)
rsync -av --exclude='.*' ~/Pictures/family/ <user>@<pi>:<path to skybolt>/data/photos/
```
- **Formats:** JPG, PNG and WebP, in the folder or any sub-folder. iPhone HEIC is not supported, so export or share them as JPEG (on a Mac: Photos > File > Export, format JPEG; on an iPhone: Settings > Camera > Formats > Most Compatible for new photos).
- **Nothing to prepare.** The Pi makes a screen-sized copy of each picture (longest side `SKYBOLT_PHOTO_MAX`), turns it upright using the phone's rotation flag, and strips all metadata, including location. Your originals are never changed. Copies are cached in `data/photo_cache` and tidied up when you delete the original. Hidden files (such as macOS `._` copies) and broken files are skipped.
- **New photos show up** within about a minute. In **Settings > Screensaver** choose **Dashboard + photos**, **Dashboard only** or **Photos only**, and how long each photo stays (8 to 30 seconds).
- **How it looks.** Landscape photos fill the screen with a very slow zoom; portrait photos are shown whole on the background. The pictures stay on the device, and `data/` is git-ignored, so they never reach your repository.

## Updating a deployed Pi
From another computer on the same network or [Tailscale](https://tailscale.com/), run the update script on the Pi over SSH:
```sh
ssh -t <user>@<pi> '<path to skybolt>/deploy/update.sh'
```
It pulls the latest code from GitHub, syncs dependencies, restarts the backend and reloads the kiosk. The `-t` is needed because the restart uses `sudo`. The script stops if the Pi has local commits that diverge from GitHub; fix that on the Pi first (`git pull --rebase`).

Chores, shopping items and members are stored in SQLite and migrated automatically on start-up when the schema changes.

## Security and privacy
- **No third-party services.** All data stays on your devices. There are no analytics, ads or tracking. The only outbound requests are to Google (Calendar API) and Open-Meteo (weather, which receives your configured coordinates). See [PRIVACY.md](PRIVACY.md).
- **The API has no authentication yet.** Anyone who can reach the port can read and edit the calendar and change the Google connection. The default `SKYBOLT_HOST=127.0.0.1` keeps it reachable only from the device itself. Do not expose it to your network or the internet until login is added. For remote administration, use SSH over Tailscale rather than opening a port.
- **Other websites are kept out.** Requests for an unknown host name, and writes coming from another website's page, are refused, so a page opened in a browser that can reach Skybolt can't use its API. This is not a login.
- **Google sign-in.** Stored encrypted in `data/` using a key kept on the same device (`data/secret.key` with `0600` permissions, or `SKYBOLT_SECRET_KEY`). This protects the token from casual copying, but anyone with full access to the Pi's files can still decrypt it. Disconnecting in Settings, or removing the app at https://myaccount.google.com/permissions, revokes access.
- **Secrets.** `.env`, `credentials.json`, `token.json`, `data/` and `*.db` are git-ignored. GitHub secret scanning and push protection are enabled on the repository.

## API
The UI uses this API, and so can your own scripts. Full interactive docs are at `/docs` on a running server.

| Area | Endpoints |
| --- | --- |
| Health | `GET /api/health` |
| Events | `GET /api/events?start=&end=`, `POST /api/events`, `GET`, `PUT`, `DELETE /api/events/{id}` |
| Chores | `GET /api/chores?start=&end=` (occurrences, repeats expanded), `GET /api/chores/open` (overdue and undated), `POST /api/chores`, `PUT`, `DELETE /api/chores/{id}`, `PATCH /api/chores/{id}` (mark a day done or not) |
| Shopping | `GET /api/shopping?list=` (`grocery` or `order`), `POST /api/shopping`, `PUT`, `DELETE /api/shopping/{id}`, `PATCH /api/shopping/{id}` (check or uncheck), `DELETE /api/shopping/done?list=` (clear checked; returns what it removed so it can be undone), `GET /api/shopping/suggestions` (names bought before, per list), `GET`, `POST /api/shopping/custom`, `DELETE /api/shopping/custom/{id}` (your own items for the Add picker, each with an icon name) |
| Members | `GET`, `POST /api/members`, `PUT`, `DELETE /api/members/{id}` |
| Weather | `GET /api/weather?units=` |
| Photos | `GET /api/photos` (list of picture ids), `GET /api/photos/{id}` (the resized JPEG) |
| Google | `GET /api/google/status`, `POST /api/google/client`, `GET /api/google/connect`, `POST /api/google/sync`, `PUT /api/google/calendars/{id}`, `POST /api/google/disconnect` |

A chore with no person belongs to everyone. A chore with no start time is all-day. Repeating chores keep one completion record per day.

## Development
```sh
uv run pytest                 # backend tests
./run.sh seed                 # demo data for the UI
```
- The backend uses FastAPI and SQLite with only five runtime dependencies (Pillow is used only to resize screensaver photos). The UI is plain ES modules with no build step, so edit a file in `ui/` and reload the page.
- The UI is served with `Cache-Control: no-cache`, so a deploy shows up on the next page load.
- Keep it lean: no video, no heavy animations and no large JavaScript bundles. The target budget is about 150 MB for the OS, 300-500 MB for the browser and 100-150 MB for the backend.

## Roadmap
Done: Google Calendar sync, calendar views, chores, shopping lists, weather, on-screen keyboard, touch scrolling, screensaver with photo slideshow, Raspberry Pi kiosk deployment.

Planned:
- Login for the phone-friendly add and edit page, then listening on the Tailscale address only.
- Google Tasks.
- Meal planner and recipes, feeding the grocery list.
- Uploading photos from a phone, once there is a login.
- A read-only MCP server so an AI assistant can read calendars, tasks and meals, with write tools added later.

## License
Source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE). Free to use, modify and share for personal, hobby, research and other noncommercial purposes. Commercial use is not permitted.
