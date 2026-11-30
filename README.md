# GitHub Profile Finder

A responsive web app for looking up GitHub users and exploring their public profiles and repositories.

## 🚀 Live Demo

[Open GitHub Profile Finder](https://ujwal2647.github.io/github-profile-web/)

## ✨ Features

- Search GitHub users by username
- View profile information and public repositories
- Filter repositories to find projects more easily
- Sort repositories by latest activity, stars, or forks
- Try suggested usernames
- Reopen recent searches
- Toggle between light and dark themes
- Use the responsive layout on desktop and mobile
- Cache results in the browser to reduce repeated API requests

## 🛠️ Technologies Used

- **HTML** – Page structure
- **CSS** – Styling, responsive layout, and themes
- **JavaScript** – Search, data fetching, filtering, and sorting
- **GitHub REST API** – Public profile and repository data
- **Google Fonts** – Fraunces and Inter
- **Browser Local Storage** – Recent searches, theme preferences, and cached results

## ⚙️ How It Works

1. Enter a GitHub username in the search box.
2. The app requests public profile and repository information from the GitHub REST API.
3. Browse the profile and repositories, then filter or sort the repository list.
4. Recent searches and your theme preference are saved in your browser.

No GitHub login is required to view public profiles. GitHub API rate limits may apply when many searches are made in a short period.

## 💻 Run Locally

You can run this project without installing any additional dependencies.

**Option 1: Clone the repository**

```bash
git clone https://github.com/ujwal2647/github-profile-web.git
```

**Option 2: Download ZIP**

1. Open the GitHub repository.
2. Click **Code → Download ZIP**.
3. Extract the downloaded folder.

**Run the project:**

1. Open the project folder.
2. Double-click `index.html`.
3. The application will open in your browser.

An internet connection is required to fetch GitHub data and load the fonts.

## 📁 Project Structure

```text
github-profile-web/
│
├── index.html       # Page structure
├── style.css        # Styling, layout, and themes
├── script.js        # Search and GitHub API functionality
└── README.md        # Project documentation
```

## 🌐 Deployment

The project is deployed using **GitHub Pages**.

**Live Website:**  
https://ujwal2647.github.io/github-profile-web/

## 👨‍💻 Author

**Ujwal U K**

Created as a CSB215 Web Development Project.
