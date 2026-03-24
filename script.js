/* ============================================================
   ALEX MORGAN — PORTFOLIO SCRIPT
   Handles: Navbar, Typing animation, Scroll animations,
            Skill bars, Form validation, Back to top
   ============================================================ */

'use strict';

/* ============================================================
   1. NAVBAR — scroll style + mobile toggle + active links
   ============================================================ */
const navbar      = document.getElementById('navbar');
const hamburger   = document.getElementById('hamburger');
const navLinks    = document.getElementById('navLinks');
const allNavLinks = document.querySelectorAll('.nav-link');

/** Darken the navbar once user scrolls past 60px */
function handleNavbarScroll() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

/** Toggle mobile menu */
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

/** Close mobile menu when a nav link is clicked */
allNavLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

/** Highlight active section in navbar while scrolling */
function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollPos = window.scrollY + 100;

  sections.forEach(section => {
    const top    = section.offsetTop;
    const bottom = top + section.offsetHeight;
    const id     = section.getAttribute('id');
    const link   = document.querySelector(`.nav-link[href="#${id}"]`);

    if (link) {
      if (scrollPos >= top && scrollPos < bottom) {
        allNavLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    }
  });
}

window.addEventListener('scroll', () => {
  handleNavbarScroll();
  updateActiveNavLink();
  handleBackToTop();
  triggerRevealOnScroll();
  triggerSkillBars();
}, { passive: true });

// Run on load
handleNavbarScroll();
updateActiveNavLink();


/* ============================================================
   2. TYPING ANIMATION
   ============================================================ */
const roles    = ['Developer', 'Programmer', 'Designer', 'Student', 'Problem Solver'];
let roleIndex  = 0;
let charIndex  = 0;
let isDeleting = false;
const typedEl  = document.getElementById('typedText');

const TYPE_SPEED   = 110;   // ms per character typed
const DELETE_SPEED = 60;    // ms per character deleted
const PAUSE_END    = 1800;  // pause at end of word
const PAUSE_START  = 350;   // pause before next word

function typeEffect() {
  if (!typedEl) return;

  const currentRole = roles[roleIndex];

  if (isDeleting) {
    // Remove a character
    typedEl.textContent = currentRole.substring(0, charIndex - 1);
    charIndex--;
  } else {
    // Add a character
    typedEl.textContent = currentRole.substring(0, charIndex + 1);
    charIndex++;
  }

  let delay = isDeleting ? DELETE_SPEED : TYPE_SPEED;

  if (!isDeleting && charIndex === currentRole.length) {
    // Finished typing — pause then start deleting
    delay      = PAUSE_END;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    // Finished deleting — move to next role
    isDeleting = false;
    roleIndex  = (roleIndex + 1) % roles.length;
    delay      = PAUSE_START;
  }

  setTimeout(typeEffect, delay);
}

// Start typing after hero animation loads
setTimeout(typeEffect, 900);


/* ============================================================
   3. SCROLL REVEAL ANIMATIONS
   ============================================================ */
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Unobserve after first reveal (animate only once)
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

revealEls.forEach(el => revealObserver.observe(el));

/** Fallback for browsers without IntersectionObserver */
function triggerRevealOnScroll() {
  if ('IntersectionObserver' in window) return; // handled by observer
  revealEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight - 60) {
      el.classList.add('visible');
    }
  });
}
triggerRevealOnScroll();


/* ============================================================
   4. SKILL BAR ANIMATION
   ============================================================ */
const skillSection = document.getElementById('skills');
let skillsAnimated = false;

function animateSkillBars() {
  if (skillsAnimated) return;
  const fills = document.querySelectorAll('.skill-fill');
  fills.forEach(fill => {
    const pct = fill.getAttribute('data-pct');
    fill.style.width = pct + '%';
  });
  skillsAnimated = true;
}

/** Trigger skill bars when the skills section scrolls into view */
function triggerSkillBars() {
  if (skillsAnimated || !skillSection) return;
  const rect = skillSection.getBoundingClientRect();
  if (rect.top < window.innerHeight - 80) {
    animateSkillBars();
  }
}

// Also observe with IntersectionObserver for efficiency
if ('IntersectionObserver' in window && skillSection) {
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateSkillBars();
          skillObserver.disconnect();
        }
      });
    },
    { threshold: 0.2 }
  );
  skillObserver.observe(skillSection);
}


/* ============================================================
   5. CONTACT FORM VALIDATION
   ============================================================ */
const contactForm   = document.getElementById('contactForm');
const nameInput     = document.getElementById('name');
const emailInput    = document.getElementById('email');
const messageInput  = document.getElementById('message');
const nameError     = document.getElementById('nameError');
const emailError    = document.getElementById('emailError');
const messageError  = document.getElementById('messageError');
const formSuccess   = document.getElementById('formSuccess');

/** Validate a single field — returns true if valid */
function validateField(input, errorEl, rules) {
  const val = input.value.trim();

  for (const rule of rules) {
    if (!rule.test(val)) {
      showError(input, errorEl, rule.message);
      return false;
    }
  }

  clearError(input, errorEl);
  return true;
}

function showError(input, errorEl, message) {
  input.classList.add('error');
  errorEl.textContent = message;
}

function clearError(input, errorEl) {
  input.classList.remove('error');
  errorEl.textContent = '';
}

/** Validation rules */
const nameRules = [
  { test: v => v.length > 0,  message: 'Name is required.' },
  { test: v => v.length >= 2, message: 'Name must be at least 2 characters.' },
];
const emailRules = [
  { test: v => v.length > 0,                        message: 'Email is required.' },
  { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: 'Enter a valid email address.' },
];
const messageRules = [
  { test: v => v.length > 0,   message: 'Message is required.' },
  { test: v => v.length >= 10, message: 'Message should be at least 10 characters.' },
];

/** Real-time validation on input */
nameInput?.addEventListener('input',    () => validateField(nameInput,    nameError,    nameRules));
emailInput?.addEventListener('input',   () => validateField(emailInput,   emailError,   emailRules));
messageInput?.addEventListener('input', () => validateField(messageInput, messageError, messageRules));

/** Full form submit */
contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();

  const validName    = validateField(nameInput,    nameError,    nameRules);
  const validEmail   = validateField(emailInput,   emailError,   emailRules);
  const validMessage = validateField(messageInput, messageError, messageRules);

  if (!validName || !validEmail || !validMessage) return;

  // Simulate form submission (replace with real API call)
  const btn = contactForm.querySelector('button[type="submit"]');
  btn.textContent = 'Sending...';
  btn.disabled    = true;

  setTimeout(() => {
    // Reset form
    contactForm.reset();
    btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
    btn.disabled  = false;

    // Show success message
    formSuccess.classList.add('show');
    setTimeout(() => formSuccess.classList.remove('show'), 5000);
  }, 1500);
});


/* ============================================================
   6. BACK TO TOP BUTTON
   ============================================================ */
const backToTopBtn = document.getElementById('backToTop');

function handleBackToTop() {
  if (window.scrollY > 400) {
    backToTopBtn?.classList.add('visible');
  } else {
    backToTopBtn?.classList.remove('visible');
  }
}

backToTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ============================================================
   7. FOOTER YEAR
   ============================================================ */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* ============================================================
   8. SMOOTH SCROLL for all anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});


/* ============================================================
   9. PARALLAX EFFECT — subtle hero orb movement on mousemove
   ============================================================ */
const hero = document.querySelector('.hero');
const orb1 = document.querySelector('.orb-1');
const orb2 = document.querySelector('.orb-2');

if (hero && orb1 && orb2) {
  hero.addEventListener('mousemove', (e) => {
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX / innerWidth  - 0.5) * 30;
    const y = (e.clientY / innerHeight - 0.5) * 20;

    orb1.style.transform = `translate(${x}px, ${y}px)`;
    orb2.style.transform = `translate(${-x}px, ${-y}px)`;
  });

  hero.addEventListener('mouseleave', () => {
    orb1.style.transform = '';
    orb2.style.transform = '';
  });
}


/* ============================================================
   10. SKILL CARD — tooltip / ripple on click
   ============================================================ */
document.querySelectorAll('.skill-card').forEach(card => {
  card.addEventListener('click', function () {
    // Brief glow pulse on click
    this.style.boxShadow = '0 0 40px rgba(0,229,199,0.4), -4px 0 20px rgba(0,229,199,0.3)';
    setTimeout(() => { this.style.boxShadow = ''; }, 400);
  });
});


/* ============================================================
   11. CURSOR GLOW EFFECT (desktop only)
   ============================================================ */
if (window.matchMedia('(pointer: fine)').matches) {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 320px;
    height: 320px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 0;
    background: radial-gradient(circle, rgba(0, 229, 199, 0.07) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: left 0.08s ease, top 0.08s ease;
  `;
  document.body.appendChild(glow);

  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  });
}


/* ============================================================
   12. PROJECT CARD — tilt effect on hover
   ============================================================ */
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', function (e) {
    const rect   = this.getBoundingClientRect();
    const x      = e.clientX - rect.left;
    const y      = e.clientY - rect.top;
    const centerX = rect.width  / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;

    this.style.transform = `translateY(-8px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    this.style.transition = 'transform 0.1s ease';
  });

  card.addEventListener('mouseleave', function () {
    this.style.transform  = '';
    this.style.transition = 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
  });
});


/* ============================================================
   INIT — run after DOM is fully loaded
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Trigger any reveal elements already in view on page load
  setTimeout(triggerRevealOnScroll, 200);
  handleBackToTop();
});