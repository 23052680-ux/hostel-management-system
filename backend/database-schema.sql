-- Hostel Management System Database Schema
-- Run this script in MySQL to create the database

CREATE DATABASE IF NOT EXISTS hostel_db;
USE hostel_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL
);

-- Rooms Table
CREATE TABLE IF NOT EXISTS rooms (
    room_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(50) NOT NULL UNIQUE,
    room_type VARCHAR(50) NOT NULL,
    capacity INT NOT NULL,
    availability BOOLEAN NOT NULL DEFAULT TRUE
);

-- Students Table
CREATE TABLE IF NOT EXISTS students (
    student_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50),
    address VARCHAR(255),
    course VARCHAR(100),
    joining_date DATE,
    room_id BIGINT,
    FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE SET NULL
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    payment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date DATE,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

-- Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
    complaint_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    description TEXT NOT NULL,
    submitted_date DATE,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

-- Insert Sample Admin User (Password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@hostel.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'ADMIN');

-- Insert Sample Rooms
INSERT INTO rooms (room_number, room_type, capacity, availability) VALUES
('101', 'Single', 1, TRUE),
('102', 'Single', 1, TRUE),
('201', 'Double', 2, TRUE),
('202', 'Double', 2, TRUE),
('301', 'Triple', 3, TRUE),
('302', 'Triple', 3, FALSE),
('401', 'Four-Seater', 4, TRUE),
('402', 'Four-Seater', 4, TRUE);

-- Insert Sample Students
INSERT INTO students (name, email, phone, address, course, joining_date, room_id) VALUES
('John Smith', 'john@example.com', '1234567890', 'New York', 'Computer Science', '2024-01-15', NULL),
('Jane Doe', 'jane@example.com', '9876543210', 'California', 'Engineering', '2024-02-01', NULL),
('Mike Johnson', 'mike@example.com', '5551234567', 'Texas', 'Business', '2024-01-20', NULL);

-- Sample Payments
INSERT INTO payments (student_id, amount, payment_date, status) VALUES
(1, 5000.00, '2024-01-15', 'COMPLETED'),
(2, 5000.00, '2024-02-01', 'COMPLETED'),
(3, 3000.00, '2024-03-01', 'PENDING');

-- Sample Complaints
INSERT INTO complaints (student_id, description, submitted_date, status) VALUES
(1, 'AC not working in room 201', '2024-03-10', 'PENDING'),
(2, 'Water leakage in bathroom', '2024-03-12', 'IN_PROGRESS'),
(3, 'WiFi connectivity issues', '2024-03-15', 'RESOLVED');
