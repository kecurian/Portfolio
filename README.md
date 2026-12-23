# Your portfolio site: setup guide

This folder is your whole website. It costs **Rp0** to run:

| Piece | What it does | Cost |
|---|---|---|
| **GitHub** | Stores your website files | Free |
| **Cloudflare Pages** | Puts the site online at an address like `mahija.pages.dev` | Free |
| **Admin page** (Sveltia CMS) | Lets you edit text, photos, fonts, colours and layout at `yoursite/admin` | Free |
| Your own domain (optional) | e.g. `mahijaprinandy.my.id` | Cheap, about Rp17k/year at Hostinger for .my.id |

Setup takes about 30 minutes, once. Use a laptop for it. After that you can edit from any device, including your iPad.

---

## Step 1: Put the files on GitHub (10 min)

1. Make a free account at **github.com**.
2. Click **+** (top right) → **New repository**.
   - Name: `portfolio`
   - Public or Private: either works
   - Click **Create repository**
3. On the new empty page, click **uploading an existing file**.
4. Unzip `portfolio-site.zip`. Open the folder and **select everything inside it** (`index.html`, `assets`, `content`, `images`, `files`, `admin`, `_headers`, `README.md`). Drag it all into the GitHub page. Upload the contents, not the folder itself.
5. Click **Commit changes**.

## Step 2: Tell the admin page where your files are (2 min)

1. On GitHub, open `admin` → `config.yml` → click the **pencil icon** (Edit).
2. Change this line:
   ```
   repo: YOUR-GITHUB-USERNAME/portfolio
   ```
   to your real username, e.g. `repo: mahijaprinandy/portfolio`
3. Click **Commit changes**.

## Step 3: Put the site online with Cloudflare Pages (10 min)

1. Log in at **dash.cloudflare.com** (you can use the account you already have).
2. Go to **Workers & Pages** → **Create** → choose the **Pages** option → **Connect to Git**.
3. Connect your GitHub account and pick the `portfolio` repository.
4. Build settings:
   - Framework preset: **None**
   - Build command: **leave empty**
   - Build output directory: **/** (or leave empty)
5. Click **Save and Deploy**. After about a minute you get your live address, e.g. `https://portfolio-abc.pages.dev`. 🎉

Optional: put that address into the `site_url` and `display_url` lines of `admin/config.yml`, so the admin page shows a "View site" link.

## Step 4: Make your admin key (5 min)

The admin page saves your changes straight to GitHub, so it needs a key (called a "token") that allows it to.

1. On GitHub: your profile photo → **Settings** → **Developer settings** (bottom left) → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Fill in:
   - Name: `portfolio admin`
   - Expiration: **Custom** → pick a date about a year away
   - Repository access: **Only select repositories** → `portfolio`
   - Permissions → Repository permissions → **Contents** → **Read and write**
3. Click **Generate token** and **copy it**. GitHub only shows it once.

## Step 5: Use your admin page

1. Go to `https://YOUR-SITE.pages.dev/admin`
2. Click **Sign In Using Access Token**, paste the token and sign in.
3. You'll see two things to edit:
   - **Profile, text & look**: fonts, colours, works layout, your intro, experience, contact, CV file
   - **Projects**: add, remove and drag to reorder projects, and change text, numbers and images
4. Click **Save**. The live site updates in about a minute (refresh the page).

The token is saved in that browser, so on a new device you paste it once more. Don't share it. If you lose a device, delete the token on GitHub and make a new one.

---

## Replacing the placeholder images

Every grey "ADD IMAGE" box is a placeholder.

1. Admin → **Projects** → open a project.
2. **Cover image** → click it → **Upload** → choose your photo.
3. Do the same for each **Gallery image**. Delete gallery rows you don't need.
4. Save.

Tips for images:
- Export JPGs about **2000px wide**, quality around 80%, ideally **under 1 MB** each. Big files make the site slow.
- Pick the right **Cover shape** (portrait, square, landscape) so the cover isn't cropped badly.
- For business projects, screenshots of your actual work (go-to-market slides, archetype maps, sales sheets) are the best "images".

## Changing the look

| Setting (in Profile, text & look → Look & layout) | Options |
|---|---|
| Works layout | **Strip**: side-scrolling, like the reference site · **Grid**: 3 staggered columns · **List**: text rows with photo preview |
| Font | Inter, Space Grotesk, DM Sans, IBM Plex, Instrument Serif, Syne, Helvetica |
| Text size | 13–17 px |
| Top-left mark | Big "Hi!" text · your own logo image (try drawing a hand-made "Hi!" like the reference) · your name |
| Colours | Background, text, grey text, highlight |

Per project (in Projects):
- **Card size** (S/M/L) and **Card height position** (Top/Middle/Low) create the staggered look. Mix them.
- **Gallery layout**: two columns, or all full width. Tick **Full width** on single images to make them span the page.

## Adding your own domain later (optional)

1. Buy a domain, e.g. `mahijaprinandy.my.id` (Hostinger, Niagahoster, etc.) or a `.com`.
2. Cloudflare → your Pages project → **Custom domains** → **Set up a custom domain** → follow the steps it shows you (it tells you exactly which DNS records to add at the shop where you bought it).
3. Update `site_url` in `admin/config.yml`.

## Something went wrong?

| Problem | Fix |
|---|---|
| Admin says it can't find the repository | Check the `repo:` line in `admin/config.yml` matches `username/portfolio` exactly |
| Admin says the token is invalid | Make a new token. Make sure **Contents: Read and write** is set and the `portfolio` repo is selected |
| Saved, but the site didn't change | Wait 1–2 minutes and refresh. Check Cloudflare → your project → Deployments |
| Page is blank | You may have broken a setting. In GitHub, open the file's **History** and restore the previous version |

## What's in this folder

```
index.html          the website (one page; projects open at yoursite/#/project-name)
assets/             design (style.css) and code (app.js). You don't need to touch these
content/            ALL your text and settings (edited by the admin page)
images/uploads/     photos you upload from the admin page
images/placeholders the grey "ADD IMAGE" boxes. Delete them once replaced
files/              your CV PDF
admin/              the admin page and its settings (config.yml)
_headers            makes sure visitors always see your latest changes
```
