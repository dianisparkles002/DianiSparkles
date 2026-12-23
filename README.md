# Diani Sparkles Bar, Restaurant & Accommodation

Bilingual (English / Swahili), mobile-first website and owner CMS for **Diani Sparkles Bar, Restaurant & Accommodation** in Mvindeni, Diani Beach, Kwale County, Kenya.

Built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Firebase** (Firestore + Google Authentication). The app is a static single-page application (SPA), so it can be deployed completely **for free** on modern static hosts with no paid backend server required.

---

## Features

- Bilingual **EN / SW** toggle that keeps visitors on the current page
- **Light / Dark** mode switcher
- Full menu with categories, dietary filters, variants, accompaniment selection, and a **WhatsApp order basket**
- Dedicated pages for **Rooftop Bar**, **Accommodation**, **Catering**, **Events**, **Gallery**, **Car Wash**, and **Contact**
- Interactive Google Maps directions, quick **Call** & **WhatsApp** action buttons, and Catering PDF quote/catalogue generator
- Built-in owner CMS at **`/admin`** backed by Firebase Firestore and Google Sign-In (edit text, prices, and images via URL, upload, or presets)
- SEO metadata, `robots.txt`, `sitemap.xml`, and SPA routing via `vercel.json`

---

## Local Development

```bash
# Install dependencies
npm install

# Run the development server (http://localhost:3000)
npm run dev

# Type-check the codebase
npm run lint

# Create a production build in dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Free Deployment Guide

### Step 1: Push Your Code to GitHub

1. Create a **GitHub** account if you don't already have one.
2. In AI Studio, click **GitHub** to sync/export this project to a new repository (public or private).
   - Confirm that `firebase-applet-config.json` and `vercel.json` are included in the repository (neither is ignored by `.gitignore`).

---

### Option A: Deploy to Vercel (Recommended — Free Hobby Plan)

This project already includes `vercel.json` configured for Vite SPA rewrites (while leaving `/robots.txt`, `/sitemap.xml`, `/src/assets`, and `/assets` accessible directly).

1. Go to [vercel.com](https://vercel.com) and sign in with your **GitHub** account.
2. Click **Add New → Project**.
3. Select your **Diani Sparkles** GitHub repository and click **Import**.
4. Verify the build settings (Vercel auto-detects Vite):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. **Environment Variables:** None are required for the website to run.
6. Click **Deploy**.
7. Wait ~1–2 minutes for the build to finish. Vercel will give you a live HTTPS URL (for example, `https://diani-sparkles.vercel.app`).

Every future push to your GitHub `main` branch will automatically redeploy the site.

---

### Option B: Deploy to Netlify (Free Starter Plan)

1. Go to [netlify.com](https://www.netlify.com) and sign in with **GitHub**.
2. Click **Add new site → Import an existing project** and select your repository.
3. Set the build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**.
5. *(SPA routing note)* Because `vercel.json` is specific to Vercel, add a `public/_redirects` file with this single line if you deploy on Netlify so direct links like `/menu` or `/admin` don't return 404:
   ```text
   /* /index.html 200
   ```

---

### Option C: Deploy to Cloudflare Pages (Free Plan)

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select your GitHub repository.
3. Set the build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**.

Cloudflare Pages automatically serves `index.html` for client-side routes when no `_redirects` file overrides it.

---

## Step 2 (Required): Authorize Your Live Domain in Firebase

After deploying, you **must** authorize your new domain so **Google Sign-In on `/admin`** works on the live site:

1. Open the [Firebase Console](https://console.firebase.google.com) and select your project (listed in `firebase-applet-config.json`).
2. Go to **Authentication → Settings → Authorized domains**.
3. Click **Add domain**.
4. Enter your live hostname **without** `https://` or trailing slashes:
   - Example: `diani-sparkles.vercel.app`
   - If you connect a custom domain later, add that too (e.g., `dianisparkles.com` and `www.dianisparkles.com`).
5. Click **Add**.

You can now visit `https://your-live-domain/admin` and sign in with an authorized admin Google account (`dianisparkles002@gmail.com`, `dianisparkles8@gmail.com`, or `mutisojackson55@gmail.com`).

---

## Step 3 (Optional): Connect a Custom Domain

If you purchase a domain name (e.g., `dianisparkles.co.ke` or `dianisparkles.com`):

1. In **Vercel** → open your project → **Settings → Domains** → add your domain.
2. Follow the DNS records shown by Vercel (`A` / `CNAME`) at your domain registrar.
3. Free HTTPS/SSL is provisioned automatically.
4. Remember to add the custom domain to **Firebase Console → Authentication → Settings → Authorized domains** as well.

---

## Step 4: Deploy Firestore Rules

The app uses a named Firestore database. Its ID is configured in `firebase.json`; deploy rules to the matching Firebase project and database whenever `firestore.rules` changes:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules --project gen-lang-client-0886218863
```

---

## Keeping Hosting & Database Free

- **Vercel / Netlify / Cloudflare Pages free tiers** easily cover a hospitality website's normal traffic with free SSL and automatic deploys.
- **Firebase Spark (free) plan:**
  - The app loads menu data in grouped chunks (`menu_chunks`) to minimize Firestore reads.
  - **Prefer image URLs over direct file uploads in `/admin`.** Pasting hosted URLs (such as your Vercel Blob `.webp` links) keeps Firestore documents small, fast, and well within the free 1 MiB document size and quota limits.

---

## Optional Pre-Deploy Cleanup

If you want a smaller deployed bundle and don't want raw reference documents served publicly, you can safely delete the unused source files inside `public/assets/aistudio/`:

**Keep (used by the website):**
- `Diani_Sparkles_Circular_Logo_24d1cbff.png`
- `LangTech_Logo_Square_0449805d.webp`
- `Vibrant_Rooftop_Caf__Gathering__1__a2f22335.png`

**Safe to remove (reference imports only):**
- `Diani_Sparkles_Price_List_eae2107a.pdf`
- `Paste_December_20__2026_-_4_22PM_007d1990`

---

## Troubleshooting

| Issue | Fix |
| --- | --- |
| **404 when refreshing `/menu`, `/catering`, or `/admin`** | On Vercel, verify `vercel.json` is in the repo root. On Netlify, add `public/_redirects` containing `/* /index.html 200`. |
| **Google Sign-In fails on `/admin` (`auth/unauthorized-domain`)** | Add your live domain (without `https://`) under **Firebase Console → Authentication → Settings → Authorized domains**. |
| **"Permission denied" when saving in `/admin`** | Confirm you signed in with a verified authorized admin email (`dianisparkles002@gmail.com`, `dianisparkles8@gmail.com`, or `mutisojackson55@gmail.com`, or a UID listed in the `admins` Firestore collection). |
| **Admin image changes are not showing on another device or installed PWA** | Save the image change in `/admin`. CMS updates sync live through Firestore, and image requests use network-first caching while online; cached images remain available offline and refresh after reconnecting. |
| **Build fails on host** | Run `npm run lint && npm run build` locally to check for any TypeScript or bundling errors before pushing. |

---

Designed by [LangTech](https://langtech.ai.studio/) for **Diani Sparkles Bar, Restaurant & Accommodation**.
