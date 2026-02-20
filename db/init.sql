CREATE DATABASE IF NOT EXISTS dailyactivity;
USE dailyactivity;

CREATE TABLE IF NOT EXISTS activities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category ENUM('Work', 'Study', 'Exercise', 'Personal', 'Other') DEFAULT 'Other',
    status ENUM('Pending', 'In Progress', 'Completed') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Sample data
INSERT INTO activities (title, description, category, status) VALUES
('Belajar Docker', 'Mengikuti webinar Docker Fundamentals for Developers', 'Study', 'In Progress'),
('Olahraga Pagi', 'Jogging 30 menit di taman', 'Exercise', 'Pending'),
('Review Pull Request', 'Review PR #42 dari tim backend', 'Work', 'Pending'),
('Baca Buku', 'Membaca buku "Clean Code" chapter 3', 'Personal', 'Pending'),
('Deploy Aplikasi', 'Deploy versi terbaru ke production server', 'Work', 'Completed');
