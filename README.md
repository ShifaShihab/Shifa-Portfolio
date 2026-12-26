# Shifa Shihab — portfolio

## Run
    npm install
    npm run dev

## Add your images (.png, .jpg, .jpeg or .webp)
- public/portrait.png (your photo)
- public/projects/: dashboard_spendlens, admindash_tracelock, finditss, hungryhunss, endotrackss, tearoomss
- public/posters/: names are listed in src/data/posters.json and must match exactly, capitals included

## Edit content
Everything is in src/data/. To add a poster, drop the image in public/posters/ and add one entry to posters.json.
In projects.json, fill in "repo", "live", "description" and "features". Empty ones are simply hidden.

## Deploy
Push to GitHub and import the repo in Vercel (it detects Vite automatically).
