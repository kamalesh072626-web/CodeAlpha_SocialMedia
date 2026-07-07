# CodeAlpha Social Media Platform

A full-stack social media web application built with the MERN/MEN stack (MongoDB, Express, Node.js, HTML/CSS/JS). This project features user authentication, a dynamic feed, and real-time engagement (likes).

## 🚀 Features
* **Advanced User Authentication:** Secure signup and login using bcrypt for password hashing.
* **Identity Management:** Session memory via `localStorage` to keep users logged in.
* **Relational Database:** MongoDB schemas linking Posts to specific Users.
* **Global Feed:** Dynamic content rendering fetching the latest posts from the backend.
* **Engagement System:** Interactive real-time "Like" toggling.

## 🛠️ Tech Stack
* **Frontend:** HTML5, CSS3, Vanilla JavaScript, Fetch API
* **Backend:** Node.js, Express.js
* **Database:** MongoDB Atlas (Cloud Cluster)
* **Security:** bcryptjs, dotenv, CORS

## ⚙️ How to Run Locally

1. Clone this repository.
2. Navigate to the `backend` folder and install dependencies:
   ```bash
   cd backend
   npm install