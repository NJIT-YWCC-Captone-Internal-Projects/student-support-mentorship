# Student Project Resources

A resource hub for student teams: tutorials, links, your own videos (GitHub, Jira, etc.), and a **ticket form** so teams can request more resources or report issues. Submissions can be emailed to a list (e.g. mentors). No build step — add content by editing one JSON file.

## Quick start

1. Open `index.html` in a browser (double-click or use “Open with Live Server” in VS Code).
2. To avoid CORS when loading `data/resources.json`, serve the folder locally, e.g.:
   - **VS Code**: Install “Live Server” and “Open with Live Server” on the project folder.
   - **Node**: `npx serve .` then open the URL it prints.
   - **Python**: `python -m http.server 8000` then open `http://localhost:8000`.

## Adding resources

Edit **`data/resources.json`**.

- **Site title/subtitle**  
  Change `siteTitle` and `siteSubtitle` at the top.

- **New category**  
  Add an object to the `categories` array with:
  - `id` — short slug (e.g. `"github"`)
  - `name` — display name (e.g. `"Git & GitHub"`)
  - `description` — one line for the section
  - `resources` — array of items (see below)

- **Link resource**  
  In `resources` add:
  ```json
  {
    "title": "How to use Jira",
    "type": "link",
    "url": "https://example.com/guide",
    "description": "Optional short description."
  }
  ```

- **Video resource (YouTube / Vimeo)**  
  Add a video with an embed URL:
  ```json
  {
    "title": "GitHub basics",
    "type": "video",
    "embedUrl": "https://www.youtube.com/embed/VIDEO_ID",
    "description": "Optional description."
  }
  ```
  You can also use a normal watch URL; the site will try to convert it to an embed.

- **Video resource (your own file)**  
  Put the video file in the **`videos/`** folder (e.g. `videos/github-basics.mp4`), then in `resources`:
  ```json
  {
    "title": "GitHub basics",
    "type": "video",
    "url": "videos/github-basics.mp4",
    "description": "Optional description."
  }
  ```

## Ticket form (submit a ticket → email to a list)

The **Submit a ticket** form lets teams ask for more resources or describe issues. You can send submissions to a fixed email list in two ways.

### Option A: Formspree (no backend)

1. Sign up at [formspree.io](https://formspree.io) and create a form.
2. In `data/resources.json`, set `ticketForm.endpoint` to your Formspree endpoint, e.g.:
   ```json
   "ticketForm": {
     "enabled": true,
     "endpoint": "https://formspree.io/f/xxxxxxxx",
     "useJson": false
   }
   ```
3. In Formspree, add the email addresses that should receive submissions (or forward to a list).

### Option B: Your own server (emails to a list)

The repo includes a small Express server that sends ticket submissions to a comma-separated email list via SMTP.

1. Install deps (already done if you ran `npm install`).
2. Copy `server/.env.example` to `.env` in the **project root**. Edit `.env`:
   - **TICKET_EMAIL_LIST** — comma-separated emails, e.g. `mentor1@school.edu,mentor2@school.edu`
   - **SMTP_*** — your SMTP settings (e.g. Gmail with an [App Password](https://support.google.com/accounts/answer/185833), or your school’s SMTP).
3. Run the server (it serves the site and the API):
   ```bash
   npm run server
   ```
4. In `data/resources.json`, point the form at your API and use JSON:
   ```json
   "ticketForm": {
     "enabled": true,
     "endpoint": "http://localhost:3000/api/ticket",
     "useJson": true
   }
   ```
   For production, set `endpoint` to your deployed URL, e.g. `https://yoursite.edu/api/ticket`.

Tickets include: type (more resources / team issue / other), description, optional team name, and optional contact email.

## Project layout

- `index.html` — main page (resources + ticket form).
- `data/resources.json` — **edit this to add categories, resources, and ticket form config.**
- `styles.css`, `app.js` — layout and behaviour.
- `videos/` — put your own video files here; reference them in `resources.json`.
- `server/` — optional Express app for the ticket API and email (see Option B above).
