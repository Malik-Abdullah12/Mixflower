/* ─── Rose Animation Orchestrator ──────────────────────────────── */

(function () {
  'use strict';

  /* ── DOM refs ─────────────────────────────────────────────────── */
  const introScreen   = document.getElementById('intro-screen');
  const openBtn       = document.getElementById('open-btn');
  const roseStage     = document.getElementById('rose-stage');
  const roseSvg       = document.getElementById('rose-svg');
  const stemPath      = document.getElementById('stem-path');
  const leafLeft      = document.getElementById('leaf-left');
  const leafRight     = document.getElementById('leaf-right');
  const roseBloom     = document.getElementById('rose-bloom');
  const glowRing      = document.getElementById('glow-ring');
  const particlesCont = document.getElementById('particles-container');
  const finalMessage  = document.getElementById('final-message');

  /* ── Timing map (ms) ──────────────────────────────────────────── */
  const T = {
    btnFade:      500,
    stageReveal:  100,
    stemDelay:    150,
    stemDuration: 1000,
    leafDelay:    600,
    leafDuration: 450,
    bloomDelay:   1100,
    bloomDuration:800,
    glowDelay:    1950,
    particleDelay:1800,
    messageDelay: 2000,
  };

  /* ── Helpers ──────────────────────────────────────────────────── */
  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function setStyle(el, props) {
    Object.assign(el.style, props);
  }

  /* ── Step 0: Button click ─────────────────────────────────────── */
  openBtn.addEventListener('click', startSequence);
  openBtn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') startSequence();
  });

  async function startSequence() {
    openBtn.removeEventListener('click', startSequence);

    /* STEP 1 — Fade out button / intro screen */
    introScreen.classList.add('fade-out');
    await wait(T.btnFade);
    introScreen.classList.add('hidden');

    /* Reveal rose stage (invisible until stem grows) */
    roseStage.classList.remove('hidden');

    /* STEP 2 — Stem growth */
    await wait(T.stageReveal + T.stemDelay);
    growStem();

    /* Leaves */
    await wait(T.leafDelay);
    growLeaves();

    /* STEP 3 — Rose bloom */
    await wait(T.bloomDelay);
    bloomRose();

    /* STEP 4 — Glow + particles */
    await wait(T.glowDelay);
    activateGlow();
    spawnParticles();

    /* Final message */
    await wait(T.messageDelay);
    showMessage();
  }

  /* ── Step 2: Stem ─────────────────────────────────────────────── */
  function growStem() {
    setStyle(stemPath, {
      animation: `stem-grow ${T.stemDuration}ms cubic-bezier(0.4, 0, 0.25, 1) forwards`,
    });
  }

  /* ── Step 2b: Leaves ──────────────────────────────────────────── */
  function growLeaves() {
    [leafLeft, leafRight].forEach((leaf, i) => {
      const delay = i * 220;
      setStyle(leaf, {
        animation: `leaf-appear ${T.leafDuration}ms ${delay}ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
      });
    });
  }

  /* ── Step 3: Bloom ────────────────────────────────────────────── */
  function bloomRose() {
    /* Outer petals unfurl first */
    const outer = document.getElementById('petals-outer');
    const mid   = document.getElementById('petals-mid');
    const inner = document.getElementById('petals-inner');

    setStyle(roseBloom, {
      animation: `bloom-in ${T.bloomDuration}ms cubic-bezier(0.34, 1.3, 0.64, 1) forwards`,
    });

    /* Stagger petal layers for depth */
    setStyle(outer, {
      transition: `opacity 0.9s ease`,
    });
    setStyle(mid, {
      transition: `opacity 0.9s 0.2s ease`,
    });
    setStyle(inner, {
      transition: `opacity 0.9s 0.4s ease`,
    });
  }

  /* ── Step 4: Glow ─────────────────────────────────────────────── */
  function activateGlow() {
    /* SVG drop-shadow on the whole rose */
    roseSvg.classList.add('glowing');

    /* Animate the inner glow ring */
    setStyle(glowRing, {
      animation: `glow-ring-pulse 2.4s ease-in-out infinite`,
    });

    /* Subtle radial ambient light behind bloom */
    const ambient = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    ambient.setAttribute('cx', '100');
    ambient.setAttribute('cy', '140');
    ambient.setAttribute('r', '56');
    ambient.setAttribute('fill', 'none');
    ambient.setAttribute('stroke', 'rgba(150,20,20,0.18)');
    ambient.setAttribute('stroke-width', '28');
    ambient.setAttribute('filter', 'url(#glow-filter)');
    setStyle(ambient, {
      animation: `glow-ring-pulse 3.5s 0.5s ease-in-out infinite`,
      opacity: '0',
    });
    roseBloom.appendChild(ambient);
    requestAnimationFrame(() => {
      setStyle(ambient, { opacity: '1', transition: 'opacity 2s ease' });
    });
  }

  /* ── Particles ────────────────────────────────────────────────── */
  function spawnParticles() {
    const count = 18;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.classList.add('particle');

      const size   = 2 + Math.random() * 4;
      const left   = 20 + Math.random() * 60; // % — centred cluster
      const delay  = Math.random() * 4;
      const dur    = 5 + Math.random() * 7;
      const startY = 40 + Math.random() * 30; // % from top — rises upward

      setStyle(p, {
        width:           `${size}px`,
        height:          `${size}px`,
        left:            `${left}%`,
        top:             `${startY}%`,
        animationDelay:  `${delay}s`,
        animationDuration:`${dur}s`,
        opacity:         '0',
      });

      particlesCont.appendChild(p);
    }
  }

  /* ── Final message ────────────────────────────────────────────── */
  function showMessage() {
    finalMessage.classList.remove('hidden');
    /* Force reflow for transition to trigger */
    void finalMessage.offsetHeight;
    finalMessage.classList.add('visible');
  }

})();
