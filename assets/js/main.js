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

// Alterna el tema y expone el estado del botón para tecnologías de asistencia.
const themeToggle = document.querySelector('#theme-toggle');
themeToggle.addEventListener('click', () => {
  const darkModeEnabled = document.body.classList.toggle('dark-mode');
  themeToggle.setAttribute('aria-pressed', String(darkModeEnabled));
});

// En móvil, cierra el menú lateral después de elegir una sección.
links.forEach(link => link.addEventListener('click', () => {
  const panel = document.getElementById('indice');
  if (window.innerWidth < 992 && window.bootstrap) {
    bootstrap.Offcanvas.getInstance(panel)?.hide();
  }
}));
