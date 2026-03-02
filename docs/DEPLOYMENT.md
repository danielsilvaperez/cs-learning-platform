# Deployment Guide

This app is a static TypeScript frontend, so deployment is straightforward.

## Option 1: GitHub Pages (Free, Recommended)

1. Push this repo to GitHub.
2. In GitHub repo settings, enable Pages source: **GitHub Actions**.
3. The included workflow at `.github/workflows/deploy-pages.yml` builds and deploys automatically on pushes to `main`.

Site URL pattern:

```text
https://<your-username>.github.io/<repo-name>/
```

## Option 2: Vercel (Free Hobby Tier)

1. Import the repo into Vercel.
2. Build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Deploy.

No backend configuration required.

## Option 3: Railway

Railway can host static apps, but this project does not need server resources. Use GitHub Pages or Vercel unless you plan to add a backend.

## Local production check

Before deploying:

```bash
npm run build
npm run preview
```

If this works locally, static deployment should succeed.
