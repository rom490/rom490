# Om Raval — Portfolio

Static site, no build step. Files:

- `index.html` — page structure
- `style.css` — design system + styles
- `script.js` — content data (skills, learning journey, certifications) + interactions
- `assets/certs/` — your certificate images and PDFs

## Run locally
Open `index.html` directly in a browser, or serve the folder:
```
npx serve .
```

## Add a new certificate later
Open `script.js`, find the `certifications` array near the top, and add one object:
```js
{
  title: 'Certificate Name',
  organization: 'Issuer',
  date: 'Month Day, Year',
  credentialId: 'optional',
  validThrough: 'optional',
  image: 'assets/certs/your-image.png',
  pdf: 'assets/certs/your-file.pdf',
}
```
Drop the matching image and PDF into `assets/certs/`.

## Deploy
Works as-is on Netlify, Vercel, GitHub Pages, or any static host — just upload the folder.

## Contact form
The form validates input and shows a confirmation message, but isn't wired to send email yet.
Connect it to a service like Formspree, or your own backend endpoint, when you're ready to go live.
