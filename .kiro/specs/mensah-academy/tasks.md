# Implementation Plan: Mensah Academy

## Overview

This plan implements the Mensah Academy digital learning platform using Spring Boot (Java 17+) for the backend REST API, Angular 17+ (TypeScript) for the frontend SPA, MySQL 8.x for persistence, Stripe for payment processing, and a third-party video provider (Vimeo/Cloudflare Stream/Mux) for video hosting. Tasks are organized to build foundational layers first (entities, security, core services) then layer features incrementally.

## Tasks

- [x] 1. Project scaffolding and core infrastructure
  - [x] 1.1 Initialize Spring Boot backend project structure
    - Create Maven project with Spring Boot 3.x, Java 17
    - Add dependencies: spring-boot-starter-web, spring-boot-starter-data-jpa, spring-boot-starter-security, spring-boot-starter-mail, mysql-connector-j, jjwt, stripe-java, jqwik
    - Configure `application.yml` with MySQL datasource, JWT secret, Stripe keys, video provider config
    - Create package structure: `config`, `controller`, `service`, `repository`, `entity`, `dto`, `exception`, `security`
    - _Requirements: 1.1, 2.1_

  - [x] 1.2 Initialize Angular frontend project structure
    - Create Angular 17+ project with Angular CLI
    - Add dependencies: @angular/material (or preferred UI library), fast-check
    - Create module structure: `core/`, `shared/`, `features/auth/`, `features/courses/`, `features/student/`, `features/teacher/`, `features/admin/`, `features/soccer/`
    - Set up environment files for API base URL and Stripe publishable key
    - _Requirements: 12.1, 12.2, 12.3_

  - [x] 1.3 Create all JPA entity classes and enums
    - Create `entity/User.java`, `entity/Course.java`, `entity/VideoLesson.java`, `entity/Enrollment.java`
    - Create `entity/Assignment.java`, `entity/AssignmentSubmission.java`
    - Create `entity/Quiz.java`, `entity/Question.java`, `entity/AnswerOption.java`, `entity/QuizAttempt.java`, `entity/QuizAnswer.java`
    - Create `entity/Transaction.java`, `entity/ProgressRecord.java`
    - Create `entity/SoccerProgram.java`, `entity/SoccerEnrollment.java`, `entity/RevokedToken.java`
    - Create enums: `Role`, `CourseStatus`, `LessonStatus`, `SubmissionStatus`, `QuestionType`, `AttemptStatus`, `AnswerStatus`, `TransactionStatus`, `TransactionType`, `ProgressItemType`
    - _Requirements: 1.1, 3.1, 4.2, 5.5, 6.1, 7.1, 8.1, 11.2_

  - [x] 1.4 Create Spring Data JPA repositories
    - Create repositories for all entities: `UserRepository`, `CourseRepository`, `VideoLessonRepository`, `EnrollmentRepository`, `AssignmentRepository`, `AssignmentSubmissionRepository`, `QuizRepository`, `QuestionRepository`, `QuizAttemptRepository`, `TransactionRepository`, `ProgressRecordRepository`, `SoccerProgramRepository`, `SoccerEnrollmentRepository`, `RevokedTokenRepository`
    - Add custom query methods for search, counting, and filtering
    - _Requirements: 3.5, 3.6, 8.3, 9.2, 10.2, 10.6_

  - [x] 1.5 Create global exception handler and error response DTOs
    - Create `exception/GlobalExceptionHandler.java` with handlers for ResourceNotFoundException, AccessDeniedException, ValidationException, AccountLockedException
    - Create `dto/ErrorResponse.java` with code, message, timestamp, details fields
    - _Requirements: 1.3, 2.2, 2.3, 3.4, 6.3_

- [x] 2. Authentication and security
  - [x] 2.1 Implement JWT utility and security filter
    - Create `security/JwtTokenProvider.java` with token generation, parsing, and validation
    - Create `security/JwtAuthenticationFilter.java` extending OncePerRequestFilter
    - Create `config/SecurityConfig.java` with SecurityFilterChain defining public/role-restricted endpoints
    - Create `entity/RevokedToken.java` repository integration for token blacklisting
    - _Requirements: 2.1, 2.4, 2.5_

  - [x] 2.2 Implement password validation and user registration
    - Create `security/PasswordValidator.java` with regex pattern enforcing min 8 chars, 1 uppercase, 1 lowercase, 1 digit
    - Create `service/AuthServiceImpl.java` with register method: validate input, hash password, assign STUDENT_PARENT role, generate verification token, send email
    - Create `controller/AuthController.java` with POST `/api/auth/register`
    - Create `dto/RegisterRequest.java` and `dto/AuthResponse.java`
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [ ]* 2.3 Write property tests for password validation (Property 2)
    - **Property 2: Password validation correctness**
    - Test that validator accepts strings with ≥8 chars, ≥1 uppercase, ≥1 lowercase, ≥1 digit and rejects all others
    - Use jqwik to generate arbitrary strings and verify acceptance/rejection
    - **Validates: Requirements 1.2**

  - [ ]* 2.4 Write property test for default role assignment (Property 1)
    - **Property 1: Default role assignment on registration**
    - For any valid registration request, verify the created user has STUDENT_PARENT role
    - **Validates: Requirements 1.1**

  - [x] 2.5 Implement login with account lockout
    - Add login method to `AuthServiceImpl`: verify email, check lockout, validate password, increment/reset failed attempts, issue JWT
    - Add POST `/api/auth/login` to `AuthController`
    - Implement 5-attempt lockout with 15-minute duration
    - Create `dto/LoginRequest.java`
    - _Requirements: 2.1, 2.2, 2.3, 2.5_

  - [x] 2.6 Implement logout and email verification
    - Add logout method: extract JTI from token, store in `revoked_tokens` table
    - Add email verification endpoint: validate token, set `emailVerified = true`
    - Add check in login to reject unverified users
    - _Requirements: 2.4, 1.4, 1.5_

  - [ ]* 2.7 Write property tests for authentication (Properties 4, 5, 6)
    - **Property 4: JWT issuance on valid authentication** — valid credentials always produce a JWT with correct claims
    - **Property 5: Generic error on invalid credentials** — error responses are identical regardless of which field is wrong
    - **Property 6: Token invalidation on logout** — revoked tokens are always rejected
    - **Validates: Requirements 2.1, 2.2, 2.4**

  - [x] 2.8 Implement Angular auth module
    - Create `core/services/auth.service.ts` with login, register, logout, token storage
    - Create `core/services/token-storage.service.ts` for JWT persistence in localStorage
    - Create `core/interceptors/jwt.interceptor.ts` to attach Bearer token to requests
    - Create `core/interceptors/error.interceptor.ts` for 401/403 handling
    - Create `features/auth/login/` and `features/auth/register/` components
    - Create `features/auth/verify-email/` component
    - _Requirements: 1.1, 2.1, 2.2, 2.4_

  - [x] 2.9 Implement Angular route guards and role-based navigation
    - Create `core/guards/auth.guard.ts` to protect authenticated routes
    - Create `core/guards/role.guard.ts` to enforce role-based access with redirect to role-appropriate dashboard
    - Create `core/services/navigation.service.ts` with role-specific nav items
    - Create `shared/components/navbar/` component consuming navigation service
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

  - [ ]* 2.10 Write property test for role-based navigation (Property 34)
    - **Property 34: Role-based navigation items**
    - For each role, verify navigation items exactly match the predefined set
    - Use fast-check to generate role values and verify nav item sets
    - **Validates: Requirements 12.1, 12.2, 12.3**

- [x] 3. Checkpoint - Core auth and security
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Course management
  - [x] 4.1 Implement course CRUD service and controller
    - Create `service/CourseServiceImpl.java` with create, update, delete, list, search methods
    - Create `controller/CourseController.java` with endpoints: POST/PUT/DELETE `/api/courses`, GET `/api/courses`, GET `/api/courses/search`, GET `/api/courses/my-courses`
    - Implement deletion guard: reject delete if active enrollments exist
    - Create DTOs: `CreateCourseRequest`, `UpdateCourseRequest`, `CourseDto`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [ ]* 4.2 Write property tests for course management (Properties 8, 9, 10, 11)
    - **Property 8: Course-teacher association** — created course always linked to creating teacher
    - **Property 9: Course update persistence (round-trip)** — read after update returns exact submitted values
    - **Property 10: Course deletion guard** — courses with enrollments cannot be deleted
    - **Property 11: Course search correctness** — all matching courses returned, no false positives
    - **Validates: Requirements 3.1, 3.2, 3.4, 3.5, 3.6**

  - [x] 4.3 Implement video provider abstraction and lesson management
    - Create `service/VideoProviderService.java` interface with uploadVideo, getPlaybackUrl, deleteVideo
    - Create `service/VimeoVideoProviderService.java` (or Mux/Cloudflare) implementation
    - Create `service/VideoLessonServiceImpl.java` with CRUD and reorder methods
    - Create `controller/VideoLessonController.java` with endpoints under `/api/courses/{courseId}/lessons`
    - Handle upload errors: retain lesson in DRAFT state on provider failure
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ]* 4.4 Write property test for video lesson ordering (Property 12)
    - **Property 12: Video lesson ordering persistence**
    - For any permutation of lesson positions, verify persisted order matches requested permutation
    - **Validates: Requirements 4.5**

  - [x] 4.5 Implement Angular course catalog and detail pages
    - Create `features/courses/course-catalog/` component with paginated course list
    - Create `features/courses/course-detail/` component showing course info, lessons, price
    - Create `features/courses/course-search/` component with search by title/category
    - Create `shared/components/pagination/` reusable component
    - Wire up course service for API calls
    - _Requirements: 3.5, 3.6, 4.3_

- [x] 5. Payments and enrollment
  - [x] 5.1 Implement Stripe checkout and webhook handler
    - Create `service/PaymentServiceImpl.java` with createCheckoutSession (builds Stripe session with course price, success/cancel URLs)
    - Implement handleWebhook: verify signature, handle `checkout.session.completed` and `payment_intent.payment_failed`
    - Create `controller/PaymentController.java` with POST `/api/payments/webhook` and GET `/api/payments/history`
    - Create `controller/EnrollmentController.java` with POST `/api/enrollments/checkout` and GET `/api/enrollments/my-enrollments`
    - _Requirements: 5.1, 5.2, 5.4, 5.5, 5.6_

  - [x] 5.2 Implement enrollment service and content access gating
    - Create `service/EnrollmentServiceImpl.java` with createEnrollment, isEnrolled, getUserEnrollments
    - Add enrollment check to VideoLesson, Assignment, and Quiz controllers: return 403 if not enrolled
    - Store Transaction record on every payment event (success or failure)
    - _Requirements: 5.2, 5.3, 5.4, 5.5_

  - [ ]* 5.3 Write property tests for payments and enrollment (Properties 13, 14, 15, 16)
    - **Property 13: Enrollment creation on payment success** — enrollment exists iff payment succeeded
    - **Property 14: Content access gating** — access granted iff enrollment exists
    - **Property 15: Transaction record completeness** — all fields non-null for any processed payment
    - **Property 16: Payment history completeness** — returns exactly N records for N transactions
    - **Validates: Requirements 5.2, 5.3, 5.4, 5.5, 5.6**

  - [x] 5.4 Implement Angular enrollment and payment UI
    - Create enrollment button on course detail page that calls checkout endpoint
    - Handle Stripe redirect and success/cancel return URLs
    - Create `features/student/payment-history/` component displaying transaction list
    - _Requirements: 5.1, 5.6_

- [x] 6. Checkpoint - Courses and payments
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Assignments
  - [x] 7.1 Implement assignment CRUD and submission service
    - Create `service/AssignmentServiceImpl.java` with create, update, delete, submit, grade methods
    - Implement deadline enforcement: reject submissions after due date
    - Create `controller/AssignmentController.java` with endpoints under `/api/courses/{courseId}/assignments`
    - Support file upload requirement flag on assignments
    - Create DTOs: `CreateAssignmentRequest`, `SubmitAssignmentRequest`, `GradeRequest`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ]* 7.2 Write property test for assignment deadline enforcement (Property 17)
    - **Property 17: Assignment submission deadline enforcement**
    - For any assignment due date and submission timestamp, verify acceptance iff timestamp ≤ due date
    - Use jqwik to generate date pairs and verify enforcement
    - **Validates: Requirements 6.2, 6.3**

  - [x] 7.3 Implement Angular assignment UI for students and teachers
    - Create `features/teacher/assignment-management/` component for CRUD
    - Create assignment submission form in `features/courses/course-player/`
    - Create `features/teacher/grading/` component for reviewing and grading submissions
    - Display grading feedback to students
    - _Requirements: 6.1, 6.2, 6.4_

- [x] 8. Quizzes
  - [x] 8.1 Implement quiz CRUD, question management, and auto-grading
    - Create `service/QuizServiceImpl.java` with create, update, delete quiz methods
    - Create `service/QuizGradingServiceImpl.java` with gradeAttempt logic: auto-grade MC/TF, mark short answer as PENDING_REVIEW
    - Implement retake prevention: check for existing completed attempt when `allowRetakes = false`
    - Create `controller/QuizController.java` with endpoints under `/api/courses/{courseId}/quizzes`
    - Create DTOs: `CreateQuizRequest`, `QuizAnswerRequest`, `QuizAttemptResult`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

  - [ ]* 8.2 Write property tests for quiz grading (Properties 18, 19, 20, 21)
    - **Property 18: Quiz auto-grading correctness** — score equals sum of points for correct MC/TF answers
    - **Property 19: Short answer questions marked pending** — short answer always gets PENDING_REVIEW status
    - **Property 20: Quiz pass/fail threshold** — passed iff score ≥ passingScore
    - **Property 21: Quiz retake prevention** — second attempt rejected when retakes disabled
    - Use jqwik to generate quiz structures and answer sets
    - **Validates: Requirements 7.3, 7.4, 7.5, 7.6**

  - [x] 8.3 Implement Angular quiz UI
    - Create `features/teacher/quiz-management/` component for quiz and question CRUD
    - Create quiz-taking component in `features/courses/course-player/` with timer support
    - Display score and pass/fail result after submission
    - Create short-answer grading UI in `features/teacher/grading/`
    - _Requirements: 7.1, 7.2, 7.3, 7.5_

- [x] 9. Checkpoint - Assignments and quizzes
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Progress tracking
  - [x] 10.1 Implement progress service and endpoints
    - Create `service/ProgressServiceImpl.java` with markVideoWatched (90% threshold), updateProgressOnSubmission, calculateCompletionPercentage, getDashboardProgress
    - Create `controller/ProgressController.java` with GET `/api/progress/dashboard`, GET `/api/progress/courses/{courseId}`, POST `/api/progress/video-watched`, GET `/api/progress/grades/{courseId}`
    - Calculate progress as (completedLessons + submittedAssignments + completedQuizzes) / totalItems × 100
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [ ]* 10.2 Write property tests for progress tracking (Properties 22, 23)
    - **Property 22: Video lesson completion threshold** — marked complete iff watchPercentage ≥ 90%
    - **Property 23: Course progress calculation** — percentage equals (CL+CA+CQ)/(L+A+Q)×100
    - Use jqwik to generate course content counts and completion states
    - **Validates: Requirements 8.1, 8.2, 8.3**

  - [x] 10.3 Implement Angular student dashboard and progress UI
    - Create `features/student/dashboard/` component showing progress bars per enrolled course
    - Create `features/student/progress/` component with detailed course progress view
    - Create `features/student/my-courses/` component listing enrolled courses
    - Integrate video player watch tracking (report percentage on pause/end)
    - Create `shared/components/progress-bar/` reusable component
    - _Requirements: 8.4, 8.5_

- [x] 11. Teacher dashboard
  - [x] 11.1 Implement teacher dashboard service and endpoints
    - Create `service/TeacherDashboardServiceImpl.java` with getDashboardSummary, getCourseStats, getPendingSubmissions, getCourseAnalytics
    - Create `controller/TeacherDashboardController.java` with GET `/api/teacher/dashboard`, GET `/api/teacher/courses/{id}/stats`, GET `/api/teacher/pending-submissions`, GET `/api/teacher/courses/{id}/analytics`
    - Calculate aggregate counts: enrolled students, pending submissions, pending quiz reviews per course
    - Calculate analytics: average quiz scores, assignment completion rates
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ]* 11.2 Write property tests for teacher dashboard (Properties 24, 25, 26, 27)
    - **Property 24: Teacher dashboard course ownership** — only teacher's own courses displayed
    - **Property 25: Teacher dashboard aggregate counts** — counts match actual DB records
    - **Property 26: Pending submissions sort order** — sorted by submission date ascending
    - **Property 27: Quiz analytics average calculation** — average equals arithmetic mean of scores
    - **Validates: Requirements 9.1, 9.2, 9.4, 9.5**

  - [x] 11.3 Implement Angular teacher dashboard UI
    - Create `features/teacher/dashboard/` component with course summary cards (enrollment count, pending items)
    - Create `features/teacher/course-management/` component for managing lessons, assignments, quizzes
    - Create `features/teacher/lesson-management/` component with video upload and reorder
    - Create `features/teacher/analytics/` component with charts for quiz scores and completion rates
    - _Requirements: 9.1, 9.2, 9.3, 9.5_

- [x] 12. Admin management portal
  - [x] 12.1 Implement admin user management service and endpoints
    - Create `service/UserServiceImpl.java` with searchUsers, changeUserRole, suspendUser, reactivateUser, createTeacherWithInvitation
    - On suspend: revoke all active tokens for user, set suspended flag
    - On role change: update role immediately (next request uses new permissions)
    - Create `controller/UserController.java` with endpoints under `/api/users`
    - Send invitation email with temporary credentials for teacher creation
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.7_

  - [ ]* 12.2 Write property tests for admin management (Properties 28, 29, 30, 31)
    - **Property 28: Admin user search correctness** — results match query by name/email, include role and status
    - **Property 29: Role change immediate effect** — new role permissions apply immediately
    - **Property 30: Account suspension enforcement** — suspended user tokens rejected, login fails
    - **Property 31: Admin payment filter correctness** — all returned records satisfy filter criteria
    - **Validates: Requirements 10.2, 10.3, 10.4, 10.6**

  - [x] 12.3 Implement admin course oversight and payment views
    - Add GET `/api/courses` (admin view with unpublish option) to CourseController
    - Add PUT `/api/courses/{id}/unpublish` endpoint for Admin
    - Add GET `/api/payments` with filtering by date range, user, course to PaymentController
    - _Requirements: 10.5, 10.6_

  - [x] 12.4 Implement Angular admin portal UI
    - Create `features/admin/portal/` component with navigation to all admin sections
    - Create `features/admin/user-management/` component with search, role change, suspend/reactivate, teacher invitation
    - Create `features/admin/course-oversight/` component with paginated course list and unpublish action
    - Create `features/admin/payment-management/` component with filterable transaction table
    - _Requirements: 10.1, 10.2, 10.3, 10.5, 10.6_

- [x] 13. Checkpoint - Dashboards and admin
  - Ensure all tests pass, ask the user if questions arise.

- [x] 14. Soccer Academy
  - [x] 14.1 Implement soccer program CRUD and enrollment service
    - Create `service/SoccerAcademyServiceImpl.java` with listPrograms, createProgram, updateProgram, deleteProgram, validateChildAge, createSoccerEnrollment
    - Implement age validation: calculate child's age in complete years, check against program minAge/maxAge
    - Integrate Stripe checkout for soccer program fees
    - Create `controller/SoccerController.java` with all `/api/soccer` endpoints
    - Create DTOs: `SoccerProgramDto`, `SoccerEnrollmentRequest`, `ChildEnrollmentForm`
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

  - [ ]* 14.2 Write property tests for soccer academy (Properties 32, 33)
    - **Property 32: Soccer program age validation** — enrollment accepted iff child age in [minAge, maxAge]
    - **Property 33: Soccer enrollment on payment confirmation** — enrollment record created on valid payment webhook
    - Use jqwik to generate date-of-birth and age range combinations
    - **Validates: Requirements 11.3, 11.4, 11.6**

  - [x] 14.3 Implement Angular Soccer Academy pages
    - Create `features/soccer/programs-list/` component displaying available programs with details
    - Create `features/soccer/program-detail/` component with program info and enrollment button
    - Create `features/soccer/enrollment-form/` component with child name, DOB, emergency contact fields and age validation feedback
    - Add Soccer Academy link to Student_Parent navigation
    - Create `features/admin/soccer-management/` component for admin CRUD of programs
    - _Requirements: 11.1, 11.2, 11.3, 11.5, 11.7_

- [x] 15. Role-based access control integration and wiring
  - [x] 15.1 Implement backend RBAC enforcement across all controllers
    - Add `@PreAuthorize` annotations or security config rules to all endpoints per design
    - Verify Teacher endpoints check course ownership (teacher_id matches authenticated user)
    - Verify enrolled-only endpoints check enrollment status
    - Return 403 Forbidden for unauthorized access attempts
    - _Requirements: 2.5, 12.4_

  - [ ]* 15.2 Write property test for RBAC enforcement (Property 7)
    - **Property 7: Role-based access control enforcement**
    - For any user-role and endpoint combination, verify access granted iff endpoint authorized for that role
    - Use jqwik to generate role-endpoint pairs and verify access decisions
    - **Validates: Requirements 2.5, 12.4**

  - [x] 15.3 Wire Angular app routing with lazy-loaded feature modules
    - Configure `app-routing.module.ts` with lazy-loaded routes for each feature module
    - Apply `AuthGuard` and `RoleGuard` to all protected routes
    - Configure redirect on 403 to role-appropriate dashboard
    - Ensure all navigation items route correctly per role
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

- [x] 16. Final checkpoint - Full integration
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document (34 properties total)
- Unit tests validate specific examples and edge cases
- Backend uses JUnit 5 + jqwik for property-based testing; Frontend uses Jasmine/Karma + fast-check
- Video provider implementation uses an abstraction interface — swap implementations without changing business logic
- Stripe webhook endpoint must be publicly accessible and verify signatures in production

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3", "1.5"] },
    { "id": 2, "tasks": ["1.4"] },
    { "id": 3, "tasks": ["2.1", "2.8"] },
    { "id": 4, "tasks": ["2.2", "2.5", "2.9"] },
    { "id": 5, "tasks": ["2.3", "2.4", "2.6", "2.10"] },
    { "id": 6, "tasks": ["2.7"] },
    { "id": 7, "tasks": ["4.1", "4.3"] },
    { "id": 8, "tasks": ["4.2", "4.4", "4.5"] },
    { "id": 9, "tasks": ["5.1"] },
    { "id": 10, "tasks": ["5.2", "5.4"] },
    { "id": 11, "tasks": ["5.3"] },
    { "id": 12, "tasks": ["7.1", "8.1"] },
    { "id": 13, "tasks": ["7.2", "7.3", "8.2", "8.3"] },
    { "id": 14, "tasks": ["10.1", "11.1"] },
    { "id": 15, "tasks": ["10.2", "10.3", "11.2", "11.3"] },
    { "id": 16, "tasks": ["12.1", "12.3"] },
    { "id": 17, "tasks": ["12.2", "12.4"] },
    { "id": 18, "tasks": ["14.1"] },
    { "id": 19, "tasks": ["14.2", "14.3"] },
    { "id": 20, "tasks": ["15.1", "15.3"] },
    { "id": 21, "tasks": ["15.2"] }
  ]
}
```
