(function () {
  'use strict';

  const CORRECT_CODE = '140924';
  const TOTAL_SLIDES = 9;

  let currentSlide = 1;
  let isUnlocked = false;

  const stage = document.getElementById('book-stage');
  const slides = document.querySelectorAll('[data-slide]');
  const dots = document.querySelectorAll('[data-jump]');
  const counterEl = document.getElementById('progress-counter');

  const dockBack = document.getElementById('dock-back');
  const dockNext = document.getElementById('dock-next');
  const dockNextLabel = document.getElementById('dock-next-label');
  const dockNextIcon = document.getElementById('dock-next-icon');

  const modalWrong = document.getElementById('modal-wrong');
  const modalSuccess = document.getElementById('modal-success');
  const btnModalBack = document.getElementById('btn-modal-back');
  const btnModalNext = document.getElementById('btn-modal-next');

  const modalLightbox = document.getElementById('modal-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const btnLightboxClose = document.getElementById('btn-lightbox-close');
  const btnLightboxPrev = document.getElementById('btn-lightbox-prev');
  const btnLightboxNext = document.getElementById('btn-lightbox-next');

  const PHOTOBOOTH_GALLERY = [
    { src: 'assets/gallery/photo-1.jpeg', caption: 'Kenangan Kita #1 / 8 ❤️' },
    { src: 'assets/gallery/photo-2.jpeg', caption: 'Kenangan Kita #2 / 8 ❤️' },
    { src: 'assets/gallery/photo-3.jpeg', caption: 'Kenangan Kita #3 / 8 ❤️' },
    { src: 'assets/gallery/photo-4.jpeg', caption: 'Kenangan Kita #4 / 8 ❤️' },
    { src: 'assets/gallery/photo-5.jpeg', caption: 'Kenangan Kita #5 / 8 ❤️' },
    { src: 'assets/gallery/photo-6.jpeg', caption: 'Kenangan Kita #6 / 8 ❤️' },
    { src: 'assets/gallery/photo-7.jpeg', caption: 'Kenangan Kita #7 / 8 ❤️' },
    { src: 'assets/gallery/photo-8.jpeg', caption: 'Kenangan Kita #8 / 8 ❤️' },
  ];
  let activeGalleryIdx = -1;

  const btnMakeWish = document.getElementById('btn-make-wish');
  const cakeImg = document.getElementById('cake-img');
  const wishHint = document.getElementById('wish-hint');
  const mapDistanceChip = document.getElementById('map-distance-chip');

  /* ==================== SLIDE NAVIGATION ==================== */
  function showSlide(target) {
    const num = Number(target);
    if (Number.isNaN(num) || num < 1 || num > TOTAL_SLIDES) return;

    if (num >= 3 && !isUnlocked) {
      showSlide(2);
      return;
    }

    currentSlide = num;

    slides.forEach((section) => {
      const match = Number(section.getAttribute('data-slide')) === num;
      if (match) {
        section.removeAttribute('hidden');
        section.style.animation = 'none';
        void section.offsetWidth;
        section.style.animation = '';
      } else {
        section.setAttribute('hidden', '');
      }
    });

    dots.forEach((dot) => {
      const dotNum = Number(dot.getAttribute('data-jump'));
      dot.classList.toggle('is-active', dotNum === num);
      dot.classList.toggle('is-locked', dotNum >= 3 && !isUnlocked);
      dot.setAttribute('aria-current', dotNum === num ? 'page' : 'false');
    });

    if (counterEl) {
      counterEl.textContent = `${num}/${TOTAL_SLIDES}`;
    }

    // Update unified bottom dock controls cleanly
    dockBack.disabled = num === 1;

    if (num === 2 && !isUnlocked) {
      dockNext.classList.add('is-hidden-step');
      dockNext.disabled = true;
    } else {
      dockNext.classList.remove('is-hidden-step');
      dockNext.disabled = false;
    }

    if (num === TOTAL_SLIDES) {
      dockNextLabel.textContent = 'Ulangi';
      dockNextIcon.textContent = 'replay';
    } else {
      dockNextLabel.textContent = 'Next';
      dockNextIcon.textContent = 'chevron_right';
    }

    if (num === 5) {
      // Immediately start the airplane flying forward from Padang -> Jambi upon entering Slide 5
      requestAnimationFrame(() => {
        const flightSvg = document.getElementById('flight-svg');
        const planeMotion = document.getElementById('plane-motion');
        if (flightSvg && typeof flightSvg.setCurrentTime === 'function') {
          flightSvg.setCurrentTime(0);
        }
        if (planeMotion && typeof planeMotion.beginElement === 'function') {
          planeMotion.beginElement();
        }
      });
    }

    if (num !== 8) {
      const memVid = document.getElementById('memory-video');
      const vidCard = document.getElementById('video-player-card');
      if (memVid && !memVid.paused) {
        memVid.pause();
        if (vidCard) vidCard.classList.remove('is-playing');
      }
    }

    if (num === 9) {
      setTimeout(() => launchConfetti(50), 260);
    }
  }

  dockBack.addEventListener('click', () => {
    if (currentSlide > 1) showSlide(currentSlide - 1);
  });

  dockNext.addEventListener('click', () => {
    if (currentSlide === TOTAL_SLIDES) {
      showSlide(1);
    } else {
      showSlide(currentSlide + 1);
    }
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const jump = Number(dot.getAttribute('data-jump'));
      if (jump >= 3 && !isUnlocked) {
        showSlide(2);
        const grid = document.querySelector('.passcode-grid');
        if (grid) {
          grid.classList.remove('shake');
          void grid.offsetWidth;
          grid.classList.add('shake');
        }
        return;
      }
      showSlide(jump);
    });
  });

  /* ==================== PASSCODE LOGIC ==================== */
  document.querySelectorAll('.passcode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-code');
      if (code === CORRECT_CODE) {
        isUnlocked = true;
        launchConfetti(85);
        modalSuccess.showModal();
      } else {
        btn.classList.remove('shake');
        void btn.offsetWidth;
        btn.classList.add('shake');
        modalWrong.showModal();
      }
    });
  });

  btnModalBack.addEventListener('click', () => modalWrong.close());

  btnModalNext.addEventListener('click', () => {
    modalSuccess.close();
    showSlide(3);
  });

  /* ==================== PHOTO LIGHTBOX (Polaroid, Photobooth & Individual 8 Photos) ==================== */
  function openGalleryPhoto(idx) {
    activeGalleryIdx = (idx + PHOTOBOOTH_GALLERY.length) % PHOTOBOOTH_GALLERY.length;
    const item = PHOTOBOOTH_GALLERY[activeGalleryIdx];
    lightboxImg.src = item.src;
    lightboxCaption.textContent = item.caption;
    if (btnLightboxPrev) btnLightboxPrev.hidden = false;
    if (btnLightboxNext) btnLightboxNext.hidden = false;
    if (!modalLightbox.open) modalLightbox.showModal();
  }

  document.querySelectorAll('[data-gallery-idx]').forEach((hotspot) => {
    hotspot.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(hotspot.getAttribute('data-gallery-idx'));
      openGalleryPhoto(idx);
    });
  });

  if (btnLightboxPrev) {
    btnLightboxPrev.addEventListener('click', () => {
      if (activeGalleryIdx >= 0) openGalleryPhoto(activeGalleryIdx - 1);
    });
  }

  if (btnLightboxNext) {
    btnLightboxNext.addEventListener('click', () => {
      if (activeGalleryIdx >= 0) openGalleryPhoto(activeGalleryIdx + 1);
    });
  }

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      activeGalleryIdx = -1;
      lightboxImg.src = trigger.getAttribute('data-lightbox');
      lightboxCaption.textContent = trigger.getAttribute('data-caption') || '';
      if (btnLightboxPrev) btnLightboxPrev.hidden = true;
      if (btnLightboxNext) btnLightboxNext.hidden = true;
      modalLightbox.showModal();
    });
  });

  btnLightboxClose.addEventListener('click', () => modalLightbox.close());

  /* ==================== 3D TACTILE FOLLOW & PRESS-WHILE-FLOATING FOR PHOTO PAPERS ==================== */
  document.querySelectorAll('.tactile-press').forEach((el) => {
    let isDown = false;

    function applyTilt(clientX, clientY, pressed) {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
      // Corner under cursor/finger tilts inward (-Z) smoothly following movement
      const maxTilt = pressed ? 18 : 14;
      const rotY = (nx * maxTilt).toFixed(2);
      const rotX = (-ny * maxTilt).toFixed(2);
      const scale = pressed ? 0.965 : 1.015;
      el.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;
    }

    function releaseTilt() {
      isDown = false;
      el.classList.remove('is-pressing');
      el.style.transform = '';
    }

    // Immediate follow on mouse hover / pointer glide (no press required)
    el.addEventListener('pointerenter', (e) => {
      el.classList.add('is-pressing');
      applyTilt(e.clientX, e.clientY, isDown);
    });

    el.addEventListener('pointermove', (e) => {
      el.classList.add('is-pressing');
      applyTilt(e.clientX, e.clientY, isDown);
    });

    el.addEventListener('pointerdown', (e) => {
      isDown = true;
      el.classList.add('is-pressing');
      applyTilt(e.clientX, e.clientY, true);
    });

    el.addEventListener('pointerup', (e) => {
      isDown = false;
      if (e.pointerType === 'mouse') {
        applyTilt(e.clientX, e.clientY, false);
      } else {
        releaseTilt();
      }
    });

    el.addEventListener('pointercancel', releaseTilt);
    el.addEventListener('pointerleave', releaseTilt);

    // Smooth immediate finger tracking on touchscreens
    el.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        el.classList.add('is-pressing');
        applyTilt(e.touches[0].clientX, e.touches[0].clientY, true);
      },
      { passive: true }
    );

    el.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length !== 1) return;
        el.classList.add('is-pressing');
        applyTilt(e.touches[0].clientX, e.touches[0].clientY, false);
      },
      { passive: true }
    );

    el.addEventListener('touchend', releaseTilt, { passive: true });
    el.addEventListener('touchcancel', releaseTilt, { passive: true });
  });

  /* ==================== SLIDE 6: SPECIAL CARDS LIFT & EXPAND ON CLICK ==================== */
  const specialCardsWrap = document.querySelector('.special-cards');
  const specialCards = document.querySelectorAll('.special-card');

  function clearSpecialFocus() {
    specialCards.forEach((c) => c.classList.remove('is-focused'));
    if (specialCardsWrap) specialCardsWrap.classList.remove('has-focus');
  }

  specialCards.forEach((card) => {
    function toggleFocus(e) {
      e.stopPropagation();
      const wasFocused = card.classList.contains('is-focused');
      clearSpecialFocus();
      if (!wasFocused) {
        card.classList.add('is-focused');
        if (specialCardsWrap) specialCardsWrap.classList.add('has-focus');
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    card.addEventListener('click', toggleFocus);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFocus(e);
      }
    });
  });

  const slide6El = document.getElementById('slide-6');
  if (slide6El) {
    slide6El.addEventListener('click', (e) => {
      if (!e.target.closest('.special-card')) {
        clearSpecialFocus();
      }
    });
  }

  // Backdrop click closes any open dialog
  [modalWrong, modalSuccess, modalLightbox].forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  /* ==================== MICRO-INTERACTIVE POP HEARTS / PETALS ==================== */
  function spawnFloatingPops(x, y, symbols, count = 5) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'floating-pop';
      el.textContent = symbols[i % symbols.length];
      const offsetX = (Math.random() - 0.5) * 44;
      const drift = (Math.random() - 0.5) * 70;
      el.style.left = `${x + offsetX}px`;
      el.style.top = `${y - 8}px`;
      el.style.setProperty('--drift', `${drift}px`);
      el.style.animationDelay = `${i * 55}ms`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1250);
    }
  }

  document.querySelectorAll('[data-pop]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const symbols = el.getAttribute('data-pop').split(',');
      const rect = el.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      spawnFloatingPops(x, y, symbols, 6);
    });
  });

  // City pins interactive message on Slide 5
  document.querySelectorAll('[data-city]').forEach((pin) => {
    pin.addEventListener('click', () => {
      const city = pin.getAttribute('data-city');
      if (mapDistanceChip) {
        mapDistanceChip.textContent =
          city === 'Padang'
            ? 'Padang ✈️ Jambi • ~540 km, 0 jarak di hati ❤️'
            : 'Jambi ❤️ Padang • Doaku selalu sampai untukmu ✨';
        mapDistanceChip.classList.add('is-active-chip');
      }
    });
  });

  // Realistic Interactive Maroon iPhone Video Player on Slide 8
  const memoryVideo = document.getElementById('memory-video');
  const videoPlayerCard = document.getElementById('video-player-card');
  const videoStatusChip = document.getElementById('video-status-chip');
  const videoScreenToggle = document.getElementById('video-screen-toggle');
  const videoPlayIcon = document.getElementById('video-play-icon');
  const videoMuteIcon = document.getElementById('video-mute-icon');
  const videoSeek = document.getElementById('video-seek');
  const videoVolume = document.getElementById('video-volume');
  const videoTimeElapsed = document.getElementById('video-time-elapsed');
  const videoTimeRemaining = document.getElementById('video-time-remaining');

  if (memoryVideo && videoPlayerCard) {
    let lastVolume = 0.85;
    let isSeeking = false;
    memoryVideo.volume = lastVolume;

    function formatClock(sec) {
      if (!Number.isFinite(sec) || sec < 0) return '0:00';
      const total = Math.floor(sec);
      const mins = Math.floor(total / 60);
      const secs = total % 60;
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    function syncProgressUI() {
      const dur = Number.isFinite(memoryVideo.duration) && memoryVideo.duration > 0 ? memoryVideo.duration : 0;
      const cur = Number.isFinite(memoryVideo.currentTime) ? memoryVideo.currentTime : 0;
      const pct = dur > 0 ? (cur / dur) * 100 : 0;

      if (videoSeek && !isSeeking) {
        videoSeek.value = pct.toFixed(2);
        videoSeek.style.setProperty('--val', `${pct.toFixed(2)}%`);
      }
      if (videoTimeElapsed) {
        videoTimeElapsed.textContent = formatClock(cur);
      }
      if (videoTimeRemaining) {
        videoTimeRemaining.textContent = `-${formatClock(Math.max(0, dur - cur))}`;
      }
    }

    function syncVolumeUI() {
      const effectiveVol = memoryVideo.muted ? 0 : memoryVideo.volume;
      if (videoVolume) {
        videoVolume.value = effectiveVol.toFixed(2);
        videoVolume.style.setProperty('--val', `${(effectiveVol * 100).toFixed(1)}%`);
      }
      if (videoMuteIcon) {
        if (effectiveVol <= 0.01) {
          videoMuteIcon.textContent = 'volume_off';
        } else if (effectiveVol < 0.5) {
          videoMuteIcon.textContent = 'volume_down';
        } else {
          videoMuteIcon.textContent = 'volume_up';
        }
      }
    }

    function syncVideoUI() {
      const playing = !memoryVideo.paused;
      videoPlayerCard.classList.toggle('is-playing', playing);
      if (videoPlayIcon) {
        videoPlayIcon.textContent = playing ? 'pause' : 'play_arrow';
      }
      if (videoStatusChip) {
        if (playing) {
          videoStatusChip.textContent = memoryVideo.muted
            ? 'Memutar (Senyap) • Atur volume di bawah 🔇'
            : 'Sedang diputar • Tap untuk jeda 🎬';
          videoStatusChip.classList.add('is-active-chip');
        } else {
          videoStatusChip.textContent = 'Tap tombol play untuk memutar video 🎬';
          videoStatusChip.classList.remove('is-active-chip');
        }
      }
      syncVolumeUI();
    }

    function togglePlayPause() {
      if (memoryVideo.paused) {
        memoryVideo.play().catch(() => {});
      } else {
        memoryVideo.pause();
      }
      syncVideoUI();
    }

    if (videoScreenToggle) {
      videoScreenToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePlayPause();
      });
      videoScreenToggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          togglePlayPause();
        }
      });
    }

    document.querySelectorAll('[data-video-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = btn.getAttribute('data-video-action');
        if (action === 'toggle') {
          togglePlayPause();
          return;
        } else if (action === 'rew') {
          memoryVideo.currentTime = Math.max(0, memoryVideo.currentTime - 5);
          syncProgressUI();
        } else if (action === 'fwd') {
          const dur = Number.isFinite(memoryVideo.duration) ? memoryVideo.duration : memoryVideo.currentTime + 5;
          memoryVideo.currentTime = Math.min(dur, memoryVideo.currentTime + 5);
          syncProgressUI();
        } else if (action === 'mute') {
          if (memoryVideo.muted || memoryVideo.volume <= 0.01) {
            memoryVideo.muted = false;
            memoryVideo.volume = lastVolume > 0.05 ? lastVolume : 0.7;
          } else {
            lastVolume = memoryVideo.volume;
            memoryVideo.muted = true;
          }
        } else if (action === 'maxvol') {
          memoryVideo.muted = false;
          memoryVideo.volume = 1;
          lastVolume = 1;
        }
        syncVideoUI();
      });
    });

    // Prevent slider drags from triggering stage swipe or 3D tilt interference
    [videoSeek, videoVolume].forEach((slider) => {
      if (!slider) return;
      ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'click'].forEach((evt) => {
        slider.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
      });
    });

    if (videoSeek) {
      videoSeek.addEventListener('input', () => {
        isSeeking = true;
        const pct = Number(videoSeek.value);
        videoSeek.style.setProperty('--val', `${pct.toFixed(2)}%`);
        if (Number.isFinite(memoryVideo.duration) && memoryVideo.duration > 0) {
          const targetTime = (pct / 100) * memoryVideo.duration;
          memoryVideo.currentTime = targetTime;
          if (videoTimeElapsed) videoTimeElapsed.textContent = formatClock(targetTime);
          if (videoTimeRemaining) videoTimeRemaining.textContent = `-${formatClock(Math.max(0, memoryVideo.duration - targetTime))}`;
        }
      });
      videoSeek.addEventListener('change', () => {
        isSeeking = false;
        syncProgressUI();
      });
    }

    if (videoVolume) {
      videoVolume.addEventListener('input', () => {
        const vol = Number(videoVolume.value);
        memoryVideo.volume = vol;
        memoryVideo.muted = vol <= 0.01;
        if (vol > 0.05) lastVolume = vol;
        syncVideoUI();
      });
    }

    memoryVideo.addEventListener('loadedmetadata', syncProgressUI);
    memoryVideo.addEventListener('durationchange', syncProgressUI);
    memoryVideo.addEventListener('timeupdate', syncProgressUI);
    memoryVideo.addEventListener('play', syncVideoUI);
    memoryVideo.addEventListener('pause', syncVideoUI);

    // Initialize slider tracks immediately
    syncProgressUI();
    syncVideoUI();
  }

  /* ==================== BACKGROUND MUSIC (SAL PRIADI - SEMUA LAGU CINTA) ==================== */
  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');
  const musicStatus = document.getElementById('music-status');

  if (bgMusic && musicToggle) {
    bgMusic.volume = 0.45;
    let userPausedMusic = false;
    let pausedByVideo = false;
    let hasUnlockedAudio = false;

    function syncMusicUI() {
      const playing = !bgMusic.paused && !bgMusic.ended;
      musicToggle.classList.toggle('is-playing', playing);
      musicToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
      musicToggle.setAttribute(
        'aria-label',
        playing
          ? 'Jeda musik latar: Sal Priadi - Semua Lagu Cinta'
          : 'Putar musik latar: Sal Priadi - Semua Lagu Cinta'
      );
      if (musicStatus) {
        musicStatus.textContent = playing ? 'Sal Priadi · Playing' : 'Sal Priadi · Tap to play';
      }
    }

    function playBgMusic() {
      const promise = bgMusic.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(() => {
            hasUnlockedAudio = true;
            syncMusicUI();
          })
          .catch(() => {
            syncMusicUI();
          });
      } else {
        hasUnlockedAudio = true;
        syncMusicUI();
      }
    }

    musicToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (bgMusic.paused) {
        userPausedMusic = false;
        pausedByVideo = false;
        playBgMusic();
      } else {
        userPausedMusic = true;
        pausedByVideo = false;
        bgMusic.pause();
        syncMusicUI();
      }
    });

    function unlockAudioOnFirstInteraction(e) {
      if (hasUnlockedAudio || userPausedMusic) return;
      if (e.target && e.target.closest && e.target.closest('#music-toggle')) return;
      const memVid = document.getElementById('memory-video');
      if (memVid && !memVid.paused) return;
      playBgMusic();
    }

    document.addEventListener('pointerdown', unlockAudioOnFirstInteraction, { passive: true });
    document.addEventListener('keydown', unlockAudioOnFirstInteraction);

    // Pause background music while Slide 8 memory video plays, then resume automatically
    const memVidForMusic = document.getElementById('memory-video');
    if (memVidForMusic) {
      memVidForMusic.addEventListener('play', () => {
        if (!bgMusic.paused) {
          pausedByVideo = true;
          bgMusic.pause();
          syncMusicUI();
        }
      });

      const resumeAfterVideo = () => {
        if (pausedByVideo && !userPausedMusic) {
          pausedByVideo = false;
          playBgMusic();
        }
      };

      memVidForMusic.addEventListener('pause', resumeAfterVideo);
      memVidForMusic.addEventListener('ended', resumeAfterVideo);
    }

    bgMusic.addEventListener('play', syncMusicUI);
    bgMusic.addEventListener('pause', syncMusicUI);

    // Attempt immediate gentle autoplay (falls back smoothly to first interaction if browser blocks)
    playBgMusic();
    syncMusicUI();
  }

  // Love burst button on Slide 7
  const btnLoveBurst = document.getElementById('btn-love-burst');
  if (btnLoveBurst) {
    btnLoveBurst.addEventListener('click', () => {
      launchConfetti(40, ['#481717', '#A4243B', '#E07A8B', '#FFEDEB']);
    });
  }

  // Make a Wish cake interaction on Slide 9
  if (btnMakeWish && wishHint) {
    btnMakeWish.addEventListener('click', (e) => {
      const rect = btnMakeWish.getBoundingClientRect();
      spawnFloatingPops(
        e.clientX || rect.left + rect.width / 2,
        e.clientY || rect.top + rect.height / 3,
        ['✨', '🎂', '💫', '❤️'],
        8
      );
      launchConfetti(95);
      if (cakeImg) {
        cakeImg.classList.remove('cake-glow');
        cakeImg.classList.add('cake-wished');
      }
      wishHint.textContent = 'Semoga semua harapanmu terkabul, Sayang! 🎂✨';
      wishHint.classList.add('is-active-chip');
    });
  }

  /* ==================== TOUCH SWIPE (MOBILE) & KEYBOARD ==================== */
  let touchStartX = 0;
  let touchStartY = 0;

  stage.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  stage.addEventListener(
    'touchend',
    (e) => {
      if (modalWrong.open || modalSuccess.open || modalLightbox.open) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.2) return;

      if (dx < 0) {
        // Swipe left -> next
        if (currentSlide === 1) {
          showSlide(2);
        } else if (currentSlide >= 3 && currentSlide < TOTAL_SLIDES) {
          showSlide(currentSlide + 1);
        }
      } else {
        // Swipe right -> back
        if (currentSlide > 1) {
          showSlide(currentSlide - 1);
        }
      }
    },
    { passive: true }
  );

  document.addEventListener('keydown', (e) => {
    if (modalLightbox.open && activeGalleryIdx >= 0) {
      if (e.key === 'ArrowRight') {
        openGalleryPhoto(activeGalleryIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        openGalleryPhoto(activeGalleryIdx - 1);
      }
      return;
    }

    if (modalWrong.open || modalSuccess.open || modalLightbox.open) return;

    if (e.key === 'ArrowRight') {
      if (currentSlide === 1) {
        showSlide(2);
      } else if (currentSlide >= 3 && currentSlide < TOTAL_SLIDES) {
        showSlide(currentSlide + 1);
      }
    } else if (e.key === 'ArrowLeft') {
      if (currentSlide > 1) {
        showSlide(currentSlide - 1);
      }
    }
  });

  /* ==================== LIGHTWEIGHT CONFETTI ==================== */
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const DEFAULT_COLORS = ['#481717', '#6F3634', '#C88D8C', '#D4A373', '#E9C46A', '#FFFFFF'];
  let particles = [];
  let animId = null;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function launchConfetti(count, palette = DEFAULT_COLORS) {
    if (!canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * 0.42 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 10 - 3,
        size: 5 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        life: 1,
      });
    }

    if (!animId) {
      animId = requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.23;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.life -= 0.011;

      if (p.life > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
        ctx.restore();
      }
    });

    particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 30);

    if (particles.length > 0) {
      animId = requestAnimationFrame(tickConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animId = null;
    }
  }
})();
