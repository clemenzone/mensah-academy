import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-section brand-section">
          <h3 class="footer-brand">Mensah Academy</h3>
          <p class="footer-tagline">Empowering learners through quality education and athletic excellence.</p>
        </div>

        <div class="footer-section">
          <h4>Platform</h4>
          <ul>
            <li><a routerLink="/courses">Course Catalog</a></li>
            <li><a routerLink="/soccer">Soccer Academy</a></li>
            <li><a routerLink="/auth/register">Sign Up</a></li>
            <li><a routerLink="/auth/login">Login</a></li>
          </ul>
        </div>

        <div class="footer-section">
          <h4>Resources</h4>
          <ul>
            <li><a href="#">About Us</a></li>
            <li><a href="#">Contact</a></li>
            <li><a href="#">Privacy Policy</a></li>
            <li><a href="#">Terms of Service</a></li>
          </ul>
        </div>

        <div class="footer-section">
          <h4>Connect</h4>
          <ul>
            <li><a href="#">Facebook</a></li>
            <li><a href="#">Twitter</a></li>
            <li><a href="#">Instagram</a></li>
            <li><a href="#">YouTube</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; {{ currentYear }} Mensah Academy. All rights reserved.</p>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background-color: #1a237e;
      color: #ccc;
      padding: 3rem 2rem 1.5rem;
      margin-top: auto;
    }

    .footer-content {
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 2rem;
    }

    @media (max-width: 768px) {
      .footer-content {
        grid-template-columns: 1fr 1fr;
      }
    }

    @media (max-width: 480px) {
      .footer-content {
        grid-template-columns: 1fr;
      }
    }

    .footer-brand {
      font-size: 1.25rem;
      font-weight: 700;
      color: white;
      margin: 0 0 0.5rem;
    }

    .footer-tagline {
      font-size: 0.875rem;
      line-height: 1.5;
      color: #999;
      margin: 0;
    }

    .footer-section h4 {
      font-size: 0.875rem;
      font-weight: 600;
      color: white;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 0 0 1rem;
    }

    .footer-section ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .footer-section ul li {
      margin-bottom: 0.5rem;
    }

    .footer-section ul li a {
      color: #999;
      text-decoration: none;
      font-size: 0.875rem;
      transition: color 0.2s;
    }

    .footer-section ul li a:hover {
      color: white;
    }

    .footer-bottom {
      max-width: 1200px;
      margin: 2rem auto 0;
      padding-top: 1.5rem;
      border-top: 1px solid #333;
      text-align: center;
    }

    .footer-bottom p {
      font-size: 0.8125rem;
      color: #666;
      margin: 0;
    }
  `]
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
