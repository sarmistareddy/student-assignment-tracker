# Student Assignment Tracker

Student Assignment Tracker is a full-stack web application for organizing academic assignments. It allows users to create, view, edit, search, filter, and delete assignments, while showing status and deadline information.

The React frontend communicates with an Express REST API, and assignment data is stored in MongoDB through Mongoose.

## Live Demo

- **Frontend:** https://student-assignment-tracker-frontend.vercel.app
- **Backend API:** https://student-assignment-tracker-backend.vercel.app
- **GitHub:** https://github.com/sarmistareddy/student-assignment-tracker

## Features

- Add assignments with a title, subject, description, due date, and status
- Edit existing assignments
- Delete assignments with a browser confirmation
- Display assignments from newest to oldest
- Search assignments by title or subject
- Filter assignments by:
  - All statuses
  - Pending
  - In Progress
  - Completed
- View dashboard counts for:
  - Total assignments
  - Pending assignments
  - In-progress assignments
  - Completed assignments
  - Overdue assignments
  - Assignments due within three days
- Display deadline labels:
  - Completed
  - Overdue
  - Due Soon
  - Upcoming
- Show loading states, success messages, and API error messages

## Screenshots

### Assignment Dashboard

![Assignment Dashboard](screenshots/01-assignment-dashboard.png)

Overview of the assignment dashboard and its progress statistics.

### Search and Status Filtering

![Search and Status Filtering](screenshots/02-search-filter.png)

Search by assignment title or subject and filter assignments by status.

### Deadline Tracking

![Deadline Tracking](screenshots/03-deadline-tracking.png)

Visual deadline categories for completed, overdue, due-soon, and upcoming assignments.

### API Create and Read

![API Create and Read](screenshots/04a-api-read.png)

API demonstration for creating and retrieving assignment records.

### API Update and Delete

![API Update and Delete](screenshots/04b-api-update-delete.png)

API demonstration for updating and deleting assignment records.

### Invalid JSON Error Handling

![Invalid JSON Error Handling](screenshots/05-json-error-handling.png)

Example of invalid JSON input and the resulting error response.

### GitHub Repository Commit

![GitHub Repository Commit](screenshots/06-github-commit.png)

Repository commit history showing the implemented project changes.

## Testing Results

The following scenarios were manually executed and verified:

### 1. Assignment Management

- Create, edit, and delete assignments.
- Required-field validation.
- Multiple assignments.
- MongoDB data persistence after browser refresh.
- Newest assignments displayed first.

### 2. Search and Filtering

- Search assignments by title.
- Search assignments by subject.
- Filter assignments by Pending, In Progress, and Completed.
- Combine search with status filtering.

### 3. Deadline Tracking

- Overdue assignments.
- Assignments due today and within three days.
- Upcoming assignments.
- Completed assignments excluded from the overdue count.

### 4. Dashboard

- Total assignments count.
- Pending, In Progress, and Completed counts.
- Overdue count.
- Dashboard updates after editing and deleting assignments.

### 5. Backend API

- Health check and GET all assignments.
- POST, PUT, and DELETE operations.
- Required-field and invalid-status validation.
- Invalid and non-existent MongoDB IDs.
- Optional description and default Pending status.
- Malformed JSON and null JSON handled with clean HTTP 400 JSON responses.

### 6. User Interface

- Submit and delete loading indicators.
- Friendly backend-unavailable error.
- Mobile responsive layout.
- Empty assignment list handling.

## Technology Stack

### Frontend

- React
- Vite
- Axios
- CSS

### Backend

- Node.js
- Express
- Mongoose
- MongoDB
- CORS
- dotenv

## Project Structure

```text
student-assignment-tracker/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── models/
│   │   └── Assignment.js         # Assignment schema
│   ├── routes/
│   │   └── assignmentRoutes.js   # Assignment API routes
│   ├── server.js                 # Express server configuration
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── services/
│   │   │   └── api.js            # Axios API configuration
│   │   ├── App.jsx               # Application interface and logic
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB, either locally or through MongoDB Atlas

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/sarmistareddy/student-assignment-tracker.git
cd student-assignment-tracker
```

### 2. Configure and start the backend

Create `backend/.env` and configure `PORT` and `MONGO_URI` before starting the backend:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

```bash
cd backend
npm install
npm run dev
```

The backend starts on `http://localhost:5000` unless a different `PORT` is configured.

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite frontend uses `http://localhost:5173` by default.

## Environment Variables

Create a `backend/.env` file based on the backend configuration. The application reads these variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

- `PORT` is optional and defaults to `5000`.
- `MONGO_URI` is required for connecting to MongoDB.

Do not commit the real MongoDB connection string or any credentials. Keep `.env` files private.

For local development, the frontend defaults to:

http://localhost:5000/api/assignments

For deployment, configure the following environment variable:

VITE_API_URL=https://student-assignment-tracker-backend.vercel.app/api/assignments

## API Endpoints

The backend exposes the following endpoints under `/api/assignments`:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/assignments` | Retrieve all assignments, newest first |
| `POST` | `/api/assignments` | Create a new assignment |
| `PUT` | `/api/assignments/:id` | Update an assignment by MongoDB ID |
| `DELETE` | `/api/assignments/:id` | Delete an assignment by MongoDB ID |
| `GET` | `/api/health` | Check that the backend is running |

The root route `GET /` confirms that the API is running.

### Assignment Request Body

```json
{
  "title": "Complete Science Report",
  "subject": "Science",
  "description": "Prepare and submit the laboratory report",
  "dueDate": "2026-12-20",
  "status": "Pending"
}
```

Allowed status values are:

- `Pending`
- `In Progress`
- `Completed`

On create, `status` defaults to `Pending` and `description` defaults to an empty string when omitted.

## Validation

The backend validates assignment data before creating or updating a record.

- Title must be a non-empty string.
- Subject must be a non-empty string.
- Due date must be provided and parseable as a valid date.
- Status must be one of the allowed values when provided.
- MongoDB assignment IDs must be valid ObjectIds for update and delete operations.

The Mongoose assignment model also defines required fields, string trimming, the status enum, and default values.

## Error Handling

The backend returns JSON responses with `success` and `message` fields.

- `400 Bad Request` is used for invalid assignment fields or invalid assignment IDs.
- `404 Not Found` is used when an assignment cannot be found for an update or delete operation.
- `500 Internal Server Error` is used for unexpected database or server errors.
- Unknown API routes return `404` with `Route not found`.

The frontend displays operation-specific success and error messages. If the server cannot be reached, it tells the user that the server connection failed or that the backend should be checked.

## Available Scripts

### Backend

Run from the `backend` directory:

```bash
npm run dev    # Start with nodemon
npm start      # Start with node
```

### Frontend

Run from the `frontend` directory:

```bash
npm run dev      # Start the Vite development server
npm run build    # Create a production build
npm run lint     # Run ESLint
npm run preview  # Preview the production build
```


## AI-Assisted Development – Code0

I used the Code0 VS Code extension during development to assist with understanding, implementing, reviewing, testing, and documenting the application.

### Development Activities

**1. Project Understanding and Architecture Review**
- Used Code0 to inspect the existing project structure and understand the frontend-backend architecture.
- Independently verified the folder structure and application flow.

**2. Backend API and Validation Review**
- Used Code0 to review CRUD operations, request validation, and error handling.
- Tested GET, POST, PUT, and DELETE endpoints using PowerShell and verified the database operations.

**3. Frontend Functionality Review**
- Used Code0 to review assignment management, search, status filtering, and deadline tracking.
- Independently tested these features in the browser.

**4. Testing and Debugging**
- Used Code0 to prepare a manual testing checklist and identify potential edge cases.
- Executed the test cases and verified the actual application responses.

**5. Documentation and Code Quality**
- Used Code0 to review and improve README documentation and identify possible improvements.
- Reviewed the suggested changes before applying them.

### Outcome

Code0 assisted throughout development, debugging, testing, and documentation. All applied suggestions were reviewed, and the application workflows were independently tested before deployment.
 applying changes.

## Future Improvements

- Add user authentication and separate assignments by account
- Add reminder notifications for approaching deadlines
- Support pagination or server-side filtering for large assignment lists
- Add field-level character limits and stronger date validation
- Improve handling of invalid stored dates
- Configure the API URL through a frontend environment variable
- Add automated backend and frontend tests
- Improve accessibility and keyboard navigation
- Add deployment configuration for the frontend and backend

## Author

**Gurka Sarmista**

GitHub: https://github.com/sarmistareddy

