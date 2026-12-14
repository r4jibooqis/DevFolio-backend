# DevFolio Backend

Backend API for the DevFolio portfolio/dashboard project. It is built with Express, Supabase, cookie-based authentication, Google/Gmail integration, and file uploads for project and user profile data.

## Tech Stack

- Node.js 22+
- Express
- Supabase
- Multer
- Google APIs
- Cookie Parser
- CORS
- dotenv

## Getting Started

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000

SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SUPABASE_STORAGE_URL=your_supabase_storage_url

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Start the server:

```bash
npm start
```

For development:

```bash
npm run dev
```

> `npm run dev` uses `nodemon`, so install it if it is not already available.

## API Overview

Base URL:

```text
http://localhost:5000/api
```

Main route groups:

- `/auth` - login, signup, logout, current user, and credential updates
- `/auth/google` - Google account connection and Gmail actions
- `/experience` - portfolio experience management
- `/projects` - portfolio project management with image upload support
- `/skills` - portfolio skill management
- `/user-info` - user profile information
- `/emailjs-keys` - EmailJS key management

Health check:

```text
GET /
```

Returns:

```text
server is running!
```

## Project Structure

```text
DevFolio-backend/
+-- routes/
|   +-- auth/
|   +-- dashboardAPI/
|   +-- lib/
|   +-- middlewares/
|   +-- index.js
+-- public/
+-- app.js
+-- package.json
+-- README.md
```

## Notes

- CORS is configured with `FRONTEND_URL`.
- Supabase is attached to each request as `req.supabase`.
- Protected routes use the auth middleware in `routes/middlewares/auth.middleware.js`.
- Uploaded public assets are served from the `public` folder.
