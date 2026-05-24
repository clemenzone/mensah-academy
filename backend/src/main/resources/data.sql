-- Seed data for Mensah Academy
-- Creates a teacher account and sample courses

-- Insert a teacher user (password: Teacher123)
INSERT IGNORE INTO users (id, email, password_hash, full_name, role, email_verified, suspended, failed_login_attempts, created_at, updated_at)
VALUES (1, 'teacher@mensahacademy.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Coach Mensah', 'TEACHER', true, false, 0, NOW(), NOW());

-- Insert sample courses (all PUBLISHED so they show in catalog)
INSERT IGNORE INTO courses (id, title, description, category, price, status, teacher_id, created_at, updated_at)
VALUES
(1, 'Introduction to Mathematics', 'Master the fundamentals of mathematics including algebra, geometry, and basic calculus. Perfect for students looking to build a strong foundation.', 'Mathematics', 29.99, 'PUBLISHED', 1, NOW(), NOW()),
(2, 'English Language Arts', 'Develop your reading comprehension, writing skills, and critical thinking through engaging lessons and practice exercises.', 'English', 24.99, 'PUBLISHED', 1, NOW(), NOW()),
(3, 'Basic Science & Nature', 'Explore the wonders of science from biology to physics. Hands-on experiments and interactive lessons make learning fun.', 'Science', 34.99, 'PUBLISHED', 1, NOW(), NOW()),
(4, 'African History & Culture', 'Discover the rich history and diverse cultures of Africa from ancient civilizations to modern achievements.', 'History', 19.99, 'PUBLISHED', 1, NOW(), NOW()),
(5, 'Computer Science Fundamentals', 'Learn programming basics, computational thinking, and problem-solving skills essential for the digital age.', 'Technology', 39.99, 'PUBLISHED', 1, NOW(), NOW()),
(6, 'Soccer Skills & Tactics', 'Improve your game with professional coaching on dribbling, passing, shooting, and match strategy.', 'Sports', 44.99, 'PUBLISHED', 1, NOW(), NOW());
