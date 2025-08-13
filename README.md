# RSS Feed Finder (Netlify Ready)

A stylish, zero-code RSS feed finder you can deploy to Netlify in a few clicks.

## Quick Deploy (easiest)
1) Create a new GitHub repo and upload this folder (or push via Git).
2) Go to Netlify → **Add new site** → **Import from Git** → connect your repo.
3) Keep defaults. Netlify will install dependencies and deploy.
4) Open your site URL and paste any website to find its RSS/Atom feed.

## What’s inside
- `index.html`, `style.css`, `script.js` → modern, responsive UI
- `netlify/functions/findRSS.js` → Node.js serverless function that detects feeds
- `netlify.toml` → config so Netlify knows where functions live
- `package.json` → declares dependencies (axios, cheerio)

## Notes
- If a site has no feed, the function tries common patterns (e.g., `/feed/`, `/rss/`, `/atom.xml`) and detects `<link rel="alternate">` tags.
- Works great for WordPress, Medium, Blogger, Tumblr, and many custom sites.
