# My portfolio site

A simple 3-page website: plain HTML + CSS, no coding framework needed.

```
index.html     ← Home page (your name, one-line intro, links)
projects.html  ← Projects list
resume.html    ← Resume (+ download button for resume.pdf)
style.css      ← All colors, fonts and spacing live here
vercel.json    ← Tiny settings file so URLs look like /projects instead of /projects.html
```

## 1. Make it yours (about 30 minutes)

1. Install a free code editor: **VS Code** (code.visualstudio.com).
2. Open this folder in it (File → Open Folder).
3. Search for `EDIT` (Ctrl/Cmd + Shift + F). Every spot you need to change is marked.
   - Replace `Your Name` everywhere (Find & Replace across files does it in one go).
   - Put in your GitHub / LinkedIn / email links.
   - Write your intro line. Keep it short, like: "Software engineer building X. B.S. in Y at Z."
4. Projects: copy a whole `<li class="item"> ... </li>` block to add one, delete one to remove it.
5. Resume: save your resume as `resume.pdf` and drop it into this folder.
6. Preview: double-click `index.html` to open it in your browser. Refresh after each save.

Want another page (like your brother's "Investing")? Copy `projects.html`, rename it,
change the content, and add a link to it in the `<nav>` on every page.

## 2. Put it online with Vercel (free)

1. Make a free account at **github.com**.
2. Create a new repository (green "New" button), name it e.g. `portfolio`, make it Public.
3. On the new repo page, click **"uploading an existing file"** and drag in everything in this folder. Click **Commit changes**.
4. Go to **vercel.com** → Sign up → **Continue with GitHub**.
5. Click **Add New → Project**, pick your `portfolio` repo, click **Import**, then **Deploy**.
   Leave every setting as-is ("Other" framework is correct).
6. In about 30 seconds you'll get a live link like `portfolio-yourname.vercel.app`. 

**Updating later:** edit a file on GitHub (or upload a new version). Vercel sees the change and
republishes automatically within a minute.

## 3. Optional: your own domain (yourname.com)

1. Buy the domain (Vercel's Domains tab, Namecheap, Cloudflare, etc. Usually ~$10–15/year).
2. In Vercel: your project → **Settings → Domains** → type the domain → **Add**.
3. If you bought it elsewhere, Vercel shows you 1–2 DNS records to copy into that site's DNS settings.
   HTTPS (the padlock) is set up for you automatically.
