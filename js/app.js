/**
 * Un pequeño detalle, un gran mensaje — 10 de diciembre de 2026
 * Lógica principal: bienvenida, música ambiental, lectura progresiva y notita sorpresa.
 */

(function () {
  'use strict';

  /* ========================================================================
     1. BANCO DE NOTITAS (14 frases)
     ======================================================================== */
  const NOTES = [
    '«Estás haciendo lo mejor que puedes, y eso ya es suficiente».',
    '«Ojalá sanes de las cosas de las que nunca hablas».',
    '«Está bien empezar de nuevo».',
    '«Sí, sí vas a poder. Deja de pensar que no».',
    '«Tus oraciones sí importan. Dios te está escuchando».',
    '«Alguien desde el cielo está muy orgulloso de ti».',
    '«No te rindas. Hay más personas que creen en ti».',
    '«Disfruta el presente y enfócate en realmente estar».',
    '«Estoy escuchando tus oraciones. Att: Dios».',
    '«No olvides que siempre estoy contigo. Att: Dios».',
    '«No te daré cargas que no puedas soportar. Att: Dios».',
    '«Un día vas a mirar atrás y vas a entender por qué valió la pena».',
    '«Alguien está orgulloso de ti, aunque todavía no lo sepas».',
    '«No todo lo que hoy pesa va a quedarse para siempre».'
  ];

  const STORAGE_KEYS = {
    noteIndex: 'detalle_2026_note_index',
    noteOpened: 'detalle_2026_note_opened'
  };

  /* ========================================================================
     2. REFERENCIAS DEL DOM
     ======================================================================== */
  const body = document.body;
  const welcomeScreen = document.getElementById('welcomeScreen');
  const enterBtn = document.getElementById('enterBtn');
  const experience = document.getElementById('experience');

  const bgMusic = document.getElementById('bgMusic');
  const musicControl = document.getElementById('musicControl');
  const musicLabel = document.getElementById('musicLabel');

  const readingProgressBar = document.getElementById('readingProgressBar');
  const ambientMotes = document.getElementById('ambientMotes');

  const noteClosed = document.getElementById('noteClosed');
  const envelopeVisual = document.getElementById('envelopeVisual');
  const openNoteBtn = document.getElementById('openNoteBtn');
  const noteSparkles = document.getElementById('noteSparkles');
  const noteRevealed = document.getElementById('noteRevealed');
  const noteMessage = document.getElementById('noteMessage');
  const saveNoteBtn = document.getElementById('saveNoteBtn');
  const saveNoteLabel = document.getElementById('saveNoteLabel');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     3. UTILIDADES DE ALMACENAMIENTO Y ALEATORIEDAD
     ======================================================================== */
  function safeStorageGet(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.sessionStorage.setItem(key, String(value));
    } catch (_) {
      // Silencioso en navegadores con almacenamiento restringido
    }
  }

  function getSecureRandomIndex(max) {
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const array = new Uint32Array(1);
      window.crypto.getRandomValues(array);
      return array[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function getAssignedNoteIndex() {
    const saved = safeStorageGet(STORAGE_KEYS.noteIndex);
    if (saved !== null) {
      const parsed = Number.parseInt(saved, 10);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed < NOTES.length) {
        return parsed;
      }
    }

    const randomIndex = getSecureRandomIndex(NOTES.length);
    safeStorageSet(STORAGE_KEYS.noteIndex, randomIndex);
    return randomIndex;
  }

  /* ========================================================================
     4. PARTÍCULAS AMBIENTALES DISCRETAS
     ======================================================================== */
  function initAmbientMotes() {
    if (!ambientMotes || prefersReducedMotion) return;

    const count = 14;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const mote = document.createElement('span');
      mote.className = 'mote';

      const size = 4 + Math.random() * 6;
      const left = Math.random() * 100;
      const top = Math.random() * 100;
      const duration = 12 + Math.random() * 12;
      const delay = -(Math.random() * 16);
      const driftX = (Math.random() - 0.5) * 36;
      const driftY = -(25 + Math.random() * 45);
      const maxOpacity = (0.2 + Math.random() * 0.3).toFixed(2);

      mote.style.width = `${size.toFixed(1)}px`;
      mote.style.height = `${size.toFixed(1)}px`;
      mote.style.left = `${left.toFixed(2)}%`;
      mote.style.top = `${top.toFixed(2)}%`;
      mote.style.setProperty('--duration', `${duration.toFixed(1)}s`);
      mote.style.setProperty('--delay', `${delay.toFixed(1)}s`);
      mote.style.setProperty('--drift-x', `${driftX.toFixed(1)}px`);
      mote.style.setProperty('--drift-y', `${driftY.toFixed(1)}px`);
      mote.style.setProperty('--max-opacity', maxOpacity);

      fragment.appendChild(mote);
    }

    ambientMotes.appendChild(fragment);
  }

  /* ========================================================================
     5. MÚSICA DE FONDO Y CONTROL FLOTANTE
     ======================================================================== */
  let audioAvailable = true;

  function setMusicUIState(state) {
    if (!musicControl) return;

    musicControl.classList.remove('is-playing', 'is-paused', 'is-unavailable');

    if (state === 'playing') {
      musicControl.hidden = false;
      musicControl.classList.add('is-playing');
      musicControl.setAttribute('aria-pressed', 'true');
      musicControl.setAttribute('aria-label', 'Pausar música ambiental');
      if (musicLabel) musicLabel.textContent = 'Pausar';
    } else if (state === 'paused') {
      musicControl.hidden = false;
      musicControl.classList.add('is-paused');
      musicControl.setAttribute('aria-pressed', 'false');
      musicControl.setAttribute('aria-label', 'Reanudar música ambiental');
      if (musicLabel) musicLabel.textContent = 'Música';
    } else {
      // Si el archivo de audio no está disponible, ocultamos el control para mantener la experiencia limpia
      musicControl.hidden = true;
      musicControl.classList.add('is-unavailable');
    }
  }

  function startBackgroundMusic() {
    if (!bgMusic || !audioAvailable) return;

    bgMusic.volume = 0.42;

    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(function () {
          setMusicUIState('playing');
        })
        .catch(function () {
          // Si falla por política del navegador pero el audio existe, dejamos el botón en pausa
          if (bgMusic.error) {
            audioAvailable = false;
            setMusicUIState('unavailable');
          } else {
            setMusicUIState('paused');
          }
        });
    } else {
      setMusicUIState('playing');
    }
  }

  function toggleBackgroundMusic() {
    if (!bgMusic || !audioAvailable) return;

    if (bgMusic.paused) {
      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise
          .then(function () {
            setMusicUIState('playing');
          })
          .catch(function () {
            audioAvailable = false;
            setMusicUIState('unavailable');
          });
      }
    } else {
      bgMusic.pause();
      setMusicUIState('paused');
    }
  }

  if (bgMusic) {
    const audioSource = bgMusic.querySelector('source');
    const handleAudioError = function () {
      audioAvailable = false;
      setMusicUIState('unavailable');
    };

    bgMusic.addEventListener('error', handleAudioError);
    if (audioSource) {
      audioSource.addEventListener('error', handleAudioError);
    }
  }

  if (musicControl) {
    musicControl.addEventListener('click', toggleBackgroundMusic);
  }

  /* ========================================================================
     6. ENTRADA A LA EXPERIENCIA (PANTALLA 1 -> CARTA)
     ======================================================================== */
  function enterExperience() {
    if (!welcomeScreen || !experience) return;

    // Iniciar música dentro del gesto del usuario (compatible con móviles)
    startBackgroundMusic();

    // Revelar contenido principal
    experience.hidden = false;
    body.classList.remove('is-locked');

    // Transición suave de salida de bienvenida y entrada de carta
    welcomeScreen.classList.add('is-leaving');

    window.requestAnimationFrame(function () {
      experience.classList.add('is-visible');
      initScrollReveal();
      updateReadingProgress();
    });

    const cleanupDelay = prefersReducedMotion ? 0 : 860;
    window.setTimeout(function () {
      welcomeScreen.hidden = true;
    }, cleanupDelay);
  }

  if (enterBtn) {
    enterBtn.addEventListener('click', enterExperience);
  }

  /* ========================================================================
     7. REVELADO PROGRESIVO Y BARRA DE PROGRESO
     ======================================================================== */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal-item');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px'
      }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  function updateReadingProgress() {
    if (!readingProgressBar || body.classList.contains('is-locked')) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;

    if (docHeight <= 0) {
      readingProgressBar.style.width = '0%';
      return;
    }

    const percent = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
    readingProgressBar.style.width = `${percent.toFixed(1)}%`;
  }

  window.addEventListener('scroll', updateReadingProgress, { passive: true });
  window.addEventListener('resize', updateReadingProgress, { passive: true });

  /* ========================================================================
     8. INTERACCIÓN PRINCIPAL: ABRIR LA NOTITA SORPRESA
     ======================================================================== */
  const assignedNoteIndex = getAssignedNoteIndex();
  let isOpeningNote = false;

  function spawnSparkles() {
    if (!noteSparkles || prefersReducedMotion) return;

    noteSparkles.innerHTML = '';
    const sparkleCount = 16;

    for (let i = 0; i < sparkleCount; i++) {
      const sparkle = document.createElement('span');
      sparkle.className = 'sparkle';

      const angle = (Math.PI * 2 * i) / sparkleCount + (Math.random() - 0.5) * 0.35;
      const distance = 65 + Math.random() * 85;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      sparkle.style.setProperty('--tx', `${tx.toFixed(1)}px`);
      sparkle.style.setProperty('--ty', `${ty.toFixed(1)}px`);
      sparkle.style.animationDelay = `${(Math.random() * 140).toFixed(0)}ms`;

      noteSparkles.appendChild(sparkle);
    }
  }

  function showRevealedNote(animate) {
    if (!noteClosed || !noteRevealed || !noteMessage) return;

    noteMessage.textContent = NOTES[assignedNoteIndex];
    safeStorageSet(STORAGE_KEYS.noteOpened, 'true');

    if (!animate || prefersReducedMotion) {
      noteClosed.hidden = true;
      noteRevealed.hidden = false;
      return;
    }

    if (isOpeningNote) return;
    isOpeningNote = true;

    const envelope = envelopeVisual ? envelopeVisual.querySelector('.envelope') : null;
    if (envelope) {
      envelope.classList.add('is-opening');
    }

    spawnSparkles();

    window.setTimeout(function () {
      noteClosed.classList.add('is-fading');
    }, 480);

    window.setTimeout(function () {
      noteClosed.hidden = true;
      noteRevealed.hidden = false;
      updateReadingProgress();
    }, 880);
  }

  if (openNoteBtn) {
    openNoteBtn.addEventListener('click', function () {
      showRevealedNote(true);
    });
  }

  // Si la persona ya abrió su notita durante esta visita, conservarla revelada
  if (safeStorageGet(STORAGE_KEYS.noteOpened) === 'true') {
    showRevealedNote(false);
  }

  /* ========================================================================
     9. GUARDAR NOTITA COMO IMAGEN BONITA (1080x1350)
     ======================================================================== */
  function drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const testLine = currentLine ? currentLine + ' ' + words[i] : words[i];
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    return lines;
  }

  async function downloadNoteAsImage() {
    if (!saveNoteBtn) return;

    const noteText = NOTES[assignedNoteIndex];
    if (!noteText) return;

    if (saveNoteLabel) saveNoteLabel.textContent = 'Preparando imagen...';

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    } catch (_) {
      // Continuar con fuentes disponibles
    }

    const width = 1080;
    const height = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fondo marfil cálido con gradiente suave
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#FAF7F2');
    bgGrad.addColorStop(0.55, '#F5EFE5');
    bgGrad.addColorStop(1, '#EFE5D6');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Resplandores discretos champagne y salvia
    const topGlow = ctx.createRadialGradient(220, 200, 10, 220, 200, 420);
    topGlow.addColorStop(0, 'rgba(214, 190, 146, 0.22)');
    topGlow.addColorStop(1, 'rgba(214, 190, 146, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, width, height);

    const bottomGlow = ctx.createRadialGradient(860, 1120, 10, 860, 1120, 440);
    bottomGlow.addColorStop(0, 'rgba(165, 179, 166, 0.18)');
    bottomGlow.addColorStop(1, 'rgba(165, 179, 166, 0)');
    ctx.fillStyle = bottomGlow;
    ctx.fillRect(0, 0, width, height);

    // Tarjeta principal de papel con sombra suave
    ctx.save();
    ctx.shadowColor = 'rgba(82, 65, 42, 0.14)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 20;
    drawRoundedRect(ctx, 96, 120, 888, 1110, 48);
    const cardGrad = ctx.createLinearGradient(0, 120, 0, 1230);
    cardGrad.addColorStop(0, '#FFFEFB');
    cardGrad.addColorStop(1, '#FAF4E9');
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.restore();

    // Borde exterior sutil y doble línea interior champagne
    drawRoundedRect(ctx, 96, 120, 888, 1110, 48);
    ctx.strokeStyle = 'rgba(184, 149, 88, 0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawRoundedRect(ctx, 124, 148, 832, 1054, 34);
    ctx.strokeStyle = 'rgba(184, 149, 88, 0.20)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Estrella champagne superior
    const starX = width / 2;
    const starY = 278;
    const starOuter = 24;
    const starInner = 6;
    ctx.beginPath();
    ctx.moveTo(starX, starY - starOuter);
    ctx.lineTo(starX + starInner, starY - starInner);
    ctx.lineTo(starX + starOuter, starY);
    ctx.lineTo(starX + starInner, starY + starInner);
    ctx.lineTo(starX, starY + starOuter);
    ctx.lineTo(starX - starInner, starY + starInner);
    ctx.lineTo(starX - starOuter, starY);
    ctx.lineTo(starX - starInner, starY - starInner);
    ctx.closePath();
    ctx.strokeStyle = '#B89558';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Etiqueta superior "PARA TI, HOY"
    ctx.fillStyle = '#768777';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const eyebrow = 'P A R A   T I ,   H O Y';
    ctx.fillText(eyebrow, width / 2, 348);

    // Texto principal de la notita centrado
    const fontSize = noteText.length > 62 ? 54 : 60;
    const lineHeight = Math.round(fontSize * 1.44);
    ctx.font = `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillStyle = '#2F2A26';

    const lines = wrapCanvasText(ctx, noteText, 710);
    const totalTextHeight = lines.length * lineHeight;
    let textY = 635 - totalTextHeight / 2 + lineHeight / 2;

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], width / 2, textY);
      textY += lineHeight;
    }

    // Ornamento dorado inferior
    const flourishY = Math.max(845, textY + 34);
    ctx.strokeStyle = '#D6BE92';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 58, flourishY);
    ctx.lineTo(width / 2 - 12, flourishY);
    ctx.moveTo(width / 2 + 12, flourishY);
    ctx.lineTo(width / 2 + 58, flourishY);
    ctx.stroke();

    // Firma L.C.
    ctx.fillStyle = '#8F6F3B';
    ctx.font = '400 78px "Sacramento", "Cormorant Garamond", cursive';
    ctx.fillText('L.C.', width / 2, flourishY + 84);

    // Pie de tarjeta con fecha
    ctx.fillStyle = '#7B7269';
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Un pequeño detalle, un gran mensaje  ·  10 de diciembre de 2026', width / 2, 1132);

    // Descargar PNG
    const triggerDownload = function (href) {
      const link = document.createElement('a');
      link.href = href;
      link.download = 'mi-notita-10-diciembre.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        triggerDownload(url);
        window.setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 4000);
      }, 'image/png');
    } else {
      triggerDownload(canvas.toDataURL('image/png'));
    }

    saveNoteBtn.classList.add('is-saved');
    if (saveNoteLabel) saveNoteLabel.textContent = '¡Notita guardada!';
    window.setTimeout(function () {
      saveNoteBtn.classList.remove('is-saved');
      if (saveNoteLabel) saveNoteLabel.textContent = 'Guardar mi notita';
    }, 2400);
  }

  if (saveNoteBtn) {
    saveNoteBtn.addEventListener('click', downloadNoteAsImage);
  }

  /* ========================================================================
     10. INICIALIZACIÓN
     ======================================================================== */
  initAmbientMotes();
})();
