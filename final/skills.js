// My Skill Stack: clicking the heading builds (or takes down) the tower of skill bricks.
(() => {
  const sec = document.getElementById('skills');
  const btn = document.getElementById('skills-btn');
  if (!sec || !btn) return;
  btn.addEventListener('click', () => {
    const open = sec.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
})();
