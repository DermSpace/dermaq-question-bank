DERMAQ manual question editor update

This update changes the manual True/False question editor:
- Starts each new question group with FIVE statement rows.
- The “+ Add statement” button continues adding rows; there is no fixed two-statement limit in the editor.
- Adds one shared/common explanation field for the entire question group.
- Keeps the individual explanation field for each statement.
- Saves the common explanation alongside each statement's explanation in the existing answer_keys.explanation JSON field. No database schema change is required.
- When editing a question saved with this version, the common explanation is restored in the shared field.

INSTALLATION
1. In the GitHub repository root, upload BOTH index.html and admin.js from this ZIP, replacing the existing files.
2. Commit the changes.
3. Wait for GitHub Pages to deploy.
4. Open the website and hard-refresh with Ctrl+Shift+R.
5. Open Admin Dashboard. A new question should start with five statement rows and a common explanation field below them.

Do not upload any SQL file or change Supabase policies for this update.
