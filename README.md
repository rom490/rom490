# Om Raval — Portfolio

Static site, no build step. Files:

- `index.html` — page structure and content
- `style.css` — design system + styles
- `script.js` — content data (interactions and animation)
- `assets/certs/` — your certificate images and PDFs

## Run locally
Open `index.html` directly in a browser, or serve the folder:
```
npx serve .
```

## Add a new certificate later
Copy one `<li>` block in the Certificates section of `index.html` and change the title, date, image and PDF paths.

## Deploy
Works as-is on Netlify, Vercel, GitHub Pages, or any static host — just upload the folder.

## Contact form
The form opens WhatsApp with the message filled in. No backend is needed.
