# Heartbroken - Ultimate Customization & Setup Guide

This guide covers how to run, deploy, and **edit every single part** of the HEARTBROKEN website.

---

## 🎨 Visuals & Branding (The "Vibe")

The site's mood is controlled primarily in `client/src/index.css`.

### 1. Colors & Theme
Look for the `:root` section in `client/src/index.css`.
- **Background:** `--background` (Midnight blue/black).
- **Accents (Red):** `--primary` (Dried blood red). Change the HSL values to make it brighter or darker.
- **Text:** `--foreground`.
- **Grain Effect:** Look for `background-image` in the `body` tag to adjust the subtle noise/static overlay.

### 2. Fonts
- **Headings:** Change `--font-display`.
- **Body/System:** Change `--font-mono`.
- *To add a new font:* Add the Google Fonts `@import` at the top of the file first.

---

## ✍️ Text, Headings & Content

### 1. Homepage Titles & Descriptions
Open `client/src/pages/Home.tsx`.
- Find `<motion.h1>` to change "**Digital Yearning**".
- Find `<motion.p>` to change the sub-text description.

### 2. Confession Page Text
Open `client/src/pages/Confess.tsx`.
- Change the heading ("**Release your fragments**").
- Change the `placeholder` in the `<Textarea>` ("**What's weighing on your heart?**").

### 3. Navigation Links
Open `client/src/components/Navbar.tsx`.
- Change the logo text ("**HEARTBROKEN**").
- Rename menu items (Home, Confess, Admin).

---

## ⚙️ Features & Functionality

### 1. Video Playback (Autoplay & Audio)
Open `client/src/components/VideoCard.tsx`.
- **Disable Autoplay:** Remove `autoPlay` from the `<video>` tag.
- **Mute by Default:** Add `muted` back to the `<video>` tag.
- **Scanlines:** To remove the "retro" lines over videos, delete the `div` with the comment `Scanline overlay`.

### 2. Confession & Reply Expiry (Duration)
- **Admin Panel:** You can now edit both **Confession** and **Reply** durations live in the **Settings** tab.
- **Code Default:** To change the default hours for new installations, edit `this.settings = { confessionExpiryHours: 24, replyExpiryHours: 12 }` in `server/storage.ts`.

### 3. About Page
- **Editing Content:** You can edit the **About Us** title and content directly in the Admin Panel's **Settings** tab.
- **Project Structure:** The page code is located in `client/src/pages/About.tsx`.
- **Navigation:** To remove it from the menu, edit `links` in `client/src/components/Navbar.tsx`.

### 4. Replies Feature
- Users can now reply to any confession.
- To change the reply character limit (currently 300), edit `replySchema` in `shared/schema.ts`.
- The logic for saving replies is in `createReply` inside `server/storage.ts`.

### 3. Admin Security
Open `config.json`.
- **Password:** Change `"adminPassword"`.
- **Secret:** Change `"sessionSecret"`.

### 4. Upload Limits
Open `server/routes.ts`.
- Look for the `upload` variable. Add `limits: { fileSize: 100 * 1024 * 1024 }` to set a 100MB limit.

---

## 🚀 Local Setup & Deployment

### Local Machine
1. Install [Node.js](https://nodejs.org/).
2. Run `npm install` in the project folder.
3. Run `npm run dev` to start.
4. Open `http://localhost:5000`.

### Deployment (Hosting)
- **Railway/Render (Recommended):** Connect your GitHub. Set `NODE_ENV=production` and `PORT=5000`. Use `npm run build` for build and `npm run start` for start.
- **Vercel/Netlify:** Better for static parts, but since this has a backend (Express), use a Node-friendly host like Render or Railway for the easiest setup.

---

## 📂 Project Structure Map
- `client/src/pages/`: The main screens (Home, Admin, Confess).
- `client/src/components/`: Parts of the screens (Video cards, Navbar).
- `server/routes.ts`: The logic for uploading and deleting.
- `server/storage.ts`: Where the data is saved (currently In-Memory).
- `shared/schema.ts`: The "rules" for what a video or confession looks like.
