# Hive-Notes 0.3.0

Hive's central app for notes and forms, on phones, tablets and PCs, with offline mode.
The first section is **Safety: Health & Safety Plan + Hazard Assessment**. It is built from the `Safety_Plan_19-09-30.xlsm` workbook.
Hazmat notes and Phase I ESA notes are shown as "coming later" tiles.

With `hivenotes-config.json` left blank, the app runs in **demo mode**. Demo mode uses made-up people, sends nothing and keeps data in the browser.

## What's in this folder

| File | What it is |
|---|---|
| `index.html` | The whole app |
| `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png` | Offline support and "Add to Home Screen" |
| `vendor/` | jsPDF 2.5.2 + jsPDF-AutoTable 3.8.2 (MIT) for the PDF, supabase-js 2.119.0 (MIT) for the server connection, so they work offline |
| `hivenotes-config.json` | Server settings (blank = demo mode) |
| `supabase/schema.sql` | Database tables, security rules and PDF storage (new setups) |
| `supabase/update-0.2.0.sql` | Run once if you set up 0.1.0: adds the private folder for SOP / SWP PDFs |
| `supabase/functions/hn-admin/index.ts` | Server function (one paste-in file): invite staff (email with a set-password link), resend, deactivate |
| `supabase/functions/hn-submit/index.ts` | Server function (one paste-in file): emails the submitted PDF to the PM, with a copy to the submitter |
| `logo.png` *(optional, add it yourself)* | If present, replaces the built-in hexagon mark in the app and on the PDF |

## Setup

**Follow the step-by-step guide "Hive-Notes – Supabase setup guide"** (https://claude.ai/artifact/BgcsDcLWyaHkD6pfUnsCZx). Below is the short version.

1. **Supabase project:** create a new project `hive-notes` (Canada Central if offered).
2. **Database:** SQL Editor → New query → paste all of `supabase/schema.sql` → Run.
3. **Auth settings:**
   - Authentication → Sign In / Providers → turn off "Allow new users to sign up".
   - Authentication → URL Configuration → set Site URL and a Redirect URL to the app address.
4. **Email (Resend):**
   - Verify hiveeng.ca in Resend and create an API key.
   - In Supabase, Authentication → Emails → SMTP Settings → enable custom SMTP with host `smtp.resend.com`, port 465, username `resend`, and the API key as the password. Supabase's built-in email only reaches members of your Supabase organization, so password resets need this.
5. **Server functions (no install needed):**
   - Edge Functions → Deploy a new function → Via Editor → paste `supabase/functions/hn-admin/index.ts` → name `hn-admin` → Deploy. Do the same for `hn-submit`.
   - On each function's Details tab, turn **off** "Verify JWT with legacy secret". The functions check sign-in themselves.
   - Edge Functions → Secrets: `APP_URL`, `RESEND_API_KEY`, `MAIL_FROM` (`Hive-Notes <hive-notes@hiveeng.ca>`), `TIME_ZONE` (`America/Halifax`).
   - Microsoft 365 instead of Resend: set `MS_TENANT_ID`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET` and `MS_SENDER` instead. This needs an Entra ID app registration with the Mail.Send application permission.
6. **Config:** fill `hivenotes-config.json`:
   - the Project URL;
   - the **publishable** key (`sb_publishable_…`, or the legacy anon key);
   - the app address.
   Never put the secret or service_role key there.
7. **GitHub Pages:** create the repository `hive-notes`, upload everything in this folder (`supabase/` is optional), then Settings → Pages → deploy from `main`, `/ (root)`.
8. **First admin:**
   - Authentication → Users → Add user (tick Auto Confirm).
   - Sign in to the app with that email and click "Make me the first admin".
   - The starting library, templates, SOP/SWP list and emergency numbers upload on that first sign-in.

### Phones and tablets
Open the app address in Safari (iPhone/iPad) or Chrome (Android), then **Share → Add to Home Screen**.
The first sign-in needs a connection. After that:
- the app opens and works with no signal;
- plans are kept on the device;
- a submitted plan waits in the outbox and sends itself when the connection is back. The top bar shows "Offline · 1 waiting".

## Updating to 0.6.0 (from 0.5.x) – General Notes
1. **Supabase → Edge Functions → hn-submit → Code:** paste the whole new `supabase/functions/hn-submit/index.ts` and **Deploy**. This adds the General Notes email; without it the PM's email would go out as a "Safety Plan".
2. **GitHub:** upload `index.html` and `sw.js`.
No database change.

**What's new – the General Notes section** (new tile on the home page):
- **1 · Report info:** the same header details as the Observation Report: Project #, project manager, date, time, location, Hive personnel, prime contractor, contractor on-site and ECCC weather.
- **2 · Notes:**
  - **Typed notes:** type straight into a large box. A blank line starts a new paragraph, and lines starting with "-" become bullets.
  - **Handwritten notes:** take a photo of each page, or drag in or choose scans (up to 40 pages).
  - Each picture gets its own page in the PDF, as large as it fits.
  - **⟲ Turn left / ⟳ Turn right** turns a picture. The preview shows exactly how it will sit on the page, and the app says how much of the page it fills (e.g. "Fills 62% of the page – turning it would fill 91%").
  - Each picture has an optional caption, and the pictures can be reordered.
  - You need typed notes, at least one picture, or both.
- **3 · Sign & send:** one signature only (the person submitting), with name and job title, then **Submit to PM**. Offline, the notes wait and send themselves later, like the other sections.
- **PDF:**
  - Page 1 has the Observation Report look: hexagon and swoosh background, Hive logo, **GENERAL NOTES** title and the header table.
  - Then **1.0 Field Notes** (typed notes) and **2.0 Prepared By** (statement, signature, name, title, Hive Engineering Limited).
  - The handwritten pages follow as **Attachment A**, one per page.
  - From page 2 on, the small Hive logo and the green page-number tab are at the bottom.
- **Admin → Report email lists** has a new **General notes** list for addresses that get a copy of every set of notes.
- **Copy to new notes** keeps the project details and clears the notes, pictures and signature.

## Updating to 0.5.2 (from 0.5.1) – Move by holding, other features
Upload `index.html` and `sw.js` to GitHub. No Supabase change.

**What's new – Floor plan:**
- **Hold 2 seconds** on a room or a feature: it lifts (shadow, short buzz on Android) and follows your finger. A room brings its doors, windows, features and sample markers with it. A ring under your finger shows the progress.
- **Keep holding to 4 seconds** on a room: the **whole connected drawing** (every room touching it, directly or through other rooms) is picked up and moves together. It stays selected afterwards, so you can drag it again; tap **Done** or empty space to let go. A separate building or shed is not included.
- Holding without moving changes nothing. A quick press-and-drag still pans the view. **↶ Undo** reverses a move.
- **⬚ Other…** in the wall menu adds a labelled feature against that wall. Quick picks: Fireplace, Electrical panel, Radiator, Boiler / furnace, Tank, Counter / sink, Stairs, Column, Vent / grille, Closet, or type your own label. **Opening (no door)** puts a doorless opening in the wall.
- A selected room also has **⬚ + Feature**, which puts a feature in the middle of the room.
- Tap a feature to change its label, width or depth, **⟲ Turn** it, drag it (it snaps flush to walls), resize it from the corner, or delete it.
- **PDF:** features are drawn as dashed boxes with their labels. A label too long for a small box is printed beside it. Doorless openings are drawn as wall ends.

## Updating to 0.5.1 (from 0.5.0) – Floor plan sketch
Upload `index.html` and `sw.js` to GitHub. No Supabase change.

**What's new – Floor plan (in HazMat surveys):**
- Survey page → **Floor plan** tile. Floors (+ Floor / Rename), **+ Room** (pick a survey room or name a new one, width × length in metres).
- **Tap any wall** → a small menu: **🚪 Door**, **🪟 Window**, or **＋ Room on this side** (the new room shares that wall and gets the wall's length; you give its depth).
- Tap a room to select it: drag to move (edges snap to neighbouring rooms), drag the blue corner to resize, or type Width / Length (typing a new size pushes the rooms beyond that wall along). **⟲ Swap** turns the room. The room is linked to a survey room.
- Tap a door or window to select it: drag it along the wall, change its width; doors have **Flip swing**.
- **Sample markers:** a selected room lists its samples – **Place**, then tap where it was taken. Markers can be dragged.
- **↶ Undo**, pinch or scroll to zoom, drag the background to pan, **Fit**.
- **PDF:** each floor is drawn to scale on its own page (walls, doors with swings, windows, room names and sizes, sample markers with their IDs, scale bar). Rooms with nothing recorded are now listed together on one sheet instead of one blank sheet each.

## Updating to 0.5.0 (from 0.4.x) – HazMat surveys
1. **Supabase → Edge Functions → hn-submit → Code:** paste the whole new `supabase/functions/hn-submit/index.ts` and **Deploy**.
2. **GitHub:** upload `index.html` and `sw.js`.
(Needs the 0.4.0 photo storage and the 0.4.2 SQL fix – run `update-0.4.0.sql` and `update-0.4.2.sql` first if you haven't.)

**What's new – the HazMat section (Regulated Materials / Designated Substances Survey):**
- Home → **HazMat** → **New survey**: building name, project #, date, PM, surveyor(s), site contact, type of assessment.
- Survey page: a **Building information** button and square buttons for **Asbestos, Paint, Lead – Bulk, Mercury – Bulk, PCBs, Ozone Depleting Substances, Other** (Ash & soot, Biological/mould, Chemicals, Other designated substances).
- On each substance page a **room picker** (+ Room / Rename) sits at the top – every entry is saved against that room. Tabs along the top jump between substances.
- **Sample IDs** fill in automatically: code + 2-digit year + number, e.g. A26-01 (asbestos), P26-01 (paint), LS26-01 (lead swab), PCB26-01, SA26-01 (soot & ash), M26-01 (mould). They can be changed.
- **Photos** on any entry (camera or gallery); they go in a photo log at the end of the PDF.
- **PDF:** one Regulated Materials Survey Data Sheet per room (only the tables with entries), then Building Information + Hydrocarbon storage, then the photo log. Submit emails it to the PM, copying you and the HazMat email list.

## Updating to 0.4.3 (from 0.4.1 / 0.4.2)
Upload `index.html` and `sw.js` to GitHub. No Supabase change. (Run `update-0.4.2.sql` first if you haven't.)

**What's new:** the real Hive Engineering logo (built into the app) at the top of every Safety Plan PDF page, and on the sign-in and set-password pages. A `logo.png` on the website is no longer needed (if one is there, it is still used instead).

## Updating to 0.4.2 – fix for "new row violates row-level security policy"
**Supabase → SQL Editor:** paste and run `supabase/update-0.4.2.sql`. Nothing to upload to GitHub. Safe to run more than once.

Reports sat at "Waiting to send" because Storage reads a file back while saving it, and the read rule only allowed that after the report was saved – but the app uploads the file first. People can now always read the files in their own folder. Waiting reports send themselves at the next sync (close and reopen the app).

## Updating to 0.4.1 (from 0.4.0)
Upload to GitHub: `index.html`, `sw.js` and `obs-template.docx`. No Supabase change.

**What's new:** Observation Report page 1 has its own blank footer (no page number, no logo bar), and the report text stops above the decorative swoosh on page 1 – anything that would reach it moves to page 2. Page numbers start showing from page 2.

## Updating to 0.4.0 (from 0.3.8) – Observation Reports
1. **Supabase → SQL Editor:** paste and run `supabase/update-0.4.0.sql` (adds the private **hn-photos** storage bucket and its rules). Safe to run more than once.
2. **Supabase → Edge Functions → hn-submit → Code:** paste the whole new `supabase/functions/hn-submit/index.ts` and **Deploy**.
3. **GitHub:** upload `index.html`, `sw.js`, **`obs-template.docx`** (next to index.html) and **`vendor/fflate.min.js`** (in the vendor folder).

**What's new – the Observation section:**
- Home → **Observation** → **New observation report**. Four pages: Report info · Observations · Photos · Review & send.
- **Observations:** timed entries (one bullet per line), equipment and site personnel tables, work planned, PPE, abatement control & site security, waste storage, air monitoring results and action items. Empty sections are left out of the report and the numbering adjusts.
- **Photos:** drag and drop on a PC, or take / choose photos on a phone (up to 60). Each has a caption and date and can be moved up or down. They become the Attachment A pages, two to a page, "Photo n: date – caption".
- **Word only:** "Preview in Word" any time; "Submit to PM" emails the .docx to the project manager, copying you and the Observation email list (Admin → Report email lists). Built on Hive's Site Observation Report template (obs-template.docx).
- **Sign-off:** your drawn signature goes on the left. The reviewer's side (right) keeps their name and title but is left unsigned, for signing outside the app. The Attachment B cover page is included (switch it off on the last page) so lab results can be added outside the app.
- Photos are kept on the device (they work offline) and uploaded to the hn-photos bucket when online; the PM and admins can see them, only the author can change them.

## Updating to 0.3.8 (from 0.3.7)
1. **Supabase → Edge Functions → hn-submit → Code:** paste the whole new `supabase/functions/hn-submit/index.ts` and **Deploy**.
2. **GitHub:** upload `index.html` and `sw.js`.

**What's new:** Admin → **Report email lists**. For each section (Safety plans, Phase I ESA, HazMat, Observation reports) enter the addresses that always get a copy of submitted reports. They are copied (Cc) along with the person who submitted it; the project manager chosen on the report is still the main recipient. The review page shows who else it goes to.

## Updating to 0.3.7 (from 0.3.6)
1. **Supabase → Edge Functions → hn-admin → Code:** paste the whole new `supabase/functions/hn-admin/index.ts` and **Deploy**.
2. **GitHub:** upload `index.html` and `sw.js`.

**What's new:**
- **Set password (no email needed):** Admin → Staff → **Set password** gives the person a temporary password (e.g. Bee-Well-9533) and copies a ready-to-send message with the web address, their user name and the password. At their first sign-in the app makes them choose their own password.
- If an emailed link has expired or was already used, the sign-in page now says so instead of showing nothing.
- The first visit no longer reloads the page when the offline cache installs (that reload could swallow an invite link).

## Updating to 0.3.6 (from 0.3.5)
Upload to GitHub: `index.html`, `sw.js`, `manifest.webmanifest`, and the new icons `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png`. No Supabase change. (Coming from 0.3.4 or earlier? Do the 0.3.5 steps below first.)

**What's new:** a new app icon (a notebook with the Hive hexagons) and an **📲 Install Hive-Notes as an app** button on the sign-in page and in the ☰ menu. On Chrome/Edge (PC and Android) it opens the browser's install prompt; on iPhone/iPad it shows the Safari "Add to Home Screen" steps. Once installed the button disappears and Hive-Notes opens in its own window/full screen, offline too.

## Updating to 0.3.5 (from 0.3.0 – 0.3.4)
1. **Supabase → SQL Editor:** paste and run `supabase/update-0.3.5.sql`. It lets the server functions use the Hive-Notes tables (newer Supabase projects don't allow this by default – this caused "permission denied for table hn_staff"). Safe to run more than once.
2. **Supabase → Edge Functions → hn-admin → Code:** paste the whole new `supabase/functions/hn-admin/index.ts` and **Deploy**. (hn-submit is unchanged since 0.3.4 – paste it too if you haven't yet.)
3. **GitHub:** upload `index.html`, `sw.js` and, if not done for 0.3.4, `vendor/pdf-lib.min.js`.

**What's new:** if a staff member is added but the invitation email can't be sent (for example while the email domain is still being verified), the person is still added and the app shows a ready-to-send message with their user name and password link, with a Copy button. "Resend invite" does the same.

## Updating to 0.3.4 (from 0.3.0 – 0.3.3)
1. **GitHub:** upload `index.html`, `sw.js` and `vendor/pdf-lib.min.js` (keep it in the `vendor` folder).
2. **Supabase → Edge Functions → hn-admin → Code:** select all, paste the whole new `supabase/functions/hn-admin/index.ts`, click **Deploy**. Do the same for **hn-submit**. Leave "Verify JWT with legacy secret" off.
3. No SQL change.

**What's new:**
- **SOPs and SWPs in the PDF.** Every SOP / SWP named in a plan's control measures is added to the end of the plan PDF (the one that is emailed, saved, and downloaded). A "SOPs AND SWPs FOR THIS PLAN" page lists them with their revision and the PDF pages they're on. Numbers with no uploaded file, or not in the list, are shown in red on that page. Offline, documents already saved on the device are attached.
- **The five site questions now appear on every device and are mandatory.** They were missing when the form wording had been saved on the server before 0.3.0. If the wording is ever cleared in Form wording, the five default questions are used.
- **Adding staff ("Only Hive-Notes admins can do this").** hn-admin now reads your staff record the same way the app does, prefers the newer secret key (sb_secret_…) over the old service_role key, and gives the real reason if something is still wrong. hn-submit prefers the newer key too.

## Updating to 0.3.3 (from 0.3.0 – 0.3.2)
Upload `index.html` and `sw.js` to GitHub. No Supabase change.

**What's new:** in the Activities & hazards library and in Templates, the ✕ delete button is now the first column on the left (on laptop screens it used to sit off the right edge of the table). Blank rows delete without a question, and Save removes any completely blank rows by itself. If a row has text but no activity/hazard name, Save jumps to it and says so.

## Updating to 0.3.2 (from 0.3.0 or 0.3.1)
Upload `index.html` and `sw.js` to GitHub. No Supabase change.

**What's new:** the version number (for example "v0.3.2") shows in the blue header bar beside the Hive-Notes name, on phones and PCs, so you can tell at a glance which version a device is running. 0.3.1 added "Replace the whole list" to the SOP / SWP import (below).

## Updating to 0.3.1 (from 0.3.0)
Upload `index.html` and `sw.js` to GitHub. No Supabase change.

**What's new:** Admin → SOP / SWP documents → Import list… has a **Replace the whole list** tick box. With it ticked, every document in the app that isn't in the pasted list is removed, so the list holds only the documents you paste. Library rows that still name a removed number show it as plain text (no link) until you change them.

## Updating to 0.3.0 (from 0.2.0)

No database change this time. On GitHub, open the `hive-notes` repository, then **Add file → Upload files**. Upload **`index.html`** and **`sw.js`**, then click **Commit changes**. Reload the app until the ☰ menu shows 0.3.0.

(Coming from 0.1.0? Run `supabase/update-0.2.0.sql` first.)

## What's new in 0.3.0

**Project info page**
- **Staff on site:** a checkbox for every staff member. The person making the plan is ticked by default. There's also a free-text box for subcontractors and visitors.
- **Pin location:** "📍 Pin my current location" under the civic address saves the latitude and longitude, with the accuracy in metres and an "Open in Maps" link. You can also type the coordinates.
  - On iPhone, Safari needs Location allowed for the site.
  - The location only works on the real web address (https), not inside the Claude preview.
- **Work area photos:**
  - **Take photo** opens the camera; **Add from phone or PC** picks existing pictures.
  - Up to 6 photos per plan, each with an optional caption.
  - Photos are shrunk to about 1280 px, so a plan stays small enough to sync over a weak signal.

**Hazard assessment page**
- **Five Site and work area questions**, under the violence question, each answered Yes / No / N/A. All five must be answered before submitting.
- Admins can change the wording under **Admin → Form wording**.
- A submitted plan keeps the exact questions it was answered with.

**PDF**
- Page 1 shows the coordinates and the staff on site.
- Page 2 has a Yes / No / N/A table for the site questions.
- A **Work area photos** page (4 photos per page) is added when there are photos.

**Copy to new plan** keeps the location. It resets staff on site to you, and clears the photos and the question answers.

## Updating from 0.1.0 to 0.2.0

1. In Supabase, open the **SQL Editor**, then **New query**. Paste all of `supabase/update-0.2.0.sql` and click **Run**. It should say "Success".
2. On GitHub, open the `hive-notes` repository, then **Add file**, then **Upload files**. Upload **`index.html`** and **`sw.js`** only, and click **Commit changes**.
   **Don't upload `hivenotes-config.json`**: that would overwrite your filled-in copy with the blank one.
3. Open the app and reload it once or twice until the ☰ menu shows version 0.2.0.

## What's new in 0.2.0: SOP / SWP files

- **Admin → SOP / SWP documents** (on a PC):
  - one row per document: type, number, title, revision, revision date, Current/Retired, and the PDF.
  - **Import list…:** copy the table from the spreadsheet, header row included, and paste it in.
  - **Renumbering:** where the "Old number" column differs from the new number, the app rewrites that number in the hazards library and the templates. Plans already made keep their wording.
- **Uploading files:**
  - **Upload PDFs…** takes many files at once. It matches each one to a document by the file name in the list, or by the number in the file name (for example `SWP 1.11 - Working Alone.pdf`).
  - **Upload PDF / Replace** on a row uploads or replaces a single file.
  - A replaced file is deleted from storage.
- **Where the files live:** in a private Supabase folder (`hn-docs`). Every active staff member can open them, and only admins can change them.
- **Opening documents:**
  - Any "SWP 1.11", "SOP 4", "SOP 2.3.1" or "SJP 1.10, 1.22" in control measures becomes a button that opens the current PDF.
  - The submitted PDF lists the referenced documents with links back into the app.
- **Offline:** phones and PCs keep a copy of every current document, so they open with no signal. You can turn this off in the ☰ menu, which also shows "N of N saved".

## How it works

- **Sign-in:** user name (or email) and password. Admins add and invite staff, resend invitations and deactivate people. A deactivated person can't sign in, and their plans stay. Staff use "Forgot password?" on the sign-in screen.
- **Page 1 – Project info:**
  - project fields from the workbook, and a project manager picked from the staff marked "Project manager";
  - project and subcontractor activities, with the subcontractor declaration and check boxes;
  - accident text;
  - emergency contacts, filled in by picking a community;
  - project contacts;
  - **signature pad** sign-off.
- **Page 2 – Hazard assessment:**
  - **"+ New activity or hazard"** opens the picker, like the workbook's form: Activities on the left, Hazards on the right, with Field / Lab / Office tabs and search. You can pick several at once.
  - Rows fill in the hazard description, responsibility, risk, control measures and residual risk from the library.
  - **Load template** brings in the workbook's seven templates.
  - Risk levels are picked on the workbook's risk matrix (1–4 severity × A–E likelihood → Ext / High / Med / Low).
  - SOP/SWP numbers in the control measures become links.
  - Notes, the violence question, optional crew acknowledgements (each person signs) and a **signature pad** sign-off.
- **Review & submit:**
  - a checklist of anything missing, and the PDF preview;
  - **Submit to PM** builds the PDF (Health & Safety Plan + Hazard Assessment, landscape letter, with signatures and a list of the SOP/SWP documents it references, linked);
  - the PDF is emailed to the PM with a copy to the submitter. The email wording comes from the workbook's Outlook macro.
- **PM:**
  - the plan appears under **Sent to me**, and the email has a link that opens it;
  - **Mark reviewed** locks it. This replaces the workbook's read receipt.
  - The submitter can **Reopen to edit** and resubmit until the plan is reviewed.
- **Admin (PC):**
  - **Activities & hazards library:** an editable table that drives the picker. Untick "In use" to retire a row without deleting it.
  - **SOP / SWP links:** number → title → link. Put the current SharePoint link here; every plan and PDF links to it.
  - **Templates, Emergency numbers, Form wording.**
  - Changes reach everyone on their next sync.

## Security notes
- Row-level security: staff see their own plans, PMs see plans sent to them, and admins see everything. Only the owner (or an admin) can change a plan. A PM can only mark it reviewed. Reviewed plans are locked except for admins.
- PDFs are kept in a private storage bucket, readable only by the owner, the PM and admins.
- The user-name lookup (`hn_login_email`) returns an email only for an active user name.
- There must always be at least one active admin.

## Not tested yet
The database rules were tested on PostgreSQL 16 with stand-ins for Supabase's auth and storage. The app's server code was tested against a stand-in client: sign-in, sync, offline submit with a queued send, and the PM review.
The two server functions were type-checked, and their email payloads were checked with a mock.
None of it has been run against a real Supabase project or real email yet.
