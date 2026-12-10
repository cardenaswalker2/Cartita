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

  if (envelopeVisual) {
    envelopeVisual.addEventListener('click', function () {
      showRevealedNote(true);
    });
    envelopeVisual.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showRevealedNote(true);
      }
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

  function drawBotanicalSprig(ctx, x, y, scale, rotationRad, flipX) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotationRad);
    ctx.scale(flipX ? -scale : scale, scale);

    // Tallo fino en tono salvia
    ctx.strokeStyle = 'rgba(118, 135, 119, 0.36)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(28, -42, 68, -74, 118, -108);
    ctx.stroke();

    // Hojas delicadas alternadas
    const leaves = [
      { cx: 24, cy: -24, rx: 14, ry: 6, angle: -0.95, fill: 'rgba(165, 179, 166, 0.22)' },
      { cx: 40, cy: -34, rx: 15, ry: 6.5, angle: -0.15, fill: 'rgba(214, 190, 146, 0.22)' },
      { cx: 56, cy: -58, rx: 16, ry: 6.5, angle: -1.05, fill: 'rgba(165, 179, 166, 0.24)' },
      { cx: 76, cy: -66, rx: 15, ry: 6, angle: -0.2, fill: 'rgba(165, 179, 166, 0.20)' },
      { cx: 92, cy: -88, rx: 13, ry: 5.5, angle: -1.0, fill: 'rgba(214, 190, 146, 0.24)' },
      { cx: 114, cy: -104, rx: 14, ry: 5.5, angle: -0.62, fill: 'rgba(165, 179, 166, 0.26)' }
    ];

    for (let i = 0; i < leaves.length; i++) {
      const leaf = leaves[i];
      ctx.save();
      ctx.translate(leaf.cx, leaf.cy);
      ctx.rotate(leaf.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.rx, leaf.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = leaf.fill;
      ctx.fill();
      ctx.strokeStyle = 'rgba(118, 135, 119, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawFourPointStar(ctx, cx, cy, outerR, innerR, strokeStyle, fillStyle, lineWidth) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    ctx.lineTo(cx + innerR, cy - innerR);
    ctx.lineTo(cx + outerR, cy);
    ctx.lineTo(cx + innerR, cy + innerR);
    ctx.lineTo(cx, cy + outerR);
    ctx.lineTo(cx - innerR, cy + innerR);
    ctx.lineTo(cx - outerR, cy);
    ctx.lineTo(cx - innerR, cy - innerR);
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth || 2;
      ctx.stroke();
    }
  }

  function downloadNoteAsImage() {
    if (!saveNoteBtn) return;

    const noteText = NOTES[assignedNoteIndex];
    if (!noteText) return;

    const width = 1080;
    const height = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Fondo editorial cálido con matices crema, champagne y salvia
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#F7F1E7');
    bgGrad.addColorStop(0.5, '#F2E9DA');
    bgGrad.addColorStop(1, '#E9DFCE');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const topGlow = ctx.createRadialGradient(180, 180, 20, 180, 180, 520);
    topGlow.addColorStop(0, 'rgba(214, 190, 146, 0.32)');
    topGlow.addColorStop(1, 'rgba(214, 190, 146, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, width, height);

    const bottomGlow = ctx.createRadialGradient(900, 1180, 20, 900, 1180, 520);
    bottomGlow.addColorStop(0, 'rgba(152, 166, 153, 0.28)');
    bottomGlow.addColorStop(1, 'rgba(152, 166, 153, 0)');
    ctx.fillStyle = bottomGlow;
    ctx.fillRect(0, 0, width, height);

    // 2. Tarjeta principal con sombra suave y lóbulos sutiles tipo nube
    ctx.save();
    ctx.shadowColor = 'rgba(76, 58, 36, 0.16)';
    ctx.shadowBlur = 54;
    ctx.shadowOffsetY = 24;
    drawRoundedRect(ctx, 88, 108, 904, 1134, 56);
    const cardGrad = ctx.createLinearGradient(0, 108, 0, 1242);
    cardGrad.addColorStop(0, '#FFFEFB');
    cardGrad.addColorStop(0.55, '#FCF8F0');
    cardGrad.addColorStop(1, '#F8F0E2');
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.restore();

    // Resplandor cálido interior detrás del mensaje
    const innerGlow = ctx.createRadialGradient(width / 2, 620, 40, width / 2, 620, 420);
    innerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    innerGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = innerGlow;
    ctx.fillRect(88, 108, 904, 1134);

    // Doble marco editorial champagne
    drawRoundedRect(ctx, 88, 108, 904, 1134, 56);
    ctx.strokeStyle = 'rgba(184, 149, 88, 0.34)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    drawRoundedRect(ctx, 116, 136, 848, 1078, 40);
    ctx.strokeStyle = 'rgba(184, 149, 88, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 3. Ramitas botánicas delicadas en esquinas opuestas y destellos dorados
    drawBotanicalSprig(ctx, 144, 286, 1.15, 0.18, false);
    drawBotanicalSprig(ctx, 936, 1068, 1.15, 0.18 + Math.PI, false);

    drawFourPointStar(ctx, 868, 224, 10, 2.5, 'rgba(184, 149, 88, 0.45)', 'rgba(214, 190, 146, 0.35)', 1.2);
    drawFourPointStar(ctx, 212, 1110, 9, 2.2, 'rgba(184, 149, 88, 0.40)', 'rgba(214, 190, 146, 0.30)', 1.2);

    // 4. Encabezado editorial
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#8E8479';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('U N   P E Q U E Ñ O   D E T A L L E ,   U N   G R A N   M E N S A J E', width / 2, 218);

    // Estrella central con líneas laterales finas
    ctx.strokeStyle = 'rgba(184, 149, 88, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 120, 294);
    ctx.lineTo(width / 2 - 36, 294);
    ctx.moveTo(width / 2 + 36, 294);
    ctx.lineTo(width / 2 + 120, 294);
    ctx.stroke();

    drawFourPointStar(ctx, width / 2, 294, 22, 5.5, '#B89558', 'rgba(214, 190, 146, 0.25)', 2.2);

    ctx.fillStyle = '#768777';
    ctx.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Para ti, hoy', width / 2, 366);

    // 5. Mensaje principal centrado con excelente jerarquía
    const fontSize = noteText.length > 62 ? 56 : 64;
    const lineHeight = Math.round(fontSize * 1.42);
    ctx.font = `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillStyle = '#2F2A26';

    const lines = wrapCanvasText(ctx, noteText, 700);
    const totalTextHeight = lines.length * lineHeight;
    let textY = 640 - totalTextHeight / 2 + lineHeight / 2;

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], width / 2, textY);
      textY += lineHeight;
    }

    // 6. Ornamento inferior continuo con rombo central y firma L.C.
    const flourishY = Math.max(858, textY + 42);
    ctx.strokeStyle = 'rgba(184, 149, 88, 0.48)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 110, flourishY);
    ctx.lineTo(width / 2 - 18, flourishY);
    ctx.moveTo(width / 2 + 18, flourishY);
    ctx.lineTo(width / 2 + 110, flourishY);
    ctx.stroke();

    drawFourPointStar(ctx, width / 2, flourishY, 8, 2.2, '#B89558', '#D6BE92', 1.4);

    ctx.fillStyle = '#8F6F3B';
    ctx.font = '400 84px "Sacramento", "Cormorant Garamond", cursive';
    ctx.fillText('L.C.', width / 2, flourishY + 86);

    // 7. Pie de tarjeta
    ctx.fillStyle = '#7B7269';
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Guarda estas palabras contigo  ·  10 de diciembre de 2026', width / 2, 1142);

    // 8. Descarga síncrona dentro del clic (compatible con iOS y Android)
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'mi-notita-10-diciembre.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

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
