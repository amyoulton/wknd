/**
 * newsletter: e-mail sign-up form (Figma WKND 2.0 "newsletter-form").
 * Authoring (all rows optional):
 *   row 1: input placeholder, e.g. "Your email address"
 *   row 2: button label, e.g. "Sign Up"
 *   row 3: thank-you message shown after a valid submission
 * Not connected to a mailing service yet: submitting only validates the address
 * and shows the thank-you message.
 * @param {Element} block The newsletter block element
 */
export default function decorate(block) {
  const rows = [...block.children].map((row) => row.textContent.trim());
  const placeholder = rows[0] || 'Your email address';
  const label = rows[1] || 'Sign up';
  const thanks = rows[2] || 'Thanks for signing up!';

  const form = document.createElement('form');
  form.className = 'newsletter-form';

  const input = document.createElement('input');
  input.type = 'email';
  input.name = 'email';
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;
  input.setAttribute('aria-label', placeholder);

  const button = document.createElement('button');
  button.type = 'submit';
  button.textContent = label;

  // a div, not a <p>: this is generated UI, so the DA editor must not wrap it as editable text
  const status = document.createElement('div');
  status.className = 'newsletter-status';
  status.setAttribute('role', 'status');

  form.append(input, button);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input.checkValidity()) {
      input.reportValidity();
      return;
    }
    status.textContent = thanks;
    form.reset();
  });

  block.replaceChildren(form, status);
}
