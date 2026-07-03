document.addEventListener('DOMContentLoaded', function () {
  const toggle = document.querySelectorAll('.nav-toggle');
  const menus = document.querySelectorAll('.nav-menu');

  toggle.forEach(btn => {
    btn.addEventListener('click', () => {
      menus.forEach(menu => menu.classList.toggle('open'));
    });
  });

  // close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.site-nav')) {
      menus.forEach(menu => menu.classList.remove('open'));
    }
  });
});
