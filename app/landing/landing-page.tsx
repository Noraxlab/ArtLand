// ============================================
// COMPLETE LANDING PAGE TEMPLATE
// Contains ALL possible fields with examples
// HTML + CSS + JS fully integrated
// ============================================

export const masterTemplate = {
  id: 'master-1',
  name: 'Complete Master Template',
  description: 'Template showing ALL possible fields with examples',
  category: 'master',
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{fullName}} | Complete Profile</title>
  
  <!-- Fonts & Icons -->
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
  
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Inter', sans-serif;
      background: linear-gradient(145deg, #f3f4f6 0%, #e5e7eb 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    /* Main Container */
    .master-container {
      max-width: 1200px;
      width: 100%;
      background: white;
      border-radius: 40px;
      overflow: hidden;
      box-shadow: 0 30px 60px rgba(0,0,0,0.15);
    }

    /* Banner Section */
    .banner-section {
      position: relative;
      height: 300px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      overflow: hidden;
    }
    
    .banner-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .banner-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(transparent 50%, rgba(0,0,0,0.7));
      display: flex;
      align-items: flex-end;
      padding: 30px;
    }

    /* Logo */
    .logo-container {
      position: absolute;
      top: 20px;
      left: 20px;
      background: white;
      padding: 10px;
      border-radius: 15px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }
    
    .logo-img {
      max-width: 120px;
      max-height: 60px;
      object-fit: contain;
    }

    /* Profile Section */
    .profile-section {
      padding: 40px;
      position: relative;
    }
    
    .avatar-wrapper {
      position: absolute;
      top: -60px;
      left: 40px;
      border: 5px solid white;
      border-radius: 50%;
      box-shadow: 0 20px 40px rgba(0,0,0,0.1);
    }
    
    .avatar-img {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      object-fit: cover;
    }

    /* Name & Titles */
    .name-group {
      margin-left: 140px;
      margin-bottom: 30px;
    }
    
    .full-name {
      font-size: 36px;
      font-weight: 800;
      color: #1a1a1a;
      margin-bottom: 5px;
    }
    
    .display-name {
      font-size: 18px;
      color: #6366f1;
      font-weight: 500;
    }
    
    .short-bio {
      font-size: 20px;
      color: #4b5563;
      margin: 15px 0;
      font-weight: 500;
    }
    
    .about-me {
      color: #6b7280;
      line-height: 1.8;
      margin: 20px 0;
    }
    
    .location {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #6b7280;
      margin: 15px 0;
    }

    /* Professional Info */
    .professional-badge {
      display: inline-block;
      padding: 8px 16px;
      background: #f3f4f6;
      border-radius: 30px;
      margin: 5px 0;
    }
    
    .job-title {
      font-weight: 600;
      color: #1f2937;
    }
    
    .company-name {
      color: #6366f1;
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 20px;
      margin: 40px 0;
      padding: 30px;
      background: #f9fafb;
      border-radius: 30px;
    }
    
    .stat-item {
      text-align: center;
    }
    
    .stat-number {
      font-size: 32px;
      font-weight: 700;
      color: #6366f1;
    }
    
    .stat-label {
      color: #6b7280;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* Contact Grid */
    .contact-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      margin: 30px 0;
    }
    
    .contact-card {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 20px;
      background: #f9fafb;
      border-radius: 20px;
      transition: 0.3s;
    }
    
    .contact-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 30px rgba(99,102,241,0.1);
    }
    
    .contact-icon {
      width: 40px;
      height: 40px;
      background: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6366f1;
      font-size: 20px;
    }
    
    .contact-info {
      flex: 1;
    }
    
    .contact-label {
      font-size: 12px;
      color: #9ca3af;
      margin-bottom: 4px;
    }
    
    .contact-value {
      font-weight: 600;
      color: #1f2937;
    }

    /* Social Links */
    .social-section {
      margin: 40px 0;
    }
    
    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .social-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
      gap: 15px;
    }
    
    .social-link {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px;
      background: #f9fafb;
      border-radius: 15px;
      text-decoration: none;
      color: #1f2937;
      transition: 0.3s;
    }
    
    .social-link:hover {
      background: #6366f1;
      color: white;
      transform: translateY(-3px);
    }

    /* Action Buttons */
    .actions-section {
      margin: 40px 0;
    }
    
    .action-buttons {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 15px;
    }
    
    .action-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 16px;
      border-radius: 30px;
      font-weight: 600;
      text-decoration: none;
      transition: 0.3s;
    }
    
    .btn-primary {
      background: #6366f1;
      color: white;
    }
    
    .btn-secondary {
      background: #f3f4f6;
      color: #1f2937;
    }
    
    .btn-success {
      background: #10b981;
      color: white;
    }
    
    .btn-warning {
      background: #f59e0b;
      color: white;
    }
    
    .action-btn:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }

    /* Custom Buttons */
    .custom-buttons {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      margin: 30px 0;
    }
    
    .custom-btn {
      padding: 14px;
      background: #f3f4f6;
      border: 2px dashed #6366f1;
      border-radius: 30px;
      text-decoration: none;
      color: #6366f1;
      text-align: center;
      font-weight: 500;
      transition: 0.3s;
    }
    
    .custom-btn:hover {
      background: #6366f1;
      color: white;
      border-color: transparent;
    }

    /* Gallery */
    .gallery-section {
      margin: 40px 0;
    }
    
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 15px;
    }
    
    .gallery-item {
      aspect-ratio: 1;
      border-radius: 15px;
      overflow: hidden;
    }
    
    .gallery-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: 0.5s;
    }
    
    .gallery-item:hover img {
      transform: scale(1.1);
    }

    /* Video Section */
    .video-section {
      margin: 40px 0;
    }
    
    .video-container {
      position: relative;
      padding-bottom: 56.25%;
      height: 0;
      overflow: hidden;
      border-radius: 20px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.2);
    }
    
    .video-container iframe {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }

    /* Services */
    .services-section {
      margin: 40px 0;
    }
    
    .services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }
    
    .service-card {
      padding: 30px;
      background: linear-gradient(145deg, #f9fafb, #f3f4f6);
      border-radius: 30px;
      text-align: center;
    }
    
    .service-icon {
      font-size: 40px;
      color: #6366f1;
      margin-bottom: 15px;
    }
    
    .service-name {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 10px;
    }
    
    .service-price {
      font-size: 28px;
      font-weight: 700;
      color: #6366f1;
      margin: 15px 0;
    }
    
    .book-call {
      display: inline-block;
      padding: 12px 24px;
      background: #6366f1;
      color: white;
      text-decoration: none;
      border-radius: 30px;
      margin-top: 15px;
    }

    /* Portfolio & Resume */
    .portfolio-section {
      margin: 40px 0;
    }
    
    .portfolio-link {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 16px 32px;
      background: #1f2937;
      color: white;
      text-decoration: none;
      border-radius: 40px;
      font-weight: 600;
    }
    
    .resume-download {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 14px 28px;
      background: #10b981;
      color: white;
      text-decoration: none;
      border-radius: 40px;
      margin-left: 15px;
    }

    /* Custom Links */
    .links-section {
      margin: 40px 0;
    }
    
    .custom-link-item {
      display: block;
      padding: 16px;
      background: #f9fafb;
      border-radius: 15px;
      text-decoration: none;
      color: #1f2937;
      margin-bottom: 10px;
      text-align: center;
      font-weight: 500;
      transition: 0.3s;
    }
    
    .custom-link-item:hover {
      background: #6366f1;
      color: white;
      transform: translateX(10px);
    }

    /* Payment Section */
    .payment-section {
      margin: 50px 0;
      padding: 40px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      border-radius: 40px;
      color: white;
    }
    
    .payment-title {
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 20px;
    }
    
    .payment-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
    }
    
    .payment-card {
      background: rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
      padding: 20px;
      border-radius: 20px;
      border: 1px solid rgba(255,255,255,0.2);
    }
    
    .payment-amount {
      font-size: 36px;
      font-weight: 800;
      margin: 10px 0;
    }
    
    .subscription-toggle {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 15px 0;
    }
    
    .affiliate-link {
      display: inline-block;
      padding: 12px 24px;
      background: white;
      color: #6366f1;
      text-decoration: none;
      border-radius: 30px;
      font-weight: 600;
    }

    /* Divider */
    .divider {
      height: 2px;
      background: linear-gradient(90deg, transparent, #6366f1, transparent);
      margin: 40px 0;
    }

    /* Auto Redirect Banner */
    .redirect-banner {
      margin: 30px 0;
      padding: 20px;
      background: #1f2937;
      border-radius: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 15px;
      color: white;
    }
    
    .countdown {
      font-size: 28px;
      font-weight: 700;
      color: #6366f1;
      background: white;
      padding: 5px 15px;
      border-radius: 40px;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .profile-section { padding: 20px; }
      .avatar-wrapper { left: 20px; }
      .name-group { margin-left: 0; margin-top: 70px; }
      .full-name { font-size: 28px; }
    }
  </style>
</head>
<body>
  <div class="master-container">
    
    <!-- BANNER SECTION -->
    {{bannerImage}}
    
    <!-- LOGO -->
    {{logoUpload}}
    
    <!-- PROFILE SECTION -->
    <div class="profile-section">
      
      <!-- AVATAR -->
      {{profilePhoto}}
      
      <!-- NAME GROUP -->
      <div class="name-group">
        <h1 class="full-name">{{fullName}}</h1>
        <div class="display-name">{{displayName}}</div>
        <div class="short-bio">{{shortBio}}</div>
        <div class="about-me">{{aboutMe}}</div>
        <div class="location">
          <i class="fas fa-map-marker-alt"></i> {{location}}
        </div>
      </div>
      
      <!-- PROFESSIONAL INFO -->
      <div class="professional-badge">
        <span class="job-title">{{jobTitle}}</span> at 
        <span class="company-name">{{companyName}}</span>
      </div>
      
      <!-- STATS GRID -->
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-number">1.2M</div>
          <div class="stat-label">Followers</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">342</div>
          <div class="stat-label">Posts</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">89M</div>
          <div class="stat-label">Views</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">4.9</div>
          <div class="stat-label">Rating</div>
        </div>
      </div>
      
      <!-- CONTACT GRID -->
      <div class="contact-grid">
        {{email}}
        {{phone}}
        {{website}}
      </div>
      
      <!-- SOCIAL MEDIA GRID -->
      <div class="social-section">
        <div class="section-title">
          <i class="fas fa-share-alt"></i> Connect With Me
        </div>
        <div class="social-grid">
          {{instagram}}
          {{tiktok}}
          {{youtube}}
          {{xTwitter}}
          {{facebook}}
          {{linkedin}}
          {{github}}
        </div>
      </div>
      
      <!-- ACTION BUTTONS -->
      <div class="actions-section">
        <div class="section-title">
          <i class="fas fa-bolt"></i> Quick Actions
        </div>
        <div class="action-buttons">
          {{shopNow}}
          {{bookNow}}
          {{donateLink}}
          {{subscribeLink}}
          {{contactMe}}
          {{downloadAppLink}}
        </div>
      </div>
      
      <!-- CUSTOM BUTTONS -->
      <div class="custom-buttons">
        {{customButton1}}
        {{customButton2}}
      </div>
      
      <!-- GALLERY -->
      {{galleryImages}}
      
      <!-- FEATURED VIDEO -->
      {{featuredVideo}}
      
      <!-- SERVICES SECTION -->
      <div class="services-section">
        <div class="section-title">
          <i class="fas fa-cog"></i> Services & Pricing
        </div>
        <div class="services-grid">
          <div class="service-card">
            <div class="service-icon">💼</div>
            <div class="service-name">{{services}}</div>
            <div class="service-price">{{pricing}}</div>
            {{bookCallLink}}
          </div>
        </div>
      </div>
      
      <!-- PORTFOLIO & RESUME -->
      <div class="portfolio-section">
        {{portfolioLink}}
        {{resumeUpload}}
      </div>
      
      <!-- CUSTOM LINKS -->
      <div class="links-section">
        <div class="section-title">
          <i class="fas fa-link"></i> Important Links
        </div>
        {{customLinks}}
      </div>
      
      <!-- PAYMENT SECTION -->
      <div class="payment-section">
        <div class="payment-title">💳 Support My Work</div>
        <div class="payment-grid">
          {{stripeEmail}}
          {{paypalLink}}
          <div class="payment-card">
            <i class="fas fa-gift"></i>
            <div class="payment-amount">💰 {{tipJarAmount}}</div>
          </div>
          <div class="subscription-toggle">
            {{enableSubscriptions}}
          </div>
          {{affiliateLink}}
        </div>
      </div>
      
      <!-- AUTO REDIRECT -->
      {{redirectBanner}}
      
    </div> <!-- End profile-section -->
  </div> <!-- End master-container -->
  
  <!-- AUTO REDIRECT SCRIPT -->
  {{redirectScript}}
  
  <script>
    // Example JavaScript for interactivity
    document.querySelectorAll('.social-link, .action-btn, .custom-btn').forEach(btn => {
      btn.addEventListener('click', function(e) {
        // Add tracking or animations here
        console.log('Clicked:', this.href);
      });
    });
  </script>
  
</body>
</html>`
};

// ============================================
// EXPORT TEMPLATES ARRAY
// ============================================
export const LANDING_TEMPLATES = [
  masterTemplate,
  // Add more templates here
];

// ============================================
// HELPER FUNCTIONS
// ============================================
export const getLandingPageById = (id) => {
  return LANDING_TEMPLATES.find(t => t.id === id) || masterTemplate;
};

export const generateLandingPageHTML = (templateId, data) => {
  const template = getLandingPageById(templateId);
  let html = template.html;

  // ============================================
  // BASIC INFO
  // ============================================
  html = html.replace(/{{fullName}}/g, data.fullName || 'John Doe');
  html = html.replace(/{{displayName}}/g, data.displayName || 'John Doe Creative');
  html = html.replace(/{{shortBio}}/g, data.shortBio || 'Creative Professional & Digital Artist');
  html = html.replace(/{{aboutMe}}/g, data.aboutMe || 'Passionate about creating amazing digital experiences that connect with people. With over 8 years of experience in design and development.');
  html = html.replace(/{{location}}/g, data.location || 'New York, USA');

  // ============================================
  // PROFESSIONAL INFO
  // ============================================
  html = html.replace(/{{jobTitle}}/g, data.jobTitle || 'Creative Director');
  html = html.replace(/{{companyName}}/g, data.companyName || 'Creative Studio Inc.');
  html = html.replace(/{{services}}/g, data.services || 'Brand Design\nWeb Development\nMarketing Strategy');
  html = html.replace(/{{pricing}}/g, data.pricing || '$999 - $4999');

  // ============================================
  // IMAGES
  // ============================================
  
  // Banner Image
  if (data.bannerImage) {
    html = html.replace(/{{bannerImage}}/g, `
      <div class="banner-section">
        <img src="${data.bannerImage}" class="banner-image" alt="banner">
        <div class="banner-overlay"></div>
      </div>
    `);
  } else {
    html = html.replace(/{{bannerImage}}/g, `
      <div class="banner-section">
        <div class="banner-overlay"></div>
      </div>
    `);
  }

  // Logo
  if (data.logoUpload) {
    html = html.replace(/{{logoUpload}}/g, `
      <div class="logo-container">
        <img src="${data.logoUpload}" class="logo-img" alt="logo">
      </div>
    `);
  } else {
    html = html.replace(/{{logoUpload}}/g, '');
  }

  // Profile Photo
  if (data.profilePhoto) {
    html = html.replace(/{{profilePhoto}}/g, `
      <div class="avatar-wrapper">
        <img src="${data.profilePhoto}" class="avatar-img" alt="avatar">
      </div>
    `);
  } else {
    html = html.replace(/{{profilePhoto}}/g, `
      <div class="avatar-wrapper">
        <div style="width:120px;height:120px;border-radius:50%;background:#6366f1;display:flex;align-items:center;justify-content:center;color:white;font-size:48px;">JD</div>
      </div>
    `);
  }

  // ============================================
  // CONTACT INFO
  // ============================================
  
  // Email
  if (data.email) {
    html = html.replace(/{{email}}/g, `
      <div class="contact-card">
        <div class="contact-icon"><i class="fas fa-envelope"></i></div>
        <div class="contact-info">
          <div class="contact-label">EMAIL</div>
          <div class="contact-value">${data.email}</div>
        </div>
      </div>
    `);
  } else {
    html = html.replace(/{{email}}/g, '');
  }

  // Phone
  if (data.phone) {
    html = html.replace(/{{phone}}/g, `
      <div class="contact-card">
        <div class="contact-icon"><i class="fas fa-phone"></i></div>
        <div class="contact-info">
          <div class="contact-label">PHONE</div>
          <div class="contact-value">${data.phone}</div>
        </div>
      </div>
    `);
  } else {
    html = html.replace(/{{phone}}/g, '');
  }

  // Website
  if (data.website) {
    html = html.replace(/{{website}}/g, `
      <div class="contact-card">
        <div class="contact-icon"><i class="fas fa-globe"></i></div>
        <div class="contact-info">
          <div class="contact-label">WEBSITE</div>
          <div class="contact-value">${data.website}</div>
        </div>
      </div>
    `);
  } else {
    html = html.replace(/{{website}}/g, '');
  }

  // ============================================
  // SOCIAL MEDIA
  // ============================================
  
  // Instagram
  if (data.instagram) {
    html = html.replace(/{{instagram}}/g, `
      <a href="${data.instagram}" class="social-link" target="_blank">
        <i class="fab fa-instagram"></i> Instagram
      </a>
    `);
  } else {
    html = html.replace(/{{instagram}}/g, '');
  }

  // TikTok
  if (data.tiktok) {
    html = html.replace(/{{tiktok}}/g, `
      <a href="${data.tiktok}" class="social-link" target="_blank">
        <i class="fab fa-tiktok"></i> TikTok
      </a>
    `);
  } else {
    html = html.replace(/{{tiktok}}/g, '');
  }

  // YouTube
  if (data.youtube) {
    html = html.replace(/{{youtube}}/g, `
      <a href="${data.youtube}" class="social-link" target="_blank">
        <i class="fab fa-youtube"></i> YouTube
      </a>
    `);
  } else {
    html = html.replace(/{{youtube}}/g, '');
  }

  // X (Twitter)
  if (data.xTwitter) {
    html = html.replace(/{{xTwitter}}/g, `
      <a href="${data.xTwitter}" class="social-link" target="_blank">
        <i class="fab fa-x-twitter"></i> X
      </a>
    `);
  } else {
    html = html.replace(/{{xTwitter}}/g, '');
  }

  // Facebook
  if (data.facebook) {
    html = html.replace(/{{facebook}}/g, `
      <a href="${data.facebook}" class="social-link" target="_blank">
        <i class="fab fa-facebook"></i> Facebook
      </a>
    `);
  } else {
    html = html.replace(/{{facebook}}/g, '');
  }

  // LinkedIn
  if (data.linkedin) {
    html = html.replace(/{{linkedin}}/g, `
      <a href="${data.linkedin}" class="social-link" target="_blank">
        <i class="fab fa-linkedin"></i> LinkedIn
      </a>
    `);
  } else {
    html = html.replace(/{{linkedin}}/g, '');
  }

  // GitHub
  if (data.github) {
    html = html.replace(/{{github}}/g, `
      <a href="${data.github}" class="social-link" target="_blank">
        <i class="fab fa-github"></i> GitHub
      </a>
    `);
  } else {
    html = html.replace(/{{github}}/g, '');
  }

  // ============================================
  // ACTION BUTTONS
  // ============================================
  
  // Shop Now
  if (data.shopNow) {
    html = html.replace(/{{shopNow}}/g, `
      <a href="${data.shopNow}" class="action-btn btn-primary" target="_blank">
        <i class="fas fa-shopping-cart"></i> Shop Now
      </a>
    `);
  } else {
    html = html.replace(/{{shopNow}}/g, '');
  }

  // Book Now
  if (data.bookNow) {
    html = html.replace(/{{bookNow}}/g, `
      <a href="${data.bookNow}" class="action-btn btn-success" target="_blank">
        <i class="fas fa-calendar-check"></i> Book Now
      </a>
    `);
  } else {
    html = html.replace(/{{bookNow}}/g, '');
  }

  // Donate Link
  if (data.donateLink) {
    html = html.replace(/{{donateLink}}/g, `
      <a href="${data.donateLink}" class="action-btn btn-warning" target="_blank">
        <i class="fas fa-heart"></i> Donate
      </a>
    `);
  } else {
    html = html.replace(/{{donateLink}}/g, '');
  }

  // Subscribe Link
  if (data.subscribeLink) {
    html = html.replace(/{{subscribeLink}}/g, `
      <a href="${data.subscribeLink}" class="action-btn btn-secondary" target="_blank">
        <i class="fas fa-bell"></i> Subscribe
      </a>
    `);
  } else {
    html = html.replace(/{{subscribeLink}}/g, '');
  }

  // Contact Me
  if (data.contactMe) {
    html = html.replace(/{{contactMe}}/g, `
      <a href="${data.contactMe}" class="action-btn btn-primary" target="_blank">
        <i class="fas fa-envelope"></i> Contact Me
      </a>
    `);
  } else {
    html = html.replace(/{{contactMe}}/g, '');
  }

  // Download App
  if (data.downloadAppLink) {
    html = html.replace(/{{downloadAppLink}}/g, `
      <a href="${data.downloadAppLink}" class="action-btn btn-secondary" target="_blank">
        <i class="fas fa-download"></i> Download App
      </a>
    `);
  } else {
    html = html.replace(/{{downloadAppLink}}/g, '');
  }

  // ============================================
  // CUSTOM BUTTONS
  // ============================================
  
  // Custom Button 1
  if (data.customButton1Text && data.customButton1Link) {
    html = html.replace(/{{customButton1}}/g, `
      <a href="${data.customButton1Link}" class="custom-btn" target="_blank">
        ${data.customButton1Text}
      </a>
    `);
  } else {
    html = html.replace(/{{customButton1}}/g, '');
  }

  // Custom Button 2
  if (data.customButton2Text && data.customButton2Link) {
    html = html.replace(/{{customButton2}}/g, `
      <a href="${data.customButton2Link}" class="custom-btn" target="_blank">
        ${data.customButton2Text}
      </a>
    `);
  } else {
    html = html.replace(/{{customButton2}}/g, '');
  }

  // ============================================
  // GALLERY IMAGES
  // ============================================
  if (data.galleryImages) {
    const images = data.galleryImages.split(',').map(i => i.trim()).filter(Boolean);
    if (images.length > 0) {
      const galleryHtml = images.map(img => `
        <div class="gallery-item">
          <img src="${img}" alt="gallery">
        </div>
      `).join('');
      
      html = html.replace(/{{galleryImages}}/g, `
        <div class="gallery-section">
          <div class="section-title">
            <i class="fas fa-images"></i> Gallery
          </div>
          <div class="gallery-grid">
            ${galleryHtml}
          </div>
        </div>
      `);
    } else {
      html = html.replace(/{{galleryImages}}/g, '');
    }
  } else {
    html = html.replace(/{{galleryImages}}/g, '');
  }

  // ============================================
  // FEATURED VIDEO
  // ============================================
  if (data.featuredVideo) {
    let videoId = '';
    
    if (data.featuredVideo.includes('youtube.com/watch?v=')) {
      videoId = data.featuredVideo.split('v=')[1]?.split('&')[0];
    } else if (data.featuredVideo.includes('youtu.be/')) {
      videoId = data.featuredVideo.split('youtu.be/')[1];
    } else if (data.featuredVideo.includes('youtube.com/embed/')) {
      videoId = data.featuredVideo.split('embed/')[1];
    }
    
    if (videoId) {
      html = html.replace(/{{featuredVideo}}/g, `
        <div class="video-section">
          <div class="section-title">
            <i class="fas fa-video"></i> Featured Video
          </div>
          <div class="video-container">
            <iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe>
          </div>
        </div>
      `);
    } else {
      html = html.replace(/{{featuredVideo}}/g, '');
    }
  } else {
    html = html.replace(/{{featuredVideo}}/g, '');
  }

  // ============================================
  // BOOK CALL LINK
  // ============================================
  if (data.bookCallLink) {
    html = html.replace(/{{bookCallLink}}/g, `
      <a href="${data.bookCallLink}" class="book-call" target="_blank">
        <i class="fas fa-calendar"></i> Book a Free Call
      </a>
    `);
  } else {
    html = html.replace(/{{bookCallLink}}/g, '');
  }

  // ============================================
  // PORTFOLIO LINK
  // ============================================
  if (data.portfolioLink) {
    html = html.replace(/{{portfolioLink}}/g, `
      <a href="${data.portfolioLink}" class="portfolio-link" target="_blank">
        <i class="fas fa-briefcase"></i> View Portfolio
      </a>
    `);
  } else {
    html = html.replace(/{{portfolioLink}}/g, '');
  }

  // ============================================
  // RESUME UPLOAD
  // ============================================
  if (data.resumeUpload) {
    html = html.replace(/{{resumeUpload}}/g, `
      <a href="${data.resumeUpload}" class="resume-download" download>
        <i class="fas fa-file-pdf"></i> Download Resume
      </a>
    `);
  } else {
    html = html.replace(/{{resumeUpload}}/g, '');
  }

  // ============================================
  // CUSTOM LINKS
  // ============================================
  if (data.customLinks) {
    const links = data.customLinks.split('\n').map(l => l.trim()).filter(Boolean);
    if (links.length > 0) {
      const linksHtml = links.map(link => {
        const [label, url] = link.split('|').map(p => p.trim());
        return `
          <a href="${url || '#'}" class="custom-link-item" target="_blank">
            ${label || 'Link'} <i class="fas fa-arrow-right"></i>
          </a>
        `;
      }).join('');
      
      html = html.replace(/{{customLinks}}/g, linksHtml);
    } else {
      html = html.replace(/{{customLinks}}/g, '');
    }
  } else {
    html = html.replace(/{{customLinks}}/g, '');
  }

  // ============================================
  // PAYMENT & MONETIZATION
  // ============================================
  
  // Stripe Email
  if (data.stripeEmail) {
    html = html.replace(/{{stripeEmail}}/g, `
      <div class="payment-card">
        <i class="fab fa-stripe"></i>
        <div>${data.stripeEmail}</div>
      </div>
    `);
  } else {
    html = html.replace(/{{stripeEmail}}/g, '');
  }

  // PayPal Link
  if (data.paypalLink) {
    html = html.replace(/{{paypalLink}}/g, `
      <div class="payment-card">
        <a href="${data.paypalLink}" style="color:white;text-decoration:none;" target="_blank">
          <i class="fab fa-paypal"></i> PayPal.me
        </a>
      </div>
    `);
  } else {
    html = html.replace(/{{paypalLink}}/g, '');
  }

  // Tip Jar Amount
  html = html.replace(/{{tipJarAmount}}/g, data.tipJarAmount ? `$${data.tipJarAmount}` : '$5');

  // Enable Subscriptions
  if (data.enableSubscriptions) {
    html = html.replace(/{{enableSubscriptions}}/g, `
      <div class="payment-card">
        <i class="fas fa-repeat"></i>
        <div>Subscriptions Available</div>
      </div>
    `);
  } else {
    html = html.replace(/{{enableSubscriptions}}/g, '');
  }

  // Affiliate Link
  if (data.affiliateLink) {
    html = html.replace(/{{affiliateLink}}/g, `
      <a href="${data.affiliateLink}" class="affiliate-link" target="_blank">
        <i class="fas fa-users"></i> Join Affiliate
      </a>
    `);
  } else {
    html = html.replace(/{{affiliateLink}}/g, '');
  }

  // ============================================
  // AUTO REDIRECT
  // ============================================
  if (data.redirectUrl) {
    // Banner
    html = html.replace(/{{redirectBanner}}/g, `
      <div class="redirect-banner">
        <i class="fas fa-rocket"></i>
        <span>Auto redirecting to</span>
        <span class="countdown" id="countdown">5</span>
        <span>seconds</span>
        <span>🔗 ${data.redirectUrl}</span>
      </div>
    `);
    
    // Script
    html = html.replace(/{{redirectScript}}/g, `
      <script>
        let countdown = 5;
        const countdownEl = document.getElementById('countdown');
        
        const timer = setInterval(() => {
          countdown--;
          if (countdownEl) countdownEl.textContent = countdown;
          
          if (countdown <= 0) {
            clearInterval(timer);
            window.location.href = 'https://${data.redirectUrl}';
          }
        }, 1000);
      <\/script>
    `);
  } else {
    html = html.replace(/{{redirectBanner}}/g, '');
    html = html.replace(/{{redirectScript}}/g, '');
  }

  return html;
};