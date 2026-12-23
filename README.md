# DERMAQ – Dermatology Question Bank

A free starter prototype for a PassMedicine-style question bank aimed at Sri Lankan postgraduate dermatology selection examination candidates.

## Run locally
1. Download and extract this folder.
2. Open `index.html` in a modern browser.
3. The prototype uses browser local storage for demo progress.

## Publish using GitHub Pages
1. Create a GitHub repository named `dermaq-question-bank`.
2. Upload all files and folders from this project to the repository root.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for the Pages deployment and open the URL shown in Settings → Pages.

## Files
- `index.html` – page structure and navigation
- `styles.css` – responsive design
- `questions.js` – demo question content
- `app.js` – question engine, mock exam and browser progress

## Important limitations of this prototype
- No user registration or shared database yet.
- Progress is stored only in the current browser on the current device.
- Demo answers are included in front-end JavaScript and are not secure for a live examination system.
- Mock examination currently uses the first 10 sample questions.
- The included questions are illustrative demo content, not official examination questions. Have all medical questions reviewed and referenced before public release.

## Next development stage
Connect Supabase authentication and PostgreSQL. Store answer keys securely and use server-side submission/marking so users cannot inspect the answer key before answering. Add role-based administrator access, question import, image storage, audit history, and database row-level security.
