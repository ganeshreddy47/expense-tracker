# SpendWise — AI-Assisted Expense Tracker

A React expense tracker built from the requirements in Program 05. It uses browser `localStorage` for persistence and Recharts for analytics.

## Features
- Add expenses with amount, category, date and an optional note
- Validation: amount must be greater than zero; category and date are required; note is limited to 120 characters
- Newest-first transaction list with delete confirmation
- Six seeded categories, plus add, rename, recolour and safe delete
- Monthly total, transaction count, previous-month comparison and percentage change
- Category donut chart and six-month spending trend
- Export all expenses to CSV
- Data persists in the same browser using localStorage

## Requirements
Install Node.js (LTS) and VS Code.

## Run the React development server
Open this folder in VS Code, open Terminal > New Terminal, then run:

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal (usually http://localhost:5173).

> Note about VS Code Live Server: this is a React/Vite project, so do not open the source `index.html` directly with Live Server. JSX must first be compiled by Vite. For development, use `npm run dev` as above.

## Preview the built site with VS Code Live Server
After development:

```bash
npm run build
```

Then in VS Code, right-click `dist/index.html` and choose **Open with Live Server**. Live Server will serve the compiled website. The built `dist` folder is also suitable for static hosting.

## Push to GitHub
Create an empty repository on GitHub. In the VS Code terminal, run (replace the URL with your own repository URL):

```bash
git init
git add .
git commit -m "Create expense tracker"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Do not upload `node_modules`; it is excluded by `.gitignore`.

## Deploy to GitHub Pages
The Vite config uses `base: './'` for relative asset paths. Build the project with `npm run build`, then publish the contents of `dist` using GitHub Pages. In the GitHub repository, open **Settings → Pages**, choose **Deploy from a branch**, select the `gh-pages` branch if you publish the `dist` folder there, or use a GitHub Actions workflow to build and deploy `dist`.

## Data note
Expenses are stored only in the browser where they are entered. Clearing browser site data or using a different browser/device will not carry the data over. This project has no cloud account or server database.
