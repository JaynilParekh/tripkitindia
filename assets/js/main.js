/* Trip Kit India — site scripts */
(function () {
  'use strict';

  const WA_NUMBER = '910000000000';
  const desktopMQ = window.matchMedia('(min-width: 992px)');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* Footer year */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* Active nav link */
  const page = document.body.dataset.page;
  $$('[data-nav]').forEach(link => {
    if (link.dataset.nav === page) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  /* Sticky header shadow + back-to-top */
  const header = $('#siteHeader');
  const backTop = $('#backTop');
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('scrolled', y > 10);
    backTop && backTop.classList.toggle('show', y > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  /* Eased scroll-to-top (independent of browser/OS smooth-scroll settings) */
  const scrollToTop = () => {
    const start = window.scrollY;
    const duration = Math.min(2500, Math.max(1200, start / 2));
    const t0 = performance.now();
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const step = now => {
      const p = Math.min((now - t0) / duration, 1);
      const ease = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, start * (1 - ease));
      if (p < 1) requestAnimationFrame(step);
      else root.style.scrollBehavior = prev;
    };
    requestAnimationFrame(step);
  };
  backTop && backTop.addEventListener('click', scrollToTop);

  /* Desktop: dropdowns open on hover, so clicking the parent link navigates */
  $$('.navbar-nav .dropdown-toggle').forEach(toggle => {
    toggle.addEventListener('click', () => {
      if (desktopMQ.matches) window.location.href = toggle.getAttribute('href');
    });
  });

  /* Mobile/tablet: animate submenu to its real height for a smooth accordion slide */
  $$('.navbar-nav .dropdown').forEach(dd => {
    const menu = $('.dropdown-menu', dd);
    dd.addEventListener('show.bs.dropdown', () => {
      if (!desktopMQ.matches) menu.style.maxHeight = (menu.scrollHeight + 32) + 'px';
    });
    dd.addEventListener('hide.bs.dropdown', () => { menu.style.maxHeight = ''; });
  });

  /* Close offcanvas when a menu link is chosen (needed for same-page anchors) */
  const offcanvasEl = $('#mainNav');
  if (offcanvasEl) {
    $$('a:not(.dropdown-toggle)', offcanvasEl).forEach(a => {
      a.addEventListener('click', () => {
        const oc = bootstrap.Offcanvas.getInstance(offcanvasEl);
        if (oc) oc.hide();
      });
    });
    offcanvasEl.addEventListener('show.bs.offcanvas', () => document.body.classList.add('nav-open'));
    offcanvasEl.addEventListener('hidden.bs.offcanvas', () => document.body.classList.remove('nav-open'));
    desktopMQ.addEventListener('change', e => {
      if (e.matches) {
        const oc = bootstrap.Offcanvas.getInstance(offcanvasEl);
        if (oc) oc.hide();
      }
    });
  }

  /* Product category filter */
  $$('.filter-bar').forEach(bar => {
    const scope = bar.closest('section') || document;
    const items = $$('.product-col', scope);
    bar.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      $$('.filter-btn', bar).forEach(b => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      items.forEach(item => item.classList.toggle('is-hidden', f !== 'all' && item.dataset.cat !== f));
    });
  });

  /* Highlight product targeted by URL hash */
  const highlightTarget = () => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el && el.classList.contains('product-detail')) {
      el.classList.remove('is-target');
      void el.offsetWidth;
      el.classList.add('is-target');
    }
  };
  window.addEventListener('hashchange', highlightTarget);
  window.addEventListener('load', highlightTarget);

  /* Reveal on scroll */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* Newsletter */
  const newsForm = $('#newsletterForm');
  if (newsForm) {
    const msg = $('#newsletterMsg');
    newsForm.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('input', newsForm);
      const ok = /\S+@\S+\.\S+/.test(input.value.trim());
      msg.textContent = ok ? 'Thank you for subscribing!' : 'Please enter a valid email address.';
      msg.className = 'newsletter-msg ' + (ok ? 'ok' : 'err');
      if (ok) newsForm.reset();
    });
  }

  /* Contact / enquiry form -> WhatsApp */
  const form = $('#enquiryForm');
  if (form) {
    const success = $('#formSuccess');
    const sendBtn = $('#sendWhatsApp');
    let waUrl = '';

    const rules = {
      fullName: v => v.trim() !== '',
      email: v => /\S+@\S+\.\S+/.test(v.trim()),
      phone: v => v.replace(/\D/g, '').length >= 8,
      message: v => v.trim() !== ''
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      Object.entries(rules).forEach(([name, test]) => {
        const field = form.elements[name];
        const ok = test(field.value);
        field.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });
      if (!valid) {
        const first = $('.is-invalid', form);
        if (first) first.focus();
        return;
      }
      const d = Object.fromEntries(new FormData(form));
      const text = [
        'Hello Trip Kit India Team,',
        '',
        `Name: ${d.fullName}`,
        d.company ? `Company: ${d.company}` : null,
        `Email: ${d.email}`,
        `Phone: ${d.phone}`,
        `Enquiry Type: ${d.enquiryType}`,
        '',
        `Message: ${d.message}`
      ].filter(l => l !== null).join('\n');
      waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
      form.classList.add('d-none');
      success.classList.remove('d-none');
    });

    $$('input, textarea', form).forEach(f => f.addEventListener('input', () => f.classList.remove('is-invalid')));
    sendBtn && sendBtn.addEventListener('click', () => window.open(waUrl, '_blank', 'noopener'));
    const again = $('#submitAgain');
    again && again.addEventListener('click', () => {
      form.reset();
      success.classList.add('d-none');
      form.classList.remove('d-none');
    });

    /* Pre-select enquiry type from ?type= */
    const type = new URLSearchParams(location.search).get('type');
    if (type && form.elements.enquiryType) {
      const opt = $$('option', form.elements.enquiryType).find(o => o.value === type);
      if (opt) opt.selected = true;
    }
  }
})();
