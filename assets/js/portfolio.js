function addExternalLinkIndicators() {
  // The Steam capsule already identifies its destination with a wordmark.
  const externalLinks = document.querySelectorAll('a[target="_blank"]:not(.steam-button)');

  externalLinks.forEach((link) => {
    const indicator = document.createElement('span');
    indicator.className = 'external-link-icon';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.textContent = '↗';
    link.append(indicator);
  });
}

function makeSourceCodeKeyboardAccessible() {
  document.querySelectorAll('pre.highlight').forEach((codeBlock) => {
    codeBlock.tabIndex = 0;
    codeBlock.setAttribute('role', 'region');
    codeBlock.setAttribute('aria-label', 'Source code; scroll horizontally to read long lines');
  });
}

function initialiseSectionNavigation() {
  const navigation = document.querySelector('.page-navigation');
  if (!navigation) {
    return;
  }

  const toggle = navigation.querySelector('.section-toggle');
  const links = navigation.querySelector('.section-links');
  const mobileLayout = window.matchMedia('(max-width: 760px)');

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
    links.hidden = mobileLayout.matches && !expanded;
  }

  function updateLayout() {
    toggle.hidden = !mobileLayout.matches;
    setExpanded(false);
  }

  toggle.addEventListener('click', () => {
    setExpanded(toggle.getAttribute('aria-expanded') !== 'true');
  });

  navigation.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileLayout.matches) {
      setExpanded(false);
      toggle.focus();
    }
  });

  links.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !mobileLayout.matches) {
      return;
    }

    setExpanded(false);
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      // Move focus with the reader instead of leaving it in the hidden menu.
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
    }
  });

  mobileLayout.addEventListener('change', updateLayout);
  updateLayout();
}

function initialiseYouTubePlayers() {
  const frames = document.querySelectorAll('.video-player iframe');
  if (frames.length < 2) {
    return;
  }

  const players = new Set();

  function pauseOtherVideos(event) {
    if (event.data !== YT.PlayerState.PLAYING) {
      return;
    }

    players.forEach((player) => {
      if (player === event.target) {
        return;
      }

      const state = player.getPlayerState();
      if (state === YT.PlayerState.PLAYING || state === YT.PlayerState.BUFFERING) {
        player.pauseVideo();
      }
    });
  }

  function connectPlayers() {
    frames.forEach((frame) => {
      new YT.Player(frame, {
        events: {
          onReady: (event) => players.add(event.target),
          onStateChange: pauseOtherVideos
        }
      });
    });
  }

  // The preview may use a different origin from the published GitHub Pages site.
  frames.forEach((frame) => {
    const url = new URL(frame.src);
    if (url.searchParams.get('origin') !== window.location.origin) {
      url.searchParams.set('origin', window.location.origin);
      frame.src = url.href;
    }
  });

  if (window.YT?.Player) {
    connectPlayers();
  } else {
    window.onYouTubeIframeAPIReady = connectPlayers;
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.head.append(script);
  }
}

// Keep incoming links to code and full recommendations useful inside disclosures.
function revealFragmentTarget() {
  let targetId;

  try {
    targetId = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return;
  }

  if (!targetId) {
    return;
  }

  const target = document.getElementById(targetId);
  if (!target) {
    return;
  }

  let ancestor = target;
  while (ancestor) {
    if (ancestor.tagName === 'DETAILS') {
      ancestor.open = true;
    }
    ancestor = ancestor.parentElement;
  }

  requestAnimationFrame(() => {
    target.scrollIntoView({ block: 'start' });
  });
}

addExternalLinkIndicators();
makeSourceCodeKeyboardAccessible();
initialiseSectionNavigation();
initialiseYouTubePlayers();
window.addEventListener('hashchange', revealFragmentTarget);
revealFragmentTarget();
