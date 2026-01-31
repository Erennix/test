# Heartbroken - Comprehensive Customization & Setup Guide

This guide will help you run this project on your local machine, deploy it to various web hosting platforms, and **edit every part of the application**.

---

## 🎨 How to Edit the Visuals (Style & Colors)

The entire "look" of the site is controlled in `client/src/index.css`.

### 1. Changing the Colors (Aesthetic)
Look for the `:root` block at the top of `client/src/index.css`. We use HSL (Hue, Saturation, Lightness).
- **Background:** Change `--background`. Currently `240 10% 4%` (Midnight).
- **Primary Color (Accents):** Change `--primary`. Currently `0 40% 20%` (Dried Blood Red).
- **Text Color:** Change `--foreground`.
- **Borders:** Change `--border`.

### 2. Changing the Fonts
In `client/src/index.css`, look for:
- `--font-display`: This controls headings (Video titles, large text). It's set to 'Playfair Display'.
- `--font-mono`: This controls body text and buttons. It's set to 'Courier Prime'.
To change these, update the `@import` at the top of the file and the variable names.

### 3. Modifying the "Scanline" / Retro Effect
Open `client/src/components/VideoCard.tsx`.
- Look for the `div` with `Scanline overlay for aesthetic`.
- You can adjust the `opacity` or remove the `div` entirely if you want a cleaner video look.

---

## ⚙️ How to Edit Functionality (Backend)

### 1. Admin Password & Security
Open `config.json` in the root folder.
- `adminPassword`: Change this to whatever you want your login to be.
- `sessionSecret`: Change this to a random long string to keep logins secure.

### 2. Storage (Where data goes)
Open `server/storage.ts`.
- Currently, the app uses **MemStorage** (In-Memory). This is fast but clears when the server restarts.
- If you want to use a database locally, you can modify the `RedisStorage` class in that same file to connect to your local Redis instance.

### 3. Video Upload Settings
Open `server/routes.ts`.
- **Max File Size:** By default, it's unlimited. To add a limit (e.g., 100MB), add `limits: { fileSize: 100 * 1024 * 1024 }` inside the `multer({...})` configuration.
- **Allowed Formats:** Currently only `.mp4` is allowed. You can change this in the `fileFilter` section of `multer`.

---

## 🖼️ How to Edit the Pages (Frontend)

### 1. The Home Page (Video Gallery)
Open `client/src/pages/Home.tsx`.
- Change the `<h1>` text to rename your site.
- Adjust the grid layout (currently `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`).

### 2. The Confession Page
Open `client/src/pages/Confess.tsx`.
- Change the placeholder text in the textarea: `placeholder="What's weighing on your heart?"`.
- Edit the description text to set the tone for your users.

### 3. Navigation Bar
Open `client/src/components/Navbar.tsx`.
- You can change the order of links or add new ones here.

---

## 🚀 Deployment Guide

### Railway / Render (Easiest for Node.js)
1. Upload your code to GitHub.
2. Connect the repo to Railway/Render.
3. Set Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
4. Build Command: `npm run build`
5. Start Command: `npm run start`

### Vercel
1. Create a `vercel.json` in the root:
   ```json
   {
     "version": 2,
     "builds": [
       { "src": "server/index.ts", "use": "@vercel/node" },
       { "src": "package.json", "use": "@vercel/static-build", "config": { "distDir": "dist/public" } }
     ]
   }
   ```
2. Note: Vercel is better for static sites; for this app, Render/Railway is highly recommended.

---

## 💻 Local Machine Setup
1. **Install Node.js** from nodejs.org.
2. Open terminal in the folder.
3. `npm install`
4. `npm run dev`
5. Visit `http://localhost:5000`