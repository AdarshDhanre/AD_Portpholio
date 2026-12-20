/**
 * ==============================================================================
 * Adarsh Prashant Dhanre - Personal Portfolio
 * Core Client-Side Application Script
 * ==============================================================================
 * @author Adarsh Prashant Dhanre
 * @version 2.1.0
 * @license MIT
 * ==============================================================================
 */

'use strict';

/**
 * Initializes and manages dark/light theme switching with local storage persistence.
 */
function initTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const icon = document.getElementById('theme-toggle-icon');
  const saved = localStorage.getItem('theme');

  const initialTheme = saved || 'dark';
  root.classList.toggle('light', initialTheme === 'light');

  function setIcon() {
    if (!icon) return;
    icon.textContent = root.classList.contains('light') ? 'Dark' : 'Light';
  }

  setIcon();

  if (!toggle) return;
  toggle.addEventListener('click', () => {
    root.classList.toggle('light');
    localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark');
    setIcon();
  });
}

/**
 * Controls responsive mobile navigation drawer toggle and click-away behaviors.
 */
function initMobileMenu() {
  const button = document.getElementById('hamburger');
  const nav = document.getElementById('main-nav');
  if (!button || !nav) return;

  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      button.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
    });
  });
}

/**
 * Adds dynamic elevation styling to site header upon viewport scroll.
 */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  function update() {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }

  update();
  window.addEventListener('scroll', update, { passive: true });
}

/**
 * Synchronizes active navigation link states based on current URL and scroll position.
 */
function initActiveLinks() {
  const links = Array.from(document.querySelectorAll('.main-nav .nav-link'));
  if (links.length === 0) return;

  const page = document.body.dataset.page || '';
  const pageMap = {
    home: 'index.html',
    projects: 'projects.html',
    certificates: 'certificates.html',
    resume: 'resume.html'
  };

  const currentFile = pageMap[page] || window.location.pathname.split('/').pop() || 'index.html';

  links.forEach((link) => {
    link.classList.remove('active');
    const href = link.getAttribute('href') || '';
    if (!href.startsWith('#') && href === currentFile) {
      link.classList.add('active');
    }
  });

  const sectionLinks = links.filter((link) => (link.getAttribute('href') || '').startsWith('#'));
  if (sectionLinks.length === 0) return;

  const items = sectionLinks
    .map((link) => {
      const id = link.getAttribute('href');
      if (!id) return null;
      const section = document.querySelector(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (items.length === 0) return;

  function setActiveByScroll() {
    const header = document.querySelector('.site-header');
    const headerHeight = header ? header.offsetHeight : 72;
    const probeY = headerHeight + window.innerHeight * 0.35;
    const isNearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

    let current = items[0];
    let bestDistance = Number.POSITIVE_INFINITY;
    let foundProbe = false;

    if (isNearBottom) {
      current = items[items.length - 1];
    } else {
      items.forEach((item) => {
        const rect = item.section.getBoundingClientRect();
        const containsProbe = rect.top <= probeY && rect.bottom > probeY;
        if (containsProbe) {
          current = item;
          foundProbe = true;
          return;
        }

        if (!foundProbe) {
          const distance = Math.abs(rect.top - headerHeight);
          if (distance < bestDistance) {
            bestDistance = distance;
            current = item;
          }
        }
      });
    }

    sectionLinks.forEach((link) => link.classList.remove('active'));
    if (current && current.link) {
      current.link.classList.add('active');
    }
  }

  setActiveByScroll();
  window.addEventListener('scroll', setActiveByScroll, { passive: true });
  window.addEventListener('resize', setActiveByScroll, { passive: true });
}

/**
 * Handles smooth scrolling for in-page hash anchor links with header offset.
 */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/**
 * Triggers intersection observer animations on `.reveal` elements.
 */
function initReveal() {
  const nodes = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || nodes.length === 0) {
    nodes.forEach((node) => node.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  nodes.forEach((node) => observer.observe(node));
}

/**
 * Handles contact form submission with asynchronous fetch and UI feedback.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const note = document.getElementById('form-note');
  const button = document.getElementById('submit-btn');
  if (!form || !note || !button) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    note.className = 'form-note';
    note.textContent = '';

    const action = form.getAttribute('action') || '';
    if (!action.includes('formspree.io/f/') || action.includes('YOUR_FORM_ID')) {
      note.classList.add('error');
      note.textContent = 'Contact form endpoint is not configured. Please contact via direct email or LinkedIn.';
      return;
    }

    button.disabled = true;
    button.textContent = 'Sending...';

    try {
      const response = await fetch(action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });

      if (!response.ok) throw new Error('Submission failed');

      form.reset();
      note.classList.add('success');
      note.textContent = 'Message sent successfully. Thank you for reaching out!';
    } catch (error) {
      note.classList.add('error');
      note.textContent = 'Message could not be sent. Please contact via direct email.';
    } finally {
      button.disabled = false;
      button.textContent = 'Send Message';
    }
  });
}

/**
 * Manages hero intro video autoplay (with sound when allowed, falling back to a
 * one-time "Tap for sound" cue when blocked by browser policy), replay, and smooth reveal of the profile photo.
 */
function initHeroMedia() {
  const frame = document.getElementById('hero-media-frame');
  const video = document.getElementById('hero-intro-video');
  const soundBtn = document.getElementById('hero-sound-btn');
  const replayBtn = document.getElementById('hero-replay-btn');
  const progressBar = document.getElementById('hero-video-progress-bar');
  if (!frame || !video || !replayBtn) return;

  let isShowingPhoto = false;
  let isAudioBlocked = false;
  let unlockBound = false;

  function setSoundBtnVisible(visible) {
    if (!soundBtn) return;
    soundBtn.setAttribute('aria-hidden', String(!visible));
    soundBtn.tabIndex = visible ? 0 : -1;
  }

  function showAudioBlocked() {
    if (isShowingPhoto) return;
    isAudioBlocked = true;
    frame.classList.add('is-audio-blocked');
    setSoundBtnVisible(true);
    addUnlockListeners();
  }

  function hideAudioBlocked() {
    isAudioBlocked = false;
    frame.classList.remove('is-audio-blocked');
    setSoundBtnVisible(false);
    removeUnlockListeners();
  }

  function unlockAudio(restartFromStart) {
    if (!isAudioBlocked && !video.muted) return;
    hideAudioBlocked();
    if (isShowingPhoto || video.ended) return;

    video.muted = false;
    video.volume = 1;

    if (restartFromStart) {
      resetProgress();
      video.currentTime = 0;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }

  function handleDocUnlock(event) {
    if (event && event.target instanceof Node && frame.contains(event.target)) {
      return;
    }
    unlockAudio(false);
  }

  function addUnlockListeners() {
    if (unlockBound) return;
    unlockBound = true;
    document.addEventListener('click', handleDocUnlock, { capture: true });
    document.addEventListener('touchend', handleDocUnlock, { capture: true, passive: true });
    document.addEventListener('keydown', handleDocUnlock, { capture: true });
  }

  function removeUnlockListeners() {
    if (!unlockBound) return;
    unlockBound = false;
    document.removeEventListener('click', handleDocUnlock, { capture: true });
    document.removeEventListener('touchend', handleDocUnlock, { capture: true });
    document.removeEventListener('keydown', handleDocUnlock, { capture: true });
  }

  function showPhoto() {
    hideAudioBlocked();
    if (isShowingPhoto) return;
    isShowingPhoto = true;
    frame.classList.add('is-photo');
    replayBtn.setAttribute('aria-hidden', 'false');
    replayBtn.tabIndex = 0;
  }

  function showVideo() {
    isShowingPhoto = false;
    frame.classList.remove('is-photo');
    replayBtn.setAttribute('aria-hidden', 'true');
    replayBtn.tabIndex = -1;
  }

  function resetProgress() {
    if (!progressBar) return;
    progressBar.style.transition = 'none';
    progressBar.style.transform = 'scaleX(0)';
    void progressBar.offsetWidth;
    progressBar.style.transition = '';
  }

  function updateProgress() {
    if (!progressBar || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const ratio = Math.min(1, Math.max(0, video.currentTime / video.duration));
    progressBar.style.transform = `scaleX(${ratio})`;
  }

  function startPlayback() {
    video.muted = false;
    video.volume = 1;
    const playPromise = video.play();
    if (!playPromise || typeof playPromise.catch !== 'function') return;

    playPromise.catch(() => {
      if (video.error || isShowingPhoto) {
        showPhoto();
        return;
      }
      // Browser blocked unmuted autoplay; play muted and prompt visitor to tap for sound.
      video.muted = true;
      const mutedPromise = video.play();
      if (mutedPromise && typeof mutedPromise.then === 'function') {
        mutedPromise.then(showAudioBlocked).catch(showPhoto);
      } else {
        showAudioBlocked();
      }
    });
  }

  showVideo();
  setSoundBtnVisible(false);

  video.addEventListener('timeupdate', updateProgress);

  video.addEventListener('ended', () => {
    if (progressBar) progressBar.style.transform = 'scaleX(1)';
    showPhoto();
  });

  video.addEventListener('error', showPhoto);

  const source = video.querySelector('source');
  if (source) {
    source.addEventListener('error', showPhoto);
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      unlockAudio(true);
    });
  }

  video.addEventListener('click', (event) => {
    if (!isAudioBlocked || isShowingPhoto) return;
    event.stopPropagation();
    unlockAudio(true);
  });

  replayBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    hideAudioBlocked();
    showVideo();
    resetProgress();
    video.muted = false;
    video.volume = 1;
    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(showPhoto);
    }
  });

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || video.error || video.ended) {
    video.pause();
    showPhoto();
    return;
  }

  startPlayback();
}

// Global Lifecycle Initialization
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileMenu();
  initStickyHeader();
  initActiveLinks();
  initSmoothScroll();
  initReveal();
  initContactForm();
  initHeroMedia();
});
