/**
 * Aesthetica Skin Clinic — main.js (PATCHED & UNIFIED)
 */
document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('nav[role="navigation"]') || document.querySelector('.site-nav');

    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a[data-page], .mobile-nav a[data-page]').forEach(link => {
        if (link.dataset.page === currentPath) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });

    if (nav) {
        const handleNavScroll = () => {
            const scrolled = window.scrollY > 50;
            nav.classList.toggle('scrolled', scrolled);
            if (nav.classList.contains('glass-nav')) {
                nav.classList.toggle('py-4', scrolled);
                nav.classList.toggle('py-6', !scrolled);
            }
        };
        window.addEventListener('scroll', handleNavScroll, { passive: true });
        handleNavScroll();
    }

    const menuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.getElementById('mobile-nav') || document.querySelector('.mobile-nav');

    function openMobileMenu() {
        if (!mobileNav || !menuBtn) return;
        mobileNav.classList.remove('hidden');
        mobileNav.classList.add('open', 'flex');
        menuBtn.classList.add('open');
        menuBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
        if (!mobileNav || !menuBtn) return;
        if (mobileNav.classList.contains('fixed')) {
            mobileNav.classList.add('hidden');
            mobileNav.classList.remove('flex');
        }
        mobileNav.classList.remove('open');
        menuBtn.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    if (menuBtn && mobileNav) {
        menuBtn.addEventListener('click', () => {
            const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
            isOpen ? closeMobileMenu() : openMobileMenu();
        });
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuBtn?.getAttribute('aria-expanded') === 'true') {
            closeMobileMenu();
            menuBtn.focus();
        }
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active', 'visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal, .reveal-on-scroll').forEach(el => revealObserver.observe(el));

    const bentoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const cards = entry.target.querySelectorAll('.bento-card, .service-card');
                cards.forEach((card, i) => {
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, i * 80);
                });
                bentoObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.05 });

    document.querySelectorAll('.bento-grid, .service-grid, .cards-grid').forEach(grid => {
        const cards = grid.querySelectorAll('.bento-card, .service-card');
        cards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        });
        bentoObserver.observe(grid);
    });

    function openAccordion(btn) {
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;
        btn.setAttribute('aria-expanded', 'true');
        panel.classList.add('open');
    }

    function closeAccordion(btn) {
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;
        btn.setAttribute('aria-expanded', 'false');
        panel.classList.remove('open');
    }

    document.querySelectorAll('.accordion-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const isExpanded = btn.getAttribute('aria-expanded') === 'true';
            const group = btn.closest('[role="list"]') || btn.closest('.accordion-group');
            if (group) {
                group.querySelectorAll('.accordion-btn').forEach(otherBtn => {
                    if (otherBtn !== btn) closeAccordion(otherBtn);
                });
            }
            isExpanded ? closeAccordion(btn) : openAccordion(btn);
        });
    });

    document.querySelectorAll('.accordion-trigger').forEach(trigger => {
        trigger.addEventListener('click', () => {
            const item = trigger.closest('.accordion-item');
            if (!item) return;
            const isActive = item.classList.contains('active') || item.classList.contains('open');
            const group = item.closest('.accordion-group');
            if (group) {
                group.querySelectorAll('.accordion-item').forEach(other => {
                    if (other !== item) {
                        other.classList.remove('active', 'open');
                        const t = other.querySelector('.accordion-trigger');
                        if (t) t.setAttribute('aria-expanded', 'false');
                    }
                });
            }
            item.classList.toggle('active', !isActive);
            item.classList.toggle('open', !isActive);
            trigger.setAttribute('aria-expanded', String(!isActive));
        });
    });

    function showFieldError(input, msg) {
        const existing = input.parentElement.querySelector('.field-error');
        if (existing) existing.remove();
        const err = document.createElement('p');
        err.className = 'field-error';
        err.textContent = msg;
        err.style.cssText = 'color:#ba1a1a;font-size:12px;margin-top:4px;';
        err.setAttribute('role', 'alert');
        input.parentElement.appendChild(err);
        input.setAttribute('aria-invalid', 'true');
        if (input.id) input.setAttribute('aria-describedby', err.id = 'err-' + input.id);
    }

    function clearFieldError(input) {
        const err = input.parentElement.querySelector('.field-error');
        if (err) err.remove();
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
    }

    function validateForm(form) {
        let valid = true;
        const name = form.querySelector('#patient-name, input[name="name"]');
        const phone = form.querySelector('#patient-phone, input[name="phone"]');
        const email = form.querySelector('#patient-email, input[name="email"]');
        if (name && name.value.trim().length < 2) { showFieldError(name, 'Please enter your full name.'); valid = false; }
        else if (name) clearFieldError(name);
        if (phone && phone.value.replace(/\D/g, '').length < 10) { showFieldError(phone, 'Please enter a valid 10-digit phone number.'); valid = false; }
        else if (phone) clearFieldError(phone);
        if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { showFieldError(email, 'Please enter a valid email address.'); valid = false; }
        else if (email) clearFieldError(email);
        return valid;
    }

    document.querySelectorAll('.booking-form').forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!validateForm(form)) return;
            const btn = form.querySelector('[type="submit"]');
            const originalHTML = btn.innerHTML;
            btn.disabled = true;
            btn.textContent = 'Sending…';
            btn.setAttribute('aria-busy', 'true');
            const data = Object.fromEntries(new FormData(form).entries());
            try {
                console.log('[Aesthetica] Booking request:', data);
                await new Promise(r => setTimeout(r, 600));
                btn.textContent = '✓ Request Sent!';
                btn.style.background = '#3a7d44';
                btn.style.color = '#fff';
                setTimeout(() => {
                    btn.disabled = false;
                    btn.innerHTML = originalHTML;
                    btn.style.background = '';
                    btn.style.color = '';
                    btn.removeAttribute('aria-busy');
                    form.reset();
                }, 3500);
            } catch (err) {
                btn.disabled = false;
                btn.textContent = 'Try Again';
                btn.style.background = '#ba1a1a';
                btn.removeAttribute('aria-busy');
                setTimeout(() => { btn.innerHTML = originalHTML; btn.style.background = ''; }, 3000);
            }
        });
        form.querySelectorAll('input, select, textarea').forEach(input => {
            input.addEventListener('input', () => clearFieldError(input));
        });
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const offset = nav ? nav.offsetHeight + 16 : 80;
                window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
            }
        });
    });
});
