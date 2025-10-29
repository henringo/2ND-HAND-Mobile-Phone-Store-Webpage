# OldPhoneDB

## Project Overview

OldPhoneDB is a full‑stack marketplace for buying and selling used phones. It features a React frontend styled with MUI, a Node/Express API, and MongoDB for persistence. Users can browse, search, and review phones; authenticated users can manage their own listings and carts; administrators can moderate users and listings.

### What you get at a glance
- **Modern UI**: React + MUI with protected routes and light integration for cart state.
- **Robust API**: Express with JWT authentication, granular user and admin guards, and structured models for users, phones, reviews, carts, transactions, and wishlists.
- **Operational tooling**: Email verification, password reset, admin inactivity timeout, and safe file uploads (multer) for listing images.
- **DX**: Local dev uses `http://localhost:3000` (frontend) and `http://localhost:3002` (backend) with a shared Axios client and clean interceptors.

## Architecture & Semantics

### High-level architecture
- **Frontend** (`src/`)
  - `App.js` defines routes for public pages (home, search, details, wishlist, checkout, auth, email verify, reset password) and a `ProtectedRoute` for the profile page.
  - `CustomThemeProvider` provides the design system and `CartContext` exposes cart item count and a fetch helper.
  - `utils/axios.js` centralizes API calls with a base URL, auth header injection, and smart error handling (preserves token for password validation failures; redirects on 401/403; admin inactivity handling).
- **Backend** (`backend/`)
  - `app.js` wires middlewares (sessions, JSON, CORS), static assets, and mounts route modules.
  - `server.js` connects to MongoDB and starts the server.
  - Routes are split by domain: `auth`, `user`, `phone`, `review`, `cart`, `wishlist`, `transaction`, and `admin`.
  - `middleware/auth.js` verifies user JWTs; `middleware/adminAuth.js` handles admin login with an inactivity timeout and protects admin routes.
- **Database** (MongoDB via Mongoose)
  - `models/user.js`: identity, verification/reset tokens, `isAdmin`, `active`, `lastLogin`.
  - `models/phone.js`: listing fields, seller ref, stock/price, enable/disable, and cart count helper.
  - Additional models (reviews, cart, wishlist, transaction) back their respective routes.

### Core domain concepts
- **User**: Can sign up, verify email, log in, update profile (requires current password), and change password (email notification sent). Admins are flagged with `isAdmin` and can be subject to separate admin token rules.
- **Phone listing**: Created by authenticated users with image upload; can be toggled enabled/disabled by owner or admin; deletions clean up uploaded images unless they are default catalog images.
- **Review**: Tied to a phone and reviewer; contributes to best‑seller ranking (average rating with a minimum review threshold).
- **Cart & Wishlist**: Standard add/remove/update flows; checkout endpoint assembles purchase payloads.
- **Admin**: Dedicated login using configured admin credentials; can list/toggle/delete users, and moderate/inspect listings and reviews.

### API surface (selected)
- `POST /api/auth/signup` → create unverified user and send verification email.
- `POST /api/auth/login` → JWT for verified, active users; returns user profile.
- `GET /api/auth/verify-email?token=...` → mark user verified.
- `POST /api/auth/forgot-password` / `POST /api/auth/reset-password` → email flow with time‑boxed token.
- `GET /api/phone` / `/soldoutsoon` / `/bestseller` / `/search?q=` → catalog queries.
- `GET /api/phone/:id` → phone + reviews + seller metadata.
- Authenticated: `POST /api/phone` (create with image), `GET /api/phone/user/listings`, `PUT /api/phone/:id/toggle`, `DELETE /api/phone/:id`.
- Admin‑guarded: `GET /api/user`, `PUT /api/user/toggle/:id`, `DELETE /api/user/delete/:id`, `PUT /api/phone/toggle/:id`, `PUT /api/phone/update/:id`, `GET /api/phone/users/:userId`, `GET /api/phone/review/:phoneId`, `GET /api/phone/count/:phoneId`.

### Auth and security semantics
- **JWT for users**: Bearer token stored client‑side; validated by `middleware/auth.js` and attached to `req.user`.
- **Admin token**: Separate JWT with `role: 'admin'` and `lastActivity`; `verifyAdminToken` enforces an inactivity timeout and role.
- **Email flows**: Nodemailer transporter configured via environment; verification/reset links use `SERVER_URL` to route the user back to the frontend.
- **CORS**: Explicitly allows `http://localhost:3000` and standard REST methods.
- **Uploads**: Multer saves images under `backend/database/phone_default_images/` and responses return a relative path served statically by Express.

### Data flow walkthrough
1. A visitor browses the catalog (public endpoints).
2. On signup, the system creates an unverified user with a one‑day verify token and emails a link.
3. After verification and login, the client stores the JWT and includes it on requests via the Axios interceptor.
4. Sellers create listings with an image; the server persists the image, stores the path, and returns the created listing.
5. Admins authenticate via admin endpoints and perform moderation actions; inactivity leads to session expiry and redirect.

### Configuration and ports
- Frontend dev: `http://localhost:3000`
- Backend dev: `http://localhost:3002` (see `src/utils/axios.js`)
- MongoDB: default `mongodb://localhost:27017`

> Note: The API server expects `MONGODB_URI` (as used by `backend/server.js`). Ensure your `.env` uses `MONGODB_URI`, not `MONGO_URI`.

## Table of Contents
1. [Install Dependencies](#install-dependencies)
2. [Configure Environment Variables](#configure-environment-variables)
3. [Start MongoDB](#start-mongodb)
4. [Seed the Database](#seed-the-database)
5. [Run the Server](#run-the-server)
6. [Frontend Setup](#frontend-setup)
   - [Available Scripts](#available-scripts)
7. [Notes](#notes)

---

## 1. Install Dependencies

At the **project root**:

```bash
npm install
```

This installs all backend (and frontend) dependencies, including Express, Mongoose, bcrypt, JWT, and nodemailer.

---

## 2. Configure Environment Variables

Create a `.env` file in the project root with the following keys:

```dotenv
# MongoDB connection
MONGO_URI=mongodb://localhost:27017/oldphonedb

# JWT (for auth)
JWT_SECRET=your_jwt_secret_here

# SMTP (for email verification)
EMAIL_HOST=smtp.mailtrap.io      # or your SMTP host
EMAIL_PORT=2525                 # Mailtrap port
EMAIL_USER=your_mailtrap_user
EMAIL_PASS=your_mailtrap_pass

# Base URL for verification links
SERVER_URL=http://localhost:3000

# Frontend API endpoint
REACT_APP_BACKEND_API=http://localhost:3002
```

> **Note:** If using a different SMTP provider (Gmail, SendGrid, etc.), replace the host, port, username, and password accordingly.

---

## 3. Start MongoDB

As a service (Linux/WSL):

```bash
sudo service mongod start
```

Verify MongoDB is listening on port 27017:

```bash
netstat -tln | grep 27017
```

---

## 4. Seed the Database

Populate initial users, phones, reviews, and an admin account:

```bash
node backend/scripts/seed.js
```

You should see output like:

```
Connected to MongoDB
Deleted existing data
Inserted users: 500
Inserted admin user: <admin_id>
Inserted phones: 52
Inserted reviews: 158
```

---

## 5. Run the Server

Start the Express API:

```bash
node backend/server.js
```

You should see:

```
Connected to MongoDB
Server is running on port 3000
```

---

## 6. Frontend Setup

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

### Available Scripts

In the project directory, you can run:

#### `npm start`

Runs the app in development mode.  
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.  
The page will reload when you make changes and you may see lint errors in the console.

#### `npm test`

Launches the test runner in interactive watch mode.  
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

#### `npm run build`

Builds the app for production to the `build` folder.  
It bundles React in production mode and optimizes the build for the best performance.  
The build is minified and the filenames include content hashes.  
Your app is ready to be deployed!  
See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

#### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**  
If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time.  
This will copy all configuration files and transitive dependencies (webpack, Babel, ESLint, etc.) into your project so you have full control over them.  
All commands except `eject` will still work, but they will point to the copied scripts so you can tweak them.  

---

## 7. Notes

- Henry’s note: new upload images to add listing are based on `<title>_<brand>_<user>`.
- Ensure that the environment variables match those used across backend and frontend.
- Admin Credentials:
   Username: admin@gmail.com
   Password: AdminSecure12_