# She Can Foundation - Internship Selection Application

Welcome to the **She Can Foundation** web application! This application is designed to be beginner-friendly, creative, and inclusive, giving every student a fair chance to learn, explore, and grow.

This portal consists of a public landing page with an interactive internship application form, and a secure administration panel to review, search, filter, and export applicant submissions.

---

## 🛠️ Tech Stack

*   **Frontend**: HTML5, Vanilla JavaScript, CSS3 (with dynamic transitions, dark/light theme toggle, and floating validation states).
*   **Backend**: Node.js, Express server, Express-session authentication.
*   **Database**: MongoDB connected via Mongoose (with database schemas).
*   **Configuration**: Dotenv for environment variables.

---

## 🔑 Security Configuration (.env)

All configuration variables are stored in the `.env` file to keep credentials secure. **Do not commit the `.env` file to git repositories** (it is added to `.gitignore`).

You can configure these settings in your local `.env`:
*   `PORT`: Port the server runs on (default: `3000`).
*   `SESSION_SECRET`: Key used to sign administration session cookies.
*   `MONGODB_URI`: Connection string to your MongoDB database.
*   `ADMIN_USERNAME`: Custom administrator username.
*   `ADMIN_PASSWORD`: Custom administrator password.

---

## 🚀 Local Installation & Setup

Follow these steps to run the application on your local computer:

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v16 or higher)
*   [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally (typically on port `27017`)

### 2. Install Dependencies
Navigate to the project root directory and run:
```bash
npm install
```

### 3. Start the Server
Start the Node.js Express server:
```bash
npm run dev
```

The terminal will print confirmation of startup:
```text
==================================================
  SHE CAN FOUNDATION APP STARTED SUCCESSFULLY     
  Local server running at: http://localhost:3000 
  Database type currently used: MONGODB    
==================================================
MongoDB connected successfully.
Admin user successfully seeded (admin).
```

### 4. Open in Browser
*   **Public Landing Page & Form**: [http://localhost:3000](http://localhost:3000)
*   **Admin Dashboard Panel**: [http://localhost:3000/admin.html](http://localhost:3000/admin.html)

---

## 🔒 Default Access Credentials

Use these details to access the admin panel:
*   **Username**: `admin`
*   **Password**: `admin123`

*(You can customize these by updating the `ADMIN_USERNAME` and `ADMIN_PASSWORD` keys in your `.env` file).*

---

## ✨ Features Detail

1.  **Public Form**: Includes live regex email checks, floating validation prompts, interactive character counting for messages, and a smooth animated submit modal.
2.  **Theme Switcher**: Fully functional light/dark mode switch which remembers the user's choice in browser storage.
3.  **Admin Control Panel**:
    *   Dynamic statistics counters (Total applications, reviewed, pending, shortlisted).
    *   Interactive search bars and category filters.
    *   State update dropdowns linked directly to the database.
    *   Permanently delete candidate records with warning checks.
    *   One-click **Export CSV** download compiling filtered data.
