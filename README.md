# Hostel Management System

A full-stack Hostel Management System with Spring Boot backend and React frontend.

## Tech Stack
- **Backend:** Spring Boot 3.2 (Java 17)
- **Frontend:** React 18
- **Database:** MySQL
- **Authentication:** JWT
- **Email:** JavaMailSender

## Project Structure
```
Stack_Pro/
├── backend/                 # Spring Boot Backend
│   ├── src/main/java/com/hostel/
│   │   ├── controller/     # REST Controllers
│   │   ├── service/        # Business Logic
│   │   ├── repository/      # JPA Repositories
│   │   ├── entity/         # JPA Entities
│   │   ├── dto/            # Data Transfer Objects
│   │   ├── config/          # Security & JWT Config
│   │   └── exception/      # Exception Handling
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── database-schema.sql  # MySQL Schema
│   └── pom.xml
│
└── frontend/                # React Frontend
    ├── src/
    │   ├── pages/          # React Pages
    │   ├── services/       # API Services
    │   ├── utils/          # Helper Functions
    │   ├── components/
    │   └── App.js
    └── package.json
```

## Setup Instructions

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8.0+
- Maven 3.8+

### Backend Setup

1. **Configure MySQL Database**
   - Create database: `CREATE DATABASE hostel_db;`
   - Update credentials in `backend/src/main/resources/application.properties`

2. **Configure Email (Optional)**
   - Update SMTP settings in `application.properties`:
     ```
     spring.mail.username=your-email@gmail.com
     spring.mail.password=your-app-password
     ```

3. **Run Backend**
   ```bash
   cd backend
   mvn clean install
   mvn spring-boot:run
   ```

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Run Frontend**
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login

### Students (Admin only)
- `GET /api/students` - Get all students
- `POST /api/students` - Create student
- `PUT /api/students/{id}` - Update student
- `DELETE /api/students/{id}` - Delete student

### Rooms
- `GET /api/rooms` - Get all rooms
- `POST /api/rooms` - Create room
- `GET /api/rooms/available` - Get available rooms

### Payments
- `GET /api/payments` - Get all payments
- `POST /api/payments` - Create payment
- `PUT /api/payments/{id}/status` - Update payment status

### Complaints
- `GET /api/complaints` - Get all complaints
- `POST /api/complaints` - Submit complaint
- `PUT /api/complaints/{id}/status` - Update complaint status

### Dashboard
- `GET /api/dashboard` - Get dashboard statistics

## Default Admin Credentials
- Email: admin@hostel.com
- Password: admin123

## Features
- JWT Authentication with Role-based Access Control
- Student Management (CRUD)
- Room Management with availability tracking
- Payment tracking and management
- Complaint submission and status tracking
- Email notifications for key actions
- Dashboard with statistics
- Search and filter functionality
