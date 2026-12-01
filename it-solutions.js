(() => {
  'use strict';

  // 1. Dynamic Footer Year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Mobile Navigation Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link, .mobile-nav-cta');

  function setMobileMenuOpen(isOpen) {
    if (!mobileMenuBtn || !mobileNavDrawer) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileNavDrawer.hidden = !isOpen;
  }

  if (mobileMenuBtn && mobileNavDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!expanded);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileMenuBtn.getAttribute('aria-expanded') === 'true') {
        setMobileMenuOpen(false);
        mobileMenuBtn.focus();
      }
    });
  }

  // 3. Subtle Scroll Reveal
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealItems.forEach((item) => item.classList.add('is-pending'));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove('is-pending');
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // 4. Computer Accessories Category Filter Tabs
  const accessoryButtons = document.querySelectorAll('[data-accessory-filter]');
  const accessoryCards = document.querySelectorAll('.accessory-card[data-accessory-category]');

  accessoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-accessory-filter') || 'all';
      accessoryButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

      accessoryCards.forEach((card) => {
        const category = card.getAttribute('data-accessory-category');
        card.hidden = !(filter === 'all' || category === filter);
      });
    });
  });

  // 5. Inquiry Pre-fill Buttons
  const inquirySection = document.getElementById('contact-us') || document.getElementById('it-inquiry');
  const itTopic = document.getElementById('itTopic');
  const itMessage = document.getElementById('itMessage');
  const quoteTriggers = document.querySelectorAll('.it-quote-trigger');

  quoteTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const topicVal = trigger.getAttribute('data-topic');
      const prefillText = trigger.getAttribute('data-prefill');

      if (itTopic && topicVal) {
        itTopic.value = topicVal;
      }
      if (itMessage && prefillText) {
        itMessage.value = prefillText;
      }
      if (inquirySection) {
        inquirySection.scrollIntoView({ behavior: 'smooth' });
      }
      if (itMessage) {
        window.setTimeout(() => itMessage.focus(), 250);
      }
    });
  });

  // 6. IT Solutions Inquiry Form Submission
  const itForm = document.getElementById('itInquiryForm');
  const itName = document.getElementById('itName');
  const itContact = document.getElementById('itContact');
  const itErrorName = document.getElementById('itErrorName');
  const itErrorContact = document.getElementById('itErrorContact');
  const itErrorMessage = document.getElementById('itErrorMessage');
  const itFormFeedback = document.getElementById('itFormFeedback');

  if (itForm && itName && itContact && itTopic && itMessage) {
    const submitBtn = itForm.querySelector('button[type="submit"]');
    const defaultSubmitLabel = submitBtn?.textContent || 'Send Message';

    itForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      let hasError = false;
      const nameVal = itName.value.trim();
      const contactVal = itContact.value.trim();
      const topicVal = itTopic.value;
      const messageVal = itMessage.value.trim();

      if (itErrorName) itErrorName.textContent = '';
      if (itErrorContact) itErrorContact.textContent = '';
      if (itErrorMessage) itErrorMessage.textContent = '';
      if (itFormFeedback) {
        itFormFeedback.hidden = true;
        itFormFeedback.classList.remove('is-error');
      }

      if (nameVal.length < 2) {
        if (itErrorName) itErrorName.textContent = 'Please enter your name (at least 2 characters).';
        hasError = true;
      }

      const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
      const looksLikePhone = /^[+\d][\d\s-]{6,20}$/.test(contactVal);
      if (!looksLikeEmail && !looksLikePhone) {
        if (itErrorContact) itErrorContact.textContent = 'Enter a valid phone number or email address.';
        hasError = true;
      }

      if (messageVal.length < 6) {
        if (itErrorMessage) itErrorMessage.textContent = 'Please include a short description of your request.';
        hasError = true;
      }

      if (hasError) return;

      const selectedTopicLabel = itTopic.options[itTopic.selectedIndex]?.text || 'IT Solutions';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const response = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameVal,
            contact: contactVal,
            topic: topicVal,
            message: messageVal
          })
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload.error || 'Could not submit your inquiry. Please try again.');
        }

        const shortRef = payload?.inquiry?.id ? ` (Ref: ${payload.inquiry.id.slice(0, 8).toUpperCase()})` : '';
        if (itFormFeedback) {
          itFormFeedback.textContent = `Thank you, ${nameVal}. Your ${selectedTopicLabel.toLowerCase()} inquiry has been saved${shortRef}—our Maraba team will reach out via ${contactVal}.`;
          itFormFeedback.hidden = false;
        }

        itForm.reset();
      } catch (err) {
        if (itFormFeedback) {
          itFormFeedback.textContent = err instanceof Error ? err.message : 'Unable to send request right now.';
          itFormFeedback.classList.add('is-error');
          itFormFeedback.hidden = false;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultSubmitLabel;
        }
      }
    });
  }
})();
