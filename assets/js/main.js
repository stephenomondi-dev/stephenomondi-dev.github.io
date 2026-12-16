(function () {
    'use strict';

    const menuToggle = document.querySelector('[data-menu-toggle]');
    const nav = document.querySelector('[data-nav]');
    const year = document.querySelector('[data-year]');
    const scrollTopButton = document.querySelector('[data-scroll-top]');
    const serviceMenus = [...document.querySelectorAll('[data-services-menu]')];
    const desktopNavigation = window.matchMedia('(min-width: 761px)');
    const portfolioWorkerUrl = document.querySelector('meta[name="portfolio-chat-endpoint"]')?.content.trim()
        || 'https://stephen-portfolio-assistant.stephen-omondi.workers.dev';
    const activityOptOutKey = 'portfolio-activity-opt-out-v1';
    const activitySessionKey = 'portfolio-activity-session-v1';
    const activitySessionLength = 30 * 60 * 1000;
    let activityOptedOut = false;
    try { activityOptedOut = localStorage.getItem(activityOptOutKey) === 'true'; } catch { /* Keep the choice in memory for this page. */ }
    const activityPreferenceUrl = new URL(window.location.href);
    const activityPreference = activityPreferenceUrl.searchParams.get('portfolio_activity');
    if (activityPreference === 'off' || activityPreference === 'on') {
        activityOptedOut = activityPreference === 'off';
        try {
            if (activityOptedOut) localStorage.setItem(activityOptOutKey, 'true');
            else localStorage.removeItem(activityOptOutKey);
        } catch { /* This page still honors the preference for this visit. */ }
        activityPreferenceUrl.searchParams.delete('portfolio_activity');
        history.replaceState(history.state, '', `${activityPreferenceUrl.pathname}${activityPreferenceUrl.search}${activityPreferenceUrl.hash}`);
    }
    let keyboardNavigation = false;

    if (year) year.textContent = String(new Date().getFullYear());

    function relayLeadToOwnerWorkspace(details) {
        if (!portfolioWorkerUrl || !details || !details.name) return;
        const submissionId = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        fetch(new URL('/lead-relay', portfolioWorkerUrl), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ ...details, submission_id: submissionId }),
            keepalive: true
        }).then(response => {
            if (!response.ok) console.warn('Private lead sync did not complete. The enquiry email was still submitted.');
        }).catch(() => console.warn('Private lead sync is unavailable. The enquiry email was still submitted.'));
    }

    function trackPortfolioActivity(eventType) {
        // One entry-page event per 30-minute inactive window across this site's
        // pages and tabs. Do not create separate email-triggering events for AI use.
        if (eventType !== 'page_view' || activityOptedOut || navigator.doNotTrack === '1' || !portfolioWorkerUrl) return;
        const page = window.location.pathname || '/';
        try {
            const now = Date.now();
            const lastSeen = Number(localStorage.getItem(activitySessionKey));
            if (Number.isFinite(lastSeen) && lastSeen > 0 && now - lastSeen < activitySessionLength) {
                localStorage.setItem(activitySessionKey, String(now));
                return;
            }
            localStorage.setItem(activitySessionKey, String(now));
        } catch {
            // If browser storage is unavailable, skip tracking rather than risk
            // sending repeated activity emails as the visitor moves between pages.
            return;
        }
        fetch(new URL('/activity', portfolioWorkerUrl), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ event_type: eventType, page }),
            keepalive: true
        }).then(response => {
            if (!response.ok) throw new Error('Activity relay did not complete.');
        }).catch(() => {
            // Keep the session marker even on a network failure to avoid duplicate
            // alerts from page-to-page navigation. A later session can retry.
            console.warn('Portfolio activity could not be recorded for this session.');
        });
    }

    trackPortfolioActivity('page_view');

    function closeServiceMenu(menu, restoreFocus = false) {
        const trigger = menu.querySelector('[data-services-trigger]');
        const panel = menu.querySelector('[data-services-dropdown]');
        menu.classList.remove('is-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        if (panel) panel.hidden = true;
        if (restoreFocus && trigger) trigger.focus();
    }

    function openServiceMenu(menu) {
        const trigger = menu.querySelector('[data-services-trigger]');
        const panel = menu.querySelector('[data-services-dropdown]');
        if (!trigger || !panel) return;
        menu.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
    }

    function closeMenu() {
        if (menuToggle && nav) {
            menuToggle.setAttribute('aria-expanded', 'false');
            nav.classList.remove('is-open');
            document.body.classList.remove('menu-open');
        }
        serviceMenus.forEach(menu => closeServiceMenu(menu));
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            const open = menuToggle.getAttribute('aria-expanded') === 'true';
            menuToggle.setAttribute('aria-expanded', String(!open));
            nav.classList.toggle('is-open', !open);
            document.body.classList.toggle('menu-open', !open);
        });
        nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
        window.addEventListener('resize', () => {
            if (window.innerWidth > 760) closeMenu();
        });
    }

    serviceMenus.forEach(menu => {
        const trigger = menu.querySelector('[data-services-trigger]');
        const panel = menu.querySelector('[data-services-dropdown]');
        if (!trigger || !panel) return;

        trigger.addEventListener('click', () => {
            if (trigger.getAttribute('aria-expanded') === 'true') closeServiceMenu(menu);
            else openServiceMenu(menu);
        });
        menu.addEventListener('pointerenter', () => { if (desktopNavigation.matches) openServiceMenu(menu); });
        menu.addEventListener('pointerleave', () => {
            if (desktopNavigation.matches && !menu.contains(document.activeElement)) closeServiceMenu(menu);
        });
        menu.addEventListener('focusin', () => { if (keyboardNavigation) openServiceMenu(menu); });
        menu.addEventListener('focusout', () => window.setTimeout(() => {
            if (!menu.contains(document.activeElement)) closeServiceMenu(menu);
        }, 0));
        panel.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeServiceMenu(menu)));
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menuToggle && nav?.classList.contains('is-open')) {
            closeMenu();
            menuToggle.focus();
            keyboardNavigation = false;
            return;
        }
        if (event.key === 'Tab' || event.key.startsWith('Arrow')) keyboardNavigation = true;
        if (event.key === 'Escape') {
            const openMenu = serviceMenus.find(menu => menu.classList.contains('is-open'));
            if (openMenu) { keyboardNavigation = false; closeServiceMenu(openMenu, true); }
        }
    });
    document.addEventListener('pointerdown', event => {
        keyboardNavigation = false;
        serviceMenus.forEach(menu => { if (!menu.contains(event.target)) closeServiceMenu(menu); });
    });

    if (scrollTopButton && 'IntersectionObserver' in window) {
        const scrollSentinel = document.createElement('span');
        scrollSentinel.setAttribute('aria-hidden', 'true');
        scrollSentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
        document.body.prepend(scrollSentinel);
        const scrollObserver = new IntersectionObserver(([entry]) => {
            scrollTopButton.hidden = entry.isIntersecting;
        });
        scrollObserver.observe(scrollSentinel);
    } else if (scrollTopButton) {
        scrollTopButton.hidden = false;
    }

    if (scrollTopButton) {
        scrollTopButton.addEventListener('click', () => {
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    const filterButtons = [...document.querySelectorAll('[data-filter]')];
    const projects = [...document.querySelectorAll('[data-category]')];
    const workMoreWrap = document.querySelector('[data-work-more-wrap]');
    const workMoreButton = document.querySelector('[data-work-more]');
    const workMoreLabel = document.querySelector('[data-work-more-label]');
    const projectFilterStatus = document.querySelector('[data-project-filter-status]');
    const initialProjectCount = 9;
    const workQuery = new URLSearchParams(window.location.search);
    const requestedWorkCategory = workQuery.get('work');
    let activeCategory = filterButtons.some(button => button.dataset.filter === requestedWorkCategory)
        ? requestedWorkCategory
        : 'all';
    let showAllProjects = workQuery.has('project');

    if (activeCategory !== 'all') {
        filterButtons.forEach(button => {
            const active = button.dataset.filter === activeCategory;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    }

    function renderProjects() {
        const matchingProjects = projects.filter(project =>
            activeCategory === 'all' || project.dataset.category === activeCategory
        );
        const defaultProjects = activeCategory === 'all'
            ? matchingProjects.filter(project => project.dataset.featured === 'true')
            : matchingProjects.slice(0, initialProjectCount);
        const visibleProjects = showAllProjects ? matchingProjects : defaultProjects;
        const visibleSet = new Set(visibleProjects);

        projects.forEach(project => {
            project.hidden = !visibleSet.has(project);
        });

        if (workMoreWrap && workMoreButton && workMoreLabel) {
            const hasMore = matchingProjects.length > visibleProjects.length;
            workMoreWrap.hidden = !hasMore;
            workMoreButton.setAttribute('aria-expanded', String(showAllProjects));
            workMoreLabel.textContent = showAllProjects
                ? 'View less'
                : `View all ${matchingProjects.length} projects`;
        }
        if (projectFilterStatus) {
            const selectedFilter = filterButtons.find(button => button.dataset.filter === activeCategory);
            const categoryName = selectedFilter?.textContent.trim() || 'work';
            projectFilterStatus.textContent = activeCategory === 'all'
                ? (showAllProjects
                    ? `Showing all ${matchingProjects.length} projects.`
                    : `Showing ${visibleProjects.length} featured projects. ${matchingProjects.length} projects are available in total.`)
                : (visibleProjects.length < matchingProjects.length
                    ? `Showing the first ${visibleProjects.length} of ${matchingProjects.length} ${categoryName} projects.`
                    : `Showing all ${matchingProjects.length} ${categoryName} projects.`);
        }
    }

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            activeCategory = button.dataset.filter;
            showAllProjects = false;
            filterButtons.forEach(item => {
                const active = item === button;
                item.classList.toggle('is-active', active);
                item.setAttribute('aria-pressed', String(active));
            });
            renderProjects();
        });
    });

    if (workMoreButton) {
        workMoreButton.addEventListener('click', () => {
            showAllProjects = !showAllProjects;
            renderProjects();
        });
    }

    document.querySelectorAll('[data-work-filter]').forEach(link => {
        link.addEventListener('click', () => {
            const matchingFilter = filterButtons.find(button => button.dataset.filter === link.dataset.workFilter);
            if (matchingFilter) matchingFilter.click();
        });
    });

    renderProjects();

    const requestedProjectTitle = workQuery.get('project');
    if (requestedProjectTitle) {
        const normalizeProjectTitle = value => String(value || '').toLocaleLowerCase()
            .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&amp;/g, 'and')
            .replace(/&/g, 'and').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
        const requestedProjectKey = normalizeProjectTitle(requestedProjectTitle);
        const requestedProjectCard = projects.find(card =>
            normalizeProjectTitle(card.querySelector('h3')?.textContent) === requestedProjectKey
        );
        if (requestedProjectCard) {
            window.requestAnimationFrame(() => {
                const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                requestedProjectCard.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            });
        }
    }

    const priceFilterButtons = [...document.querySelectorAll('[data-price-filter]')];
    const packageCards = [...document.querySelectorAll('[data-package-grid] [data-price-category]')];
    const priceFilterCount = document.querySelector('[data-price-filter-count]');
    function renderPricePackages(category = 'all') {
        const visiblePackages = packageCards.filter(card => category === 'all' || card.dataset.priceCategory === category);
        packageCards.forEach(card => { card.hidden = !visiblePackages.includes(card); });
        if (priceFilterCount) {
            priceFilterCount.textContent = category === 'all'
                ? `Showing all ${visiblePackages.length} packages`
                : `Showing ${visiblePackages.length} ${visiblePackages.length === 1 ? 'package' : 'packages'}`;
        }
    }

    priceFilterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const category = button.dataset.priceFilter || 'all';
            priceFilterButtons.forEach(item => {
                const active = item === button;
                item.classList.toggle('is-active', active);
                item.setAttribute('aria-pressed', String(active));
            });
            renderPricePackages(category);
        });
    });
    renderPricePackages();

    const lightbox = document.querySelector('[data-video-lightbox]');
    const videoFrame = document.querySelector('[data-video-frame]');
    const videoDialog = lightbox && lightbox.querySelector('.video-lightbox-dialog');
    const videoTitle = document.querySelector('#video-lightbox-title');
    let previousFocus = null;

    function closeVideo() {
        if (!lightbox || !videoFrame) return;
        lightbox.hidden = true;
        videoFrame.removeAttribute('src');
        document.body.classList.remove('menu-open');
        if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    }

    document.querySelectorAll('[data-video-open]').forEach(trigger => {
        trigger.addEventListener('click', () => {
            if (!lightbox || !videoFrame || !videoDialog) return;
            previousFocus = trigger;
            const cardTitle = trigger.closest('.project-card')?.querySelector('h3');
            if (videoTitle) videoTitle.textContent = cardTitle ? cardTitle.textContent : (trigger.dataset.videoTitle || 'Portfolio video');
            videoFrame.src = `https://www.youtube-nocookie.com/embed/${trigger.dataset.videoId}?autoplay=1&rel=0&modestbranding=1`;
            lightbox.hidden = false;
            document.body.classList.add('menu-open');
            videoDialog.focus();
        });
    });

    document.querySelectorAll('[data-video-close]').forEach(button => {
        button.addEventListener('click', closeVideo);
    });

    document.addEventListener('keydown', event => {
        if (!lightbox || lightbox.hidden) return;
        if (event.key === 'Escape') { closeVideo(); return; }
        if (event.key !== 'Tab' || !videoDialog) return;
        const focusable = [...videoDialog.querySelectorAll('button:not([disabled]), iframe')]
            .filter(element => element.getClientRects().length > 0);
        if (!focusable.length) { event.preventDefault(); videoDialog.focus(); return; }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === videoDialog)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === videoDialog)) {
            event.preventDefault();
            first.focus();
        }
    });
    document.addEventListener('focusin', event => {
        if (lightbox && !lightbox.hidden && videoDialog && !videoDialog.contains(event.target)) videoDialog.focus();
    });

    const rateCacheKey = 'portfolio-kes-usd-rate';
    const rateCacheMaxAge = 24 * 60 * 60 * 1000;
    const fallbackKesUsdRate = 1 / 130;
    const usdReferences = [...document.querySelectorAll('[data-usd-reference]')];
    const usdPrices = [...document.querySelectorAll('[data-usd-price]')];
    const kesPrices = [...document.querySelectorAll('[data-kes-price]')];
    const usdFormatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    });

    function readCachedRate() {
        try {
            const cached = JSON.parse(localStorage.getItem(rateCacheKey));
            if (!cached || !Number.isFinite(cached.rate) || !Number.isFinite(cached.timestamp)) return null;
            return cached;
        } catch (error) {
            console.warn('The cached KES/USD rate could not be read.', error);
            return null;
        }
    }

    function writeCachedRate(rate) {
        try {
            localStorage.setItem(rateCacheKey, JSON.stringify({ rate, timestamp: Date.now() }));
        } catch (error) {
            console.warn('The KES/USD rate could not be cached.', error);
        }
    }

    function renderUsdReferences(rate, source) {
        const sourceSuffix = source === 'cached' ? ' (cached)' : source === 'approx' ? ' (approx.)' : '';
        const sourceTitle = source === 'cached'
            ? 'Cached exchange rate from the latest successful update.'
            : source === 'approx'
                ? 'Approximate reference using KES 130 per USD. It updates when a live exchange rate is available.'
                : 'Live exchange rate.';
        const priceByElement = new Map(kesPrices.map(price => [price, Number(price.dataset.kesPrice)]));
        usdReferences.forEach(reference => {
            const priceElement = reference.parentElement.querySelector('[data-kes-price]');
            const kesAmount = priceByElement.get(priceElement);
            if (!Number.isFinite(kesAmount)) {
                reference.textContent = 'USD reference unavailable';
                return;
            }
            const usdAmount = usdFormatter.format(kesAmount * rate);
            reference.textContent = `USD reference: ${usdAmount}${sourceSuffix}`;
            reference.title = sourceTitle;
        });
        usdPrices.forEach(price => {
            const kesAmount = Number(price.dataset.kesPrice);
            if (!Number.isFinite(kesAmount)) {
                price.textContent = 'USD unavailable';
                return;
            }
            price.textContent = source === 'approx'
                ? `Approx. ${usdFormatter.format(kesAmount * rate)}`
                : `${usdFormatter.format(kesAmount * rate)}${source === 'cached' ? ' (cached)' : ''}`;
            price.title = sourceTitle;
        });
    }

    async function fetchKesUsdRate(endpoint) {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 6000);
        try {
            const response = await fetch(endpoint, {
                headers: { Accept: 'application/json' },
                signal: controller.signal,
                cache: 'no-store'
            });
            if (!response.ok) throw new Error(`Currency service returned ${response.status}.`);
            const data = await response.json();
            const rate = Number(data.rates && data.rates.USD);
            if (!Number.isFinite(rate) || rate <= 0) throw new Error('Currency service returned an invalid USD rate.');
            return rate;
        } finally {
            window.clearTimeout(timeout);
        }
    }

    async function updateUsdReferences() {
        const cached = readCachedRate();
        if (cached && Date.now() - cached.timestamp < rateCacheMaxAge) {
            renderUsdReferences(cached.rate, 'cached');
            return;
        }
        if (cached) renderUsdReferences(cached.rate, 'cached');
        else renderUsdReferences(fallbackKesUsdRate, 'approx');

        try {
            let rate;
            try {
                rate = await fetchKesUsdRate('https://open.er-api.com/v6/latest/KES');
            } catch (primaryError) {
                console.warn('Primary currency service failed; trying the backup.', primaryError);
                rate = await fetchKesUsdRate('https://api.exchangerate-api.com/v4/latest/KES');
            }
            writeCachedRate(rate);
            renderUsdReferences(rate, 'live');
        } catch (error) {
            console.warn('Live KES/USD conversion is unavailable.', error);
        }
    }

    if ((usdReferences.length || usdPrices.length) && kesPrices.length) updateUsdReferences();

    const serviceSelect = document.querySelector('#contact-service');
    const messageField = document.querySelector('#contact-message');
    document.addEventListener('DOMContentLoaded', () => {
        if (serviceSelect && messageField) {
            try {
                const savedPrefill = sessionStorage.getItem('portfolio-service-prefill');
                if (savedPrefill) {
                    const prefill = JSON.parse(savedPrefill);
                    const serviceOption = [...serviceSelect.options].find(option => option.value === prefill.service);
                    if (serviceOption) serviceSelect.value = serviceOption.value;
                    if (prefill.message) {
                        const packageNote = prefill.package ? `Recommended package: ${prefill.package}.\n\n` : '';
                        messageField.value = `${packageNote}${prefill.message}`.slice(0, 2500);
                    }
                    sessionStorage.removeItem('portfolio-service-prefill');
                    const importStatus = document.querySelector('[data-form-status]');
                    if (importStatus) importStatus.textContent = 'Your service page brief is ready to review. Add your name and email, then send it when you are ready.';
                }
            } catch (error) {
                try { sessionStorage.removeItem('portfolio-service-prefill'); } catch (storageError) { /* Storage may be unavailable in private browsing. */ }
            }
        }
    }, { once: true });
    document.querySelectorAll('[data-service]').forEach(link => {
        link.addEventListener('click', () => {
            if (!serviceSelect) return;
            const service = link.dataset.service;
            let category = 'Not sure yet';
            if (service.startsWith('Express')) category = 'Express 48 hour sprint';
            else if (service.includes('Video') || service.includes('Wedding') || service.includes('VFX')) category = 'Video editing';
            else if (service.includes('Motion')) category = 'Motion graphics';
            else if (service.includes('Web')) category = 'Website or web app';
            else if (service.includes('Graphic')) category = 'Graphic design';
            else if (service.includes('SEO')) category = 'SEO & organic growth';

            const matchingOption = [...serviceSelect.options].find(option => option.value === category);
            if (matchingOption) serviceSelect.value = category;
            if (messageField && !messageField.value.trim()) {
                messageField.value = `I am interested in: ${service}.`;
            }
        });
    });

    const form = document.querySelector('#contact-form');
    const status = document.querySelector('[data-form-status]');
    if (form && status) {
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (form.dataset.submitting === 'true') return;

            const submitButton = form.querySelector('button[type="submit"]');
            form.dataset.submitting = 'true';
            form.setAttribute('aria-busy', 'true');
            submitButton.disabled = true;
            submitButton.textContent = 'Sending enquiry…';
            status.classList.remove('is-error');
            status.textContent = '';

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    headers: { Accept: 'application/json' },
                    body: new FormData(form)
                });
                const data = await response.json();
                if (!response.ok || !data.success) {
                    throw new Error(data.message || 'The enquiry could not be sent.');
                }
                const fields = new FormData(form);
                relayLeadToOwnerWorkspace({
                    type: 'contact', name: String(fields.get('name') || '').trim(), email: String(fields.get('email') || '').trim(),
                    whatsapp: String(fields.get('whatsapp') || '').trim(), service: String(fields.get('service') || '').trim(),
                    budget: String(fields.get('budget') || '').trim(), timeline: String(fields.get('timeline') || '').trim(),
                    summary: String(fields.get('message') || '').trim()
                });
                status.textContent = 'Your enquiry was sent. Stephen will respond as soon as possible.';
                form.reset();
            } catch (error) {
                status.classList.add('is-error');
                status.textContent = 'The enquiry could not be sent just now. Please try again or use the WhatsApp button.';
            } finally {
                form.dataset.submitting = 'false';
                form.setAttribute('aria-busy', 'false');
                submitButton.disabled = false;
                submitButton.innerHTML = 'Send enquiry <span aria-hidden="true">→</span>';
            }
        });
    }

    const chatLauncher = document.querySelector('[data-ai-chat-launcher]');
    const chatPanel = document.querySelector('[data-ai-chat-panel]');
    const chatClose = document.querySelector('[data-ai-chat-close]');
    const chatMessages = document.querySelector('[data-ai-chat-messages]');
    const chatForm = document.querySelector('[data-ai-chat-form]');
    const chatInput = document.querySelector('[data-ai-chat-input]');
    const chatSend = document.querySelector('[data-ai-chat-send]');
    const chatStatus = document.querySelector('[data-ai-chat-status]');
    const chatRateOpen = document.querySelector('[data-ai-chat-rate-open]');
    const chatFeedbackModal = document.querySelector('[data-ai-chat-feedback-modal]');
    const chatFeedback = document.querySelector('[data-ai-chat-feedback]');
    const chatFeedbackStatus = document.querySelector('[data-ai-chat-feedback-status]');
    const chatFeedbackNote = document.querySelector('[data-ai-chat-feedback-note]');
    const chatFeedbackSubmit = document.querySelector('[data-ai-chat-feedback-submit]');
    const chatFeedbackNudge = document.querySelector('[data-ai-chat-feedback-nudge]');
    const chatNewButton = document.querySelector('[data-ai-chat-new]');
    const chatHistoryToggle = document.querySelector('[data-ai-chat-history-toggle]');
    const chatHistoryPanel = document.querySelector('[data-ai-chat-history]');
    const chatHistoryList = document.querySelector('[data-ai-chat-history-list]');
    const chatHistoryEmpty = document.querySelector('[data-ai-chat-history-empty]');
    const chatHistoryClear = document.querySelector('[data-ai-chat-history-clear]');
    const chatHistoryStorageStatus = document.querySelector('[data-ai-chat-history-storage-status]');
    const chatConfirmModal = document.querySelector('[data-ai-chat-confirm-modal]');
    const chatConfirmTitle = document.querySelector('[data-ai-chat-confirm-title]');
    const chatConfirmMessage = document.querySelector('[data-ai-chat-confirm-message]');
    const chatConfirmCancel = document.querySelector('[data-ai-chat-confirm-cancel]');
    const chatConfirmAccept = document.querySelector('[data-ai-chat-confirm-accept]');
    const chatQuickPrompts = document.querySelector('[data-ai-chat-quick]');
    const handoffOffer = document.querySelector('[data-ai-chat-handoff]');
    const handoffReasonText = document.querySelector('[data-ai-chat-handoff-reason]');
    const handoffYes = document.querySelector('[data-ai-chat-handoff-yes]');
    const handoffNo = document.querySelector('[data-ai-chat-handoff-no]');
    const handoffWrap = document.querySelector('[data-ai-chat-handoff-form-wrap]');
    const handoffClose = document.querySelector('[data-ai-chat-handoff-close]');
    const handoffSummaryText = document.querySelector('[data-ai-chat-handoff-summary]');
    const handoffSummaryInput = document.querySelector('[data-ai-chat-summary-input]');
    const handoffNameInput = document.querySelector('[data-ai-chat-name-input]');
    const handoffEmailInput = document.querySelector('[data-ai-chat-email-input]');
    const handoffBudgetSelect = document.querySelector('[data-ai-chat-budget-input]');
    const handoffTimelineSelect = document.querySelector('[data-ai-chat-timeline-input]');
    const handoffForm = document.querySelector('[data-ai-chat-handoff-form]');
    const handoffStatus = document.querySelector('[data-ai-chat-handoff-status]');
    const handoffWhatsAppWrap = document.querySelector('[data-ai-chat-whatsapp-backup-wrap]');
    const handoffWhatsAppLink = document.querySelector('[data-ai-chat-whatsapp-backup]');
    const handoffWhatsAppNote = document.querySelector('[data-ai-chat-whatsapp-backup-note]');
    const configuredChatEndpoint = document.querySelector('meta[name="portfolio-chat-endpoint"]')?.content.trim()
        || 'https://stephen-portfolio-assistant.stephen-omondi.workers.dev';
    const chatEndpoint = configuredChatEndpoint;

    if (chatLauncher && chatPanel && chatMessages && chatForm && chatInput && chatSend) {
        let conversation = [];
        let historyMessages = [];
        let activeChatId = '';
        let chatHistory = readChatHistory();
        let chatHistoryStorageError = false;
        let pendingChatAction = null;
        let pendingDeleteChatId = '';
        let confirmationReturnFocus = null;
        let chatBusy = false;
        let hasSuccessfulAssistantReply = false;
        let handoffConfirmationPending = false;
        let feedbackSaved = false;
        let feedbackNotified = false;
        let pendingFeedback = null;
        let hasSubmittedChatRating = false;
        let handoffReturnFocus = null;
        let lastHandoffReason = '';
        let lastHandoffSummary = '';
        let lastServiceInterest = 'Not sure';
        let handoffSent = false;
        let chatLanguage = 'en';
        let selectedChatRating = 0;
        const clientProfile = { name: '', email: '', budget: '', timeline: '' };

        function syncChatRatingButton() {
            if (!chatRateOpen) return;
            const rated = hasSubmittedChatRating;
            chatRateOpen.disabled = !hasSuccessfulAssistantReply || rated;
            chatRateOpen.textContent = rated
                ? (chatLanguage === 'sw' ? 'Imekadiriwa' : 'Rated')
                : (chatLanguage === 'sw' ? 'Kadiria mazungumzo' : 'Rate chat');
            chatRateOpen.title = rated ? 'Thank you for rating this conversation.' : 'Rate this conversation';
            chatRateOpen.setAttribute('aria-label', rated ? 'You have rated this conversation' : 'Rate this conversation');
        }

        function chatWasRated(chatId) {
            if (!chatId) return false;
            try { return sessionStorage.getItem(`portfolio-assistant-rated-v2:${chatId}`) === 'true'; }
            catch { return false; }
        }

        syncChatRatingButton();

        const chatCopy = {
            en: {
                question: 'Does this summary capture what you need? Choose to share it with Stephen, or keep chatting to refine it.',
                share: 'Yes, share this with Stephen', addDetails: 'Let me add details',
                matchKicker: 'A thoughtful match', recommended: 'Recommended service', approach: 'Suggested approach',
                related: 'Relevant work', package: 'Listed package', priceNote: 'Listed starter package. Final scope is confirmed after discovery.',
                viewWork: 'Explore related work', viewPricing: 'View listed pricing', personal: 'Personal follow up', modalTitle: 'Ask Stephen to follow up',
                modalCopy: 'Review the summary and share your contact details so Stephen can understand what you need.',
                summaryLabel: 'Project summary for Stephen. Edit it if needed.', name: 'Name', email: 'Email',
                whatsapp: 'WhatsApp number, optional', budget: 'Project budget in KES or USD', budgetKES: 'KES', budgetUSD: 'USD', timeline: 'Preferred timeline',
                notDecided: 'Not decided', under25: 'Under KES 25,000', range25: 'KES 25,000 to 75,000',
                range75: 'KES 75,000 to 150,000', above150: 'KES 150,000 or more', usdUnder200: 'Under USD 200',
                usd200to600: 'USD 200 to 600', usd600to1200: 'USD 600 to 1,200', usdAbove1200: 'USD 1,200 or more',
                within2: 'Within two weeks', within1: 'Within one month', within3: 'Within three months',
                above3months: 'More than three months', flexible: 'Flexible',
                consent: 'I agree to share my contact details and a brief summary of my project request with Stephen so he can follow up.',
                send: 'Send referral request', sending: 'Sending request…', sent: 'Request submitted',
                success: 'Your request was accepted for delivery. If Stephen does not respond, please contact him through the enquiry form or WhatsApp.',
                failure: 'The request could not be sent just now. Please use the main enquiry form or WhatsApp.',
                configuration: 'The referral form is not configured. Please use the main enquiry form.',
                placeholder: 'Ask about services, projects, or pricing', sendMessage: 'Send message', thinking: 'Thinking…',
                fallback: 'I could not reach the assistant just now. You can still contact Stephen through the project enquiry form below.',
                launcher: 'Ask about my work', title: 'Portfolio assistant', close: 'Close assistant', closeForm: 'Close follow up form',
                privacy: 'An AI service processes your messages. Chat history is saved in this browser on this device. Anyone using this browser profile may see it; delete it in History. Avoid sharing passwords or payment details. If you request a referral and consent, Stephen receives your contact details and a brief summary of your project request.',
                whatsappDraft: 'Open WhatsApp draft', whatsappDraftNote: 'Choose Stephen’s chat, review the message, and send it yourself.',
                whatsappDraftIntro: 'Hi Stephen, I submitted a project request through your portfolio. Here is the summary you can follow up on:'
            },
            sw: {
                question: 'Je, muhtasari huu unaeleza unachohitaji? Unaweza kuushiriki na Stephen au uendelee na mazungumzo ili kuuboresha.',
                share: 'Ndiyo, mshirikishe Stephen', addDetails: 'Niongeze maelezo',
                matchKicker: 'Pendekezo linalokufaa', recommended: 'Huduma inayopendekezwa', approach: 'Mbinu inayopendekezwa',
                related: 'Kazi inayohusiana', package: 'Kifurushi kilichoorodheshwa', priceNote: 'Bei ya kifurushi cha kuanzia. Wigo wa kazi huthibitishwa baada ya mazungumzo.',
                viewWork: 'Tazama kazi zinazohusiana', viewPricing: 'Tazama bei zilizoorodheshwa', personal: 'Ufuatiliaji binafsi', modalTitle: 'Omba Stephen akufuatilie',
                modalCopy: 'Kagua muhtasari na ushiriki maelezo yako ya mawasiliano ili Stephen aelewe unachohitaji.',
                summaryLabel: 'Muhtasari wa mradi kwa Stephen. Uhariri ukihitaji.', name: 'Jina', email: 'Barua pepe',
                whatsapp: 'Nambari ya WhatsApp, si lazima', budget: 'Bajeti ya mradi kwa KES au USD', budgetKES: 'KES', budgetUSD: 'USD', timeline: 'Muda unaopendelea',
                notDecided: 'Bado sijafanya uamuzi', under25: 'Chini ya KES 25,000', range25: 'KES 25,000 hadi 75,000',
                range75: 'KES 75,000 hadi 150,000', above150: 'KES 150,000 au zaidi', usdUnder200: 'Chini ya USD 200',
                usd200to600: 'USD 200 hadi 600', usd600to1200: 'USD 600 hadi 1,200', usdAbove1200: 'USD 1,200 au zaidi',
                within2: 'Ndani ya wiki mbili', within1: 'Ndani ya mwezi mmoja', within3: 'Ndani ya miezi mitatu',
                above3months: 'Zaidi ya miezi mitatu', flexible: 'Muda unaobadilika',
                consent: 'Nakubali kushiriki maelezo yangu ya mawasiliano na muhtasari wa ombi langu la mradi na Stephen ili aweze kunifuata.',
                send: 'Tuma ombi la ufuatiliaji', sending: 'Ombi linatumwa…', sent: 'Ombi limewasilishwa',
                success: 'Ombi lako limepokelewa na huduma ya barua pepe. Ikiwa Stephen hatajibu, wasiliana naye kupitia fomu kuu au WhatsApp.',
                failure: 'Ombi halikuweza kutumwa sasa. Tafadhali tumia fomu kuu ya mawasiliano au WhatsApp.',
                configuration: 'Fomu ya ufuatiliaji haijawekwa tayari. Tafadhali tumia fomu kuu ya mawasiliano.',
                placeholder: 'Uliza kuhusu huduma, miradi, au bei', sendMessage: 'Tuma ujumbe', thinking: 'Nafikiria…',
                fallback: 'Siwezi kuunganishwa na msaidizi kwa sasa. Bado unaweza kuwasiliana na Stephen kupitia fomu ya maulizo ya mradi.',
                launcher: 'Uliza kuhusu kazi yangu', title: 'Msaidizi wa portfolio', close: 'Funga msaidizi', closeForm: 'Funga fomu ya ufuatiliaji',
                privacy: 'Ujumbe wako huchakatwa na huduma ya AI. Historia huhifadhiwa kwenye kivinjari hiki na kifaa hiki. Mtu mwingine akitumia wasifu huu wa kivinjari anaweza kuiona; ifute kwenye Historia. Usishiriki manenosiri au taarifa za malipo. Ukiomba ufuatiliaji na kuridhia, Stephen atapokea maelezo yako ya mawasiliano na muhtasari wa ombi lako la mradi.',
                whatsappDraft: 'Fungua rasimu ya WhatsApp', whatsappDraftNote: 'Chagua mazungumzo ya Stephen, kagua ujumbe, kisha utume mwenyewe.',
                whatsappDraftIntro: 'Habari Stephen, nimewasilisha ombi la mradi kupitia portfolio yako. Huu hapa muhtasari wa ombi langu:'
            }
        };

        function readChatHistory() {
            try {
                const saved = JSON.parse(localStorage.getItem('portfolio-assistant-chat-history-v1') || '[]');
                return Array.isArray(saved) ? saved
                    .filter(chat => chat && typeof chat.id === 'string' && Array.isArray(chat.messages))
                    .slice(0, 8)
                    .map(chat => ({
                        id: chat.id.slice(0, 100),
                        title: typeof chat.title === 'string' ? chat.title.slice(0, 100) : '',
                        updatedAt: Number(chat.updatedAt) || 0,
                        language: chat.language === 'sw' ? 'sw' : 'en',
                        hasSuccessfulAssistantReply: typeof chat.hasSuccessfulAssistantReply === 'boolean' ? chat.hasSuccessfulAssistantReply : chat.messages.some((item, index) => item && item.role === 'assistant' && index > 0),
                        messages: chat.messages.filter(item => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
                            .slice(-60).map(item => ({ role: item.role, content: item.content.slice(0, 1800), navigate_to: typeof item.navigate_to === 'string' ? item.navigate_to : '', work_filter: typeof item.work_filter === 'string' ? item.work_filter : '' }))
                    })) : [];
            } catch { return []; }
        }

        function persistChatHistory() {
            try {
                localStorage.setItem('portfolio-assistant-chat-history-v1', JSON.stringify(chatHistory.slice(0, 8)));
                chatHistoryStorageError = false;
            } catch { chatHistoryStorageError = true; }
            if (chatHistoryStorageStatus) {
                chatHistoryStorageStatus.hidden = !chatHistoryStorageError;
                chatHistoryStorageStatus.textContent = chatLanguage === 'sw'
                    ? 'Historia haiwezi kuhifadhiwa kwenye kifaa hiki. Mazungumzo yatapatikana hadi ufunge ukurasa huu.'
                    : 'History could not be saved on this device. Chats will be available only until you leave this page.';
            }
            return !chatHistoryStorageError;
        }

        function updateChatHistoryLanguage() {
            const sw = chatLanguage === 'sw';
            if (chatNewButton) chatNewButton.textContent = sw ? 'Mazungumzo mapya' : 'New chat';
            if (chatHistoryToggle) chatHistoryToggle.textContent = sw ? 'Historia' : 'History';
            if (chatHistoryClear) chatHistoryClear.textContent = sw ? 'Futa zote' : 'Delete all';
            const storageLabel = document.querySelector('[data-ai-chat-storage-label]');
            if (storageLabel) storageLabel.textContent = sw ? 'Imehifadhiwa kwenye kifaa hiki' : 'Saved on this device';
            const title = document.querySelector('[data-ai-chat-history-title]');
            if (title) title.textContent = sw ? 'Zimehifadhiwa kwenye kifaa hiki' : 'Saved on this device';
            if (chatHistoryEmpty) chatHistoryEmpty.textContent = sw ? 'Bado hakuna mazungumzo yaliyohifadhiwa.' : 'No saved chats yet.';
            if (chatHistoryStorageStatus) {
                chatHistoryStorageStatus.hidden = !chatHistoryStorageError;
                chatHistoryStorageStatus.textContent = sw
                    ? 'Historia haiwezi kuhifadhiwa kwenye kifaa hiki. Mazungumzo yatapatikana hadi ufunge ukurasa huu.'
                    : 'History could not be saved on this device. Chats will be available only until you leave this page.';
            }
            const kicker = document.querySelector('[data-ai-chat-confirm-kicker]');
            if (kicker) kicker.textContent = sw ? 'HISTORIA YA MAZUNGUMZO' : 'CHAT HISTORY';
            chatHistoryToggle?.setAttribute('aria-label', sw ? 'Fungua au funga historia ya mazungumzo' : 'Show or hide chat history');
            document.querySelector('[data-ai-chat-controls]')?.setAttribute('aria-label', sw ? 'Vidhibiti vya mazungumzo' : 'Chat controls');
        }

        function renderChatHistory() {
            if (!chatHistoryList) return;
            chatHistoryList.replaceChildren();
            const sw = chatLanguage === 'sw';
            const chats = [...chatHistory].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
            if (chatHistoryEmpty) chatHistoryEmpty.hidden = chats.length > 0;
            if (chatHistoryClear) chatHistoryClear.disabled = chats.length === 0;
            for (const savedChat of chats) {
                const row = document.createElement('div');
                row.className = 'ai-chat-history-item';
                const open = document.createElement('button');
                open.type = 'button';
                open.className = 'ai-chat-history-open';
                const title = document.createElement('strong');
                title.textContent = savedChat.title || (sw ? 'Mazungumzo' : 'Chat');
                const details = document.createElement('span');
                const date = savedChat.updatedAt ? new Date(savedChat.updatedAt) : null;
                details.textContent = date && !Number.isNaN(date.valueOf())
                    ? `${date.toLocaleDateString(sw ? 'sw-KE' : undefined)} · ${savedChat.messages?.filter(item => item.role === 'user').length || 0} ${sw ? 'ujumbe' : 'messages'}`
                    : `${savedChat.messages?.filter(item => item.role === 'user').length || 0} ${sw ? 'ujumbe' : 'messages'}`;
                open.append(title, details);
                open.addEventListener('click', () => restoreChat(savedChat.id));
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'ai-chat-history-delete';
                remove.textContent = sw ? 'Futa' : 'Delete';
                remove.setAttribute('aria-label', `${sw ? 'Futa' : 'Delete'}: ${savedChat.title || (sw ? 'mazungumzo' : 'chat')}`);
                remove.addEventListener('click', () => requestChatConfirmation('delete', savedChat.id));
                row.append(open, remove);
                chatHistoryList.appendChild(row);
            }
        }

        function positionChatHistory() {
            if (!chatHistoryPanel) return;
            const headerHeight = chatPanel.querySelector('.ai-chat-header')?.offsetHeight || 0;
            const controlsHeight = chatPanel.querySelector('.ai-chat-controls')?.offsetHeight || 0;
            const privacyHeight = chatPanel.querySelector('.ai-chat-privacy')?.offsetHeight || 0;
            const composeHeight = chatForm.offsetHeight || 0;
            const promptsHeight = chatQuickPrompts && !chatQuickPrompts.hidden ? chatQuickPrompts.offsetHeight : 0;
            chatHistoryPanel.style.top = `${headerHeight + controlsHeight + privacyHeight}px`;
            chatHistoryPanel.style.bottom = `${composeHeight + promptsHeight + 12}px`;
        }

        function requestChatConfirmation(action, chatId = '') {
            if (chatBusy || !chatConfirmModal || chatConfirmModal.open) return;
            pendingChatAction = action;
            pendingDeleteChatId = chatId;
            confirmationReturnFocus = document.activeElement;
            const sw = chatLanguage === 'sw';
            const selectedChat = chatHistory.find(chat => chat.id === chatId);
            const selectedTitle = selectedChat?.title || (sw ? 'mazungumzo haya' : 'this chat');
            const savedCount = chatHistory.length;
            const copy = {
                new: sw
                    ? ['Anza mazungumzo mapya?', chatHistoryStorageError ? 'Historia hii haikuweza kuhifadhiwa. Ujumbe wake utapotea ukianza mazungumzo mapya.' : 'Mazungumzo haya yataendelea kuhifadhiwa kwenye historia yako ya kifaa hiki.', 'Anza upya']
                    : ['Start a new chat?', chatHistoryStorageError ? 'This chat could not be saved. Its messages will be cleared when you start a new one.' : 'This chat will remain saved in history on this device.', 'Start new chat'],
                delete: sw
                    ? [`Futa “${selectedTitle}”?`, 'Mazungumzo haya yataondolewa kwenye historia ya kifaa hiki.', 'Futa mazungumzo']
                    : [`Delete “${selectedTitle}”?`, 'This chat will be removed from history on this device.', 'Delete chat'],
                clear: sw
                    ? ['Futa historia yote?', `Mazungumzo yote ${savedCount} yaliyohifadhiwa kwenye kifaa hiki yataondolewa. Huwezi kutendua hatua hii.`, 'Futa historia yote']
                    : ['Delete all chat history?', `All ${savedCount} saved chats on this device will be removed. This cannot be undone.`, 'Delete all']
            }[action];
            if (!copy) return;
            if (chatConfirmTitle) chatConfirmTitle.textContent = copy[0];
            if (chatConfirmMessage) chatConfirmMessage.textContent = copy[1];
            if (chatConfirmAccept) {
                chatConfirmAccept.textContent = copy[2];
                chatConfirmAccept.classList.toggle('is-destructive', action !== 'new');
            }
            if (chatConfirmCancel) chatConfirmCancel.textContent = sw ? 'Ghairi' : 'Cancel';
            chatConfirmModal.showModal();
            chatConfirmCancel?.focus();
        }

        function startFreshChat() {
            activeChatId = '';
            conversation = [];
            historyMessages = [];
            hasSuccessfulAssistantReply = false;
            hasSubmittedChatRating = false;
            resetFeedbackForNewChat();
            handoffConfirmationPending = false;
            handoffSent = false;
            handoffOffer.hidden = true;
            handoffWrap.hidden = true;
            document.body.classList.remove('ai-handoff-open');
            handoffWhatsAppWrap.hidden = true;
            handoffForm?.reset();
            const handoffSubmit = handoffForm?.querySelector('button[type="submit"]');
            if (handoffSubmit) {
                handoffSubmit.disabled = false;
                handoffSubmit.textContent = chatCopy[chatLanguage].send;
            }
            if (handoffStatus) { handoffStatus.textContent = ''; handoffStatus.classList.remove('is-error'); }
            lastHandoffReason = '';
            lastHandoffSummary = '';
            lastServiceInterest = 'Not sure';
            chatMessages.replaceChildren();
            chatInput.value = '';
            chatStatus.textContent = '';
            if (chatHistoryPanel) chatHistoryPanel.hidden = true;
            if (chatHistoryToggle) chatHistoryToggle.setAttribute('aria-expanded', 'false');
            if (chatFeedbackNudge) chatFeedbackNudge.hidden = true;
            if (chatQuickPrompts) chatQuickPrompts.hidden = false;
            Object.assign(clientProfile, { name: '', email: '', budget: '', timeline: '' });
            syncChatRatingButton();
            const welcome = chatLanguage === 'sw'
                ? 'Habari, mimi ni msaidizi wa portfolio ya Stephen. Naweza kukusaidia kuchunguza huduma, kazi na bei, au kupanga wazo lako kuwa muhtasari mzuri. Unafanyia kazi nini?'
                : 'Hi, I’m Stephen’s portfolio assistant. I can help you explore services, projects, and pricing, or shape an idea into a useful brief. What are you working on?';
            conversation.push({ role: 'assistant', content: welcome });
            historyMessages.push({ role: 'assistant', content: welcome });
            appendChatMessage('assistant', welcome, '', '', false, false);
            chatInput.focus();
        }

        function restoreChat(chatId) {
            if (chatBusy) return;
            const savedChat = chatHistory.find(chat => chat.id === chatId);
            if (!savedChat) return;
            activeChatId = savedChat.id;
            hasSubmittedChatRating = chatWasRated(activeChatId);
            if (!hasSubmittedChatRating) resetFeedbackForNewChat();
            historyMessages = savedChat.messages.filter(item => ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
                .map(item => ({ role: item.role, content: item.content, navigate_to: item.navigate_to || '', work_filter: item.work_filter || '' }));
            conversation = historyMessages.map(item => ({ role: item.role, content: item.content }));
            hasSuccessfulAssistantReply = savedChat.hasSuccessfulAssistantReply === true;
            handoffConfirmationPending = false;
            handoffSent = false;
            handoffOffer.hidden = true;
            handoffWrap.hidden = true;
            document.body.classList.remove('ai-handoff-open');
            handoffWhatsAppWrap.hidden = true;
            handoffForm?.reset();
            const handoffSubmit = handoffForm?.querySelector('button[type="submit"]');
            if (handoffSubmit) {
                handoffSubmit.disabled = false;
                handoffSubmit.textContent = chatCopy[chatLanguage].send;
            }
            if (handoffStatus) { handoffStatus.textContent = ''; handoffStatus.classList.remove('is-error'); }
            lastHandoffReason = '';
            lastHandoffSummary = '';
            lastServiceInterest = 'Not sure';
            handoffConfirmationPending = false;
            Object.assign(clientProfile, { name: '', email: '', budget: '', timeline: '' });
            chatMessages.replaceChildren();
            if (chatHistoryPanel) chatHistoryPanel.hidden = true;
            if (chatHistoryToggle) chatHistoryToggle.setAttribute('aria-expanded', 'false');
            chatPanel.hidden = false;
            chatLauncher.setAttribute('aria-expanded', 'true');
            syncChatRatingButton();
            setChatLanguage(savedChat.language || 'en');
            for (const item of historyMessages) appendChatMessage(item.role, item.content, item.navigate_to, item.work_filter, true, false);
            if (chatQuickPrompts) chatQuickPrompts.hidden = historyMessages.some(item => item.role === 'user');
            chatInput.focus();
        }

        function applyPendingChatAction() {
            const action = pendingChatAction;
            pendingChatAction = null;
            if (action === 'new') {
                startFreshChat();
            } else if (action === 'delete') {
                chatHistory = chatHistory.filter(chat => chat.id !== pendingDeleteChatId);
                persistChatHistory();
                if (activeChatId === pendingDeleteChatId) startFreshChat();
                renderChatHistory();
            } else if (action === 'clear') {
                chatHistory = [];
                persistChatHistory();
                startFreshChat();
                renderChatHistory();
            }
            pendingDeleteChatId = '';
        }

        function setChatLanguage(language) {
            chatLanguage = language === 'sw' ? 'sw' : 'en';
            syncChatRatingButton();
            const copy = chatCopy[chatLanguage];
            updateFeedbackLanguage();
            updateChatHistoryLanguage();
            chatPanel.lang = chatLanguage;
            chatInput.placeholder = copy.placeholder;
            chatSend.setAttribute('aria-label', copy.sendMessage);
            chatLauncher.setAttribute('aria-label', copy.launcher);
            chatClose?.setAttribute('aria-label', copy.close);
            handoffClose?.setAttribute('aria-label', copy.closeForm);
            const privacyNotice = document.querySelector('[data-ai-chat-privacy]');
            if (privacyNotice) {
                const privacyLink = document.createElement('a');
                privacyLink.href = 'privacy.html';
                privacyLink.textContent = chatLanguage === 'sw' ? 'Maelezo ya faragha' : 'Privacy details';
                privacyNotice.replaceChildren(document.createTextNode(`${copy.privacy} `), privacyLink, document.createTextNode('.'));
            }
            document.querySelector('[data-ai-chat-launcher-copy]')?.replaceChildren(document.createTextNode(copy.launcher));
            document.querySelector('[data-ai-chat-title]')?.replaceChildren(document.createTextNode(copy.title));
            if (handoffWhatsAppLink) handoffWhatsAppLink.textContent = copy.whatsappDraft;
            if (handoffWhatsAppNote) handoffWhatsAppNote.textContent = copy.whatsappDraftNote;
            chatQuickPrompts?.querySelectorAll('[data-ai-chat-prompt]').forEach(button => {
                button.textContent = button.dataset[`aiChatLabel${chatLanguage === 'sw' ? 'Sw' : 'En'}`] || button.textContent;
                button.dataset.aiChatPrompt = button.dataset[`aiChatPrompt${chatLanguage === 'sw' ? 'Sw' : 'En'}`] || button.dataset.aiChatPrompt;
            });
            if (handoffReasonText && handoffOffer && !handoffOffer.hidden) handoffReasonText.textContent = copy.question;
            if (handoffYes) handoffYes.textContent = copy.share;
            if (handoffNo) handoffNo.textContent = copy.addDetails;
            const setText = (selector, value) => {
                const element = document.querySelector(selector);
                if (element) element.textContent = value;
            };
            setText('[data-ai-chat-personal-kicker]', copy.personal);
            setText('[data-ai-chat-modal-title]', copy.modalTitle);
            setText('[data-ai-chat-modal-copy]', copy.modalCopy);
            setText('[data-ai-chat-summary-label]', copy.summaryLabel);
            setText('[data-ai-chat-name-label]', copy.name);
            setText('[data-ai-chat-email-label]', copy.email);
            setText('[data-ai-chat-whatsapp-label]', copy.whatsapp);
            setText('[data-ai-chat-budget-label]', copy.budget);
            setText('[data-ai-chat-timeline-label]', copy.timeline);
            setText('[data-ai-chat-consent-copy]', copy.consent);
            document.querySelector('[data-ai-chat-budget-kes]')?.setAttribute('label', copy.budgetKES);
            document.querySelector('[data-ai-chat-budget-usd]')?.setAttribute('label', copy.budgetUSD);
            const optionLabels = [
                ['[data-ai-chat-budget-empty]', copy.notDecided],
                ['[name="budget"] option[value="Under KES 25,000"]', copy.under25],
                ['[name="budget"] option[value="KES 25,000 to 75,000"]', copy.range25],
                ['[name="budget"] option[value="KES 75,000 to 150,000"]', copy.range75],
                ['[name="budget"] option[value="KES 150,000 or more"]', copy.above150],
                ['[name="budget"] option[value="Under USD 200"]', copy.usdUnder200],
                ['[name="budget"] option[value="USD 200 to 600"]', copy.usd200to600],
                ['[name="budget"] option[value="USD 600 to 1,200"]', copy.usd600to1200],
                ['[name="budget"] option[value="USD 1,200 or more"]', copy.usdAbove1200],
                ['[data-ai-chat-timeline-empty]', copy.notDecided],
                ['[name="timeline"] option[value="Within two weeks"]', copy.within2],
                ['[name="timeline"] option[value="Within one month"]', copy.within1],
                ['[name="timeline"] option[value="Within three months"]', copy.within3],
                ['[name="timeline"] option[value="More than three months"]', copy.above3months],
                ['[name="timeline"] option[value="Flexible"]', copy.flexible]
            ];
            optionLabels.forEach(([selector, value]) => setText(selector, value));
            setText('[data-ai-chat-submit-label]', copy.send);
            if (handoffStatus && !handoffStatus.classList.contains('is-error')) handoffStatus.textContent = '';
        }

        function updateFeedbackLanguage() {
            if (!chatFeedback) return;
            const sw = chatLanguage === 'sw';
            const copy = {
                title: sw ? 'Mazungumzo haya yamekusaidia?' : 'Was this helpful?',
                label: sw ? 'Kadiria msaidizi' : 'Rate the assistant',
                note: sw ? 'Maoni ya hiari' : 'Optional note',
                placeholder: sw ? 'Tunaweza kuboresha nini? (si lazima)' : 'Anything we could improve? (optional)',
                send: sw ? 'Tuma maoni' : 'Send feedback',
                sending: sw ? 'Inatuma…' : 'Sending…',
                success: sw ? 'Asante. Maoni yako yamehifadhiwa na Stephen ametumiwa barua pepe.' : 'Thanks. Your feedback is saved and an email alert was sent to Stephen.',
                failure: sw ? 'Maoni hayakuweza kuhifadhiwa sasa. Jaribu tena baadaye.' : 'Feedback could not be saved just now. Please try again later.',
                privacy: sw ? 'Maoni yanamsaidia Stephen kuboresha huduma. Nakala ya mazungumzo haijumuishwi.' : 'Your rating helps Stephen improve the experience. Your chat transcript is not included.'
            };
            const set = (selector, value) => { const element = document.querySelector(selector); if (element) element.textContent = value; };
            set('[data-ai-chat-feedback-title]', copy.title);
            set('[data-ai-chat-feedback-label]', copy.note);
            set('[data-ai-chat-feedback-privacy]', copy.privacy);
            document.querySelector('.ai-chat-feedback-rating')?.setAttribute('aria-label', copy.label);
            chatFeedback?.querySelectorAll('[data-ai-chat-rating]').forEach(button => button.setAttribute('aria-label', `${button.dataset.aiChatRating} ${sw ? 'kati ya 5' : 'out of 5'}`));
            document.querySelector('[data-ai-chat-feedback-dismiss]')?.setAttribute('aria-label', sw ? 'Funga ombi la maoni' : 'Dismiss feedback request');
            if (chatFeedbackNote) chatFeedbackNote.placeholder = copy.placeholder;
            if (chatFeedbackSubmit && !chatFeedbackSubmit.dataset.submitting) chatFeedbackSubmit.textContent = copy.send;
            chatFeedback.dataset.successCopy = copy.success;
            chatFeedback.dataset.failureCopy = copy.failure;
        }

        function resetFeedbackForNewChat() {
            feedbackSaved = false;
            feedbackNotified = false;
            pendingFeedback = null;
            selectedChatRating = 0;
            chatFeedback?.reset();
            if (chatFeedbackNote) chatFeedbackNote.disabled = false;
            chatFeedback?.querySelectorAll('[data-ai-chat-rating]').forEach(button => {
                button.disabled = false;
                button.classList.remove('is-selected');
                button.setAttribute('aria-pressed', 'false');
            });
            if (chatFeedbackStatus) {
                chatFeedbackStatus.textContent = '';
                chatFeedbackStatus.classList.remove('is-error');
                delete chatFeedbackStatus.dataset.state;
            }
            if (chatFeedbackSubmit) chatFeedbackSubmit.disabled = true;
            updateFeedbackLanguage();
        }

        function maybeAskForRating(explicitWrapUp = false) {
            if (!chatFeedback || !chatFeedbackModal || chatFeedbackModal.open || !hasSuccessfulAssistantReply || (handoffOffer && !handoffOffer.hidden) || (handoffWrap && !handoffWrap.hidden)) return;
            try {
                if (hasSubmittedChatRating) return;
                if (!explicitWrapUp && sessionStorage.getItem('portfolio-assistant-rating-dismissed-v2') === 'true') return;
                if (sessionStorage.getItem('portfolio-assistant-rating-nudge-shown-v1') === 'true' && (!explicitWrapUp || chatPanel.hidden)) return;
            } catch { /* Optional session preference. */ }
            if (explicitWrapUp && !chatPanel.hidden) {
                openFeedbackModal();
                return;
            }
            if (!chatPanel.hidden || !chatFeedbackNudge) return;
            try { sessionStorage.setItem('portfolio-assistant-rating-nudge-shown-v1', 'true'); } catch { /* Optional session preference. */ }
            chatFeedbackNudge.hidden = false;
            const sw = chatLanguage === 'sw';
            const copy = chatFeedbackNudge.querySelector('[data-ai-chat-feedback-nudge-copy]');
            const rate = chatFeedbackNudge.querySelector('[data-ai-chat-feedback-nudge-rate]');
            const dismiss = chatFeedbackNudge.querySelector('[data-ai-chat-feedback-nudge-dismiss]');
            if (copy) copy.textContent = sw ? 'Kabla hujaondoka, mazungumzo haya yalikusaidia?' : 'Before you go, was this chat helpful?';
            if (rate) rate.textContent = sw ? 'Toa maoni' : 'Share feedback';
            if (dismiss) dismiss.textContent = sw ? 'Labda baadaye' : 'Maybe later';
        }

        function openFeedbackModal() {
            if (!chatFeedbackModal || !chatFeedback || hasSubmittedChatRating || chatFeedbackModal.open) return;
            chatFeedbackModal.showModal();
            chatFeedback.querySelector('[data-ai-chat-rating="5"]')?.focus();
        }

        chatRateOpen?.addEventListener('click', openFeedbackModal);
        chatFeedbackNudge?.querySelector('[data-ai-chat-feedback-nudge-rate]')?.addEventListener('click', () => {
            chatFeedbackNudge.hidden = true;
            openFeedbackModal();
        });
        chatFeedbackNudge?.querySelector('[data-ai-chat-feedback-nudge-dismiss]')?.addEventListener('click', () => {
            chatFeedbackNudge.hidden = true;
            try { sessionStorage.setItem('portfolio-assistant-rating-dismissed-v2', 'true'); } catch { /* Optional session preference. */ }
        });

        chatFeedback?.querySelectorAll('[data-ai-chat-rating]').forEach(button => button.addEventListener('click', () => {
            selectedChatRating = Number(button.dataset.aiChatRating) || 0;
            chatFeedback.querySelectorAll('[data-ai-chat-rating]').forEach(item => {
                item.classList.toggle('is-selected', Number(item.dataset.aiChatRating) <= selectedChatRating);
                item.setAttribute('aria-pressed', String(Number(item.dataset.aiChatRating) === selectedChatRating));
            });
            if (chatFeedbackSubmit) chatFeedbackSubmit.disabled = !selectedChatRating;
        }));
        if (chatFeedbackSubmit) chatFeedbackSubmit.disabled = true;
        document.querySelector('[data-ai-chat-feedback-dismiss]')?.addEventListener('click', () => {
            if (chatFeedbackModal?.open) chatFeedbackModal.close();
            try { sessionStorage.setItem('portfolio-assistant-rating-dismissed-v2', 'true'); } catch { /* Optional session preference. */ }
        });
        chatFeedbackModal?.addEventListener('cancel', () => {
            try { sessionStorage.setItem('portfolio-assistant-rating-dismissed-v2', 'true'); } catch { /* Optional session preference. */ }
        });
        chatFeedbackModal?.addEventListener('close', () => chatInput.focus());
        chatFeedback?.addEventListener('submit', async event => {
            event.preventDefault();
            if (!chatFeedbackSubmit) return;
            if (!selectedChatRating) {
                if (chatFeedbackStatus) {
                    chatFeedbackStatus.textContent = chatLanguage === 'sw' ? 'Chagua alama ya nyota kwanza.' : 'Choose a star rating first.';
                    chatFeedbackStatus.classList.add('is-error');
                }
                chatFeedback.querySelector('[data-ai-chat-rating]')?.focus();
                return;
            }
            const feedbackAccessKey = handoffForm?.querySelector('[name="access_key"]')?.value
                || document.querySelector('#contact-form [name="access_key"]')?.value
                || 'c09c8fc6-38cc-4ab6-8894-2ca5124e24b9';
            if (!portfolioWorkerUrl || !feedbackAccessKey) {
                if (chatFeedbackStatus) {
                    chatFeedbackStatus.textContent = chatLanguage === 'sw'
                        ? 'Maoni hayajawekwa. Tafadhali jaribu tena baadaye.'
                        : 'Feedback is not configured on this page. Please try again later.';
                    chatFeedbackStatus.classList.add('is-error');
                }
                return;
            }
            if (!pendingFeedback) {
                pendingFeedback = {
                    rating: selectedChatRating,
                    comment: chatFeedbackNote?.value.trim().slice(0, 600) || '',
                    language: chatLanguage,
                    page: window.location.pathname
                };
            }
            chatFeedbackSubmit.disabled = true;
            chatFeedbackSubmit.dataset.submitting = 'true';
            chatFeedbackSubmit.textContent = chatLanguage === 'sw' ? 'Inatuma…' : 'Sending…';
            if (chatFeedbackStatus) { chatFeedbackStatus.textContent = ''; chatFeedbackStatus.classList.remove('is-error'); chatFeedbackStatus.dataset.state = ''; }
            const feedbackController = new AbortController();
            const feedbackTimeout = window.setTimeout(() => feedbackController.abort(), 15000);
            try {
                if (!feedbackSaved) {
                    const response = await fetch(new URL('/lead-relay', portfolioWorkerUrl), {
                        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                        body: JSON.stringify({ type: 'assistant_feedback', ...pendingFeedback }),
                        signal: feedbackController.signal
                    });
                    const result = await response.json().catch(() => null);
                    if (!response.ok || result?.success !== true) throw new Error(result?.error || 'Feedback could not be saved to Stephen’s workspace.');
                    feedbackSaved = true;
                    if (chatFeedbackNote) chatFeedbackNote.disabled = true;
                    chatFeedback.querySelectorAll('[data-ai-chat-rating]').forEach(button => { button.disabled = true; });
                }

                if (!feedbackNotified) {
                    const emailPayload = new FormData();
                    emailPayload.set('access_key', feedbackAccessKey);
                    emailPayload.set('subject', `Portfolio AI assistant feedback: ${pendingFeedback.rating}/5`);
                    emailPayload.set('from_name', 'Portfolio AI Assistant');
                    emailPayload.set('rating', `${pendingFeedback.rating}/5`);
                    emailPayload.set('comment', pendingFeedback.comment || 'No optional comment provided.');
                    emailPayload.set('page', pendingFeedback.page);
                    emailPayload.set('message', `Rating: ${pendingFeedback.rating}/5\nOptional feedback: ${pendingFeedback.comment || 'No comment provided.'}\nPage: ${pendingFeedback.page}`);
                    emailPayload.set('botcheck', '');
                    const emailResponse = await fetch('https://api.web3forms.com/submit', {
                        method: 'POST', headers: { Accept: 'application/json' }, body: emailPayload, signal: feedbackController.signal
                    });
                    const emailResult = await emailResponse.json().catch(() => null);
                    if (!emailResponse.ok || emailResult?.success !== true) throw new Error(emailResult?.message || 'The feedback was saved, but the email alert could not be sent.');
                    feedbackNotified = true;
                }
                if (chatFeedbackStatus) { chatFeedbackStatus.textContent = chatFeedback.dataset.successCopy; chatFeedbackStatus.dataset.state = 'success'; }
                if (chatFeedbackNote) chatFeedbackNote.disabled = true;
                chatFeedback.querySelectorAll('[data-ai-chat-rating]').forEach(button => { button.disabled = true; });
                hasSubmittedChatRating = true;
                syncChatRatingButton();
                try { if (activeChatId) sessionStorage.setItem(`portfolio-assistant-rated-v2:${activeChatId}`, 'true'); } catch { /* Submission already succeeded. */ }
            } catch (error) {
                if (chatFeedbackStatus) {
                    chatFeedbackStatus.textContent = feedbackSaved
                        ? (chatLanguage === 'sw'
                            ? 'Maoni yamehifadhiwa, lakini arifa ya barua pepe haikutumwa. Bonyeza kujaribu tena.'
                            : 'Your feedback was saved, but the email alert failed. Press Retry email alert to try again.')
                        : error?.name === 'AbortError'
                            ? (chatLanguage === 'sw' ? 'Maoni yanachukua muda mrefu kutumwa. Jaribu tena.' : 'Feedback is taking too long to send. Please try again.')
                            : error instanceof TypeError
                                ? chatFeedback.dataset.failureCopy
                                : error?.message || chatFeedback.dataset.failureCopy;
                    chatFeedbackStatus.classList.add('is-error');
                }
                if (!feedbackSaved) pendingFeedback = null;
            } finally {
                window.clearTimeout(feedbackTimeout);
                delete chatFeedbackSubmit.dataset.submitting;
                chatFeedbackSubmit.textContent = chatLanguage === 'sw'
                    ? feedbackSaved && !feedbackNotified ? 'Jaribu arifa ya barua pepe tena' : 'Tuma maoni'
                    : feedbackSaved && !feedbackNotified ? 'Retry email alert' : 'Send feedback';
                chatFeedbackSubmit.disabled = !selectedChatRating || chatFeedbackStatus?.dataset.state === 'success';
            }
        });

        function updateClientProfile(data = {}) {
            const name = typeof data.client_name === 'string' ? data.client_name.trim().slice(0, 80) : '';
            const budget = typeof data.client_budget_option === 'string' ? data.client_budget_option : '';
            const timeline = typeof data.client_timeline === 'string' ? data.client_timeline : '';
            if (name) clientProfile.name = name;
            if (budget) clientProfile.budget = budget;
            if (timeline) clientProfile.timeline = timeline;

            if (handoffNameInput && clientProfile.name && !handoffNameInput.dataset.clientEdited) {
                handoffNameInput.value = clientProfile.name;
            }
            if (handoffEmailInput && clientProfile.email && !handoffEmailInput.dataset.clientEdited) {
                handoffEmailInput.value = clientProfile.email;
            }
            if (handoffBudgetSelect && clientProfile.budget && !handoffBudgetSelect.dataset.clientEdited) {
                const knownOption = [...handoffBudgetSelect.options].some(option => option.value === clientProfile.budget);
                if (knownOption) handoffBudgetSelect.value = clientProfile.budget;
            }
            if (handoffTimelineSelect && clientProfile.timeline && !handoffTimelineSelect.dataset.clientEdited) {
                const knownOption = [...handoffTimelineSelect.options].some(option => option.value === clientProfile.timeline);
                if (knownOption) handoffTimelineSelect.value = clientProfile.timeline;
            }
        }

        function captureClientEmail(message) {
            const match = String(message || '').match(/[A-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+/i);
            if (!match || !match[0]) return;
            clientProfile.email = match[0].slice(0, 254);
            if (handoffEmailInput && !handoffEmailInput.dataset.clientEdited) {
                handoffEmailInput.value = clientProfile.email;
            }
        }

        function prepareWhatsAppBackup(summary) {
            if (!handoffWhatsAppWrap || !handoffWhatsAppLink) return;
            const projectSummary = String(summary || '').trim().slice(0, 1000);
            if (!projectSummary) return;
            const message = `${chatCopy[chatLanguage].whatsappDraftIntro}\n\n${projectSummary}`;
            handoffWhatsAppLink.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
            handoffWhatsAppWrap.hidden = false;
        }

        handoffNameInput?.addEventListener('input', () => { handoffNameInput.dataset.clientEdited = 'true'; });
        handoffEmailInput?.addEventListener('input', () => { handoffEmailInput.dataset.clientEdited = 'true'; });
        handoffBudgetSelect?.addEventListener('change', () => { handoffBudgetSelect.dataset.clientEdited = 'true'; });
        handoffTimelineSelect?.addEventListener('change', () => { handoffTimelineSelect.dataset.clientEdited = 'true'; });

        const splitGraphemes = value => typeof Intl.Segmenter === 'function'
            ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value), part => part.segment)
            : Array.from(value);

        function persistCurrentChat() {
            if (!historyMessages.some(item => item.role === 'user')) return;
            if (!activeChatId) activeChatId = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `chat-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
            const firstUserMessage = historyMessages.find(item => item.role === 'user')?.content || '';
            const savedChat = {
                id: activeChatId,
                title: firstUserMessage.replace(/\s+/g, ' ').trim().slice(0, 72) || (chatLanguage === 'sw' ? 'Mazungumzo mapya' : 'New chat'),
                updatedAt: Date.now(),
                language: chatLanguage,
                hasSuccessfulAssistantReply,
                messages: historyMessages.slice(-60).map(item => ({ role: item.role, content: item.content.slice(0, 1800), navigate_to: item.navigate_to || '', work_filter: item.work_filter || '' }))
            };
            chatHistory = [savedChat, ...chatHistory.filter(item => item.id !== activeChatId)].slice(0, 8);
            if (!persistChatHistory()) {
                chatStatus.textContent = chatLanguage === 'sw'
                    ? 'Historia haikuweza kuhifadhiwa kwenye kifaa hiki. Bado unaweza kuendelea na mazungumzo.'
                    : 'Chat history could not be saved on this device. You can keep chatting.';
            }
            renderChatHistory();
        }

        function appendChatMessage(role, content, navigateTo = '', workFilter = '', instant = false, recordHistory = true) {
            content = String(content || '')
                .replace(/&lt;br\s*\/?&gt;|<br\s*\/?>/gi, '\n')
                .replace(/&lt;\/p\s*&gt;|<\/p\s*>/gi, '\n\n')
                .replace(/&lt;p\s*&gt;|<p\s*>/gi, '')
                .replace(/&lt;li\s*&gt;|<li\s*>/gi, '* ')
                .replace(/&lt;\/li\s*&gt;|<\/li\s*>/gi, '\n')
                .replace(/<[^>]*>|&lt;\/?[a-z][^&]*?&gt;/gi, '')
                .replace(/^\s*(?:[-*+•]|\d+[.)])\s*$/gm, '')
                .replace(/^\s*\|\s*(?:\|\s*)+$/gm, '');
            if (recordHistory) {
                historyMessages.push({ role: role === 'user' ? 'user' : 'assistant', content, navigate_to: navigateTo || '', work_filter: workFilter || '' });
                persistCurrentChat();
            }
            const bubble = document.createElement('div');
            bubble.className = `ai-chat-message ai-chat-message-${role}`;
            let animationPromise = Promise.resolve();
            if (role !== 'assistant') {
                bubble.textContent = content;
            } else {
                const textNodes = [];
                const addInline = (parent, text) => {
                    const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
                    let offset = 0;
                    for (const match of text.matchAll(pattern)) {
                        if (match.index > offset) {
                            const node = document.createTextNode('');
                            parent.appendChild(node);
                            textNodes.push({ node, chars: splitGraphemes(text.slice(offset, match.index)) });
                        }
                        if (match[2]) {
                            let safeUrl;
                            try {
                                const parsedUrl = new URL(match[2], window.location.href);
                                if (['http:', 'https:'].includes(parsedUrl.protocol)) safeUrl = parsedUrl.href;
                            } catch (_) {}
                            if (safeUrl) {
                                const link = document.createElement('a');
                                link.className = 'ai-chat-inline-link';
                                link.href = safeUrl;
                                if (new URL(safeUrl).origin !== window.location.origin) {
                                    link.target = '_blank';
                                    link.rel = 'noopener noreferrer';
                                }
                                const node = document.createTextNode('');
                                link.appendChild(node);
                                parent.appendChild(link);
                                textNodes.push({ node, chars: splitGraphemes(match[1]) });
                            } else {
                                const node = document.createTextNode('');
                                parent.appendChild(node);
                                textNodes.push({ node, chars: splitGraphemes(match[0]) });
                            }
                        } else {
                            const token = match[0];
                            if (token.startsWith('**')) {
                                const element = document.createElement('strong');
                                parent.appendChild(element);
                                addInline(element, token.slice(2, -2));
                            } else {
                                const tag = token.startsWith('`') ? 'code' : 'em';
                                const element = document.createElement(tag);
                                const node = document.createTextNode('');
                                element.appendChild(node);
                                parent.appendChild(element);
                                textNodes.push({ node, chars: splitGraphemes(token.slice(1, -1)) });
                            }
                        }
                        offset = match.index + match[0].length;
                    }
                    if (offset < text.length || !text.length) {
                        const node = document.createTextNode('');
                        parent.appendChild(node);
                        textNodes.push({ node, chars: splitGraphemes(text.slice(offset)) });
                    }
                };
                const lines = content.replace(/\r/g, '').split('\n');
                for (let index = 0; index < lines.length;) {
                    const line = lines[index].trim();
                    if (!line) { index += 1; continue; }
                    const bullet = line.match(/^[-*+\u2022]\s+(.+)$/);
                    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
                    if (bullet || numbered) {
                        const list = document.createElement(bullet ? 'ul' : 'ol');
                        const listStart = index;
                        while (index < lines.length) {
                            const item = lines[index].trim().match(bullet ? /^[-*+\u2022]\s+(.+)$/ : /^\d+[.)]\s+(.+)$/);
                            if (!item) break;
                            const li = document.createElement('li');
                            addInline(li, item[1]);
                            list.appendChild(li);
                            index += 1;
                        }
                        if (index === listStart) index += 1;
                        bubble.appendChild(list);
                        continue;
                    }
                    const actionLine = line.replace(/^\*\*(.*)\*\*$/, '$1');
                    if (/^(?:\[[^\]]+\]\([^)]+\)\s*)+$/.test(actionLine)) {
                        const actions = document.createElement('div');
                        actions.className = 'ai-chat-actions';
                        addInline(actions, actionLine);
                        actions.querySelectorAll('a').forEach(link => link.classList.add('ai-chat-action-link'));
                        bubble.appendChild(actions);
                        index += 1;
                        continue;
                    }
                    const heading = line.match(/^#{1,3}\s+(.+)$/);
                    const block = heading
                        ? document.createElement(`h${Math.min(5, heading[0].match(/^#+/)[0].length + 2)}`)
                        : document.createElement('p');
                    if (heading) block.className = 'ai-chat-response-heading';
                    addInline(block, heading ? heading[1] : line);
                    bubble.appendChild(block);
                    index += 1;
                }
                chatMessages.appendChild(bubble);
                chatMessages.scrollTop = chatMessages.scrollHeight;
                const total = textNodes.reduce((sum, item) => sum + item.chars.length, 0);
                if (instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches || total < 2) {
                    textNodes.forEach(item => { item.node.textContent = item.chars.join(''); });
                } else {
                    animationPromise = new Promise(resolve => {
                        let nodeIndex = 0;
                        let charIndex = 0;
                        let shown = 0;
                        const batch = Math.max(1, Math.ceil(total / 45));
                        const reveal = () => {
                            for (let count = 0; count < batch && nodeIndex < textNodes.length; count += 1) {
                                const item = textNodes[nodeIndex];
                                if (charIndex < item.chars.length) {
                                    charIndex += 1;
                                    shown += 1;
                                    item.node.textContent += item.chars[charIndex - 1];
                                }
                                if (charIndex >= item.chars.length) { nodeIndex += 1; charIndex = 0; }
                            }
                            chatMessages.scrollTop = chatMessages.scrollHeight;
                            if (shown < total) window.setTimeout(reveal, 8);
                            else resolve();
                        };
                        reveal();
                    });
                }
            }
            const sectionTargets = {
                work: ['#work', 'View selected work'],
                case_study: ['#networks-case-study', 'Open the Networks Kenya case study'],
                services: ['#services', 'Explore services'],
                pricing: ['#pricing', 'View pricing'],
                about: ['#about', 'Read about Stephen'],
                contact: ['#contact', 'Open the enquiry form'],
                tools: [document.getElementById('web-stack') ? '#web-stack' : document.getElementById('tools-stack') ? '#tools-stack' : 'index.html#tools-stack', chatLanguage === 'sw' ? 'Angalia zana na teknolojia' : 'Explore tools and technical stack'],
                guides: ['guides.html', chatLanguage === 'sw' ? 'Soma miongozo ya vitendo' : 'Explore practical guides'],
                cv: ['https://stephenomondi-dev.github.io/cv.html', chatLanguage === 'sw' ? 'Angalia wasifu wa Stephen' : 'View Stephen’s CV'],
                seo_page: ['seo-services.html', chatLanguage === 'sw' ? 'Angalia huduma za SEO' : 'Explore SEO services'],
                web_page: ['web-development.html', chatLanguage === 'sw' ? 'Angalia huduma za utengenezaji wa tovuti' : 'Explore web development'],
                motion_page: ['motion-video-editing.html', chatLanguage === 'sw' ? 'Angalia huduma za video na motion' : 'Explore motion and video editing'],
                graphic_page: ['graphic-design.html', chatLanguage === 'sw' ? 'Angalia huduma za usanifu wa picha' : 'Explore graphic design'],
                ai_data_annotation: ['ai-data-annotation.html', chatLanguage === 'sw' ? 'Angalia kazi za mafunzo ya AI na uwekaji lebo wa data' : 'Explore AI training and data annotation'],
                website_guide: ['guide-website-cost-kenya.html', chatLanguage === 'sw' ? 'Soma mwongozo wa gharama za tovuti' : 'Read the website cost guide'],
                seo_guide: ['guide-technical-seo-kenya.html', chatLanguage === 'sw' ? 'Soma mwongozo wa SEO ya kiufundi' : 'Read the technical SEO guide'],
                motion_guide: ['guide-motion-explainers-b2b.html', chatLanguage === 'sw' ? 'Soma mwongozo wa motion explainers' : 'Read the motion explainer guide']
            };
            if (role === 'assistant' && Object.prototype.hasOwnProperty.call(sectionTargets, navigateTo)) {
                const [target] = sectionTargets[navigateTo];
                const filterLabels = {
                    all: 'All work', seo: 'SEO projects', web: 'Web projects', motion: 'Motion work',
                    vfx: 'Visual effects', editing: 'Editing work', graphics: 'Graphic design', archived: 'Archived work'
                };
                const label = navigateTo === 'work' && filterLabels[workFilter]
                    ? `Open ${filterLabels[workFilter]}`
                    : sectionTargets[navigateTo][1];
                const link = document.createElement('a');
                link.className = 'ai-chat-jump';
                link.href = target;
                link.textContent = label;
                link.addEventListener('click', () => {
                    if (navigateTo === 'work' && filterLabels[workFilter]) {
                        const matchingFilter = filterButtons.find(button => button.dataset.filter === workFilter);
                        if (matchingFilter) matchingFilter.click();
                    } else if (navigateTo === 'case_study') {
                        const seoFilter = filterButtons.find(button => button.dataset.filter === 'seo');
                        if (seoFilter) seoFilter.click();
                    }
                    closeChat();
                });
                const actions = bubble.querySelector('.ai-chat-actions') || document.createElement('div');
                actions.classList.add('ai-chat-actions');
                link.classList.add('ai-chat-action-link');
                actions.appendChild(link);
                if (!actions.parentElement) bubble.appendChild(actions);
            }
            if (role !== 'assistant') chatMessages.appendChild(bubble);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            return animationPromise;
        }

        let remotePortfolioProjectsPromise;
        function findPortfolioProject(reference, cards, service = '') {
            if (typeof reference !== 'string' || !reference.trim()) return null;
            const normalize = value => value.toLocaleLowerCase().replace(/&amp;/g, 'and').replace(/&/g, 'and')
                .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
            const requested = normalize(reference);
            const titled = cards.map(card => ({ card, title: card.querySelector('h3')?.textContent.trim() || '' }))
                .filter(project => project.title);
            const exact = titled.find(project => normalize(project.title) === requested);
            if (exact) return exact;

            const terms = requested.split(/\s+/).filter(term => term.length > 2);
            if (!terms.length) return null;
            const matches = titled.filter(project => {
                const titleTerms = new Set(normalize(project.title).split(/\s+/));
                return terms.every(term => titleTerms.has(term));
            });
            if (matches.length === 1) return matches[0];
            const preferredCategory = {
                SEO: 'seo', Web: 'web', Motion: 'motion', 'Video editing': 'editing', 'Graphic design': 'graphics'
            }[service];
            const serviceMatches = preferredCategory
                ? matches.filter(project => project.card.dataset.category === preferredCategory)
                : [];
            return serviceMatches.length === 1 ? serviceMatches[0] : null;
        }

        async function resolvePortfolioProject(reference, service) {
            if (typeof reference !== 'string' || !reference.trim()) return null;
            const localCards = [...document.querySelectorAll('.project-card[data-category]')];
            const localMatch = findPortfolioProject(reference, localCards, service);
            if (localMatch) return { ...localMatch, isRemote: false };
            if (window.location.protocol === 'file:') return null;
            try {
                if (!remotePortfolioProjectsPromise) {
                    remotePortfolioProjectsPromise = (async () => {
                        const controller = new AbortController();
                        const timeout = window.setTimeout(() => controller.abort(), 2500);
                        try {
                            const response = await fetch(new URL('index.html', document.baseURI), {
                                headers: { Accept: 'text/html' }, credentials: 'same-origin', signal: controller.signal
                            });
                            if (!response.ok) throw new Error('Portfolio project index could not be loaded.');
                            const parsed = new DOMParser().parseFromString(await response.text(), 'text/html');
                            return [...parsed.querySelectorAll('.project-card[data-category]')];
                        } finally {
                            window.clearTimeout(timeout);
                        }
                    })();
                }
                const remoteCards = await remotePortfolioProjectsPromise;
                const remoteMatch = findPortfolioProject(reference, remoteCards, service);
                return remoteMatch ? { ...remoteMatch, isRemote: true } : null;
            } catch {
                remotePortfolioProjectsPromise = null;
                return null;
            }
        }

        async function appendMatchCard(match) {
            if (!match || typeof match !== 'object') return;
            const services = ['SEO', 'Web', 'Motion', 'Video editing', 'Graphic design'];
            if (!services.includes(match.service) || typeof match.approach !== 'string' || !match.approach.trim()) return;

            const priceServices = {
                'KES 15,000 Express SEO Audit': 'SEO',
                'KES 20,000 Express Landing Page Fix': 'Web',
                'KES 25,000 Express Promo Reel': 'Motion',
                'KES 35,000 Starter Website': 'Web',
                'KES 7,500 Short Form Edit': 'Video editing',
                'KES 20,000 Long Form Edit': 'Video editing',
                'KES 45,000 Wedding Highlight Edit': 'Video editing',
                'KES 20,000 VFX Shot Starter': 'Motion',
                'KES 65,000 Motion Starter': 'Motion',
                'KES 130,000 Web Foundation': 'Web',
                'KES 39,000 Graphic Starter': 'Graphic design',
                'KES 32,500 SEO Foundation': 'SEO'
            };
            const copy = chatCopy[chatLanguage];
            const card = document.createElement('article');
            card.className = 'ai-chat-match-card';
            card.setAttribute('aria-label', copy.matchKicker);

            const kicker = document.createElement('p');
            kicker.className = 'ai-chat-match-kicker';
            kicker.textContent = copy.matchKicker;
            card.appendChild(kicker);

            const serviceLabel = document.createElement('p');
            serviceLabel.className = 'ai-chat-match-label';
            serviceLabel.textContent = copy.recommended;
            card.appendChild(serviceLabel);

            const title = document.createElement('h3');
            title.className = 'ai-chat-match-title';
            title.textContent = chatLanguage === 'sw'
                ? ({ SEO: 'SEO', Web: 'Tovuti na mifumo ya kidijitali', Motion: 'Michoro ya mwendo', 'Video editing': 'Uhariri wa video', 'Graphic design': 'Usanifu wa picha' })[match.service]
                : match.service;
            card.appendChild(title);

            const approachLabel = document.createElement('p');
            approachLabel.className = 'ai-chat-match-label';
            approachLabel.textContent = copy.approach;
            card.appendChild(approachLabel);

            const approach = document.createElement('p');
            approach.className = 'ai-chat-match-approach';
            approach.textContent = match.approach.trim().slice(0, 320);
            card.appendChild(approach);

            const matchedProject = await resolvePortfolioProject(match.project, match.service);
            if (matchedProject) {
                const sourceImage = matchedProject.card.querySelector('.project-video-trigger img, .project-image img');
                if (sourceImage) {
                    const imageUrl = new URL(sourceImage.getAttribute('src'), document.baseURI);
                    if (['http:', 'https:'].includes(imageUrl.protocol)) {
                        const preview = document.createElement('img');
                        preview.className = 'ai-chat-match-preview';
                        preview.src = imageUrl.href;
                        preview.alt = sourceImage.alt || matchedProject.title;
                        preview.loading = 'lazy';
                        card.appendChild(preview);
                    }
                }
            }

            const details = document.createElement('dl');
            details.className = 'ai-chat-match-details';
            const addDetail = (label, value, linkInfo = null) => {
                const row = document.createElement('div');
                row.className = 'ai-chat-match-detail';
                const term = document.createElement('dt');
                term.textContent = label;
                const description = document.createElement('dd');
                if (linkInfo) {
                    const link = document.createElement('a');
                    link.className = 'ai-chat-match-link';
                    link.href = linkInfo.href;
                    link.textContent = `${linkInfo.label} ↗`;
                    link.addEventListener('click', () => {
                        if (linkInfo.isRemote) return;
                        if (linkInfo.filter) {
                            const button = filterButtons.find(item => item.dataset.filter === linkInfo.filter);
                            if (button) button.click();
                            showAllProjects = true;
                            renderProjects();
                        }
                        closeChat();
                        window.requestAnimationFrame(() => {
                            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                            linkInfo.card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
                        });
                    });
                    description.appendChild(link);
                    if (linkInfo.description) {
                        const projectDescription = document.createElement('p');
                        projectDescription.className = 'ai-chat-match-project-description';
                        projectDescription.textContent = linkInfo.description;
                        description.appendChild(projectDescription);
                    }
                } else {
                    description.textContent = value;
                }
                row.append(term, description);
                details.appendChild(row);
            };

            if (matchedProject) {
                const description = matchedProject.card.querySelector('.project-card-copy p:not(.card-kicker)')?.textContent.trim() || '';
                const projectUrl = matchedProject.isRemote
                    ? (() => {
                        const url = new URL('index.html', document.baseURI);
                        url.searchParams.set('work', matchedProject.card.dataset.category || 'all');
                        url.searchParams.set('project', matchedProject.title);
                        url.hash = 'work';
                        return url.href;
                    })()
                    : matchedProject.card.id ? `#${matchedProject.card.id}` : '#work';
                addDetail(copy.related, '', {
                    label: matchedProject.title,
                    href: projectUrl,
                    filter: matchedProject.card.dataset.category,
                    card: matchedProject.card,
                    description,
                    isRemote: matchedProject.isRemote
                });
            }
            const hasStartingPrice = priceServices[match.starting_price] === match.service;
            if (hasStartingPrice) addDetail(copy.package, match.starting_price);
            if (details.childElementCount) card.appendChild(details);
            if (hasStartingPrice) {
                const note = document.createElement('p');
                note.className = 'ai-chat-match-note';
                note.textContent = copy.priceNote;
                card.appendChild(note);
                const priceLink = document.createElement('a');
                priceLink.className = 'ai-chat-match-link';
                priceLink.href = '#pricing';
                priceLink.textContent = `${copy.viewPricing} ↗`;
                priceLink.addEventListener('click', closeChat);
                card.appendChild(priceLink);
            }

            chatMessages.appendChild(card);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        function openChat() {
            chatPanel.hidden = false;
            chatLauncher.setAttribute('aria-expanded', 'true');
            if (chatFeedbackNudge) chatFeedbackNudge.hidden = true;
            if (!conversation.length) {
                const welcome = 'Hi, I’m Stephen’s portfolio assistant. I can help you explore services, projects, and pricing, or shape an idea into a useful brief. No twenty question quiz, promise. If you like, tell me what I should call you as we chat. What are you working on? ✨';
                conversation.push({ role: 'assistant', content: welcome });
                appendChatMessage('assistant', welcome);
            }
            chatInput.focus();
        }

        function closeChat() {
            chatPanel.hidden = true;
            chatLauncher.setAttribute('aria-expanded', 'false');
            chatLauncher.focus();
            if (!chatBusy) maybeAskForRating();
        }

        function closeHandoffModal() {
            if (!handoffWrap || handoffWrap.hidden) return;
            handoffWrap.hidden = true;
            document.body.classList.remove('ai-handoff-open');
            const restoreTarget = handoffReturnFocus || handoffYes;
            handoffReturnFocus = null;
            restoreTarget?.focus();
        }

        function recentChatContext() {
            const selected = [];
            for (let index = conversation.length - 1; index >= 0 && selected.length < 8; index -= 1) {
                const candidate = [conversation[index], ...selected];
                const body = JSON.stringify({ messages: candidate });
                const byteLength = typeof TextEncoder === 'function'
                    ? new TextEncoder().encode(body).length
                    : body.length * 2;
                if (selected.length && byteLength > 7500) break;
                selected.unshift(conversation[index]);
            }
            return selected;
        }

        function showHandoffOffer(reason, summary, serviceInterest) {
            if (!handoffOffer || !handoffReasonText) return;
            if (chatFeedbackModal?.open) chatFeedbackModal.close();
            handoffSent = false;
            handoffConfirmationPending = false;
            const handoffSubmitButton = handoffForm?.querySelector('button[type="submit"]');
            if (handoffSubmitButton) {
                handoffSubmitButton.disabled = false;
                handoffSubmitButton.textContent = chatCopy[chatLanguage].send;
            }
            if (handoffStatus) {
                handoffStatus.classList.remove('is-error');
                handoffStatus.textContent = '';
            }
            lastHandoffReason = reason || 'The visitor asked for help that needs Stephen’s input.';
            lastHandoffSummary = summary || 'The client would like Stephen to follow up about a project. Their goals and scope still need clarification.';
            lastServiceInterest = serviceInterest || 'Not sure';
            handoffReasonText.textContent = chatCopy[chatLanguage].question;
            if (handoffSummaryText) handoffSummaryText.textContent = lastHandoffSummary;
            if (handoffSummaryInput) handoffSummaryInput.value = lastHandoffSummary;
            updateClientProfile();
            handoffOffer.hidden = false;
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        function isDirectStephenRequest(message) {
            const text = String(message || '').toLowerCase();
            return /\b(connect|introduce|put me in touch|speak|talk|contact|reach|refer|follow up|ask)\b.{0,55}\bstephen\b/i.test(text)
                || /\bstephen\b.{0,55}\b(connect|introduce|speak|talk|contact|reach|refer|follow up|ask)\b/i.test(text)
                || /\b(?:naomba|tafadhali)\b.{0,50}\b(?:unganishe|kuongea|wasiliana|mfuatilie)\b.{0,30}\bstephen\b/i.test(text);
        }

        function localHandoffSummary() {
            const context = conversation.filter(item => item.role === 'user' && !isDirectStephenRequest(item.content)).slice(-3)
                .map(item => item.content.trim()).filter(Boolean).join(' ');
            if (chatLanguage === 'sw') return context
                ? `Mteja ameomba kuwasiliana na Stephen. Maelezo aliyoshiriki: ${context}`.slice(0, 900)
                : 'Mteja ameomba kuzungumza na Stephen. Bado hajashiriki maelezo ya mradi.';
            return context
                ? `The client asked to speak with Stephen. Relevant details they shared: ${context}`.slice(0, 900)
                : 'The client asked to speak with Stephen but has not shared project details yet.';
        }

        async function sendChatMessage(rawMessage) {
            const message = rawMessage.trim();
            if (!message || chatBusy) return;
            if (chatHistoryPanel && !chatHistoryPanel.hidden) {
                chatHistoryPanel.hidden = true;
                chatHistoryToggle?.setAttribute('aria-expanded', 'false');
            }
            if (window.location.protocol === 'file:') {
                chatStatus.textContent = 'The assistant cannot connect when this file is opened directly. Open the portfolio through localhost or its hosted web address.';
                return;
            }

            handoffOffer.hidden = true;
            conversation.push({ role: 'user', content: message });
            captureClientEmail(message);
            appendChatMessage('user', message);
            chatInput.value = '';
            if (chatQuickPrompts) chatQuickPrompts.hidden = true;
            chatBusy = true;
            chatForm.setAttribute('aria-busy', 'true');
            chatSend.disabled = true;
            chatInput.disabled = true;
            chatStatus.textContent = chatCopy[chatLanguage].thinking;
            chatStatus.classList.add('is-thinking');

            const acknowledgementText = message.replace(/[*_`~]/g, '').replace(/\s+/g, ' ').trim();
            const isStandaloneThanks = /^(?:(?:(?:okay|ok|cool|great|nice|awesome|perfect|alright|all right|good|all good|looks good|sounds good|that works|lovely|brilliant|got it|understood|sawa|that helps|that makes sense|makes sense|that(?:'s| is) helpful)[\s,!.]*){0,3})(?:(?:thank\s*you|thanks?)(?:\s+(?:so\s+much|a\s+lot|very\s+much|again|for (?:that|this|the help|your help|helping me|the info(?:rmation)?|explaining(?: that)?|your explanation|the answer|your answer|answering(?: that)?)))?|i appreciate (?:it|that)|much appreciated|cheers|asante(?: sana)?|shukrani)(?:[\s,!.]*)$/i.test(acknowledgementText);
            const isPositiveAcknowledgement = /^(?:everything looks good(?: to me)?|it all looks good|looks good(?: to me)?|that looks good|sounds good|that works(?: for me)?|perfect|all set|i(?:'m| am) all set|great|cool|nice|awesome|okay|ok|alright|all right|got it|understood|makes sense|that makes sense|that helps|that's helpful|that is helpful|helpful)(?:[\s,!.]*)$/i.test(acknowledgementText);
            const isClearSatisfaction = /^(?:everything looks good(?: to me)?|it all looks good|looks good(?: to me)?|that looks good|that works(?: for me)?|perfect|all set|i(?:'m| am) all set)(?:[\s,!.]*)$/i.test(acknowledgementText);
            const isSimpleDecline = /^(?:no(?:[,\s]+thanks?)?|no thank you|not now|maybe later|not at the moment|i(?:'m| am) all set|i(?:'m| am) good)(?:[\s,!.]*)$/i.test(acknowledgementText);
            if (isPositiveAcknowledgement) {
                handoffConfirmationPending = false;
                const reply = chatLanguage === 'sw'
                    ? 'Nafurahi kwamba maelezo yamekusaidia. Ukiwa na swali lingine, niambie tu.'
                    : 'Glad that helped. If another question comes up, just ask.';
                conversation.push({ role: 'assistant', content: reply });
                await appendChatMessage('assistant', reply);
                chatStatus.textContent = '';
                chatStatus.classList.remove('is-thinking');
                chatBusy = false;
                chatForm.setAttribute('aria-busy', 'false');
                chatSend.disabled = false;
                chatInput.disabled = false;
                if (!chatFeedbackModal?.open) chatInput.focus();
                if (isClearSatisfaction) maybeAskForRating(true);
                return;
            }
            if (isSimpleDecline) {
                const reply = chatLanguage === 'sw'
                    ? 'Sawa kabisa. Ukihitaji msaada baadaye, niambie tu.'
                    : 'No problem. If you need help later, just let me know.';
                conversation.push({ role: 'assistant', content: reply });
                await appendChatMessage('assistant', reply);
                chatStatus.textContent = '';
                chatStatus.classList.remove('is-thinking');
                chatBusy = false;
                chatForm.setAttribute('aria-busy', 'false');
                chatSend.disabled = false;
                chatInput.disabled = false;
                if (!chatFeedbackModal?.open) chatInput.focus();
                return;
            }
            if (isStandaloneThanks) {
                const reply = handoffConfirmationPending
                    ? (chatLanguage === 'sw'
                        ? 'Karibu. Stephen amepokea ombi lako la kufuatilia. Niambie ikiwa ungependa msaada mwingine.'
                        : 'You’re welcome. Stephen has received your follow-up request. Let me know if you need anything else.')
                    : (chatLanguage === 'sw'
                        ? 'Karibu! Nafurahi kwamba nimeweza kusaidia. Ukiwa na swali lingine, niambie tu.'
                        : 'You’re welcome! I’m glad I could help. Feel free to ask if anything else comes up.');
                handoffConfirmationPending = false;
                conversation.push({ role: 'assistant', content: reply });
                await appendChatMessage('assistant', reply);
                chatStatus.textContent = '';
                chatStatus.classList.remove('is-thinking');
                chatBusy = false;
                chatForm.setAttribute('aria-busy', 'false');
                chatSend.disabled = false;
                chatInput.disabled = false;
                if (!chatFeedbackModal?.open) chatInput.focus();
                maybeAskForRating(true);
                return;
            }

            if (handoffConfirmationPending) handoffConfirmationPending = false;
            if (isDirectStephenRequest(message)) {
                const reply = chatLanguage === 'sw'
                    ? 'Naweza kusaidia. Nimeandaa muhtasari mfupi kutokana na ulichoeleza. Ukague hapa chini na uchague ikiwa ungependa kumtumia Stephen.'
                    : 'I can help with that. I’ve prepared a short summary from what you’ve shared. Review it below and choose whether you want to send it to Stephen.';
                conversation.push({ role: 'assistant', content: reply });
                await appendChatMessage('assistant', reply);
                showHandoffOffer('The client directly asked to speak with Stephen.', localHandoffSummary(), lastServiceInterest);
                chatStatus.textContent = '';
                chatBusy = false;
                chatForm.setAttribute('aria-busy', 'false');
                chatSend.disabled = false;
                chatInput.disabled = false;
                return;
            }

            const chatController = new AbortController();
            const chatTimeout = window.setTimeout(() => chatController.abort(), 12000);
            try {
                const response = await fetch(chatEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({ messages: recentChatContext(), handoff_sent: handoffSent }),
                    signal: chatController.signal
                });
                const data = await response.json();
                if (!response.ok || !data.success || typeof data.reply !== 'string') {
                    const requestError = new Error(data.error || 'The assistant could not reply just now.');
                    requestError.code = data.code || (response.status === 429 ? 'rate_limited' : '');
                    throw requestError;
                }

                hasSuccessfulAssistantReply = true;
                syncChatRatingButton();
                setChatLanguage(data.language);
                updateClientProfile(data);
                const contextReply = data.offer_handoff && data.handoff_summary
                    ? `${data.reply}\n\nSummary proposed for Stephen: ${data.handoff_summary}`
                    : data.reply;
                conversation.push({ role: 'assistant', content: contextReply });
                await appendChatMessage('assistant', data.reply, data.navigate_to || '', data.work_filter || '');
                await appendMatchCard(data.match_card);
                if (data.offer_handoff) showHandoffOffer(data.handoff_reason, data.handoff_summary, data.service_interest);
                else if (data.conversation_complete === true) maybeAskForRating(true);
                chatStatus.textContent = '';
            } catch (error) {
                const timedOut = error?.name === 'AbortError' || /timed out/i.test(error?.message || '');
                const rateLimited = ['visitor_rate_limited', 'ai_provider_rate_limited'].includes(error?.code);
                const fallbackReply = rateLimited
                    ? (chatLanguage === 'sw'
                        ? 'Msaidizi hapatikani kwa muda mfupi. Tafadhali jaribu tena baada ya muda, au tumia fomu ya mawasiliano au WhatsApp hapa chini.'
                        : 'The assistant is temporarily unavailable. Please try again shortly, or use the enquiry form or WhatsApp below.')
                    : timedOut
                        ? (chatLanguage === 'sw'
                        ? 'Msaidizi anachukua muda mrefu kujibu. Tafadhali jaribu tena au wasiliana na Stephen kupitia WhatsApp.'
                        : 'The assistant is taking longer than expected. Please try again or reach Stephen on WhatsApp.')
                        : chatCopy[chatLanguage].fallback;
                conversation.push({ role: 'assistant', content: fallbackReply });
                await appendChatMessage('assistant', fallbackReply, 'contact');
                const fallbackBubble = chatMessages.lastElementChild;
                if (fallbackBubble?.classList.contains('ai-chat-message-assistant')) {
                    const whatsappLink = document.createElement('a');
                    whatsappLink.href = 'https://wa.link/m3hbtd';
                    whatsappLink.target = '_blank';
                    whatsappLink.rel = 'noopener noreferrer';
                    whatsappLink.className = 'ai-chat-action-link';
                    whatsappLink.textContent = chatLanguage === 'sw' ? 'Wasiliana kupitia WhatsApp' : 'Contact Stephen on WhatsApp';
                    const actions = fallbackBubble.querySelector('.ai-chat-actions') || document.createElement('div');
                    actions.classList.add('ai-chat-actions');
                    actions.appendChild(whatsappLink);
                    if (!actions.parentElement) fallbackBubble.appendChild(actions);
                }
            } finally {
                window.clearTimeout(chatTimeout);
                chatStatus.textContent = '';
                chatStatus.classList.remove('is-thinking');
                chatBusy = false;
                chatForm.setAttribute('aria-busy', 'false');
                chatSend.disabled = false;
                chatInput.disabled = false;
                if (chatPanel.hidden) maybeAskForRating();
                if (!chatFeedbackModal?.open) chatInput.focus();
            }
        }

        updateChatHistoryLanguage();
        renderChatHistory();
        chatLauncher.addEventListener('click', () => {
            if (chatPanel.hidden) openChat();
            else closeChat();
        });
        if (chatClose) chatClose.addEventListener('click', closeChat);
        chatNewButton?.addEventListener('click', () => {
            if (chatBusy) return;
            if (historyMessages.some(item => item.role === 'user')) requestChatConfirmation('new');
            else startFreshChat();
        });
        chatHistoryToggle?.addEventListener('click', () => {
            if (!chatHistoryPanel) return;
            chatHistoryPanel.hidden = !chatHistoryPanel.hidden;
            chatHistoryToggle.setAttribute('aria-expanded', String(!chatHistoryPanel.hidden));
            if (!chatHistoryPanel.hidden) {
                positionChatHistory();
                renderChatHistory();
                chatHistoryList?.querySelector('.ai-chat-history-open')?.focus();
            }
        });
        chatHistoryClear?.addEventListener('click', () => {
            if (chatHistory.length) requestChatConfirmation('clear');
        });
        chatConfirmCancel?.addEventListener('click', () => {
            pendingChatAction = null;
            pendingDeleteChatId = '';
            chatConfirmModal?.close();
        });
        chatConfirmAccept?.addEventListener('click', () => {
            const action = pendingChatAction;
            confirmationReturnFocus = null;
            chatConfirmModal?.close();
            applyPendingChatAction();
            if (action === 'new') chatInput.focus();
            else chatHistoryToggle?.focus();
        });
        chatConfirmModal?.addEventListener('cancel', () => {
            pendingChatAction = null;
            pendingDeleteChatId = '';
        });
        chatConfirmModal?.addEventListener('close', () => {
            if (confirmationReturnFocus?.isConnected) confirmationReturnFocus.focus();
            confirmationReturnFocus = null;
        });
        window.addEventListener('storage', event => {
            if (event.key !== 'portfolio-assistant-chat-history-v1') return;
            chatHistory = readChatHistory();
            renderChatHistory();
        });
        window.addEventListener('resize', () => {
            if (chatHistoryPanel && !chatHistoryPanel.hidden) positionChatHistory();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Tab' && handoffWrap && !handoffWrap.hidden) {
                const dialog = handoffWrap.querySelector('[role="dialog"]');
                const focusable = [...(dialog?.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') || [])]
                    .filter(element => element.getClientRects().length > 0 && !element.closest('[hidden]'));
                if (focusable.length) {
                    const first = focusable[0];
                    const last = focusable[focusable.length - 1];
                    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
                        event.preventDefault();
                        first.focus();
                    }
                }
            }
            if (event.key === 'Escape' && handoffWrap && !handoffWrap.hidden) {
                closeHandoffModal();
                return;
            }
            if (event.key === 'Escape' && chatConfirmModal?.open) return;
            if (event.key === 'Escape' && !chatPanel.hidden) closeChat();
        });
        if (handoffClose) handoffClose.addEventListener('click', closeHandoffModal);
        if (handoffWrap) {
            handoffWrap.addEventListener('click', event => {
                if (event.target === handoffWrap) closeHandoffModal();
            });
        }

        chatForm.addEventListener('submit', event => {
            event.preventDefault();
            sendChatMessage(chatInput.value);
        });
        chatInput.addEventListener('keydown', event => {
            if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
            event.preventDefault();
            if (typeof chatForm.requestSubmit === 'function') chatForm.requestSubmit();
            else sendChatMessage(chatInput.value);
        });
        document.querySelectorAll('[data-ai-chat-prompt]').forEach(button => {
            button.addEventListener('click', () => sendChatMessage(button.dataset.aiChatPrompt || ''));
        });

        if (handoffYes && handoffWrap) {
            handoffYes.addEventListener('click', () => {
                handoffReturnFocus = document.activeElement;
                handoffWrap.hidden = false;
                document.body.classList.add('ai-handoff-open');
                handoffSummaryInput?.focus();
            });
        }
        if (handoffNo && handoffOffer) {
            handoffNo.addEventListener('click', () => {
                handoffOffer.hidden = true;
                chatInput.focus();
            });
        }

        if (handoffForm && handoffStatus) {
            handoffForm.addEventListener('submit', async event => {
                event.preventDefault();
                if (handoffSent) return;

                const accessKey = handoffForm.querySelector('[name="access_key"]')?.value
                    || document.querySelector('#contact-form [name="access_key"]')?.value;
                if (!accessKey) {
                    handoffStatus.classList.add('is-error');
                    handoffStatus.textContent = chatCopy[chatLanguage].configuration;
                    prepareWhatsAppBackup(handoffSummaryInput?.value || lastHandoffSummary);
                    return;
                }

                const submitButton = handoffForm.querySelector('button[type="submit"]');
                const handoffFields = new FormData(handoffForm);
                const emailPayload = new FormData();
                emailPayload.set('access_key', accessKey);
                emailPayload.set('from_name', 'Portfolio Assistant Referral');
                emailPayload.set('subject', 'A visitor asked for Stephen’s help');
                emailPayload.set('name', String(handoffFields.get('name') || '').trim());
                emailPayload.set('email', String(handoffFields.get('email') || '').trim());
                emailPayload.set('whatsapp', String(handoffFields.get('whatsapp') || '').trim() || 'Not provided');
                emailPayload.set('budget', String(handoffFields.get('budget') || '').trim() || 'Not decided');
                emailPayload.set('timeline', String(handoffFields.get('timeline') || '').trim() || 'Not decided');
                emailPayload.set('service_interest', lastServiceInterest);
                emailPayload.set('referral_reason', lastHandoffReason || 'The visitor requested a follow up.');
                const approvedSummary = String(handoffFields.get('project_summary') || '').trim().slice(0, 1000);
                lastHandoffSummary = approvedSummary;
                emailPayload.set('project_summary', approvedSummary);
                emailPayload.set('consent', chatLanguage === 'sw'
                    ? 'Mteja amekubali kushiriki maelezo yake ya mawasiliano na muhtasari wa ombi lake la mradi na Stephen.'
                    : 'The client agreed to share their contact details and this brief project summary with Stephen for follow up.');
                emailPayload.set('botcheck', '');

                submitButton.disabled = true;
                handoffForm.setAttribute('aria-busy', 'true');
                submitButton.textContent = chatCopy[chatLanguage].sending;
                handoffStatus.classList.remove('is-error');
                handoffStatus.textContent = '';

                try {
                    const response = await fetch('https://api.web3forms.com/submit', {
                        method: 'POST',
                        headers: { Accept: 'application/json' },
                        body: emailPayload
                    });
                    const data = await response.json();
                    if (!response.ok || !data.success) {
                        throw new Error(data.message || 'The referral could not be sent.');
                    }
                    relayLeadToOwnerWorkspace({
                        type: 'referral', name: String(handoffFields.get('name') || '').trim(), email: String(handoffFields.get('email') || '').trim(),
                        whatsapp: String(handoffFields.get('whatsapp') || '').trim(), service: lastServiceInterest,
                        budget: String(handoffFields.get('budget') || '').trim(), timeline: String(handoffFields.get('timeline') || '').trim(),
                        summary: approvedSummary
                    });
                    handoffSent = true;
                    handoffConfirmationPending = true;
                    handoffForm.reset();
                    handoffStatus.textContent = chatCopy[chatLanguage].success;
                    submitButton.textContent = chatCopy[chatLanguage].sent;
                    prepareWhatsAppBackup(approvedSummary);
                } catch (error) {
                    handoffStatus.classList.add('is-error');
                    handoffStatus.textContent = chatCopy[chatLanguage].failure;
                    submitButton.disabled = false;
                    submitButton.textContent = chatCopy[chatLanguage].send;
                    prepareWhatsAppBackup(approvedSummary);
                } finally {
                    handoffForm.setAttribute('aria-busy', 'false');
                }
            });
        }
    }
})();
