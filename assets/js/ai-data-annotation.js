document.addEventListener('DOMContentLoaded', () => {
    const evaluation = document.querySelector('[data-ai-evaluation]');
    if (evaluation) {
        const cards = [...evaluation.querySelectorAll('[data-response-card]')];
        const note = evaluation.querySelector('[data-evaluator-note]');
        const range = evaluation.querySelector('[data-preference-range]');
        const output = evaluation.querySelector('[data-preference-output]');
        let preferred = 'B';

        const updatePreference = () => {
            if (!range || !output) return;
            const strength = Number(range.value);
            const degree = strength <= 2 ? 'Slightly Better' : strength === 3 ? 'Better' : strength === 4 ? 'Much Better' : 'Clearly Better';
            output.textContent = `Model ${preferred} is ${degree}`;
        };

        evaluation.querySelectorAll('[data-pick-response]').forEach((button) => {
            button.addEventListener('click', () => {
                preferred = button.dataset.pickResponse || 'B';
                cards.forEach((card) => {
                    const selected = card.dataset.responseCard === preferred;
                    card.classList.toggle('is-selected', selected);
                    const control = card.querySelector('[data-pick-response]');
                    if (control) control.setAttribute('aria-pressed', String(selected));
                });
                if (note) {
                    note.textContent = preferred === 'B'
                        ? 'Response B handles common local input and normalizes the result, while A only accepts one strict format. Check the project rubric for any additional accepted prefixes.'
                        : 'Response A is concise, but it accepts only one strict format. Confirm whether the task expects normalization of local prefixes and spacing before choosing it.';
                }
                updatePreference();
            });
        });
        if (range) range.addEventListener('input', updatePreference);
        updatePreference();
    }

    const vision = document.querySelector('[data-vision-demo]');
    if (vision) {
        const activeTool = vision.querySelector('[data-active-tool]');
        vision.querySelectorAll('[data-vision-tool]').forEach((button) => {
            button.addEventListener('click', () => {
                vision.querySelectorAll('[data-vision-tool]').forEach((tool) => {
                    const selected = tool === button;
                    tool.classList.toggle('is-active', selected);
                    tool.setAttribute('aria-pressed', String(selected));
                });
                if (activeTool) activeTool.textContent = button.dataset.visionTool || 'Polygon Mask';
            });
        });
    }

    const auditCheck = document.querySelector('[data-audit-check]');
    const auditStatus = document.querySelector('[data-audit-status]');
    if (auditCheck && auditStatus) {
        auditCheck.addEventListener('change', () => {
            const complete = auditCheck.checked;
            auditStatus.textContent = complete
                ? 'Review status: unsupported claim flagged for removal'
                : 'Review status: needs action';
            auditStatus.classList.toggle('is-done', complete);
        });
    }
});
