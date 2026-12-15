document.addEventListener('DOMContentLoaded', () => {
    const copyButton = document.querySelector('[data-copy-profile]');
    const copyStatus = document.querySelector('[data-copy-status]');
    if (copyButton) {
        const recruiterSummary = [
            'Stephen Omondi | Freelance AI Trainer and Data Annotation Specialist',
            'Project based platform engagements: Outlier AI and Handshake AI; current activity on Ethos.',
            'Available workflows: RLHF ranking, factuality review, SFT, LLM prompt grading, vision cutout, and polygon segmentation.',
            'Remote from Nairobi, Kenya | 20 to 40 hours weekly | https://stephenomondi-dev.github.io/ai-data-annotation.html'
        ].join('\n');

        const fallbackCopy = () => {
            const field = document.createElement('textarea');
            field.value = recruiterSummary;
            field.setAttribute('readonly', '');
            field.style.position = 'fixed';
            field.style.opacity = '0';
            document.body.append(field);
            let copied = false;
            try {
                field.select();
                copied = document.execCommand('copy');
            } catch (_) {
                copied = false;
            } finally {
                field.remove();
            }
            return copied;
        };

        copyButton.addEventListener('click', async () => {
            let copied = false;
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(recruiterSummary);
                    copied = true;
                } else {
                    copied = fallbackCopy();
                }
            } catch (_) {
                copied = fallbackCopy();
            }

            copyButton.textContent = copied ? 'Copied ✓' : 'Copy failed';
            if (copyStatus) copyStatus.textContent = copied ? 'Recruiter summary copied to clipboard.' : 'Copy was blocked. Please try again or copy the summary from this page.';
            window.setTimeout(() => {
                copyButton.textContent = 'Copy recruiter summary';
                if (copyStatus) copyStatus.textContent = '';
            }, 2200);
        });
    }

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
        const canvas = vision.querySelector('[data-vision-photo-canvas]');
        const canvasContext = canvas ? canvas.getContext('2d') : null;
        const cutoutToggle = vision.querySelector('[data-cutout-toggle]');
        const cutoutStatus = vision.querySelector('[data-cutout-status]');
        let showingCutout = false;

        const drawBottle = (context) => {
            const body = new Path2D('M326 397 L329 254 Q329 228 348 211 L365 194 L369 167 L369 124 Q369 108 384 108 L424 108 Q439 108 439 124 L439 167 L443 194 L460 211 Q479 228 479 254 L482 397 Q480 410 467 410 L341 410 Q328 410 326 397 Z');
            context.save();
            context.shadowColor = 'rgba(17, 24, 20, .3)';
            context.shadowBlur = 22;
            context.shadowOffsetY = 14;
            const glass = context.createLinearGradient(320, 160, 490, 260);
            glass.addColorStop(0, '#183e32');
            glass.addColorStop(.22, '#306f56');
            glass.addColorStop(.48, '#194535');
            glass.addColorStop(.76, '#0e3027');
            glass.addColorStop(1, '#071f1b');
            context.fillStyle = glass;
            context.fill(body);
            context.restore();

            context.save();
            context.clip(body);
            const sheen = context.createLinearGradient(328, 0, 470, 0);
            sheen.addColorStop(0, 'rgba(255,255,255,.03)');
            sheen.addColorStop(.18, 'rgba(229,255,235,.3)');
            sheen.addColorStop(.34, 'rgba(255,255,255,.025)');
            sheen.addColorStop(.73, 'rgba(4,18,14,.08)');
            sheen.addColorStop(.9, 'rgba(239,255,244,.12)');
            sheen.addColorStop(1, 'rgba(255,255,255,.015)');
            context.fillStyle = sheen;
            context.fillRect(320, 100, 170, 320);
            context.fillStyle = 'rgba(211, 153, 74, .22)';
            context.fillRect(336, 287, 140, 123);
            context.fillStyle = 'rgba(240, 231, 207, .93)';
            context.beginPath();
            context.roundRect(345, 261, 117, 99, 9);
            context.fill();
            context.fillStyle = '#334a3e';
            context.font = '600 12px Arial, sans-serif';
            context.textAlign = 'center';
            context.fillText('SAMPLE OBJECT', 403, 298);
            context.fillStyle = '#748072';
            context.fillRect(375, 312, 56, 2);
            context.fillRect(383, 322, 40, 2);
            context.restore();

            const cap = context.createLinearGradient(369, 58, 439, 95);
            cap.addColorStop(0, '#d4c9a8');
            cap.addColorStop(.35, '#f3e9cd');
            cap.addColorStop(.72, '#bdb18f');
            cap.addColorStop(1, '#938b73');
            context.fillStyle = cap;
            context.beginPath();
            context.roundRect(374, 58, 60, 51, 8);
            context.fill();
            context.fillStyle = 'rgba(255,255,255,.32)';
            context.fillRect(382, 64, 3, 37);
            context.fillStyle = 'rgba(46,53,42,.12)';
            context.fillRect(374, 99, 60, 5);

            context.save();
            context.globalAlpha = .26;
            context.strokeStyle = '#f0fff3';
            context.lineWidth = 3;
            context.beginPath();
            context.moveTo(343, 245);
            context.bezierCurveTo(343, 224, 357, 211, 370, 201);
            context.lineTo(377, 174);
            context.stroke();
            context.restore();

            for (let i = 0; i < 13; i += 1) {
                const x = 343 + ((i * 37) % 118);
                const y = 222 + ((i * 53) % 150);
                context.fillStyle = `rgba(235,255,237,${.05 + (i % 3) * .025})`;
                context.beginPath();
                context.ellipse(x, y, 1.5 + (i % 3) * .6, 2 + (i % 2), -.2, 0, Math.PI * 2);
                context.fill();
            }
        };

        const drawPhotoScene = () => {
            if (!canvasContext || !canvas) return;
            const ctx = canvasContext;
            const width = canvas.width;
            const height = canvas.height;
            ctx.clearRect(0, 0, width, height);

            if (showingCutout) {
                const tile = 28;
                for (let y = 0; y < height; y += tile) {
                    for (let x = 0; x < width; x += tile) {
                        ctx.fillStyle = ((x / tile + y / tile) % 2 === 0) ? '#d8ddd8' : '#f0f2ee';
                        ctx.fillRect(x, y, tile, tile);
                    }
                }
                ctx.fillStyle = 'rgba(24,33,28,.6)';
                ctx.font = '600 12px ui-monospace, monospace';
                ctx.fillText('ISOLATED SUBJECT · ALPHA PREVIEW', 26, 34);
                drawBottle(ctx);
                ctx.save();
                ctx.strokeStyle = '#36d78c';
                ctx.lineWidth = 3;
                ctx.shadowColor = 'rgba(54,215,140,.72)';
                ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.moveTo(326, 397);
                ctx.lineTo(329, 254);
                ctx.quadraticCurveTo(329, 228, 348, 211);
                ctx.lineTo(365, 194); ctx.lineTo(369, 167); ctx.lineTo(369, 124);
                ctx.quadraticCurveTo(369, 108, 384, 108); ctx.lineTo(424, 108);
                ctx.quadraticCurveTo(439, 108, 439, 124); ctx.lineTo(439, 167);
                ctx.lineTo(443, 194); ctx.lineTo(460, 211);
                ctx.quadraticCurveTo(479, 228, 479, 254); ctx.lineTo(482, 397);
                ctx.quadraticCurveTo(480, 410, 467, 410); ctx.lineTo(341, 410);
                ctx.quadraticCurveTo(328, 410, 326, 397); ctx.closePath();
                ctx.stroke();
                ctx.restore();
                return;
            }

            const wall = ctx.createLinearGradient(0, 0, 0, 500);
            wall.addColorStop(0, '#d5d5c9');
            wall.addColorStop(.62, '#e8e4d8');
            wall.addColorStop(1, '#bdb9aa');
            ctx.fillStyle = wall;
            ctx.fillRect(0, 0, width, height);
            const light = ctx.createRadialGradient(180, 95, 10, 180, 95, 370);
            light.addColorStop(0, 'rgba(255,255,244,.8)');
            light.addColorStop(1, 'rgba(255,255,244,0)');
            ctx.fillStyle = light;
            ctx.fillRect(0, 0, width, 360);
            ctx.fillStyle = 'rgba(94,102,88,.08)';
            [[90,102,62],[132,194,34],[641,114,76],[687,214,49],[570,78,24]].forEach(([x,y,r])=>{
                ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
            });
            const tabletop = ctx.createLinearGradient(0, 350, 0, 500);
            tabletop.addColorStop(0, '#b8b4a6');
            tabletop.addColorStop(1, '#888b7c');
            ctx.fillStyle = tabletop;
            ctx.fillRect(0, 350, width, 150);
            ctx.strokeStyle = 'rgba(255,255,255,.18)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 354); ctx.lineTo(width, 354); ctx.stroke();

            const shadow = ctx.createRadialGradient(405, 414, 20, 405, 414, 160);
            shadow.addColorStop(0, 'rgba(24,28,22,.32)');
            shadow.addColorStop(1, 'rgba(24,28,22,0)');
            ctx.fillStyle = shadow;
            ctx.fillRect(235, 360, 345, 120);
            drawBottle(ctx);
            ctx.fillStyle = 'rgba(220,255,226,.18)';
            ctx.beginPath(); ctx.ellipse(398, 420, 72, 8, 0, 0, Math.PI*2); ctx.fill();

            ctx.save();
            ctx.fillStyle = 'rgba(32,209,128,.12)';
            ctx.strokeStyle = '#5be2a1';
            ctx.lineWidth = 2;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.moveTo(318, 399); ctx.lineTo(321, 251); ctx.lineTo(330, 224);
            ctx.lineTo(352, 205); ctx.lineTo(362, 169); ctx.lineTo(362, 120);
            ctx.lineTo(374, 101); ctx.lineTo(429, 101); ctx.lineTo(446, 119);
            ctx.lineTo(446, 168); ctx.lineTo(454, 198); ctx.lineTo(475, 219);
            ctx.lineTo(489, 250); ctx.lineTo(492, 397); ctx.lineTo(478, 414);
            ctx.lineTo(333, 414); ctx.closePath();
            ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
            const nodes = [[318,399],[321,251],[330,224],[352,205],[362,169],[362,120],[374,101],[429,101],[446,119],[446,168],[454,198],[475,219],[489,250],[492,397],[478,414],[333,414]];
            nodes.forEach(([x,y])=>{ctx.fillStyle='#f2fff6';ctx.strokeStyle='#28bd78';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();ctx.stroke();});
            ctx.restore();

            ctx.fillStyle = '#31453a';
            ctx.font = '600 12px ui-monospace, monospace';
            ctx.fillText('ORIGINAL PHOTO · POLYGON NODES', 26, 34);
        };

        if (canvasContext && canvas) drawPhotoScene();

        if (cutoutToggle) {
            cutoutToggle.addEventListener('click', () => {
                showingCutout = !showingCutout;
                cutoutToggle.setAttribute('aria-pressed', String(showingCutout));
                cutoutToggle.classList.toggle('is-active', showingCutout);
                cutoutToggle.textContent = showingCutout ? 'Show Original + Polygon Nodes' : 'Toggle Cutout Preview';
                if (cutoutStatus) cutoutStatus.textContent = showingCutout ? 'Isolated subject cutout preview on checkerboard.' : 'Original image with polygon nodes.';
                const ruler = vision.querySelector('.canvas-ruler');
                if (ruler) ruler.textContent = showingCutout ? 'TRANSPARENT BACKGROUND PREVIEW' : 'SAMPLE OBJECT · 800 × 500';
                drawPhotoScene();
            });
        }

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
