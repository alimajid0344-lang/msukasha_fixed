(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.onsubmit = (event) => {
    event.preventDefault();
    if (!window.U.validate(form)) return;

    const button = form.querySelector('button[type="submit"]');
    const original = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending...';

    setTimeout(() => {
      document.getElementById('contactSuccess').style.display = 'block';
      U.toast('Your message was sent successfully', 'ok');
      form.reset();
      button.disabled = false;
      button.textContent = original;
      document.getElementById('contactName').focus();
    }, 650);
  };
})();
