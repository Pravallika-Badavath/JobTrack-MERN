
# JobTrack – Job Application Management System

## Project Overview

JobTrack is a MERN stack web application designed to help job seekers manage and track their job applications in one place.

Users can add job applications, update application details, track interview schedules, monitor application statuses, and delete applications when they are no longer needed.

## Features

- **Dashboard:** View total applications and application status statistics.
- **Add Applications:** Store company name, job role, location, application date and other details.
- **Edit Applications:** Update existing application information.
- **Delete Applications:** Remove applications that are no longer required.
- **Search:** Search applications by relevant details.
- **Status Filters:** Filter applications based on their current status.
- **Interview Tracking:** Store interview dates and view upcoming interviews.
- **Analytics:** Visualize application statistics.
- **Form Validation:** Validate user inputs before submitting.
- **Responsive Design:** Supports desktop, tablet and mobile screens.

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas

### Development Tools
- Visual Studio Code
- Git and GitHub
- Code0 VS Code Extension
- Postman (if used for API testing)

## Project Structure

```text
jobtrack/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd jobtrack
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

http://localhost:5000

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal, usually:

http://localhost:5173

## Application Workflow

1. Open the JobTrack dashboard.
2. Add a new job application.
3. View saved applications.
4. Search and filter applications.
5. Update application details and status.
6. Track upcoming interviews.
7. Delete applications when required.

## Testing

The following workflows were manually tested:

- Creating a job application.
- Retrieving saved applications.
- Updating application details.
- Searching and filtering applications.
- Deleting applications.
- Verifying data persistence after refreshing.
- Tracking upcoming interviews.
- Updating application statuses.

## Code0 AI Tool Usage

The Code0 VS Code extension was used during development to assist with code review and improvement.

### Development Activities

1. **App.jsx Review:** Used Code0 to review dashboard logic, state management and application handling. Independently checked the suggestions and made improvements.

2. **ApplicationForm.jsx Review:** Used Code0 to identify potential date validation, input validation and form handling issues.

3. **CSS Review:** Used Code0 to identify responsive design, keyboard accessibility, focus indicators and layout improvement opportunities.

4. **Independent Verification:** Tested the application manually after implementing improvements to verify that the main workflows continued to work correctly.

## Future Enhancements

- User authentication and individual accounts.
- Email reminders for upcoming interviews.
- Advanced analytics and reports.
- Export applications to CSV or PDF.

## Author

Pravallika  
B.Tech – Computer Science and Engineering

## License

This project is developed as part of a software development practical assessment.


## output

### JobTrack Dashboard
![Dashboard 1](screenshots/dashboard1.png.png)

![Dashboard 2](screenshots/dashboard2.png.png)

![Dashboard 3](screenshots/dashboard3.png.png)

### Add Application Form
![Application Form](screenshots/application.png.png)
