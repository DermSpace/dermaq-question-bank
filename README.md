# DERMAQ Admin Dashboard – True/False format

## Install
Upload all files in this folder to the root of `dermspace/dermaq-question-bank`, replacing existing files. Preserve the Supabase URL and publishable key in `config.js`. Commit to `main`.

## Supabase setup
Run `SUPABASE-ADMIN-SETUP.sql` in Supabase SQL Editor. Confirm the designated administrator still has `profiles.role = 'admin'`.

## Question format
DERMAQ uses only True/False question groups. Each group has a lead-in and multiple independent statements. Every statement has its own True/False key and detailed explanation. Correct indices and per-statement explanations are stored in the protected `answer_keys` table, not in public question options.

## Scoring specification
For each statement: +1 for a correct response, -1 for an incorrect response, 0 if unanswered. Group score is the sum of statement marks. Example: 3 correct and 2 incorrect = 1 mark. The student-side marking/result UI is not yet implemented.

## CSV import
Use `dermaq-question-template.csv`.
Columns: subject, topic, question, statements, answers, explanations, difficulty, reference, image_url, status.
- `statements`: each statement separated by `|`
- `answers`: T or F for each statement, in matching order, separated by `|`
- `explanations`: one explanation per statement, same order, separated by `|`
- subject and topic names must already exist in Supabase.
Avoid using the pipe character within a statement or explanation.

## Limitations before launch
- The student question interface still needs conversion to live Supabase True/False question groups and per-statement explanations.
- Server-side marking and result storage must be implemented and tested before real exam use.
- Image URL accepts hosted HTTPS URLs; direct image uploads require a later Supabase Storage feature.
- Do not expose service-role keys in browser code.


## Direct image upload
1. In Supabase, open SQL Editor, create a new query, paste and run `SUPABASE-IMAGE-STORAGE-SETUP.sql`.
2. Upload all updated project files to the GitHub repository root, replacing the previous versions.
3. In the Admin Dashboard, choose an image in the new Attach an image field. Supported formats: JPG, PNG, WebP and GIF; maximum 8 MB.
4. The image is uploaded to the `question-images` Supabase Storage bucket and linked to the question. Public users can view images attached to published content; only admins can upload, replace or delete stored images.
