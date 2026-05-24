# Design Document: Mensah Academy

## Overview

Mensah Academy is a digital learning platform with a Spring Boot REST API backend, Angular SPA frontend, and MySQL database. The system supports three user roles (Student/Parent, Teacher, Admin), course management with video lessons, Stripe-gated enrollment, quizzes, assignments, progress tracking, and a dedicated Soccer Academy enrollment page.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Angular Frontend                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │
│  │  Auth    │ │  Course  │ │  Teacher │ │  Admin       │   │
│  │  Module  │ │  Module  │ │  Module  │ │  Module      │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────────────┐    │
│  │  Student │ │  Soccer  │ │  Shared Module           │    │
│  │  Module  │ │  Module  │ │  (Guards, Interceptors)  │    │
│  └──────────┘ └──────────┘ └──────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            │ HTTP/REST
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Spring Boot Backend                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              API Gateway / Security Filter            │   │
│  │              (JWT Auth + Role-Based Access)           │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │  Auth    │ │  Course  │ │  Payment │ │  Soccer  │      │
│  │  Service │ │  Service │ │  Service │ │  Service │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │  User    │ │  Video   │ │  Quiz    │ │  Progress│      │
│  │  Service │ │  Service │ │  Service │ │  Service │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
└─────────────────────────────────────────────────────────────┘
         │              │              │
         ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│    MySQL     │ │    Stripe    │ │ Video Provider│
│   Database   │ │     API      │ │ (Vimeo/Mux)  │
└──────────────┘ └──────────────┘ └──────────────┘
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Angular 17+ (TypeScript) | SPA with lazy-loaded modules |
| Backend | Spring Boot 3.x (Java 17+) | REST API, business logic |
| Database | MySQL 8.x | Persistent storage |
| Auth | JWT (jjwt library) | Stateless authentication |
| Payments | Stripe Java SDK | Payment processing |
| Video | Vimeo/Cloudflare Stream/Mux API | Video hosting and streaming |
| Email | Spring Mail + SMTP | Transactional emails |
| Build | Maven (backend), Angular CLI (frontend) | Build tooling |

### Key Design Decisions

1. **Stateless JWT Authentication**: No server-side session storage. Token blacklisting via a Redis-backed or DB-backed revocation list for logout.
2. **Layered Architecture**: Controller → Service → Repository pattern in Spring Boot.
3. **Lazy-Loaded Angular Modules**: Each role gets its own feature module loaded on demand.
4. **Webhook-Driven Payments**: Stripe webhooks drive enrollment creation rather than client-side confirmation.
5. **Video Provider Abstraction**: A `VideoProviderService` interface allows swapping between Vimeo, Cloudflare Stream, or Mux.

---

## Data Models

### Entity Relationship Diagram

```
User (1) ──── (N) Enrollment ──── (1) Course
User (1) ──── (N) AssignmentSubmission
User (1) ──── (N) QuizAttempt
User (1) ──── (N) Transaction
User (1) ──── (N) SoccerEnrollment

Course (1) ──── (N) VideoLesson
Course (1) ──── (N) Assignment
Course (1) ──── (N) Quiz
Course (N) ──── (1) User [Teacher]

Quiz (1) ──── (N) Question
Question (1) ──── (N) AnswerOption

SoccerProgram (1) ──── (N) SoccerEnrollment
```

### Core Entities

#### User

```java
@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String fullName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role; // STUDENT_PARENT, TEACHER, ADMIN

    private boolean emailVerified;
    private boolean suspended;
    private int failedLoginAttempts;
    private LocalDateTime lockoutUntil;
    private String emailVerificationToken;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
```

#### Course

```java
@Entity
@Table(name = "courses")
public class Course {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private BigDecimal price;

    @Enumerated(EnumType.STRING)
    private CourseStatus status; // DRAFT, PUBLISHED, UNPUBLISHED

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    private User teacher;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
```

#### VideoLesson

```java
@Entity
@Table(name = "video_lessons")
public class VideoLesson {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String videoUrl;       // Playback URL from video provider
    private String videoProviderId; // External ID from video provider
    private Long durationSeconds;

    @Column(nullable = false)
    private Integer orderPosition;

    @Enumerated(EnumType.STRING)
    private LessonStatus status; // DRAFT, PUBLISHED

    private LocalDateTime createdAt;
}
```

#### Enrollment

```java
@Entity
@Table(name = "enrollments",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "course_id"}))
public class Enrollment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private String stripePaymentIntentId;

    private LocalDateTime enrolledAt;
}
```

#### Assignment

```java
@Entity
@Table(name = "assignments")
public class Assignment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String instructions;

    @Column(nullable = false)
    private LocalDateTime dueDate;

    @Column(nullable = false)
    private Integer maxScore;

    private boolean fileUploadRequired;
    private LocalDateTime createdAt;
}
```

#### AssignmentSubmission

```java
@Entity
@Table(name = "assignment_submissions")
public class AssignmentSubmission {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignment_id", nullable = false)
    private Assignment assignment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(columnDefinition = "TEXT")
    private String responseText;

    private String fileUrl;

    @Enumerated(EnumType.STRING)
    private SubmissionStatus status; // PENDING_REVIEW, GRADED

    private Integer score;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    private LocalDateTime submittedAt;
    private LocalDateTime gradedAt;
}
```

#### Quiz

```java
@Entity
@Table(name = "quizzes")
public class Quiz {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private String title;

    private Integer timeLimitMinutes;

    @Column(nullable = false)
    private Integer passingScore;

    private boolean allowRetakes;
    private LocalDateTime createdAt;
}
```

#### Question

```java
@Entity
@Table(name = "questions")
public class Question {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private QuestionType type; // MULTIPLE_CHOICE, TRUE_FALSE, SHORT_ANSWER

    @Column(nullable = false, columnDefinition = "TEXT")
    private String questionText;

    private Integer points;
    private Integer orderPosition;

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL)
    private List<AnswerOption> answerOptions;
}
```

#### AnswerOption

```java
@Entity
@Table(name = "answer_options")
public class AnswerOption {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(nullable = false)
    private String optionText;

    private boolean correct;
}
```

#### QuizAttempt

```java
@Entity
@Table(name = "quiz_attempts")
public class QuizAttempt {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    private Integer totalScore;
    private boolean passed;

    @Enumerated(EnumType.STRING)
    private AttemptStatus status; // COMPLETED, PENDING_REVIEW

    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;

    @OneToMany(mappedBy = "attempt", cascade = CascadeType.ALL)
    private List<QuizAnswer> answers;
}
```

#### QuizAnswer

```java
@Entity
@Table(name = "quiz_answers")
public class QuizAnswer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id", nullable = false)
    private QuizAttempt attempt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    private Long selectedOptionId; // For MC/TF
    private String shortAnswerText; // For short answer

    private boolean correct;
    private Integer pointsAwarded;

    @Enumerated(EnumType.STRING)
    private AnswerStatus status; // GRADED, PENDING_REVIEW
}
```

#### Transaction

```java
@Entity
@Table(name = "transactions")
public class Transaction {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(nullable = false)
    private String currency;

    @Column(nullable = false, unique = true)
    private String stripePaymentIntentId;

    @Enumerated(EnumType.STRING)
    private TransactionStatus status; // SUCCEEDED, FAILED, PENDING

    @Enumerated(EnumType.STRING)
    private TransactionType type; // COURSE_ENROLLMENT, SOCCER_PROGRAM

    private Long courseId;
    private Long soccerProgramId;

    private LocalDateTime createdAt;
}
```

#### ProgressRecord

```java
@Entity
@Table(name = "progress_records")
public class ProgressRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    private Long videoLessonId;
    private Long assignmentId;
    private Long quizId;

    @Enumerated(EnumType.STRING)
    private ProgressItemType itemType; // VIDEO_LESSON, ASSIGNMENT, QUIZ

    private boolean completed;
    private Double watchPercentage; // For video lessons

    private LocalDateTime completedAt;
}
```

#### SoccerProgram

```java
@Entity
@Table(name = "soccer_programs")
public class SoccerProgram {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String programName;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String schedule;
    private Integer minAge;
    private Integer maxAge;

    @Column(nullable = false)
    private BigDecimal price;

    private String accommodationDetails;
    private String mealPlanDetails;
    private boolean isResidential;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
```

#### SoccerEnrollment

```java
@Entity
@Table(name = "soccer_enrollments")
public class SoccerEnrollment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id", nullable = false)
    private User parent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "program_id", nullable = false)
    private SoccerProgram program;

    @Column(nullable = false)
    private String childName;

    @Column(nullable = false)
    private LocalDate childDateOfBirth;

    @Column(nullable = false)
    private String emergencyContact;

    private String stripePaymentIntentId;
    private LocalDateTime enrolledAt;
}
```

#### RevokedToken

```java
@Entity
@Table(name = "revoked_tokens")
public class RevokedToken {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String tokenJti; // JWT ID claim

    private LocalDateTime revokedAt;
    private LocalDateTime expiresAt; // For cleanup
}
```

---

## API Endpoints

### Authentication (`/api/auth`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Authenticate and get JWT | Public |
| POST | `/api/auth/logout` | Invalidate current token | Authenticated |
| POST | `/api/auth/verify-email` | Verify email with token | Public |
| POST | `/api/auth/forgot-password` | Request password reset | Public |

### Users (`/api/users`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| GET | `/api/users/me` | Get current user profile | Authenticated |
| PUT | `/api/users/me` | Update current user profile | Authenticated |
| GET | `/api/users` | List/search users (paginated) | Admin |
| PUT | `/api/users/{id}/role` | Change user role | Admin |
| PUT | `/api/users/{id}/suspend` | Suspend user account | Admin |
| PUT | `/api/users/{id}/reactivate` | Reactivate user account | Admin |
| POST | `/api/users/invite-teacher` | Create teacher with invitation | Admin |

### Courses (`/api/courses`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| GET | `/api/courses` | List published courses (paginated) | Public |
| GET | `/api/courses/{id}` | Get course details | Public |
| GET | `/api/courses/search` | Search courses by title/category | Public |
| POST | `/api/courses` | Create new course | Teacher |
| PUT | `/api/courses/{id}` | Update course | Teacher (owner) |
| DELETE | `/api/courses/{id}` | Delete course | Teacher (owner) |
| GET | `/api/courses/my-courses` | Get teacher's courses | Teacher |
| PUT | `/api/courses/{id}/unpublish` | Unpublish a course | Admin |

### Video Lessons (`/api/courses/{courseId}/lessons`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| GET | `/api/courses/{courseId}/lessons` | List lessons for course | Enrolled/Teacher |
| GET | `/api/courses/{courseId}/lessons/{id}` | Get lesson with video URL | Enrolled |
| POST | `/api/courses/{courseId}/lessons` | Create lesson | Teacher (owner) |
| PUT | `/api/courses/{courseId}/lessons/{id}` | Update lesson | Teacher (owner) |
| DELETE | `/api/courses/{courseId}/lessons/{id}` | Delete lesson | Teacher (owner) |
| POST | `/api/courses/{courseId}/lessons/upload` | Upload video file | Teacher (owner) |
| PUT | `/api/courses/{courseId}/lessons/reorder` | Reorder lessons | Teacher (owner) |

### Enrollments & Payments (`/api/enrollments`, `/api/payments`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| POST | `/api/enrollments/checkout` | Create Stripe checkout session | Student_Parent |
| GET | `/api/enrollments/my-enrollments` | List user's enrollments | Student_Parent |
| POST | `/api/payments/webhook` | Stripe webhook handler | Stripe (verified) |
| GET | `/api/payments/history` | Get user's payment history | Student_Parent |
| GET | `/api/payments` | List all transactions (filtered) | Admin |

### Assignments (`/api/courses/{courseId}/assignments`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| GET | `/api/courses/{courseId}/assignments` | List assignments | Enrolled/Teacher |
| GET | `/api/courses/{courseId}/assignments/{id}` | Get assignment details | Enrolled/Teacher |
| POST | `/api/courses/{courseId}/assignments` | Create assignment | Teacher (owner) |
| PUT | `/api/courses/{courseId}/assignments/{id}` | Update assignment | Teacher (owner) |
| DELETE | `/api/courses/{courseId}/assignments/{id}` | Delete assignment | Teacher (owner) |
| POST | `/api/courses/{courseId}/assignments/{id}/submit` | Submit assignment | Enrolled |
| GET | `/api/courses/{courseId}/assignments/{id}/submissions` | List submissions | Teacher (owner) |
| PUT | `/api/assignments/submissions/{id}/grade` | Grade submission | Teacher |

### Quizzes (`/api/courses/{courseId}/quizzes`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| GET | `/api/courses/{courseId}/quizzes` | List quizzes | Enrolled/Teacher |
| GET | `/api/courses/{courseId}/quizzes/{id}` | Get quiz with questions | Enrolled/Teacher |
| POST | `/api/courses/{courseId}/quizzes` | Create quiz | Teacher (owner) |
| PUT | `/api/courses/{courseId}/quizzes/{id}` | Update quiz | Teacher (owner) |
| DELETE | `/api/courses/{courseId}/quizzes/{id}` | Delete quiz | Teacher (owner) |
| POST | `/api/courses/{courseId}/quizzes/{id}/attempt` | Submit quiz attempt | Enrolled |
| GET | `/api/courses/{courseId}/quizzes/{id}/attempts` | List attempts | Teacher (owner) |
| PUT | `/api/quizzes/answers/{id}/grade` | Grade short answer | Teacher |

### Progress (`/api/progress`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| GET | `/api/progress/dashboard` | Get progress for all enrolled courses | Student_Parent |
| GET | `/api/progress/courses/{courseId}` | Get detailed progress for a course | Student_Parent |
| POST | `/api/progress/video-watched` | Report video watch progress | Student_Parent |
| GET | `/api/progress/grades/{courseId}` | Get grades summary for a course | Student_Parent |

### Teacher Dashboard (`/api/teacher`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| GET | `/api/teacher/dashboard` | Get dashboard summary | Teacher |
| GET | `/api/teacher/courses/{id}/stats` | Get course statistics | Teacher (owner) |
| GET | `/api/teacher/pending-submissions` | Get all pending submissions | Teacher |
| GET | `/api/teacher/courses/{id}/analytics` | Get course analytics | Teacher (owner) |

### Soccer Academy (`/api/soccer`)

| Method | Path | Description | Access |
|--------|------|-------------|--------|
| GET | `/api/soccer/programs` | List available programs | Public |
| GET | `/api/soccer/programs/{id}` | Get program details | Public |
| POST | `/api/soccer/programs` | Create program | Admin |
| PUT | `/api/soccer/programs/{id}` | Update program | Admin |
| DELETE | `/api/soccer/programs/{id}` | Delete program | Admin |
| POST | `/api/soccer/enroll` | Submit enrollment + checkout | Student_Parent |
| GET | `/api/soccer/my-enrollments` | List parent's soccer enrollments | Student_Parent |

---

## Components and Interfaces

### Backend Service Interfaces

```java
public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    void logout(String tokenJti);
    void verifyEmail(String token);
    boolean isTokenRevoked(String tokenJti);
}

public interface CourseService {
    Course createCourse(CreateCourseRequest request, Long teacherId);
    Course updateCourse(Long courseId, UpdateCourseRequest request, Long teacherId);
    void deleteCourse(Long courseId, Long teacherId);
    Page<CourseDto> listPublishedCourses(Pageable pageable);
    Page<CourseDto> searchCourses(String query, Pageable pageable);
    List<CourseDto> getTeacherCourses(Long teacherId);
}

public interface VideoProviderService {
    VideoUploadResult uploadVideo(MultipartFile file);
    String getPlaybackUrl(String videoProviderId);
    void deleteVideo(String videoProviderId);
}

public interface PaymentService {
    CheckoutSessionResponse createCheckoutSession(Long userId, Long courseId);
    CheckoutSessionResponse createSoccerCheckoutSession(Long userId, SoccerEnrollmentRequest request);
    void handleWebhook(String payload, String signature);
}
```

```java
public interface EnrollmentService {
    void createEnrollment(Long userId, Long courseId, String paymentIntentId);
    boolean isEnrolled(Long userId, Long courseId);
    List<EnrollmentDto> getUserEnrollments(Long userId);
}

public interface QuizGradingService {
    QuizAttemptResult gradeAttempt(Long quizId, Long studentId, List<QuizAnswerRequest> answers);
    boolean isPassingScore(int score, int passingThreshold);
}

public interface ProgressService {
    void markVideoWatched(Long userId, Long courseId, Long lessonId, double watchPercentage);
    void updateProgressOnSubmission(Long userId, Long courseId);
    CourseProgressDto getCourseProgress(Long userId, Long courseId);
    List<CourseProgressDto> getDashboardProgress(Long userId);
    double calculateCompletionPercentage(Long userId, Long courseId);
}

public interface AssignmentService {
    AssignmentSubmission submitAssignment(Long assignmentId, Long studentId, SubmitRequest request);
    boolean isBeforeDeadline(Long assignmentId, LocalDateTime submissionTime);
    AssignmentSubmission gradeSubmission(Long submissionId, GradeRequest request);
}

public interface SoccerAcademyService {
    boolean validateChildAge(LocalDate childDob, SoccerProgram program);
    SoccerEnrollment createSoccerEnrollment(SoccerEnrollmentRequest request, Long parentId);
    List<SoccerProgramDto> listPrograms();
}

public interface UserService {
    Page<UserDto> searchUsers(String query, Pageable pageable);
    void changeUserRole(Long userId, Role newRole);
    void suspendUser(Long userId);
    void reactivateUser(Long userId);
    UserDto createTeacherWithInvitation(CreateTeacherRequest request);
}
```

### Frontend Angular Module Structure

```
src/app/
├── core/
│   ├── guards/
│   │   ├── auth.guard.ts
│   │   └── role.guard.ts
│   ├── interceptors/
│   │   ├── jwt.interceptor.ts
│   │   └── error.interceptor.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── token-storage.service.ts
│   │   └── navigation.service.ts
│   └── models/
│       ├── user.model.ts
│       └── role.enum.ts
├── shared/
│   ├── components/
│   │   ├── navbar/
│   │   ├── pagination/
│   │   ├── progress-bar/
│   │   └── loading-spinner/
│   └── pipes/
│       └── date-format.pipe.ts
├── features/
│   ├── auth/
│   │   ├── login/
│   │   ├── register/
│   │   └── verify-email/
│   ├── courses/
│   │   ├── course-catalog/
│   │   ├── course-detail/
│   │   ├── course-player/
│   │   └── course-search/
│   ├── student/
│   │   ├── dashboard/
│   │   ├── my-courses/
│   │   ├── progress/
│   │   └── payment-history/
│   ├── teacher/
│   │   ├── dashboard/
│   │   ├── course-management/
│   │   ├── lesson-management/
│   │   ├── assignment-management/
│   │   ├── quiz-management/
│   │   ├── grading/
│   │   └── analytics/
│   ├── admin/
│   │   ├── portal/
│   │   ├── user-management/
│   │   ├── course-oversight/
│   │   ├── payment-management/
│   │   └── soccer-management/
│   └── soccer/
│       ├── programs-list/
│       ├── program-detail/
│       └── enrollment-form/
└── app-routing.module.ts
```

---

## Security Design

### JWT Token Structure

```java
// JWT Claims
{
    "sub": "user@email.com",
    "userId": 123,
    "role": "STUDENT_PARENT",
    "jti": "unique-token-id",
    "iat": 1700000000,
    "exp": 1700003600  // 1 hour expiry
}
```

### Security Filter Chain

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/courses", "/api/courses/{id}",
                                 "/api/courses/search").permitAll()
                .requestMatchers("/api/soccer/programs/**").permitAll()
                .requestMatchers("/api/payments/webhook").permitAll()
                .requestMatchers("/api/teacher/**").hasRole("TEACHER")
                .requestMatchers("/api/users/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/courses").hasRole("TEACHER")
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
```

### Password Validation

```java
public class PasswordValidator {
    private static final Pattern PASSWORD_PATTERN =
        Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$");

    public static boolean isValid(String password) {
        return password != null && PASSWORD_PATTERN.matcher(password).matches();
    }
}
```

---

## Error Handling

### Global Exception Handler

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(404)
            .body(new ErrorResponse("NOT_FOUND", ex.getMessage()));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleForbidden(AccessDeniedException ex) {
        return ResponseEntity.status(403)
            .body(new ErrorResponse("FORBIDDEN", "Access denied"));
    }

    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidation(ValidationException ex) {
        return ResponseEntity.status(400)
            .body(new ErrorResponse("VALIDATION_ERROR", ex.getMessage()));
    }

    @ExceptionHandler(AccountLockedException.class)
    public ResponseEntity<ErrorResponse> handleLocked(AccountLockedException ex) {
        return ResponseEntity.status(423)
            .body(new ErrorResponse("ACCOUNT_LOCKED", ex.getMessage()));
    }
}
```

### Error Response Format

```json
{
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error description",
    "timestamp": "2024-01-15T10:30:00Z",
    "details": {}
}
```

### Authentication Error Handling

- Invalid credentials: Generic "Invalid email or password" message (never reveals which field is wrong)
- Account locked: "Account temporarily locked. Try again in X minutes."
- Email not verified: "Please verify your email before logging in."
- Token expired: 401 response triggers frontend token refresh or redirect to login

---

## Stripe Integration Design

### Checkout Flow

```
Student clicks "Enroll" → Frontend calls POST /api/enrollments/checkout
→ Backend creates Stripe Checkout Session with course price
→ Backend returns session URL → Frontend redirects to Stripe
→ Student completes payment on Stripe
→ Stripe sends webhook to POST /api/payments/webhook
→ Backend verifies webhook signature
→ Backend creates Enrollment + Transaction records
→ Student redirected to success page
```

### Webhook Handler

```java
@PostMapping("/api/payments/webhook")
public ResponseEntity<Void> handleStripeWebhook(
        @RequestBody String payload,
        @RequestHeader("Stripe-Signature") String signature) {

    Event event = Webhook.constructEvent(payload, signature, webhookSecret);

    switch (event.getType()) {
        case "checkout.session.completed":
            handleSuccessfulPayment(event);
            break;
        case "payment_intent.payment_failed":
            handleFailedPayment(event);
            break;
    }
    return ResponseEntity.ok().build();
}
```

---

## Progress Calculation Logic

```java
public double calculateCompletionPercentage(Long userId, Long courseId) {
    int totalLessons = videoLessonRepository.countByCourseId(courseId);
    int totalAssignments = assignmentRepository.countByCourseId(courseId);
    int totalQuizzes = quizRepository.countByCourseId(courseId);
    int totalItems = totalLessons + totalAssignments + totalQuizzes;

    if (totalItems == 0) return 0.0;

    int completedLessons = progressRepository
        .countCompletedLessons(userId, courseId);
    int submittedAssignments = submissionRepository
        .countByStudentIdAndAssignment_CourseId(userId, courseId);
    int completedQuizzes = quizAttemptRepository
        .countByStudentIdAndQuiz_CourseId(userId, courseId);

    int completedItems = completedLessons + submittedAssignments + completedQuizzes;
    return (double) completedItems / totalItems * 100.0;
}
```

---

## Quiz Auto-Grading Logic

```java
public QuizAttemptResult gradeAttempt(Long quizId, Long studentId, List<QuizAnswerRequest> answers) {
    Quiz quiz = quizRepository.findById(quizId).orElseThrow();
    int totalScore = 0;
    boolean hasPendingReview = false;

    for (QuizAnswerRequest answer : answers) {
        Question question = questionRepository.findById(answer.getQuestionId()).orElseThrow();

        if (question.getType() == QuestionType.SHORT_ANSWER) {
            hasPendingReview = true;
            // Mark as PENDING_REVIEW
        } else {
            AnswerOption correctOption = question.getAnswerOptions().stream()
                .filter(AnswerOption::isCorrect).findFirst().orElseThrow();

            if (correctOption.getId().equals(answer.getSelectedOptionId())) {
                totalScore += question.getPoints();
            }
        }
    }

    boolean passed = totalScore >= quiz.getPassingScore();
    AttemptStatus status = hasPendingReview ? AttemptStatus.PENDING_REVIEW : AttemptStatus.COMPLETED;

    return new QuizAttemptResult(totalScore, passed, status);
}
```

---

## Soccer Academy Age Validation

```java
public boolean validateChildAge(LocalDate childDob, SoccerProgram program) {
    int childAge = Period.between(childDob, LocalDate.now()).getYears();
    return childAge >= program.getMinAge() && childAge <= program.getMaxAge();
}
```

---

## Frontend Role-Based Navigation

```typescript
// navigation.service.ts
export class NavigationService {
    getNavigationItems(role: Role): NavItem[] {
        switch (role) {
            case Role.STUDENT_PARENT:
                return [
                    { label: 'Course Catalog', route: '/courses' },
                    { label: 'My Courses', route: '/student/my-courses' },
                    { label: 'Progress', route: '/student/progress' },
                    { label: 'Payment History', route: '/student/payments' },
                    { label: 'Soccer Academy', route: '/soccer' }
                ];
            case Role.TEACHER:
                return [
                    { label: 'Dashboard', route: '/teacher/dashboard' },
                    { label: 'My Courses', route: '/teacher/courses' },
                    { label: 'Create Course', route: '/teacher/courses/new' }
                ];
            case Role.ADMIN:
                return [
                    { label: 'Admin Portal', route: '/admin' },
                    { label: 'User Management', route: '/admin/users' },
                    { label: 'Course Management', route: '/admin/courses' },
                    { label: 'Payments', route: '/admin/payments' },
                    { label: 'Soccer Management', route: '/admin/soccer' }
                ];
        }
    }
}
```

### Angular Route Guards

```typescript
// role.guard.ts
@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
    constructor(
        private authService: AuthService,
        private router: Router
    ) {}

    canActivate(route: ActivatedRouteSnapshot): boolean {
        const requiredRoles = route.data['roles'] as Role[];
        const userRole = this.authService.getCurrentUserRole();

        if (!requiredRoles.includes(userRole)) {
            this.router.navigate([this.getDashboardRoute(userRole)]);
            return false;
        }
        return true;
    }

    private getDashboardRoute(role: Role): string {
        switch (role) {
            case Role.STUDENT_PARENT: return '/student/dashboard';
            case Role.TEACHER: return '/teacher/dashboard';
            case Role.ADMIN: return '/admin';
        }
    }
}
```

---

## Testing Strategy

### Unit Tests
- **Password validation**: Specific examples of valid/invalid passwords
- **JWT token generation/parsing**: Verify token structure and claims
- **Quiz grading edge cases**: Empty quizzes, all correct, all wrong
- **Progress calculation edge cases**: Empty courses (0 items), fully completed courses
- **Age validation boundaries**: Exact min/max age boundaries

### Property-Based Tests
- All 34 correctness properties below are candidates for property-based testing
- Minimum 100 iterations per property test
- Focus on pure business logic functions: password validation, quiz grading, progress calculation, age validation, RBAC checks, deadline enforcement
- Use generated inputs to cover edge cases that example-based tests miss

### Integration Tests
- Stripe webhook handling (mock Stripe, verify enrollment creation)
- Video provider upload flow (mock provider, verify URL storage)
- End-to-end authentication flow (register → verify → login → access)
- Course enrollment checkout flow

### Test Framework
- Backend: JUnit 5 + jqwik (property-based testing for Java)
- Frontend: Jasmine/Karma + fast-check (property-based testing for TypeScript)
- Integration: Spring Boot Test + MockMvc + Testcontainers (MySQL)

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Default role assignment on registration

For any valid registration request (valid email, password meeting criteria, and full name), the created user account SHALL have the STUDENT_PARENT role assigned.

**Validates: Requirements 1.1**

### Property 2: Password validation correctness

For any string, the password validator SHALL accept it if and only if it has at least 8 characters, contains at least one uppercase letter, at least one lowercase letter, and at least one digit.

**Validates: Requirements 1.2**

### Property 3: Email uniqueness enforcement

For any email address that already exists in the system, a registration attempt with that same email SHALL be rejected.

**Validates: Requirements 1.3**

### Property 4: JWT issuance on valid authentication

For any registered user with verified email and valid credentials, authentication SHALL succeed and return a valid JWT token containing the user's ID, email, and role.

**Validates: Requirements 2.1**

### Property 5: Generic error on invalid credentials

For any authentication attempt with invalid credentials (wrong email or wrong password), the error response SHALL be identical in structure and message, never revealing which field is incorrect.

**Validates: Requirements 2.2**

### Property 6: Token invalidation on logout

For any authenticated user who performs a logout, subsequent requests using the same JWT token SHALL be rejected with a 401 response.

**Validates: Requirements 2.4**

### Property 7: Role-based access control enforcement

For any user with a given role and any API endpoint, access SHALL be granted if and only if the endpoint is authorized for that role. Unauthorized access SHALL return a 403 Forbidden response.

**Validates: Requirements 2.5, 12.4**

### Property 8: Course-teacher association

For any valid course creation request submitted by a Teacher, the created course SHALL be associated with that Teacher's user ID, and the course details SHALL match the submitted data.

**Validates: Requirements 3.1**

### Property 9: Course update persistence (round-trip)

For any course and any valid update request, reading the course after the update SHALL return the updated values exactly as submitted.

**Validates: Requirements 3.2**

### Property 10: Course deletion guard with active enrollments

For any course that has at least one active enrollment, a deletion attempt SHALL be rejected regardless of who requests it.

**Validates: Requirements 3.4**

### Property 11: Course search correctness

For any search query, all returned courses SHALL match the query by title or category, and no published course matching the query SHALL be omitted from results.

**Validates: Requirements 3.5, 3.6**

### Property 12: Video lesson ordering persistence

For any permutation of lesson order positions within a course, after reordering, the persisted order SHALL exactly match the requested permutation.

**Validates: Requirements 4.5**

### Property 13: Enrollment creation on payment success (and absence on failure)

For any Stripe webhook event, an enrollment record SHALL exist for the user-course pair if and only if the payment status is "succeeded". Failed payment events SHALL never create an enrollment.

**Validates: Requirements 5.2, 5.4**

### Property 14: Content access gating by enrollment

For any user-course pair, access to the course's lessons, assignments, and quizzes SHALL be granted if and only if an active enrollment exists for that user-course pair.

**Validates: Requirements 5.3**

### Property 15: Transaction record completeness

For any processed payment (success or failure), the stored transaction record SHALL contain a non-null amount, currency, Stripe payment intent ID, and timestamp.

**Validates: Requirements 5.5**

### Property 16: Payment history completeness

For any user with N transaction records, the payment history endpoint SHALL return exactly N records, each with correct status and associated course name.

**Validates: Requirements 5.6**

### Property 17: Assignment submission deadline enforcement

For any assignment and any submission timestamp, the submission SHALL be accepted if and only if the timestamp is before or equal to the assignment's due date. Submissions after the due date SHALL be rejected.

**Validates: Requirements 6.2, 6.3**

### Property 18: Quiz auto-grading correctness

For any quiz with multiple-choice and true/false questions, and any set of student answers, the calculated score SHALL equal the sum of points for questions where the selected option matches the correct option.

**Validates: Requirements 7.3**

### Property 19: Short answer questions marked pending

For any quiz submission containing short answer questions, those questions SHALL have PENDING_REVIEW status after submission, regardless of the answer content.

**Validates: Requirements 7.4**

### Property 20: Quiz pass/fail threshold correctness

For any quiz score and passing threshold, the pass/fail result SHALL equal true if and only if the score is greater than or equal to the passing threshold.

**Validates: Requirements 7.5**

### Property 21: Quiz retake prevention

For any quiz with retakes disabled and an existing completed attempt by a student, a subsequent attempt by the same student SHALL be rejected.

**Validates: Requirements 7.6**

### Property 22: Video lesson completion threshold

For any video lesson watch event, the lesson SHALL be marked as completed if and only if the watch percentage is greater than or equal to 90%.

**Validates: Requirements 8.1**

### Property 23: Course progress calculation

For any course with L video lessons, A assignments, and Q quizzes, and a student who has completed CL lessons, submitted CA assignments, and completed CQ quizzes, the progress percentage SHALL equal ((CL + CA + CQ) / (L + A + Q)) × 100.

**Validates: Requirements 8.2, 8.3**

### Property 24: Teacher dashboard course ownership

For any Teacher, the dashboard SHALL display exactly the courses where the teacher_id matches that Teacher's user ID, with no courses from other teachers included.

**Validates: Requirements 9.1**

### Property 25: Teacher dashboard aggregate counts

For any course, the displayed enrollment count SHALL equal the actual number of enrollment records, the pending submissions count SHALL equal the actual number of submissions with PENDING_REVIEW status, and the pending quiz reviews count SHALL equal the actual number of quiz attempts with PENDING_REVIEW status.

**Validates: Requirements 9.2**

### Property 26: Pending submissions sort order

For any set of pending submissions returned by the grading endpoint, the list SHALL be sorted by submission date in ascending order (oldest first).

**Validates: Requirements 9.4**

### Property 27: Quiz analytics average calculation

For any course with quiz attempts, the displayed average score SHALL equal the arithmetic mean of all completed attempt scores for that course.

**Validates: Requirements 9.5**

### Property 28: Admin user search correctness

For any search query, all returned user records SHALL match the query by name or email (case-insensitive partial match), and each result SHALL include the user's role and account status.

**Validates: Requirements 10.2**

### Property 29: Role change immediate effect

For any user whose role is changed by an Admin, subsequent access control checks SHALL reflect the new role's permissions immediately (within the same request cycle).

**Validates: Requirements 10.3**

### Property 30: Account suspension enforcement

For any suspended user, all existing JWT tokens SHALL be rejected and new login attempts SHALL fail until the account is reactivated.

**Validates: Requirements 10.4**

### Property 31: Admin payment filter correctness

For any combination of filter criteria (date range, user, course), all returned transaction records SHALL satisfy every applied filter condition, and no matching transaction SHALL be omitted.

**Validates: Requirements 10.6**

### Property 32: Soccer program age validation

For any child date of birth and soccer program with defined min/max age, the enrollment SHALL be accepted if and only if the child's age (in complete years) falls within the program's age range [minAge, maxAge].

**Validates: Requirements 11.3, 11.4**

### Property 33: Soccer enrollment on payment confirmation

For any valid Stripe payment confirmation webhook for a soccer program, a soccer enrollment record SHALL be created linking the parent, child details, and program.

**Validates: Requirements 11.6**

### Property 34: Role-based navigation items

For any authenticated user, the navigation items displayed SHALL exactly match the predefined set for their role: Student_Parent sees course catalog, my courses, progress, payment history, and Soccer Academy; Teacher sees dashboard, my courses, and course creation; Admin sees admin portal, user management, course management, payments, and soccer management.

**Validates: Requirements 12.1, 12.2, 12.3**
