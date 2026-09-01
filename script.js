const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const yearNode = document.getElementById('current-year');
const menuButton = document.querySelector('.menu-button');
const navLinks = document.querySelector('.nav-links');
const navAnchors = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('main section[id]');
const backToTopButton = document.querySelector('.back-to-top');
const successModal = document.getElementById('success-modal');
const easterMessage = document.querySelector('.easter-message');
const glow = document.querySelector('.mouse-glow');

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

if (menuButton && navLinks) {
  const closeMenu = () => {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
  };

  const openMenu = () => {
    navLinks.classList.add('open');
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Close menu');
  };

  menuButton.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('click', (event) => {
    if (!navLinks.contains(event.target) && !menuButton.contains(event.target)) {
      closeMenu();
    }
  });
}

if (navAnchors.length && sections.length) {
  const setActiveLink = () => {
    let activeId = 'home';

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 120 && rect.bottom >= 120) {
        activeId = section.id;
      }
    });

    navAnchors.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', isActive);
    });
  };

  setActiveLink();
  window.addEventListener('scroll', setActiveLink, { passive: true });
  window.addEventListener('resize', setActiveLink, { passive: true });
}

document.querySelectorAll('.project-image img').forEach((img) => {
  img.addEventListener('error', () => {
    const wrapper = img.closest('.project-image');
    if (wrapper) {
      wrapper.classList.add('image-missing');
      img.style.display = 'none';
    }
  });
});

const revealElements = document.querySelectorAll('.value-card, .project-card, .service-card, .process-step, .about-content, .contact-form, .cta-container');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealElements.forEach((element) => {
  element.classList.add('reveal');
  revealObserver.observe(element);
});

const applyRipple = (event) => {
  const button = event.currentTarget;
  const circle = document.createElement('span');
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);

  circle.className = 'ripple';
  circle.style.width = `${size}px`;
  circle.style.height = `${size}px`;
  circle.style.left = `${event.clientX - rect.left}px`;
  circle.style.top = `${event.clientY - rect.top}px`;

  button.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
};

document.querySelectorAll('.button, .project-link, .nav-button').forEach((element) => {
  element.addEventListener('click', applyRipple);
});

if (backToTopButton) {
  const toggleBackToTop = () => {
    if (window.scrollY > 500) {
      backToTopButton.classList.add('show');
    } else {
      backToTopButton.classList.remove('show');
    }
  };

  toggleBackToTop();
  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  backToTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

if (glow) {
  window.addEventListener('pointermove', (event) => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  });
}

if (form && status) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton ? submitButton.textContent : 'Send';

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Sending...';
      status.classList.add('sending');
    }

    status.textContent = 'Sending your message...';
    status.className = 'form-status';

    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: {
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result?.error || 'Something went wrong. Please try again.');
      }

      form.reset();
      status.textContent = 'Thanks for reaching out! Your message was sent successfully.';
      status.classList.add('success');

      if (successModal) {
        successModal.classList.add('open');
        successModal.setAttribute('aria-hidden', 'false');
      }
    } catch (error) {
      status.textContent = error.message || 'Something went wrong. Please try again.';
      status.classList.add('error');
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
      }
      if (status) {
        status.classList.remove('sending');
      }
    }
  });
}

const closeModal = () => {
  if (successModal) {
    successModal.classList.remove('open');
    successModal.setAttribute('aria-hidden', 'true');
  }
};

if (successModal) {
  successModal.addEventListener('click', (event) => {
    if (event.target === successModal) closeModal();
  });

  successModal.querySelectorAll('[data-close-modal], .success-modal-close').forEach((button) => {
    button.addEventListener('click', closeModal);
  });
}

if (easterMessage) {
  let messageTimer;
  const showEasterMessage = () => {
    easterMessage.classList.add('show');
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => easterMessage.classList.remove('show'), 2200);
  };

  document.addEventListener('dblclick', () => {
    document.body.classList.add('klyro-mode');
    showEasterMessage();
    setTimeout(() => document.body.classList.remove('klyro-mode'), 1000);
  });
}
