/* ==========================================================================
   Virginia de Castro – Coaching & Transformación
   Interactions: Sticky Navbar, Mobile Drawer, Service Pre-Selection,
   Contact Form (Web3Forms AJAX + mailto fallback), Scroll Reveal.
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Sticky Navbar Elevation */
  const navbar = document.querySelector('.navbar');
  function handleScroll() {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* 2. Mobile Navigation Drawer */
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navClose = document.getElementById('nav-close');

  function openDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
    if (navClose) navClose.focus();
  }

  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.focus();
    }
    document.body.classList.remove('nav-open');
  }

  if (navToggle) navToggle.addEventListener('click', openDrawer);
  if (navClose) navClose.addEventListener('click', closeDrawer);
  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', function (e) {
      if (e.target === mobileDrawer) closeDrawer();
    });
    mobileDrawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileDrawer.classList.remove('is-open');
        mobileDrawer.setAttribute('aria-hidden', 'true');
        if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
      });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  /* 3. Service Pre-selection + Contact Form */
  const contactForm = document.getElementById('contact-form');
  const serviceSelect = document.getElementById('service');
  const messageEl = document.getElementById('message');

  function preselectService(svcName) {
    if (!svcName) return;
    const isEn = document.documentElement.lang.toLowerCase().startsWith('en');
    if (serviceSelect) {
      const opt = Array.from(serviceSelect.options).find(function (o) {
        return o.value.toLowerCase() === svcName.toLowerCase();
      });
      if (opt) serviceSelect.value = opt.value;
    }
    if (messageEl && !messageEl.value.trim()) {
      messageEl.value = isEn
        ? 'Hello Virginia, I would like to request information and schedule an introductory session for ' + svcName + '.'
        : 'Hola Virginia, me gustaría solicitar información y coordinar una primera sesión exploratoria de ' + svcName + '.';
    }
  }

  document.querySelectorAll('[data-select-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      preselectService(btn.getAttribute('data-select-service'));
    });
  });

  try {
    const params = new URLSearchParams(window.location.search);
    const svc = params.get('service');
    if (svc) preselectService(svc);
  } catch (_) {}

  if (contactForm) {
    const isEn = document.documentElement.lang.toLowerCase().startsWith('en');
    const emailEl = contactForm.querySelector('[name="email"]');
    const submitBtn = contactForm.querySelector('[type="submit"]');
    const statusEl = document.getElementById('contact-form-status');

    if (emailEl) {
      emailEl.addEventListener('input', function () {
        emailEl.classList.remove('is-invalid');
      });
    }

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!emailEl || !emailEl.checkValidity()) {
        if (emailEl) {
          emailEl.classList.add('is-invalid');
          emailEl.focus();
        }
        if (statusEl) {
          statusEl.className = 'form-status form-status--error';
          statusEl.textContent = isEn
            ? 'Please enter a valid email address.'
            : 'Por favor, introduce una dirección de correo electrónico válida.';
        }
        return;
      }

      const data = new FormData(contactForm);
      const firstName = (data.get('nombre') || '').toString().trim();
      const lastName = (data.get('apellidos') || '').toString().trim();
      const email = (data.get('email') || '').toString().trim();
      const service = (data.get('service') || '').toString().trim();
      const message = (data.get('message') || '').toString().trim();

      const originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = isEn ? 'Sending...' : 'Enviando...';
      }
      if (statusEl) {
        statusEl.className = 'form-status';
        statusEl.textContent = '';
      }

      const subject = (isEn ? 'Coaching Inquiry' : 'Consulta de Coaching') +
        (service ? ' — ' + service : '') + ' | Virginia de Castro';

      const mailtoHref = 'mailto:virginiadecastrosevilla@gmail.com?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(
          ((firstName + ' ' + lastName).trim() ? (firstName + ' ' + lastName).trim() + '\n' : '') +
          'Email: ' + email + '\n' +
          (service ? (isEn ? 'Program: ' : 'Programa: ') + service + '\n' : '') +
          '\n' + message
        );

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: 'd29996be-ec26-4d13-9e77-43d5065e9a43',
          subject: subject,
          from_name: 'Virginia de Castro · Web',
          name: (firstName + ' ' + lastName).trim() || email,
          email: email,
          service: service || (isEn ? 'General inquiry' : 'Consulta general'),
          message: message || (isEn ? '(No additional message)' : '(Sin mensaje adicional)')
        })
      })
        .then(function (res) {
          return res.json().then(function (payload) {
            if (!res.ok || !payload || !payload.success) {
              throw new Error((payload && payload.message) || 'Request failed');
            }
            return payload;
          });
        })
        .then(function () {
          contactForm.reset();
          if (statusEl) {
            statusEl.className = 'form-status form-status--success';
            statusEl.textContent = isEn
              ? 'Thank you. Your inquiry has been received — Virginia will respond shortly.'
              : 'Gracias. Tu consulta ha sido enviada — Virginia te responderá muy pronto.';
          }
        })
        .catch(function () {
          if (statusEl) {
            statusEl.className = 'form-status form-status--error';
            statusEl.innerHTML = isEn
              ? 'Direct submission failed. You can <a href="' + mailtoHref + '">open your email client here</a> or write to virginiadecastrosevilla@gmail.com.'
              : 'No se pudo enviar directamente. Puedes <a href="' + mailtoHref + '">abrir tu correo aquí</a> o escribir a virginiadecastrosevilla@gmail.com.';
          }
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalLabel;
          }
        });
    });
  }

  /* 4. Subtle Scroll Reveal */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -10px 0px' }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }
})();
