# Medical Information Management System (MIMS)

## Project Overview
A comprehensive Medical Information Management System designed for a school clinic. The system enables digital management of patient records, appointments, checkups, and administrative tasks.

## Technology Stack
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Replit built-in)
- **Styling**: Custom CSS with clinic color scheme

## Color Scheme
- Dark Green: #0d4f3f
- Light Green: #4a9d7e
- White: #ffffff
- Gold: #d4af37
- Black: #1a1a1a

## Key Features
1. **Patient Management**: Register and manage patient information
2. **Online Form Templates**: Create digital forms for different medical papers (dental, BMI, general checkup)
3. **OCR Support**: Upload old paper records and convert to text (requires OpenAI API)
4. **Medical History**: View complete patient medical history
5. **Checkup Management**: Manage different checkup types (dental, BMI, vision, etc.)
6. **Appointment Scheduling**: Book and manage appointments with date/time
7. **Waiting List**: Automatic scheduling when appointments are cancelled
8. **Free Checkup Scheduling**: Schedule and announce free checkups from school
9. **News & Announcements**: Post clinic news (Facebook integration available)
10. **Doctor Schedule**: View doctor availability and upcoming appointments
11. **Google Forms Integration**: Import appointments from Google Forms (API endpoint ready)

## Project Structure
```
├── server/
│   └── index.js          # Express backend with all API endpoints
├── src/
│   ├── components/       # React components
│   │   ├── Dashboard.jsx
│   │   ├── Patients.jsx
│   │   ├── Appointments.jsx
│   │   ├── MedicalRecords.jsx
│   │   ├── Templates.jsx
│   │   ├── Checkups.jsx
│   │   ├── WaitingList.jsx
│   │   ├── News.jsx
│   │   └── DoctorSchedule.jsx
│   ├── App.jsx           # Main application
│   ├── main.jsx          # React entry point
│   └── index.css         # Global styles
├── index.html
├── vite.config.js
└── package.json
```

## Database Schema
- **users**: System users (doctors, staff)
- **patients**: Patient information
- **doctors**: Doctor profiles and specializations
- **medical_templates**: Form templates for different medical papers
- **medical_records**: Patient medical records
- **checkup_types**: Available checkup types
- **appointments**: Scheduled appointments
- **waiting_list**: Patients waiting for appointments
- **free_checkup_schedules**: Scheduled free checkups
- **news_posts**: News and announcements

## Setup Instructions
1. Install dependencies: `npm install`
2. Run development server: `npm run dev`
3. Backend runs on port 3000
4. Frontend runs on port 5000

## External Integrations
- **OpenAI API** (Optional): For OCR image-to-text conversion
- **Facebook API** (Optional): For automatic news fetching
- **Google Forms** (Manual): Import appointments via `/api/google-form-import`

## Authentication
- Secure JWT-based authentication implemented
- Password hashing with bcrypt
- Default admin credentials:
  - Username: `admin`
  - Password: `admin123`
- Registration restricted to administrators only
- 24-hour session tokens

## Security Features
- Passwords hashed with bcrypt (salt rounds: 10)
- JWT token-based authentication
- Protected API endpoints
- Role-based access control (admin, doctor, staff)
- Secure session management

## API Endpoints
All API endpoints (except auth endpoints) require valid JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Recent Changes
- Initial project setup (November 16, 2025)
- Complete database schema created
- All core features implemented
- UI design with clinic color scheme applied
- Secure authentication system with JWT and bcrypt implemented
- API protection added
- Integration guide created for external services
