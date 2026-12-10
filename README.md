# Self Tracker – Level Up Your Real Life

Self Tracker is an RPG-inspired productivity application that helps users turn everyday tasks into quests. Users complete quests to earn XP, train character attributes, build daily streaks, claim mission rewards, and unlock achievements.

The application makes personal productivity more engaging by combining task management with role-playing game mechanics.

## Features

- **User Authentication:** Register and sign in using bcrypt-hashed passwords and HTTP-only JWT cookies.
- **Quest Management:** Create, list, search, filter, edit, complete, and delete personal quests.
- **XP and Rewards:** Earn difficulty-based XP and attribute points calculated securely by the backend.
- **Level Progression:** Level up by accumulating XP.
- **Character Attributes:** Improve character attributes by completing quests.
- **Daily Missions:** Complete daily challenges and claim bonus XP rewards.
- **Streak Tracking:** Maintain activity streaks using UTC-based dates.
- **Achievements:** Unlock achievements by reaching specific milestones.
- **Dashboard:** View character progress, XP, statistics, and quest activity.
- **Data Protection:** Protect user data through authentication and owner-scoped database queries.

## Screenshots

The following screenshots are captured from the running Self Tracker application.

### Dashboard

![Dashboard](screenshots/web-ss/dashboard.png)

### User Login

![Login Page](screenshots/web-ss/log-sin-in-page.png)

### Quest Management

![Quest Management](screenshots/web-ss/quest.png)

### Add New Quest

![Add Quest](screenshots/web-ss/add-quest.png)

### Daily Missions

![Daily Missions](screenshots/web-ss/daily-missions.png)

### Achievements

![Achievements]("C:\Users\POORNIMA\Desktop\self-tracker\screenshots\web-ss\achivements.png")

### Statistics

![Statistics](screenshots/web-ss/statistics.png)

## Project Demonstration

Watch the Self Tracker application demonstration:

[**Watch Self Tracker Demo Video**](self-tracker%20website%20demo.mp4)

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Lucide
- Recharts
- React Hot Toast

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Zod
- Helmet
- CORS
- express-rate-limit

### Testing
- Node.js built-in test runner
- Supertest
- Vitest
- React Testing Library

## Application Architecture

Self Tracker follows a client-server architecture with a React frontend, Express backend, and MongoDB database.

### Architecture Overview

```text
                 USER
                   |
                   v
          REACT FRONTEND
           (React + Vite)
                   |
                   | REST API Requests
                   v
          NODE.JS + EXPRESS
                   |
          ---------------------
          |         |         |
          v         v         v
      Routes   Middleware  Controllers
                              |
                              v
                         Services
                              |
                              v
                         MONGOOSE
                              |
                              v
                           MONGODB
```

### Architecture Components

- **Frontend:** Handles the user interface, routing, authentication state, dashboards, quests, and API communication.
- **Backend:** Provides REST APIs, authentication, request validation, quest management, and gamification logic.
- **Database:** MongoDB stores user accounts, quests, and daily activity records.
- **Authentication:** JWT-based authentication uses HTTP-only cookies to manage user sessions.
- **Game Logic:** The backend calculates XP rewards, attribute points, levels, streaks, and achievements.

## Project Structure

```text
self-tracker/
│
├── client/                     # React frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── test/
│
├── server/                     # Express backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── validators/
│
├── screenshots/
│   ├── codezero-ss/            # CodeZero activity evidence
│   └── web-ss/                 # Application screenshots
│
├── .gitignore
├── CODE0-LOG.md
├── README.md
└── self-tracker website demo.mp4
```

## Database Models

The application uses three main MongoDB models:

- **User:** Stores account details, XP, level, attributes, streak, and unlocked achievements.
- **Quest:** Stores quest owner, title, difficulty, trained attribute, backend-calculated reward, status, due date, and completion time.
- **DailyStat:** Stores daily activity, quest progress, XP earned, trained attributes, and claimed missions for each user and UTC date.

DailyStat uses a unique `{ user, date }` index to prevent duplicate daily records.

Password hashes are excluded from normal User queries and safe API responses.

## Game Rules and XP System

The backend is the source of truth for reward calculations. Clients cannot choose their own XP or attribute rewards.

| Difficulty | XP Reward | Attribute Points |
|---|---:|---:|
| Easy | 10 | 1 |
| Medium | 25 | 2 |
| Hard | 50 | 3 |
| Epic | 100 | 5 |

### Level Calculation

```javascript
level = Math.floor(totalXp / 100) + 1;
```

Progress in the current level:

```javascript
progress = totalXp % 100;
```

### Daily Mission Rewards

| Daily Mission | Bonus XP |
|---|---:|
| Daily Warm-Up | 15 XP |
| Attribute Explorer | 20 XP |
| Daily Trio | 30 XP |

Each daily mission can be claimed once per UTC day.

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- MongoDB
- npm
- Git (for repository management)

Start your local MongoDB service before running the backend.

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd self-tracker
```

### 2. Configure Environment Variables

Create a `.env` file inside the `server` directory using `server/.env.example` as a reference.

Example:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/self-tracker
JWT_SECRET=<your-generated-random-secret>
```

Generate a secure JWT secret using PowerShell:

```powershell
Set-Location .\server

$secret = node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"

Add-Content .\.env "JWT_SECRET=$secret"
```

Do not share or commit your `.env` file.

The repository `.gitignore` excludes local environment files while allowing `.env.example`.

### 3. Install Backend Dependencies

```powershell
Set-Location .\server
npm install
```

### 4. Install Frontend Dependencies

```powershell
Set-Location ..\client
npm install
```

## Running the Application

Start the backend and frontend in separate terminals.

### Backend

```powershell
Set-Location .\server
npm run dev
```

The backend API runs at:

`http://localhost:5000`

### Frontend

```powershell
Set-Location .\client
npm run dev
```

Open the frontend in your browser:

`http://localhost:5173`

The backend health endpoint is:

`http://localhost:5000/api/health`

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register and start a session |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Clear the session cookie |
| GET | `/api/auth/me` | Return the current user or null |
| GET / POST | `/api/quests` | List or create owned quests |
| GET / PATCH / DELETE | `/api/quests/:id` | Read or modify a pending owned quest |
| POST | `/api/quests/:id/complete` | Complete a quest and apply rewards |
| GET | `/api/daily-missions` | Read today's mission progress |
| POST | `/api/daily-missions/:id/claim` | Claim a completed mission |
| GET | `/api/player/profile` | Character profile and level progress |
| GET | `/api/player/stats` | Quest totals and today's activity |
| GET | `/api/player/activity` | Seven days of XP and quest activity |
| GET | `/api/stats/dashboard` | Dashboard data |
| GET | `/api/stats/achievements` | Locked and unlocked achievements |
| GET | `/api/stats` | Statistics and chart data |

Authentication uses an HTTP-only, SameSite=Strict cookie. In production, the cookie is marked Secure. Deploy the client and API under compatible same-site domains and configure `CLIENT_URL` to the exact client origin.

## Testing and Quality Checks

### Backend Tests

MongoDB must be available before running backend integration tests.

```powershell
Set-Location .\server
npm test
npm audit
```

### Frontend Tests

```powershell
Set-Location .\client
npm test
npm run lint
npm run build
```

The backend integration tests use separate local database names:

- `self-tracker-auth-test`
- `self-tracker-quest-test`

They remove the test records they create. Use a dedicated test MongoDB instance or test connection rather than a production database when executing tests.

### Manual Testing

The following major workflows were manually tested:

- User registration
- User login
- Dashboard and player information
- Quest creation
- Quest completion
- XP and attribute rewards
- Duplicate quest completion
- Daily mission progress and claiming
- Achievement progress
- Logout and protected-page access

## AI Development Experience – Code0

The Code0 VS Code extension was used during the development process to assist with application understanding, source-code analysis, security reviews, integration reviews, and test coverage evaluation.

Code0 helped identify potential issues and improvement opportunities. Its findings were independently checked against the relevant source files.

### Development Activities Performed Using Code0

**1. Backend Architecture and Security Review**

- Reviewed authentication, JWT handling, middleware, API structure, and database interactions.
- Identified potential security and scalability concerns.
- Independently inspected the relevant backend source files to verify the findings.

**2. Quest Completion and Gamification Logic Review**

- Reviewed quest ownership checks, quest completion, XP rewards, attribute updates, and duplicate reward prevention.
- Examined the reward calculation and idempotency implementation.
- Independently verified the relevant quest controllers, models, and services.

**3. Frontend–Backend Integration Review**

- Reviewed API endpoints, request methods, payloads, authentication handling, and frontend integration.
- Compared frontend API calls with backend routes and controllers.
- Independently checked the relevant React and Express source files.

**4. Frontend UI/UX and Accessibility Review**

- Reviewed frontend components, form submission handling, loading and error states, and accessibility considerations.
- Identified potential usability and accessibility improvements.
- Independently inspected the relevant React components and CSS files.

**5. Backend and Frontend Test Coverage Review**

- Reviewed existing backend and frontend tests.
- Identified missing test scenarios and potential test coverage gaps.
- Independently checked test files and assertions to verify the reported findings.

### Code0 Activity Evidence

The five Code0 activities, their prompts, review outputs, independent verification, and outcomes are documented in:

`CODE0-LOG.md`

Supporting screenshots are available in:

`screenshots/codezero-ss/`

Code0 was used as a development assistant. Implementation decisions and independent verification remained my responsibility.

## Known Limitations and Future Improvements

The source-code reviews identified the following areas for improvement:

- Logout clears the authentication cookie, but an already copied JWT is not revoked immediately and can remain valid until expiration.
- Quest and daily mission reward operations update multiple MongoDB documents. Without transaction support, an interrupted operation can leave a partial update until retry reconciliation.
- Quest listing and some idempotency tracking arrays are currently unbounded.
- Duplicate quest creation can occur if the frontend submits multiple requests before the first request completes.
- Some frontend loading and error states can be improved.
- Additional automated tests are needed for concurrent requests, cross-user modification attempts, and authentication edge cases.

### Future Improvements

- Implement stronger token revocation.
- Improve duplicate submission protection.
- Use transaction-backed reward updates with a MongoDB replica set.
- Add password reset and email verification.
- Expand automated test coverage.
- Add advanced reporting and data export.
- Deploy the application and configure monitored database backups.

## Conclusion

Self Tracker demonstrates how role-playing game mechanics can make everyday productivity more engaging. It combines task management, gamification, authentication, data persistence, and progress tracking in a full-stack web application built with React, Node.js, Express, and MongoDB.
