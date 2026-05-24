import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">Learn Without Limits</h1>
        <p class="hero-subtitle">
          Mensah Academy offers world-class online courses and a premier soccer academy.
          Start your journey today.
        </p>
        <div class="hero-actions">
          <a routerLink="/auth/register" class="btn btn-primary btn-lg">Get Started Free</a>
          <a routerLink="/courses" class="btn btn-outline btn-lg">Browse Courses</a>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features">
      <div class="section-container">
        <h2 class="section-title">Why Mensah Academy?</h2>
        <p class="section-subtitle">Everything you need to learn, grow, and succeed</p>

        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon"><span class="material-icons">play_circle</span></div>
            <h3>Video Lessons</h3>
            <p>High-quality video content from expert instructors, available anytime, anywhere.</p>
          </div>

          <div class="feature-card">
            <div class="feature-icon"><span class="material-icons">assignment</span></div>
            <h3>Assignments & Quizzes</h3>
            <p>Test your knowledge with interactive quizzes and hands-on assignments with feedback.</p>
          </div>

          <div class="feature-card">
            <div class="feature-icon"><span class="material-icons">trending_up</span></div>
            <h3>Track Progress</h3>
            <p>Monitor your learning journey with detailed progress tracking and grade summaries.</p>
          </div>

          <div class="feature-card">
            <div class="feature-icon"><span class="material-icons">sports_soccer</span></div>
            <h3>Soccer Academy</h3>
            <p>Enroll your children in our premier soccer training and residential programs.</p>
          </div>

          <div class="feature-card">
            <div class="feature-icon"><span class="material-icons">fitness_center</span></div>
            <h3>Instilling Discipline</h3>
            <p>Building character, focus, and self-discipline through structured learning and athletic training.</p>
          </div>

          <div class="feature-card">
            <div class="feature-icon"><span class="material-icons">lock</span></div>
            <h3>Secure Payments</h3>
            <p>Safe and easy enrollment with Stripe-powered payment processing.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section class="how-it-works">
      <div class="section-container">
        <h2 class="section-title">How It Works</h2>
        <p class="section-subtitle">Get started in three simple steps</p>

        <div class="steps">
          <div class="step">
            <div class="step-number">1</div>
            <h3>Create an Account</h3>
            <p>Sign up for free and set up your profile in seconds.</p>
          </div>
          <div class="step-connector"></div>
          <div class="step">
            <div class="step-number">2</div>
            <h3>Choose a Course</h3>
            <p>Browse our catalog and enroll in courses that interest you.</p>
          </div>
          <div class="step-connector"></div>
          <div class="step">
            <div class="step-number">3</div>
            <h3>Start Learning</h3>
            <p>Watch videos, complete assignments, and track your progress.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Soccer Academy CTA -->
    <section class="soccer-cta">
      <div class="section-container">
        <div class="cta-content">
          <h2>Mensah Soccer Academy</h2>
          <p>Give your child the gift of athletic excellence. Our soccer programs combine professional training with character development for ages 5–18.</p>
          <a routerLink="/soccer" class="btn btn-primary btn-lg">Explore Programs</a>
        </div>
      </div>
    </section>

    <!-- Final CTA -->
    <section class="final-cta">
      <div class="section-container">
        <h2>Ready to Start Learning?</h2>
        <p>Join thousands of students already learning on Mensah Academy.</p>
        <a routerLink="/auth/register" class="btn btn-primary btn-lg">Sign Up Now</a>
      </div>
    </section>
  `,
  styles: [`
    /* Hero */
    .hero {
      background: linear-gradient(135deg, #3f51b5 0%, #1a237e 100%);
      color: white;
      padding: 6rem 2rem;
      text-align: center;
    }

    .hero-content {
      max-width: 700px;
      margin: 0 auto;
    }

    .hero-title {
      font-size: 3rem;
      font-weight: 800;
      margin: 0 0 1rem;
      line-height: 1.1;
    }

    .hero-subtitle {
      font-size: 1.25rem;
      opacity: 0.9;
      margin: 0 0 2rem;
      line-height: 1.6;
    }

    .hero-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    /* Buttons */
    .btn {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      border-radius: 6px;
      font-size: 1rem;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.2s;
      border: 2px solid transparent;
    }

    .btn-lg {
      padding: 0.875rem 2rem;
      font-size: 1.0625rem;
    }

    .btn-primary {
      background: white;
      color: #3f51b5;
      border-color: white;
      font-weight: 600;
    }

    .btn-primary:hover {
      background: #e8eaf6;
      border-color: #e8eaf6;
    }

    .btn-outline {
      background: transparent;
      color: white;
      border-color: rgba(255, 255, 255, 0.6);
    }

    .btn-outline:hover {
      background: rgba(255, 255, 255, 0.1);
      border-color: white;
    }

    /* Sections */
    .section-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    .section-title {
      font-size: 2rem;
      font-weight: 700;
      color: #303f9f;
      text-align: center;
      margin: 0 0 0.5rem;
    }

    .section-subtitle {
      font-size: 1.125rem;
      color: #666;
      text-align: center;
      margin: 0 0 3rem;
    }

    /* Features */
    .features {
      padding: 5rem 2rem;
      background: #f5f0e8;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .feature-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .feature-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .feature-icon {
      font-size: 2.5rem;
      margin-bottom: 1rem;
      color: #3f51b5;
    }

    .feature-icon .material-icons {
      font-size: 2.5rem;
    }

    .feature-card h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: #303f9f;
      margin: 0 0 0.5rem;
    }

    .feature-card p {
      font-size: 0.9rem;
      color: #666;
      line-height: 1.5;
      margin: 0;
    }

    /* How It Works */
    .how-it-works {
      padding: 5rem 2rem;
    }

    .steps {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .step {
      text-align: center;
      max-width: 250px;
    }

    .step-number {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: #3f51b5;
      color: white;
      font-size: 1.5rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
    }

    .step h3 {
      font-size: 1.0625rem;
      font-weight: 600;
      color: #303f9f;
      margin: 0 0 0.5rem;
    }

    .step p {
      font-size: 0.875rem;
      color: #666;
      margin: 0;
      line-height: 1.5;
    }

    .step-connector {
      width: 60px;
      height: 2px;
      background: #e0e0e0;
    }

    @media (max-width: 768px) {
      .step-connector {
        display: none;
      }
      .steps {
        flex-direction: column;
        gap: 2rem;
      }
    }

    /* Soccer CTA */
    .soccer-cta {
      padding: 5rem 2rem;
      background: linear-gradient(135deg, #3f51b5 0%, #1a237e 100%);
      color: white;
    }

    .cta-content {
      text-align: center;
      max-width: 600px;
      margin: 0 auto;
    }

    .cta-content h2 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0 0 1rem;
    }

    .cta-content p {
      font-size: 1.0625rem;
      opacity: 0.9;
      line-height: 1.6;
      margin: 0 0 2rem;
    }

    .soccer-cta .btn-primary {
      background: white;
      color: #3f51b5;
      border-color: white;
      font-weight: 600;
    }

    .soccer-cta .btn-primary:hover {
      background: #e8eaf6;
      border-color: #e8eaf6;
    }

    /* Final CTA */
    .final-cta {
      padding: 5rem 2rem;
      text-align: center;
      background: #f5f0e8;
    }

    .final-cta h2 {
      font-size: 2rem;
      font-weight: 700;
      color: #303f9f;
      margin: 0 0 0.75rem;
    }

    .final-cta p {
      font-size: 1.125rem;
      color: #666;
      margin: 0 0 2rem;
    }

    .final-cta .btn-primary {
      background: #3f51b5;
      color: white;
      border-color: #3f51b5;
    }

    .final-cta .btn-primary:hover {
      background: #303f9f;
      border-color: #303f9f;
    }

    @media (max-width: 600px) {
      .hero-title {
        font-size: 2rem;
      }
      .hero-subtitle {
        font-size: 1rem;
      }
    }
  `]
})
export class LandingComponent {}
