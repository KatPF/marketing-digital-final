// Obtiene los enlaces y capítulos para sincronizar el índice con la lectura.
const links = [...document.querySelectorAll('#nav a')];
const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

// Marca en el índice el último capítulo que llegó a la parte visible de la página.
function updateNav() {
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 140) current = section;
  }

  for (const link of links) {
    const active = link.hash === '#' + current.id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

// Crea una barra accesible sin agregar marcado manual al HTML.
const progress = document.createElement('div');
progress.className = 'reading-progress';
progress.setAttribute('role', 'progressbar');
progress.setAttribute('aria-label', 'Progreso de lectura');
progress.setAttribute('aria-valuemin', '0');
progress.setAttribute('aria-valuemax', '100');
progress.setAttribute('aria-valuenow', '0');

const progressBar = document.createElement('span');
progressBar.className = 'reading-progress__bar';
progressBar.setAttribute('aria-hidden', 'true');
progress.append(progressBar);
document.body.prepend(progress);

// Calcula el avance al desplazarse, agrupando actualizaciones en cada frame.
let progressFrame = null;
function updateProgress() {
  if (progressFrame !== null) return;

  progressFrame = window.requestAnimationFrame(() => {
    progressFrame = null;
    const pageHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const scrollableHeight = pageHeight - window.innerHeight;
    const percentage = scrollableHeight > 0
      ? Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100))
      : 0;
    const value = Math.round(percentage);

    progressBar.style.width = `${percentage}%`;
    progress.setAttribute('aria-valuenow', String(value));
    progress.setAttribute('aria-valuetext', `${value}% del recorrido`);
  });
}

// Actualiza el índice y la barra ante desplazamientos y cambios de tamaño.
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
window.addEventListener('load', updateProgress, { once: true });
updateNav();
updateProgress();

const heroTitleParts = [...document.querySelectorAll('.hero-title-line')];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
  heroTitleParts.forEach(part => {
    part.textContent = part.dataset.text;
  });
} else {
  let partIndex = 0;
  let characterIndex = 0;

  function typeHeroTitle() {
    const part = heroTitleParts[partIndex];
    const characters = Array.from(part.dataset.text);
    part.textContent += characters[characterIndex];
    characterIndex += 1;

    if (characterIndex === characters.length) {
      partIndex += 1;
      characterIndex = 0;
    }

    if (partIndex < heroTitleParts.length) {
      window.setTimeout(typeHeroTitle, 80);
    }
  }

  typeHeroTitle();
}

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll(
    '.content-wrap .chapter > *, .content-wrap .chapter article > *, .footer'
  );
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -32px 0px' });

  revealTargets.forEach(target => {
    target.classList.add('scroll-reveal');
    revealObserver.observe(target);
  });
}

// Alterna el tema y expone el estado del botón para tecnologías de asistencia.
const themeToggle = document.querySelector('#theme-toggle');
themeToggle.addEventListener('click', () => {
  const darkModeEnabled = document.body.classList.toggle('dark-mode');
  themeToggle.setAttribute('aria-pressed', String(darkModeEnabled));
  themeToggle.setAttribute('aria-label', darkModeEnabled ? 'Modo claro' : 'Modo oscuro');
  themeToggle.textContent = darkModeEnabled ? '☀︎' : '☾';
});

// En móvil, cierra el menú lateral después de elegir una sección.
links.forEach(link => link.addEventListener('click', () => {
  const panel = document.getElementById('indice');
  if (window.innerWidth < 992 && window.bootstrap) {
    bootstrap.Offcanvas.getInstance(panel)?.hide();
  }
}));

// Muestra un corazón flotante por cada clic sobre Donna.
const donnaTriggers = document.querySelectorAll('.donna-trigger, .posterbit-donna-trigger');

donnaTriggers.forEach(donnaTrigger => {
  donnaTrigger.addEventListener('click', event => {
    const triggerBounds = donnaTrigger.getBoundingClientRect();
    const clickX = event.detail === 0
      ? triggerBounds.left + triggerBounds.width / 2
      : event.clientX;
    const clickY = event.detail === 0
      ? triggerBounds.top + triggerBounds.height / 2
      : event.clientY;
    const heartSize = 31 + Math.random() * 6;
    const heart = document.createElement('img');
    heart.className = 'donna-heart';
    heart.src = 'assets/img/donna-heart.png';
    heart.alt = '';
    heart.setAttribute('aria-hidden', 'true');
    heart.style.left = `${clickX}px`;
    heart.style.top = `${clickY}px`;
    heart.style.width = `${heartSize}px`;
    heart.style.height = `${heartSize}px`;
    document.body.append(heart);
    heart.addEventListener('animationend', () => heart.remove(), { once: true });
  });
});
