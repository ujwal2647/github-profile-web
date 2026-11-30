# GitHub Profile Finder

A responsive web app for looking up GitHub users and exploring their public repositories. Search by username to view profile details, filter repositories, sort by latest activity, stars, or forks, and switch between light and dark themes.

## Live demo

After the first GitHub Pages deployment completes, the site will be available at:

**https://ujwal2647.github.io/github-profile-web/**

## Features

- Fetches public profile and repository data from the GitHub REST API
- Filters repositories and sorts by update date, stars, or forks
- Remembers recent searches and caches results in the browser
- Responsive layout with light and dark themes

## Run locally

Open `gpf/index.html` in a browser. The app uses the GitHub REST API, so an internet connection is required to search for profiles. Google Fonts are also loaded from the internet.

## Deploy with GitHub Pages

This repository includes a GitHub Actions workflow that publishes the contents of `gpf/` to GitHub Pages whenever changes are pushed to `main`.

1. Push the repository to GitHub:

   ```powershell
   git add README.md .github/workflows/pages.yml
   git commit -m "Add README and GitHub Pages deployment"
   git push origin main
   ```

2. In the GitHub repository, open **Settings → Pages** and set the build and deployment source to **GitHub Actions** if it is not already selected.
3. Wait for the **Deploy to GitHub Pages** workflow under the **Actions** tab to finish. The live demo URL is `https://ujwal2647.github.io/github-profile-web/`.

## Project files

- `gpf/index.html` — page structure
- `gpf/style.css` — responsive styles and themes
- `gpf/script.js` — GitHub API requests and interface behavior
- `.github/workflows/pages.yml` — GitHub Pages deployment
