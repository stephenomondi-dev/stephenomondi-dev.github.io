(function () {
    'use strict';

    const loader = document.querySelector('[data-page-loader]');
    if (!loader) {
        document.documentElement.classList.add('page-ready');
        return;
    }

    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        loader.setAttribute('aria-hidden', 'true');
        document.documentElement.classList.add('page-ready');
    };

    const finishAfterPaint = () => window.setTimeout(finish, 180);
    if (document.readyState === 'complete') finishAfterPaint();
    else window.addEventListener('load', finishAfterPaint, { once: true });

    // Avoid keeping the screen covered if a third-party resource stalls.
    window.setTimeout(finish, 5000);
}());
