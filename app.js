(() => {
  const TOTAL_FRAMES = 240;
  const canvas = document.getElementById('animation-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const loaderBar = document.getElementById('loader-bar');

  const images = new Array(TOTAL_FRAMES);
  let loadedCount = 0;
  let targetProgress = 0;
  let currentProgress = 0;
  let lastDrawnFrame = -1;

  function getFrameSrc(index) {
    const frameNum = String(index + 1).padStart(3, '0');
    return `./ezgif-frame-${frameNum}.jpg`;
  }

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    if (lastDrawnFrame >= 0) {
      renderFrame(lastDrawnFrame);
    }
  }

  function renderFrame(index) {
    let img = images[index];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const prev = images[index - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = images[index + offset];
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = cw / ch;

    let drawW, drawH, drawX, drawY;
    if (canvasAspect > imgAspect) {
      drawW = cw;
      drawH = cw / imgAspect;
      drawX = 0;
      drawY = (ch - drawH) / 2;
    } else {
      drawH = ch;
      drawW = ch * imgAspect;
      drawX = (cw - drawW) / 2;
      drawY = 0;
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    lastDrawnFrame = index;
  }

  function updateScroll() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) {
      targetProgress = 0;
    } else {
      targetProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    }
  }

  function animLoop() {
    const diff = targetProgress - currentProgress;
    if (Math.abs(diff) < 0.0001) {
      currentProgress = targetProgress;
    } else {
      currentProgress += diff * 0.085;
    }

    const frameIndex = Math.min(
      TOTAL_FRAMES - 1,
      Math.max(0, Math.round(currentProgress * (TOTAL_FRAMES - 1)))
    );

    if (frameIndex !== lastDrawnFrame) {
      renderFrame(frameIndex);
    }

    requestAnimationFrame(animLoop);
  }

  function setupInteractions() {
    const contactModal = document.getElementById('contact-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const btnGetInTouch = document.getElementById('btn-get-in-touch');
    const navContact = document.getElementById('nav-contact');
    const btnExplore = document.getElementById('btn-explore-work');
    const navPortfolio = document.getElementById('nav-portfolio');

    function openModal() {
      if (contactModal) contactModal.classList.add('open');
    }

    function closeModal() {
      if (contactModal) contactModal.classList.remove('open');
    }

    if (btnGetInTouch) btnGetInTouch.addEventListener('click', openModal);
    if (navContact) navContact.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    if (contactModal) {
      contactModal.addEventListener('click', (e) => {
        if (e.target === contactModal) closeModal();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && contactModal && contactModal.classList.contains('open')) {
        closeModal();
      }
    });

    // Smooth scroll for explore button
    function scrollToVisuals(e) {
      if (e) e.preventDefault();
      const targetY = window.innerHeight * 1.5;
      window.scrollTo({
        top: targetY,
        behavior: 'smooth'
      });
    }

    if (btnExplore) btnExplore.addEventListener('click', scrollToVisuals);
    if (navPortfolio) navPortfolio.addEventListener('click', scrollToVisuals);
  }

  function init() {
    resizeCanvas();
    setupInteractions();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('scroll', updateScroll, { passive: true });

    // Load first frame immediately
    const firstImg = new Image();
    firstImg.src = getFrameSrc(0);
    firstImg.onload = () => {
      images[0] = firstImg;
      loadedCount++;
      renderFrame(0);
      preloadRemaining();
    };
    firstImg.onerror = () => {
      preloadRemaining();
    };

    requestAnimationFrame(animLoop);
  }

  function preloadRemaining() {
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFrameSrc(i);
      img.onload = () => {
        images[i] = img;
        loadedCount++;
        const percent = (loadedCount / TOTAL_FRAMES) * 100;
        if (loaderBar) {
          loaderBar.style.width = percent + '%';
        }
        if (loadedCount >= TOTAL_FRAMES) {
          setTimeout(() => {
            if (loaderBar) loaderBar.classList.add('hidden');
          }, 300);
        }
      };
      img.onerror = () => {
        loadedCount++;
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
