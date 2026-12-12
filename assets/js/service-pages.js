document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const serviceConfig = {
        seo: {
            label: 'SEO & organic growth', formService: 'SEO & organic growth', defaultPackage: 'SEO Foundation',
            offers: [
                { name: 'Express SEO Audit', kes: 15000, usd: 115, why: 'A focused technical and on-page review with priority findings and a concise action list. The 48-hour sprint begins once scope and access are confirmed.' },
                { name: 'SEO Foundation', kes: 32500, usd: 250, why: 'A broader review of search visibility, page opportunities and practical priorities, with one written action plan.' }
            ],
            goals: ['Fix a search visibility issue', 'Build trust around key services', 'Grow qualified organic enquiries'],
            priorities: ['Fast 48-hour audit sprint', 'Structured SEO foundation', 'Ongoing monthly momentum'],
            match: (goal, priority, offers) => priority === 0 ? offers[0] : offers[1],
            why: (goal, priority) => priority === 2 ? 'Use the SEO Foundation to set priorities first. Ongoing implementation and monthly support can then be scoped separately.' : priority === 0 ? 'A focused audit is a practical first step when you need to identify technical or on-page blockers quickly.' : 'A structured review gives important pages and search opportunities a clear, prioritized plan.'
        },
        web: {
            label: 'Web development', formService: 'Website or web app', defaultPackage: 'Starter Website',
            offers: [
                { name: 'Landing Page Fix', kes: 20000, usd: 154, why: 'Tune an existing page message, flow and calls to action. The 48-hour sprint starts after scope and access are confirmed.' },
                { name: 'Starter Website', kes: 35000, usd: 269, why: 'A responsive one-page site with up to five sections, a contact route and basic page SEO setup.' },
                { name: 'Web Foundation', kes: 130000, usd: 1000, why: 'A small WordPress site with up to five core pages, editable content, contact tools and handover. Custom AI work is separate.' }
            ],
            goals: ['Fix an urgent page bottleneck', 'Build a complete business website', 'Improve enquiries and customer journeys'],
            priorities: ['Fast 48-hour landing page fix', 'Structured website build', 'Ongoing improvement rhythm'],
            match: (goal, priority, offers) => priority === 0 ? offers[0] : priority === 1 ? (goal === 1 ? offers[2] : offers[1]) : (goal === 1 ? offers[2] : offers[1]),
            why: (goal, priority) => priority === 0 ? 'The Landing Page Fix is the quickest listed scope for improving an existing page and its enquiry path.' : priority === 2 ? 'Start with the closest website scope. Any continuing optimization or support cadence is agreed separately.' : goal === 1 ? 'The Web Foundation covers a fuller WordPress presence with up to five pages and editable content.' : 'The Starter Website creates a focused, mobile friendly presence before adding more pages or integrations.'
        },
        motion: {
            label: 'Motion graphics & video editing', formService: 'Motion graphics', defaultPackage: 'Motion Starter',
            offers: [
                { name: '15s Promo Reel', kes: 25000, usd: 192, why: 'A focused product or campaign promo up to 15 seconds with two revision rounds. This is the listed 48-hour express video scope.' },
                { name: 'Motion Starter', kes: 65000, usd: 500, why: 'A short motion piece up to 10 seconds, supplied digitally in 1080p with two revision rounds.' },
                { name: 'Short Form Edit', kes: 7500, usd: 58, why: 'One vertical social edit up to 60 seconds from supplied footage, with captions and one revision.' },
                { name: 'Long Form Edit', kes: 20000, usd: 154, why: 'One structured video edit up to 10 minutes from supplied footage, with two revisions.' },
                { name: 'Wedding Highlight', kes: 45000, usd: 346, why: 'A 3 to 5 minute story edit from supplied wedding footage. Filming is not included.' },
                { name: 'VFX Shot Starter', kes: 20000, usd: 154, why: 'One focused shot up to five seconds for a simple composite, cleanup or screen replacement.' }
            ],
            goals: ['Launch a product or campaign', 'Explain a product or longer story', 'Publish social video consistently'],
            priorities: ['Fast 48-hour promo sprint', 'Structured video production', 'Ongoing monthly content cadence'],
            match: (goal, priority, offers) => priority === 0 ? offers[0] : priority === 1 ? (goal === 1 ? offers[3] : offers[1]) : offers[2],
            why: (goal, priority) => priority === 0 ? 'The 15 second Promo Reel is the listed express motion scope; the sprint starts when brief and assets are ready.' : priority === 2 ? 'Short Form Edit is a clear per video starting scope. A recurring monthly schedule is quoted separately.' : goal === 1 ? 'Long Form Edit suits a longer story built from supplied footage.' : 'Motion Starter provides a concise product or campaign animation with defined revisions.'
        },
        graphic: {
            label: 'Graphic design', formService: 'Graphic design', defaultPackage: 'Graphic Starter',
            offers: [{ name: 'Graphic Starter', kes: 39000, usd: 300, why: 'A focused set of campaign or product graphics with an agreed direction, digital ready artwork and two revision rounds.' }],
            goals: ['Launch a product clearly', 'Make technical details easier to compare', 'Build a consistent campaign series'],
            priorities: ['Create one focused visual', 'Plan a structured campaign set', 'Keep monthly visuals consistent'],
            match: (goal, priority, offers) => offers[0],
            why: (goal, priority) => priority === 2 ? 'Graphic Starter is the listed starting scope. The number of designs and any recurring monthly cadence are confirmed separately.' : goal === 1 ? 'A focused set can prioritize the specifications that help customers compare products.' : goal === 2 ? 'A consistent design direction helps related campaign visuals feel connected. Confirm the number of designs in scope.' : 'Start with one clear product or offer visual, then agree whether more formats are needed.'
        }
    };

    const money = (value, currency) => `${currency} ${Math.round(value).toLocaleString('en-US')}`;
    const smoothScroll = element => {
        if (!element) return;
        element.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    };

    document.querySelectorAll('[data-currency-toggle]').forEach(button => {
        button.addEventListener('click', () => {
            const currency = button.dataset.currencyToggle;
            document.querySelectorAll('[data-currency-toggle]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
            document.querySelectorAll('[data-price-value]').forEach(value => { value.hidden = value.dataset.priceValue !== currency; });
        });
    });

    const diagnostics = {
        mobile: ['Start with a technical review', 'Check mobile loading, image weight and page stability, then prioritize the fixes that affect key pages.', 'Express SEO Audit'],
        metadata: ['Start with on-page improvements', 'Map important pages to clear titles, descriptions and useful next steps before expanding content.', 'SEO Foundation'],
        'search-console': ['Set up measurement first', 'Confirm indexing and query data in Search Console, then use the evidence to choose the next improvements.', 'Express SEO Audit'],
        local: ['Clarify local search intent', 'Connect Nairobi and Kenya search intent to the right service pages and useful location signals.', 'SEO Foundation']
    };
    document.querySelectorAll('[data-seo-checklist]').forEach(checklist => {
        const title = checklist.querySelector('[data-diagnostic-title]');
        const copy = checklist.querySelector('[data-diagnostic-copy]');
        const link = checklist.querySelector('[data-diagnostic-link]');
        if (!title || !copy || !link) return;
        const update = () => {
            const selected = [...checklist.querySelectorAll('[data-seo-issue]:checked')].map(input => diagnostics[input.value]).filter(Boolean);
            if (!selected.length) { title.textContent = 'Choose what feels familiar'; copy.textContent = 'Select any issues you have noticed to get a practical starting point. This is a guide, not a technical scan.'; link.textContent = 'Explore SEO packages'; return; }
            title.textContent = selected.length > 1 ? 'A focused SEO review is a useful next step' : selected[0][0];
            copy.textContent = selected.map(item => item[1]).join(' ');
            link.textContent = selected.length > 1 ? 'Compare the recommended SEO scopes' : `Explore ${selected[0][2]}`;
        };
        checklist.addEventListener('change', update);
        update();
    });

    document.querySelectorAll('[data-scope-selector]').forEach(selector => {
        const options = [...selector.querySelectorAll('[data-scope-option]')];
        const outputs = { name: selector.querySelector('[data-scope-name]'), price: selector.querySelector('[data-scope-price]'), timeline: selector.querySelector('[data-scope-timeline]'), features: selector.querySelector('[data-scope-features]') };
        if (!outputs.name || !outputs.price || !outputs.timeline || !outputs.features) return;
        const select = option => {
            options.forEach(item => item.setAttribute('aria-pressed', String(item === option)));
            outputs.name.textContent = option.dataset.name || ''; outputs.price.textContent = option.dataset.price || ''; outputs.timeline.textContent = option.dataset.timeline || '';
            outputs.features.replaceChildren(...(option.dataset.features || '').split('|').map(value => { const li = document.createElement('li'); li.textContent = value; return li; }));
        };
        options.forEach(option => option.addEventListener('click', () => select(option)));
        if (options[0]) select(options[0]);
    });

    document.querySelectorAll('[data-format-guide]').forEach(guide => {
        const fields = ['title', 'use', 'input', 'time'];
        const update = button => {
            guide.querySelectorAll('[data-format-option]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
            fields.forEach(field => { const output = guide.querySelector(`[data-format-${field}]`); if (output) output.textContent = button.dataset[field] || ''; });
        };
        guide.querySelectorAll('[data-format-option]').forEach(button => button.addEventListener('click', () => update(button)));
        const first = guide.querySelector('[data-format-option]'); if (first) update(first);
    });

    document.querySelectorAll('[data-anatomy]').forEach(guide => {
        const title = guide.querySelector('[data-anatomy-title]'); const copy = guide.querySelector('[data-anatomy-copy]');
        const update = button => {
            guide.querySelectorAll('[data-anatomy-option]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
            if (title) title.textContent = button.dataset.title || ''; if (copy) copy.textContent = button.dataset.copy || '';
        };
        guide.querySelectorAll('[data-anatomy-option]').forEach(button => button.addEventListener('click', () => update(button)));
        const first = guide.querySelector('[data-anatomy-option]'); if (first) update(first);
    });

    const lightbox = document.querySelector('[data-gallery-lightbox]');
    if (lightbox) {
        const image = lightbox.querySelector('[data-gallery-image]'); const caption = lightbox.querySelector('[data-gallery-caption]'); let previous = null;
        const close = () => { lightbox.hidden = true; document.body.classList.remove('gallery-open'); if (previous) previous.focus(); };
        if (image && caption) {
            document.querySelectorAll('[data-gallery-open]').forEach(button => button.addEventListener('click', () => { const source = button.querySelector('img'); if (!source) return; previous = button; image.src = source.src; image.alt = source.alt; caption.textContent = button.dataset.caption || source.alt; lightbox.hidden = false; document.body.classList.add('gallery-open'); lightbox.querySelector('[data-gallery-close]')?.focus(); }));
            lightbox.querySelectorAll('[data-gallery-close]').forEach(button => button.addEventListener('click', close));
            lightbox.addEventListener('click', event => { if (event.target === lightbox) close(); });
            document.addEventListener('keydown', event => {
                if (lightbox.hidden) return;
                if (event.key === 'Escape') { close(); return; }
                if (event.key !== 'Tab') return;
                const focusable = [...lightbox.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
                    .filter(element => element.getClientRects().length > 0);
                if (!focusable.length) { event.preventDefault(); return; }
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && (document.activeElement === first || !lightbox.contains(document.activeElement))) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && (document.activeElement === last || !lightbox.contains(document.activeElement))) {
                    event.preventDefault();
                    first.focus();
                }
            });
        }
    }

    document.querySelectorAll('[data-gallery-toggle]').forEach(button => button.addEventListener('click', () => {
        const items = button.closest('.graphic-collection')?.querySelector('[data-gallery-items]');
        if (!items) return;
        const open = items.hidden; items.hidden = !open; button.setAttribute('aria-expanded', String(open)); button.textContent = open ? 'Hide extra designs' : 'View 3 designs';
    }));

    document.querySelectorAll('[data-open-assistant]').forEach(button => button.addEventListener('click', () => document.querySelector('[data-ai-chat-launcher]')?.click()));

    const moodChoices = [
        { id: 'bold', label: 'Bold & high contrast', accent: '#f06b4f', background: '#211b1a', ink: '#fff8f1', badge: 'Hero led layout', type: 'Large headline, strong contrast, decisive type', pace: 'Use a decisive opening with sharp contrast.', headlineCue: 'Punchy lead:' },
        { id: 'clean', label: 'Clean tech & enterprise', accent: '#56c7a5', background: '#172722', ink: '#effaf5', badge: 'Grid led layout', type: 'Precise grid, crisp labels, generous space', pace: 'Build the idea in a clear, scannable sequence.', headlineCue: 'Clear promise:' },
        { id: 'warm', label: 'Warm & story driven', accent: '#f0ad78', background: '#30241f', ink: '#fff4e9', badge: 'Story led layout', type: 'Editorial type, softer contrast, human pacing', pace: 'Let each beat build a human story.', headlineCue: 'Story opening:' },
        { id: 'social', label: 'Fast social energy', accent: '#c4ea54', background: '#202719', ink: '#f7ffe9', badge: 'Motion led layout', type: 'Punchy type, short beats, kinetic framing', pace: 'Hook immediately, then move in quick visual beats.', headlineCue: 'Fast hook:' }
    ];
    const missionChoices = [
        { id: 'launch', label: 'Product launch', format: { graphic: 'Launch poster set with product hero and key specifications', motion: '15 second vertical launch promo with a strong opening frame' }, hook: 'Lead with the strongest product benefit in the first visual beat.', headline: 'Introducing a clearer way to work.\nMeet your next essential tool.' },
        { id: 'explain', label: 'Explainer & education', format: { graphic: 'Step by step explainer graphic with a clear proof point', motion: 'Product explainer with a simple visual sequence and captions' }, hook: 'Open with the customer question, then reveal one useful answer at a time.', headline: 'One question. A clear answer.\nSee how it works.' },
        { id: 'offer', label: 'Special offer promo', format: { graphic: 'Offer led campaign visual with one clear action', motion: 'Fast social promo with offer, proof and call to action' }, hook: 'Show the offer early, support it with a reason to believe, then invite action.', headline: 'A timely offer. A clear reason to act.\nTake the next step today.' },
        { id: 'authority', label: 'Brand authority', format: { graphic: 'Brand proof poster with a focused result or testimonial', motion: 'Short case study edit built around challenge, result and proof' }, hook: 'Start with a credible result, then show the work behind it.', headline: 'From challenge to change.\nThe thinking behind the result.' }
    ];

    document.querySelectorAll('[data-service-tools]').forEach(root => {
        const config = serviceConfig[root.dataset.service];
        if (!config) return;
        const hasRoi = root.dataset.roi === 'true';
        const hasPlayground = root.dataset.playground === 'true';
        const goals = config.goals.map((goal, i) => `<button class="compass-choice" type="button" data-goal-index="${i}" aria-pressed="false"><span>0${i + 1}</span>${goal}</button>`).join('');
        const priorities = config.priorities.map((priority, i) => `<button class="compass-choice" type="button" data-priority-index="${i}" aria-pressed="false"><span>0${i + 1}</span>${priority}</button>`).join('');
        const packageOptions = config.offers.map(offer => `<option value="${offer.name}">${offer.name}</option>`).join('');
        root.innerHTML = `
            ${hasRoi ? `<section class="client-tool-card roi-tool" data-roi-tool>
                <div class="client-tool-heading"><p class="eyebrow">Interactive planning model</p><h2>ROI &amp; conversion lift simulator</h2><p>Adjust the assumptions to see how a relative conversion improvement could affect monthly revenue.</p></div>
                <div class="roi-controls">
                    <div class="roi-control"><label for="roi-visits">Monthly website visits <output data-roi-visits-label for="roi-visits">10,000</output></label><input id="roi-visits" data-roi-visits type="range" min="1000" max="100000" step="500" value="10000"><div class="roi-limits"><span>1,000</span><span>100,000</span></div></div>
                    <div class="roi-control"><label for="roi-value">Average customer value / order price <output data-roi-value-label for="roi-value">$150 | KES 19,500</output></label><input id="roi-value" data-roi-value type="range" min="50" max="5000" step="25" value="150"><div class="roi-limits"><span>$50</span><span>$5,000</span></div></div>
                    <div class="roi-control"><label for="roi-lift">Assumed relative conversion lift <output data-roi-lift-label for="roi-lift">20%</output></label><input id="roi-lift" data-roi-lift type="range" min="10" max="50" step="5" value="20"><div class="roi-limits"><span>10%</span><span>50%</span></div></div>
                </div>
                <div class="roi-results" aria-live="polite"><article><span>Current monthly revenue</span><strong data-roi-current></strong><small data-roi-current-kes></small></article><article><span>Projected monthly revenue</span><strong data-roi-projected></strong><small data-roi-projected-kes></small></article><article class="roi-lift-result"><span>Estimated additional monthly revenue</span><strong data-roi-additional></strong><small data-roi-additional-kes></small></article></div>
                <details class="roi-formula"><summary>See the calculation</summary><p>Baseline conversion is fixed at 1.5%. Current revenue = visits x 1.5% x customer value. Projected revenue = visits x [1.5% x (1 + assumed relative lift)] x customer value. KES values use an approximate rate of KES 130 per USD.</p></details>
                <p class="client-tool-disclaimer">Illustrative planning model only, not an audit, forecast or guaranteed result. Actual conversion rates, order values, margins, traffic quality and implementation results vary.</p>
                <button class="button button-primary" type="button" data-roi-discuss>Discuss a similar growth sprint &#8594;</button>
            </section>` : ''}
            <section class="client-tool-card compass-tool" data-compass>
                <div class="client-tool-heading"><p class="eyebrow">A quick project compass</p><h2>Let's find your next move.</h2><p>Choose the outcome you want, then the pace that suits you. You can review the package before adding it to your brief.</p></div>
                <div class="compass-step" data-compass-step="goal"><p class="compass-step-label">Step 1 | What are you trying to do?</p><div class="compass-choices" role="group" aria-label="Choose your project goal">${goals}</div></div>
                <div class="compass-step" data-compass-step="priority" hidden><p class="compass-step-label">Step 2 | What pace fits?</p><div class="compass-choices" role="group" aria-label="Choose your priority or timeline">${priorities}</div><button type="button" class="text-link-button" data-compass-back>Back to goals</button></div>
                <div class="compass-result" data-compass-result hidden aria-live="polite"><p class="card-kicker">A thoughtful starting match</p><h3 data-compass-package></h3><p class="compass-price"><strong data-compass-kes></strong><span data-compass-usd></span></p><p data-compass-why></p><div class="compass-result-actions"><button type="button" class="button button-primary" data-compass-use>Use this recommendation &#8594;</button><button type="button" class="button button-secondary" data-compass-reset>Start again</button></div></div>
            </section>
            ${hasPlayground ? `<section class="client-tool-card creative-tool" data-creative-tool>
                <div class="client-tool-heading"><p class="eyebrow">Creative direction playground</p><h2>Play with a campaign idea.</h2><p>Choose a visual mood and a campaign mission to shape a starting concept. Refine it later with your own details.</p></div>
                <div class="creative-controls"><div><p class="compass-step-label">Choose a mood</p><div class="creative-choice-row" role="group" aria-label="Choose visual mood">${moodChoices.map((mood, i) => `<button type="button" class="creative-choice" data-mood="${mood.id}" aria-pressed="${i === 0}">${mood.label}</button>`).join('')}</div></div><div><p class="compass-step-label">Choose a mission</p><div class="creative-choice-row" role="group" aria-label="Choose campaign mission">${missionChoices.map((mission, i) => `<button type="button" class="creative-choice" data-mission="${mission.id}" aria-pressed="${i === 0}">${mission.label}</button>`).join('')}</div></div></div>
                <article class="creative-preview" data-creative-preview aria-live="polite"><div class="creative-preview-top"><span data-creative-badge></span><span data-creative-mood></span></div><p class="creative-preview-kicker" data-creative-format-label>Recommended format</p><h3 data-creative-format></h3><p data-creative-type></p><div class="creative-preview-bottom"><p><strong>Visual hook</strong><span data-creative-hook></span></p><p><strong>Headline structure</strong><span data-creative-headline></span></p></div></article>
                <div class="creative-actions"><button type="button" class="button button-secondary" data-creative-save>Save to session trail</button><button type="button" class="button button-primary" data-creative-use>Use this creative direction &#8594;</button></div><p class="creative-status" data-creative-status role="status" aria-live="polite"></p><ul class="creative-trail" data-creative-trail aria-label="Saved creative directions"></ul>
            </section>` : ''}
            <section class="client-tool-card project-brief-tool" id="page-enquiry" data-page-enquiry-wrap>
                <div class="client-tool-heading"><p class="eyebrow">Take the next step</p><h2>Shape a project brief.</h2><p>Review or edit the recommendation, then continue to the portfolio enquiry form. Your tool choices stay in this browser until you continue.</p></div>
                <form data-page-enquiry-form><label for="page-package">Recommended package<select id="page-package" data-brief-package required>${packageOptions}</select></label><label for="page-brief">Project brief<small class="tool-field-hint">Add the goal, audience, timing, or details Stephen should know.</small><textarea id="page-brief" data-brief-message rows="5" maxlength="2500" required></textarea></label><p class="client-tool-status" data-page-enquiry-status role="status" aria-live="polite"></p><a class="client-tool-fallback" data-brief-fallback href="index.html#contact" hidden>Open the portfolio enquiry form</a><button type="submit" class="button button-primary">Continue to portfolio enquiry &#8594;</button></form>
            </section>`;

        const briefPackage = root.querySelector('[data-brief-package]');
        const briefMessage = root.querySelector('[data-brief-message]');
        const fillBrief = (packageName, text) => {
            if (briefPackage && packageName && [...briefPackage.options].some(option => option.value === packageName)) briefPackage.value = packageName;
            if (briefMessage && text) briefMessage.value = text;
            smoothScroll(root.querySelector('[data-page-enquiry-wrap]'));
            window.setTimeout(() => briefMessage?.focus({ preventScroll: true }), 350);
        };

        const compass = root.querySelector('[data-compass]');
        if (compass) {
            const goalStep = compass.querySelector('[data-compass-step="goal"]'); const priorityStep = compass.querySelector('[data-compass-step="priority"]'); const result = compass.querySelector('[data-compass-result]');
            let chosenGoal = null; let chosenPriority = null;
            const reset = () => { chosenGoal = null; chosenPriority = null; goalStep.hidden = false; priorityStep.hidden = true; result.hidden = true; compass.querySelectorAll('[data-goal-index],[data-priority-index]').forEach(button => button.setAttribute('aria-pressed', 'false')); };
            compass.querySelectorAll('[data-goal-index]').forEach(button => button.addEventListener('click', () => { chosenGoal = Number(button.dataset.goalIndex); compass.querySelectorAll('[data-goal-index]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); goalStep.hidden = true; priorityStep.hidden = false; priorityStep.querySelector('[data-priority-index]')?.focus(); }));
            compass.querySelector('[data-compass-back]')?.addEventListener('click', () => { priorityStep.hidden = true; goalStep.hidden = false; compass.querySelector(`[data-goal-index="${chosenGoal}"]`)?.focus(); });
            compass.querySelectorAll('[data-priority-index]').forEach(button => button.addEventListener('click', () => {
                chosenPriority = Number(button.dataset.priorityIndex); compass.querySelectorAll('[data-priority-index]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
                const offer = config.match(chosenGoal, chosenPriority, config.offers); if (!offer) return;
                compass.querySelector('[data-compass-package]').textContent = offer.name; compass.querySelector('[data-compass-kes]').textContent = money(offer.kes, 'KES'); compass.querySelector('[data-compass-usd]').textContent = `Approx. ${money(offer.usd, 'USD')}`;
                compass.querySelector('[data-compass-why]').textContent = `${config.why(chosenGoal, chosenPriority)} ${offer.why}`;
                priorityStep.hidden = true; result.hidden = false; compass.querySelector('[data-compass-use]')?.focus();
            }));
            compass.querySelector('[data-compass-reset]')?.addEventListener('click', () => { reset(); compass.querySelector('[data-goal-index]')?.focus(); });
            compass.querySelector('[data-compass-use]')?.addEventListener('click', () => {
                const offer = config.match(chosenGoal, chosenPriority, config.offers); if (!offer) return;
                fillBrief(offer.name, `I am interested in ${offer.name} (${money(offer.kes, 'KES')}, approximately ${money(offer.usd, 'USD')}).\n\nGoal: ${config.goals[chosenGoal]}.\nPriority: ${config.priorities[chosenPriority]}.\n\nPlease let me know the next steps and confirm the project scope.`);
            });
        }

        const roi = root.querySelector('[data-roi-tool]');
        if (roi) {
            const visits = roi.querySelector('[data-roi-visits]'); const customerValue = roi.querySelector('[data-roi-value]'); const lift = roi.querySelector('[data-roi-lift]');
            const nodes = { visits: roi.querySelector('[data-roi-visits-label]'), value: roi.querySelector('[data-roi-value-label]'), lift: roi.querySelector('[data-roi-lift-label]'), current: roi.querySelector('[data-roi-current]'), currentKes: roi.querySelector('[data-roi-current-kes]'), projected: roi.querySelector('[data-roi-projected]'), projectedKes: roi.querySelector('[data-roi-projected-kes]'), additional: roi.querySelector('[data-roi-additional]'), additionalKes: roi.querySelector('[data-roi-additional-kes]') };
            if (visits && customerValue && lift && Object.values(nodes).every(Boolean)) {
                const update = () => {
                    const visitCount = Number(visits.value); const valueUsd = Number(customerValue.value); const liftPercent = Number(lift.value); const baselineRate = 0.015; const current = visitCount * baselineRate * valueUsd; const liftedRate = baselineRate * (1 + liftPercent / 100); const projected = visitCount * liftedRate * valueUsd; const extra = projected - current;
                    nodes.visits.textContent = `${visitCount.toLocaleString('en-US')} visits`; nodes.value.textContent = `${money(valueUsd, 'USD')} | ${money(valueUsd * 130, 'KES')}`; nodes.lift.textContent = `${liftPercent}%`;
                    nodes.current.textContent = money(current, 'USD'); nodes.currentKes.textContent = money(current * 130, 'KES'); nodes.projected.textContent = money(projected, 'USD'); nodes.projectedKes.textContent = money(projected * 130, 'KES'); nodes.additional.textContent = `+${money(extra, 'USD')}`; nodes.additionalKes.textContent = `+${money(extra * 130, 'KES')}`;
                };
                [visits, customerValue, lift].forEach(input => input.addEventListener('input', update)); update();
                roi.querySelector('[data-roi-discuss]')?.addEventListener('click', () => {
                    update(); const visitCount = Number(visits.value); const valueUsd = Number(customerValue.value); const liftPercent = Number(lift.value); const current = visitCount * .015 * valueUsd; const projected = visitCount * (.015 * (1 + liftPercent / 100)) * valueUsd; const additional = projected - current;
                    fillBrief(config.defaultPackage, `I used the conversion lift simulator as a planning exercise.\nMonthly visits: ${visitCount.toLocaleString('en-US')}\nAverage order value: ${money(valueUsd, 'USD')} (approximately ${money(valueUsd * 130, 'KES')})\nAssumed relative conversion lift: ${liftPercent}%\nIllustrative current monthly revenue at 1.5% conversion: ${money(current, 'USD')}\nIllustrative projected monthly revenue: ${money(projected, 'USD')}\nIllustrative additional monthly revenue: ${money(additional, 'USD')}\n\nI understand these are planning estimates, not guaranteed results. I would like to discuss a suitable growth sprint.`);
                });
            }
        }

        const creative = root.querySelector('[data-creative-tool]');
        if (creative) {
            const preview = creative.querySelector('[data-creative-preview]'); const status = creative.querySelector('[data-creative-status]'); const trail = creative.querySelector('[data-creative-trail]');
            let mood = moodChoices[0]; let mission = missionChoices[0];
            const storageKey = `portfolio-creative-trail-${root.dataset.service}`;
            const getFormat = item => item.format[root.dataset.service] || item.format.motion;
            const conceptText = () => `${mood.label} visual mood. ${mission.label} mission. Recommended format: ${getFormat(mission)} with ${mood.badge.toLowerCase()}. Pacing: ${mood.pace} Visual hook: ${mission.hook} Headline structure: ${mood.headlineCue} ${mission.headline.replace('\n', ' ')}`;
            const updatePreview = () => {
                if (!preview) return;
                preview.style.setProperty('--concept-accent', mood.accent); preview.style.setProperty('--concept-background', mood.background); preview.style.setProperty('--concept-ink', mood.ink);
                preview.dataset.mood = mood.id;
                const badge = preview.querySelector('[data-creative-badge]'); const moodLabel = preview.querySelector('[data-creative-mood]'); const type = preview.querySelector('[data-creative-type]'); const format = preview.querySelector('[data-creative-format]'); const hook = preview.querySelector('[data-creative-hook]'); const headline = preview.querySelector('[data-creative-headline]');
                if (badge) badge.textContent = mood.badge; if (moodLabel) moodLabel.textContent = mood.label; if (type) type.textContent = mood.type; if (format) format.textContent = `${getFormat(mission)} with ${mood.badge.toLowerCase()}`; if (hook) hook.textContent = `${mood.pace} ${mission.hook}`; if (headline) headline.textContent = `${mood.headlineCue}\n${mission.headline}`;
            };
            creative.querySelectorAll('[data-mood]').forEach(button => button.addEventListener('click', () => { mood = moodChoices.find(item => item.id === button.dataset.mood) || mood; creative.querySelectorAll('[data-mood]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); updatePreview(); }));
            creative.querySelectorAll('[data-mission]').forEach(button => button.addEventListener('click', () => { mission = missionChoices.find(item => item.id === button.dataset.mission) || mission; creative.querySelectorAll('[data-mission]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); updatePreview(); }));
            const renderTrail = () => {
                if (!trail) return;
                let items = []; try { items = JSON.parse(sessionStorage.getItem(storageKey) || '[]'); } catch (error) { items = []; }
                trail.replaceChildren(...items.map(item => { const li = document.createElement('li'); li.textContent = `${item.mood} + ${item.mission}`; return li; }));
            };
            const saveTrail = () => {
                let items = []; try { items = JSON.parse(sessionStorage.getItem(storageKey) || '[]'); } catch (error) { items = []; }
                items.unshift({ mood: mood.label, mission: mission.label }); items = items.slice(0, 5);
                try { sessionStorage.setItem(storageKey, JSON.stringify(items)); if (status) status.textContent = 'Saved in this browser session.'; } catch (error) { if (status) status.textContent = 'This browser session cannot store the trail, but you can still use the direction below.'; }
                renderTrail();
            };
            creative.querySelector('[data-creative-save]')?.addEventListener('click', saveTrail);
            creative.querySelector('[data-creative-use]')?.addEventListener('click', () => { saveTrail(); fillBrief(config.defaultPackage, `Creative direction: ${conceptText()}`); });
            updatePreview(); renderTrail();
        }

        const enquiryForm = root.querySelector('[data-page-enquiry-form]');
        if (enquiryForm) enquiryForm.addEventListener('submit', event => {
            event.preventDefault();
            const selectedPackage = briefPackage?.value || config.defaultPackage; const message = briefMessage?.value.trim(); const status = root.querySelector('[data-page-enquiry-status]');
            if (!message) { briefMessage?.focus(); return; }
            const formService = config.formService === 'Motion graphics' && /Edit|Wedding|VFX/.test(selectedPackage) ? 'Video editing' : config.formService;
            try { sessionStorage.setItem('portfolio-service-prefill', JSON.stringify({ service: formService, package: selectedPackage, message })); }
            catch (error) { if (status) status.textContent = 'Your browser could not save this brief. Copy your text, then use the link below.'; const fallback = root.querySelector('[data-brief-fallback]'); if (fallback) fallback.hidden = false; return; }
            if (status) status.textContent = 'Your brief is ready. Opening the enquiry form...';
            window.location.assign('index.html#contact');
        });

    });
}, { once: true });


