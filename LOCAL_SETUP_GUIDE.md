# Heartbroken - Setup & Deployment Guide

This guide will help you run this project on your local machine and deploy it to various web hosting platforms.

## Local Machine Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

### Installation
1. Download the project files and extract them to a folder.
2. Open your terminal/command prompt and navigate to the project folder.
3. Install the dependencies:
   ```bash
   npm install
   ```

### Running Locally
To start the development server (runs both backend and frontend):
```bash
npm run dev
```
The application will be available at `http://localhost:5000`.

---

## Deployment Guide

This project is a full-stack application with a Node.js backend and a React frontend. For hosting, you need a platform that supports Node.js.

### 1. Vercel (Recommended)
Vercel is great for React apps, but you need to configure it for the backend.
1. Install the Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project root.
3. Because this app uses an Express backend, you may need a `vercel.json` file to route requests.
   **Note:** Vercel works best with serverless functions. For a persistent Express server, platforms like Railway or Render are often easier.

### 2. Railway or Render
These platforms are ideal for Express apps with persistent storage.
1. Connect your GitHub repository to [Railway](https://railway.app/) or [Render](https://render.com/).
2. Set the **Build Command**: `npm run build`
3. Set the **Start Command**: `npm run start`
4. Set the **Environment Variable** `PORT` to `5000` (or the platform's default).

### 3. Netlify
Similar to Vercel, Netlify is primarily for static sites.
1. To run the backend on Netlify, you would use **Netlify Functions**.
2. For this specific project, Render or Railway is recommended for the "one-click" experience.

---

## How to Edit Parts of the App

### Colors & Style (Mood/Aesthetic)
Open `client/src/index.css`.
- Look for the `:root` section.
- Modify the `--background`, `--primary`, and `--foreground` HSL values.
- Example: For a deeper red, change `--primary` to `0 80% 15%`.

### Confession List/Limit
Open `server/storage.ts`.
- The `getConfessions` function handles how they are retrieved and sorted.
- You can add `.slice(0, 50)` to limit the number of confessions shown.

### Admin Password
Open `config.json`.
- Change the `adminPassword` value to your desired password.
- Change `sessionSecret` to a random string for security.

### Video Upload Limits
Open `server/routes.ts`.
- Look for the `multer` configuration.
- You can add `limits: { fileSize: 50 * 1024 * 1024 }` to the `upload` object to set a 50MB limit.

### Frontend Text & Titles
Open `client/src/pages/Home.tsx` or `client/src/pages/Confess.tsx`.
- Edit the text inside the `<h1>` or `<p>` tags to change the wording of the site.
