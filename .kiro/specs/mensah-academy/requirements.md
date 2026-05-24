# Requirements Document

## Introduction

Mensah Academy is a digital learning platform built with Spring Boot (Java), Angular (TypeScript), and MySQL. The platform enables teachers to create and manage courses with video lessons, assignments, and quizzes. Students access paid courses through Stripe-gated enrollment. The platform includes a dedicated Mensah Soccer Academy page for parent enrollment of children in soccer and residential programs. Three user roles govern access: Student/Parent (combined), Teacher, and Admin.

## Glossary

- **Platform**: The Mensah Academy web application comprising the Spring Boot backend API and Angular frontend
- **Student_Parent**: A combined user role representing a student or parent who can browse courses, enroll, complete lessons, and enroll children in soccer programs
- **Teacher**: A user role that can create courses, upload video content, create assignments and quizzes, and grade student submissions
- **Admin**: A user role with full platform management capabilities including user management, course oversight, and system configuration
- **Course**: A structured learning unit containing video lessons, assignments, and quizzes, created and managed by a Teacher
- **Video_Lesson**: A lesson within a Course delivered via an embedded third-party video player (Vimeo, Cloudflare Stream, or Mux)
- **Assignment**: A task created by a Teacher within a Course that a Student_Parent must complete and submit for grading
- **Quiz**: An assessment within a Course consisting of questions that are automatically or manually graded
- **Enrollment**: The process by which a Student_Parent gains access to a Course after completing Stripe payment
- **Progress_Tracker**: The component that records and displays a Student_Parent's completion status across lessons, assignments, and quizzes
- **Soccer_Program**: A specialized enrollment offering on the Mensah Soccer Academy page for soccer training and residential programs
- **Stripe_Gateway**: The third-party payment integration used to process enrollment payments
- **Video_Provider**: A third-party video hosting service (Vimeo, Cloudflare Stream, or Mux) used to host and stream video lessons

## Requirements

### Requirement 1: User Registration

**User Story:** As a visitor, I want to register an account on the platform, so that I can access learning features based on my assigned role.

#### Acceptance Criteria

1. WHEN a visitor submits a registration form with valid email, password, and full name, THE Platform SHALL create a new user account and assign the Student_Parent role by default.
2. THE Platform SHALL require a minimum password length of 8 characters including at least one uppercase letter, one lowercase letter, and one digit.
3. WHEN a visitor submits a registration form with an email that already exists, THE Platform SHALL reject the registration and display an error message indicating the email is already in use.
4. WHEN registration is successful, THE Platform SHALL send a verification email to the registered email address.
5. IF a user attempts to log in before verifying their email, THEN THE Platform SHALL display a message prompting the user to verify their email.

### Requirement 2: User Authentication

**User Story:** As a registered user, I want to log in securely, so that I can access the platform features assigned to my role.

#### Acceptance Criteria

1. WHEN a user submits valid credentials (email and password), THE Platform SHALL authenticate the user and issue a JWT access token.
2. WHEN a user submits invalid credentials, THE Platform SHALL reject the login attempt and display an error message without revealing which field is incorrect.
3. IF a user fails authentication 5 times consecutively, THEN THE Platform SHALL lock the account for 15 minutes.
4. WHEN an authenticated user requests a logout, THE Platform SHALL invalidate the current session token.
5. THE Platform SHALL enforce role-based access control restricting Student_Parent, Teacher, and Admin users to their authorized endpoints and views.

### Requirement 3: Course Management

**User Story:** As a Teacher, I want to create and manage courses, so that I can deliver structured learning content to students.

#### Acceptance Criteria

1. WHEN a Teacher submits a course creation form with title, description, category, and price, THE Platform SHALL create a new Course and associate it with the Teacher.
2. WHEN a Teacher updates an existing Course's details, THE Platform SHALL persist the changes and reflect them to enrolled students.
3. WHEN a Teacher deletes a Course with no active enrollments, THE Platform SHALL remove the Course and all associated content.
4. IF a Teacher attempts to delete a Course with active enrollments, THEN THE Platform SHALL reject the deletion and display a message indicating active enrollments exist.
5. THE Platform SHALL display a paginated list of all published Courses to Student_Parent users on the course catalog page.
6. WHEN a Student_Parent searches for a Course by title or category, THE Platform SHALL return matching results within 2 seconds.

### Requirement 4: Video Lesson Management

**User Story:** As a Teacher, I want to upload and organize video lessons within a course, so that students can learn through video content.

#### Acceptance Criteria

1. WHEN a Teacher uploads a video file for a Course, THE Platform SHALL transmit the video to the configured Video_Provider and store the returned playback URL.
2. WHEN a Teacher specifies a lesson title, description, and order position, THE Platform SHALL create a Video_Lesson record associated with the Course.
3. WHEN an enrolled Student_Parent navigates to a Video_Lesson, THE Platform SHALL render the embedded video player from the Video_Provider.
4. IF the Video_Provider returns an upload error, THEN THE Platform SHALL display an error message to the Teacher and retain the lesson in draft state.
5. WHEN a Teacher reorders Video_Lessons within a Course, THE Platform SHALL update the display order for all enrolled students.

### Requirement 5: Stripe Payment Gating

**User Story:** As a Student/Parent, I want to pay for a course via Stripe, so that I can gain access to the course content.

#### Acceptance Criteria

1. WHEN a Student_Parent selects a paid Course and initiates enrollment, THE Platform SHALL create a Stripe Checkout session with the Course price and redirect the user to the Stripe payment page.
2. WHEN Stripe sends a successful payment webhook event, THE Platform SHALL create an Enrollment record granting the Student_Parent access to the Course.
3. WHILE a Student_Parent does not have an active Enrollment for a Course, THE Platform SHALL restrict access to that Course's lessons, assignments, and quizzes.
4. IF Stripe sends a payment failure webhook event, THEN THE Platform SHALL not create an Enrollment and SHALL display a payment failure notification to the Student_Parent.
5. THE Platform SHALL store a transaction record for each payment including amount, currency, Stripe payment intent ID, and timestamp.
6. WHEN a Student_Parent views their payment history, THE Platform SHALL display all past transactions with status and Course name.

### Requirement 6: Assignments

**User Story:** As a Teacher, I want to create assignments for my courses, so that I can assess student understanding through submitted work.

#### Acceptance Criteria

1. WHEN a Teacher creates an Assignment with title, instructions, due date, and maximum score, THE Platform SHALL associate the Assignment with the specified Course.
2. WHEN an enrolled Student_Parent submits an Assignment response before the due date, THE Platform SHALL store the submission and mark it as pending review.
3. IF a Student_Parent attempts to submit an Assignment after the due date, THEN THE Platform SHALL reject the submission and display a message indicating the deadline has passed.
4. WHEN a Teacher grades a submitted Assignment with a score and optional feedback, THE Platform SHALL update the submission record and notify the Student_Parent.
5. THE Platform SHALL allow Teachers to attach file upload requirements to an Assignment.

### Requirement 7: Quizzes

**User Story:** As a Teacher, I want to create quizzes for my courses, so that I can assess student knowledge with structured questions.

#### Acceptance Criteria

1. WHEN a Teacher creates a Quiz with title, time limit, and passing score, THE Platform SHALL associate the Quiz with the specified Course.
2. THE Platform SHALL support multiple question types for Quizzes: multiple choice, true/false, and short answer.
3. WHEN an enrolled Student_Parent submits a completed Quiz, THE Platform SHALL automatically grade multiple choice and true/false questions and calculate the total score.
4. WHEN a Quiz contains short answer questions, THE Platform SHALL mark those questions as pending Teacher review.
5. WHEN a Student_Parent completes a Quiz, THE Platform SHALL display the score and indicate whether the passing threshold was met.
6. IF a Student_Parent attempts to retake a Quiz that does not allow retakes, THEN THE Platform SHALL reject the attempt and display the previous score.

### Requirement 8: Student Progress Tracking

**User Story:** As a Student/Parent, I want to track my learning progress, so that I can see how far I have advanced in each course.

#### Acceptance Criteria

1. WHEN a Student_Parent completes a Video_Lesson (watches at least 90% of the video duration), THE Progress_Tracker SHALL mark that lesson as completed.
2. WHEN a Student_Parent submits an Assignment or Quiz, THE Progress_Tracker SHALL update the Course completion percentage.
3. THE Progress_Tracker SHALL calculate overall Course progress as the percentage of completed lessons, submitted assignments, and completed quizzes relative to total Course content.
4. WHEN a Student_Parent views their dashboard, THE Platform SHALL display progress bars for each enrolled Course showing completion percentage.
5. THE Platform SHALL display a summary of grades received for all graded Assignments and Quizzes within each Course.

### Requirement 9: Teacher Dashboard

**User Story:** As a Teacher, I want a dedicated dashboard, so that I can manage my courses, content, and student submissions in one place.

#### Acceptance Criteria

1. WHEN a Teacher logs in, THE Platform SHALL display the Teacher Dashboard showing a summary of all Courses created by that Teacher.
2. THE Platform SHALL display the count of enrolled students, pending assignment submissions, and pending quiz reviews for each Course on the Teacher Dashboard.
3. WHEN a Teacher selects a Course from the dashboard, THE Platform SHALL display management options for Video_Lessons, Assignments, and Quizzes.
4. WHEN a Teacher navigates to the grading section, THE Platform SHALL display a list of all pending submissions sorted by submission date.
5. THE Platform SHALL provide the Teacher with analytics showing average quiz scores and assignment completion rates per Course.

### Requirement 10: Admin Management Portal

**User Story:** As an Admin, I want a management portal, so that I can oversee all platform operations including users, courses, and payments.

#### Acceptance Criteria

1. WHEN an Admin logs in, THE Platform SHALL display the Admin Portal with navigation to user management, course management, payment records, and system settings.
2. WHEN an Admin searches for a user by name or email, THE Platform SHALL return matching user records with role and account status.
3. WHEN an Admin changes a user's role (Student_Parent, Teacher, or Admin), THE Platform SHALL update the user's permissions immediately.
4. WHEN an Admin suspends a user account, THE Platform SHALL revoke the user's active sessions and prevent further login until reactivation.
5. THE Platform SHALL provide the Admin with a paginated view of all Courses with options to unpublish or remove Courses that violate platform policies.
6. WHEN an Admin views the payments section, THE Platform SHALL display all Stripe transactions with filtering by date range, user, and Course.
7. THE Platform SHALL allow the Admin to create Teacher accounts directly and send invitation emails with temporary credentials.

### Requirement 11: Mensah Soccer Academy Page

**User Story:** As a Parent, I want a dedicated Soccer Academy page, so that I can enroll my children in soccer training and residential programs.

#### Acceptance Criteria

1. THE Platform SHALL provide a dedicated Mensah Soccer Academy page accessible from the main navigation.
2. THE Platform SHALL display available Soccer_Programs with program name, description, schedule, age group, and pricing.
3. WHEN a Student_Parent selects a Soccer_Program and submits a child enrollment form with child name, date of birth, and emergency contact, THE Platform SHALL validate the child's age against the program's age group requirement.
4. IF the child's age does not meet the Soccer_Program age group requirement, THEN THE Platform SHALL reject the enrollment and display a message indicating the age requirement.
5. WHEN a Student_Parent completes the enrollment form for a valid Soccer_Program, THE Platform SHALL initiate a Stripe Checkout session for the program fee.
6. WHEN Stripe confirms payment for a Soccer_Program enrollment, THE Platform SHALL create a Soccer_Program enrollment record and send a confirmation email to the Student_Parent.
7. THE Platform SHALL allow Admins to create, update, and delete Soccer_Programs including residential program details such as accommodation and meal plan information.

### Requirement 12: Role-Based Navigation and Access

**User Story:** As a platform user, I want to see navigation and features relevant to my role, so that I have a focused and efficient experience.

#### Acceptance Criteria

1. WHILE a user is authenticated as a Student_Parent, THE Platform SHALL display navigation items for course catalog, my courses, progress dashboard, payment history, and Soccer Academy.
2. WHILE a user is authenticated as a Teacher, THE Platform SHALL display navigation items for Teacher Dashboard, my courses, and course creation.
3. WHILE a user is authenticated as an Admin, THE Platform SHALL display navigation items for Admin Portal, user management, course management, payments, and Soccer Academy management.
4. IF an authenticated user attempts to access a URL restricted to a different role, THEN THE Platform SHALL return a 403 Forbidden response and redirect the user to their role-appropriate dashboard.
