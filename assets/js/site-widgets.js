(function () {
    'use strict';

    if (!document.querySelector('[data-scroll-top]')) {
        document.body.insertAdjacentHTML('beforeend', `
            <button class="scroll-top-button" type="button" data-scroll-top aria-label="Scroll to top" title="Scroll to top" hidden>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M12 19V5m0 0L6.5 10.5M12 5l5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>
            </button>`);
    }

    if (document.querySelector('[data-ai-chat-widget]')) return;

    document.body.insertAdjacentHTML('beforeend', `
        <div class="ai-chat-widget" data-ai-chat-widget>
            <button class="ai-chat-launcher" type="button" data-ai-chat-launcher aria-label="Ask about my work" aria-expanded="false" aria-controls="ai-chat-panel" aria-haspopup="dialog">
                <span class="ai-chat-launcher-icon" aria-hidden="true">&#10022;</span>
                <span class="ai-chat-mobile-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M20 11.4a7.4 7.4 0 0 1-7.4 7.4H8l-4.3 2.1 1.1-4.6a7.4 7.4 0 1 1 15.2-4.9Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"></path></svg></span>
                <span data-ai-chat-launcher-copy>Ask about my work</span>
            </button>
            <section class="ai-chat-panel" id="ai-chat-panel" data-ai-chat-panel role="dialog" aria-modal="false" aria-labelledby="ai-chat-title" hidden>
                <header class="ai-chat-header">
                    <div><p class="ai-chat-kicker">Stephen Omondi</p><h2 id="ai-chat-title" data-ai-chat-title>Portfolio assistant</h2></div>
                    <button class="ai-chat-close" type="button" data-ai-chat-close aria-label="Close assistant">&#215;</button>
                </header>
                <nav class="ai-chat-controls" data-ai-chat-controls aria-label="Chat controls">
                    <button class="ai-chat-rate-button" type="button" data-ai-chat-rate-open aria-haspopup="dialog" disabled>Rate chat</button>
                    <button class="ai-chat-history-button" type="button" data-ai-chat-new>New chat</button>
                    <button class="ai-chat-history-button" type="button" data-ai-chat-history-toggle aria-expanded="false" aria-controls="ai-chat-history">History</button>
                    <span class="ai-chat-storage-label" data-ai-chat-storage-label>Saved on this device</span>
                </nav>
                <p class="ai-chat-privacy" data-ai-chat-privacy>An AI service processes your messages. Chat history is saved in this browser on this device. Anyone using this browser profile may see it; delete it in History. Avoid sharing passwords or payment details. If you request a referral and consent, Stephen receives your contact details and a brief summary of your project request. <a href="privacy.html">Privacy details</a>.</p>
                <section class="ai-chat-history" data-ai-chat-history id="ai-chat-history" aria-label="Chat history" hidden>
                    <div class="ai-chat-history-heading"><p data-ai-chat-history-title>Saved on this device</p><button type="button" data-ai-chat-history-clear>Delete all</button></div>
                    <p class="ai-chat-history-storage-status" data-ai-chat-history-storage-status hidden role="status"></p>
                    <p class="ai-chat-history-empty" data-ai-chat-history-empty hidden>No saved chats yet.</p>
                    <div class="ai-chat-history-list" data-ai-chat-history-list></div>
                </section>
                <div class="ai-chat-messages" data-ai-chat-messages role="log" aria-live="polite" aria-relevant="additions text"></div>
                <p class="ai-chat-status" data-ai-chat-status role="status" aria-live="polite"></p>
                <div class="ai-chat-handoff-offer" data-ai-chat-handoff hidden>
                    <p data-ai-chat-handoff-reason role="status" aria-live="polite"></p>
                    <p class="ai-chat-handoff-summary" data-ai-chat-handoff-summary></p>
                    <div><button class="ai-chat-primary" type="button" data-ai-chat-handoff-yes>Yes, share this with Stephen</button><button class="ai-chat-secondary" type="button" data-ai-chat-handoff-no>Let me add details</button></div>
                </div>
                <div class="ai-chat-quick-prompts" data-ai-chat-quick>
                    <button type="button" data-ai-chat-prompt="What services does Stephen offer?" data-ai-chat-prompt-sw="Stephen hutoa huduma gani?" data-ai-chat-label-en="Services" data-ai-chat-label-sw="Huduma">Services</button>
                    <button type="button" data-ai-chat-prompt="What are the starting prices?" data-ai-chat-prompt-sw="Bei za kuanzia ni zipi?" data-ai-chat-label-en="Pricing" data-ai-chat-label-sw="Bei">Pricing</button>
                    <button type="button" data-ai-chat-prompt="Tell me about the Networks Kenya results." data-ai-chat-prompt-sw="Niambie kuhusu matokeo ya Networks Kenya." data-ai-chat-label-en="SEO results" data-ai-chat-label-sw="Matokeo ya SEO">SEO results</button>
                    <button type="button" data-ai-chat-prompt="Can Stephen follow up with me about my project?" data-ai-chat-prompt-sw="Stephen anaweza kunifuatilia kuhusu mradi wangu?" data-ai-chat-label-en="Ask Stephen" data-ai-chat-label-sw="Uliza Stephen">Ask Stephen</button>
                </div>
                <form class="ai-chat-compose" data-ai-chat-form>
                    <label class="sr-only" for="ai-chat-input">Ask about Stephen's work</label>
                    <textarea id="ai-chat-input" data-ai-chat-input rows="1" maxlength="1600" placeholder="Ask about services, projects, or pricing" required></textarea>
                    <button type="submit" aria-label="Send message" data-ai-chat-send><svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true"><path d="M4 12h15m0 0-6-6m6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg></button>
                </form>
            </section>
            <aside class="ai-chat-feedback-nudge" data-ai-chat-feedback-nudge hidden role="status" aria-live="polite">
                <span data-ai-chat-feedback-nudge-copy>Before you go, was this chat helpful?</span>
                <button type="button" data-ai-chat-feedback-nudge-rate>Share feedback</button>
                <button type="button" data-ai-chat-feedback-nudge-dismiss aria-label="Dismiss feedback invitation">Maybe later</button>
            </aside>
            <dialog class="ai-chat-feedback-dialog" data-ai-chat-feedback-modal aria-labelledby="ai-chat-feedback-title" aria-describedby="ai-chat-feedback-privacy">
                <form class="ai-chat-feedback" data-ai-chat-feedback>
                    <div class="ai-chat-feedback-heading">
                        <div><p class="ai-chat-kicker">QUICK FEEDBACK</p><p id="ai-chat-feedback-title" data-ai-chat-feedback-title>Was this helpful?</p></div>
                        <button type="button" class="ai-chat-feedback-dismiss" data-ai-chat-feedback-dismiss aria-label="Dismiss feedback request">&#215;</button>
                    </div>
                    <p class="ai-chat-feedback-prompt">Choose a star rating. Your note is optional.</p>
                    <div class="ai-chat-feedback-rating" role="group" aria-label="Rate the assistant">
                        <button type="button" data-ai-chat-rating="1" aria-label="1 out of 5">&#9733;</button>
                        <button type="button" data-ai-chat-rating="2" aria-label="2 out of 5">&#9733;</button>
                        <button type="button" data-ai-chat-rating="3" aria-label="3 out of 5">&#9733;</button>
                        <button type="button" data-ai-chat-rating="4" aria-label="4 out of 5">&#9733;</button>
                        <button type="button" data-ai-chat-rating="5" aria-label="5 out of 5">&#9733;</button>
                    </div>
                    <label class="sr-only" for="ai-chat-feedback-note" data-ai-chat-feedback-label>Optional note</label>
                    <textarea id="ai-chat-feedback-note" data-ai-chat-feedback-note maxlength="600" rows="3" placeholder="Anything we could improve? (optional)"></textarea>
                    <button type="submit" class="ai-chat-feedback-submit" data-ai-chat-feedback-submit>Send feedback</button>
                    <p class="ai-chat-feedback-status" data-ai-chat-feedback-status role="status" aria-live="polite"></p>
                    <p class="ai-chat-feedback-privacy" id="ai-chat-feedback-privacy" data-ai-chat-feedback-privacy>Your rating is saved for Stephen to review. Your chat transcript is not included.</p>
                </form>
            </dialog>
            <dialog class="ai-chat-confirm-dialog" data-ai-chat-confirm-modal aria-labelledby="ai-chat-confirm-title" aria-describedby="ai-chat-confirm-message">
                <div class="ai-chat-confirm-content">
                    <p class="ai-chat-kicker" data-ai-chat-confirm-kicker>CHAT HISTORY</p>
                    <h2 id="ai-chat-confirm-title" data-ai-chat-confirm-title>Start a new chat?</h2>
                    <p id="ai-chat-confirm-message" data-ai-chat-confirm-message>Your current chat will stay saved in your history.</p>
                    <div class="ai-chat-confirm-actions"><button type="button" data-ai-chat-confirm-cancel>Cancel</button><button type="button" data-ai-chat-confirm-accept>Start new chat</button></div>
                </div>
            </dialog>
            <div class="ai-chat-handoff-modal" data-ai-chat-handoff-form-wrap hidden>
                <div class="ai-chat-handoff-dialog" role="dialog" aria-modal="true" aria-labelledby="ai-chat-handoff-title" aria-describedby="ai-chat-handoff-copy">
                    <div class="ai-chat-handoff-heading"><div><p class="ai-chat-kicker" data-ai-chat-personal-kicker>Personal follow up</p><p class="ai-chat-handoff-title" id="ai-chat-handoff-title" data-ai-chat-modal-title>Ask Stephen to follow up</p></div><button class="ai-chat-handoff-close" type="button" data-ai-chat-handoff-close aria-label="Close follow up form">&#215;</button></div>
                    <p class="ai-chat-handoff-copy" id="ai-chat-handoff-copy" data-ai-chat-modal-copy>Review the summary and share your contact details so Stephen can understand what you need.</p>
                    <form data-ai-chat-handoff-form>
                        <input type="hidden" name="access_key" value="c09c8fc6-38cc-4ab6-8894-2ca5124e24b9">
                        <label class="ai-chat-summary-label" for="ai-chat-summary"><span data-ai-chat-summary-label>Project summary for Stephen. Edit it if needed.</span><textarea id="ai-chat-summary" name="project_summary" data-ai-chat-summary-input maxlength="1000" rows="4" required></textarea></label>
                        <label><span data-ai-chat-name-label>Name</span><input name="name" data-ai-chat-name-input type="text" maxlength="120" autocomplete="name" required></label>
                        <label><span data-ai-chat-email-label>Email</span><input name="email" type="email" maxlength="254" autocomplete="email" required></label>
                        <label><span data-ai-chat-whatsapp-label>WhatsApp number, optional</span><input name="whatsapp" type="tel" maxlength="32" autocomplete="tel"></label>
                        <label><span data-ai-chat-budget-label>Project budget in KES or USD</span><select name="budget" data-ai-chat-budget-input><option value="" data-ai-chat-budget-empty>Not decided</option><optgroup label="KES" data-ai-chat-budget-kes><option value="Under KES 25,000">Under KES 25,000</option><option value="KES 25,000 to 75,000">KES 25,000 to 75,000</option><option value="KES 75,000 to 150,000">KES 75,000 to 150,000</option><option value="KES 150,000 or more">KES 150,000 or more</option></optgroup><optgroup label="USD" data-ai-chat-budget-usd><option value="Under USD 200">Under USD 200</option><option value="USD 200 to 600">USD 200 to 600</option><option value="USD 600 to 1,200">USD 600 to 1,200</option><option value="USD 1,200 or more">USD 1,200 or more</option></optgroup></select></label>
                        <label><span data-ai-chat-timeline-label>Preferred timeline</span><select name="timeline" data-ai-chat-timeline-input><option value="" data-ai-chat-timeline-empty>Not decided</option><option value="Within two weeks">Within two weeks</option><option value="Within one month">Within one month</option><option value="Within three months">Within three months</option><option value="More than three months">More than three months</option><option value="Flexible">Flexible</option></select></label>
                        <label class="ai-chat-consent"><input name="consent" type="checkbox" required><span data-ai-chat-consent-copy>I agree to share my contact details and a brief summary of my project request with Stephen so he can follow up.</span></label>
                        <button class="ai-chat-primary ai-chat-submit" type="submit" data-ai-chat-submit-label>Send referral request</button>
                        <p class="ai-chat-handoff-status" data-ai-chat-handoff-status role="status" aria-live="polite"></p>
                        <div class="ai-chat-whatsapp-backup-wrap" data-ai-chat-whatsapp-backup-wrap hidden><a class="ai-chat-whatsapp-backup" data-ai-chat-whatsapp-backup href="https://wa.me/" target="_blank" rel="noopener noreferrer">Open WhatsApp draft</a><p class="ai-chat-whatsapp-backup-note" data-ai-chat-whatsapp-backup-note>Choose Stephen's chat, review the message, and send it yourself.</p></div>
                    </form>
                </div>
            </div>
        </div>`);
})();

