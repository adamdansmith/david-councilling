const deliveryForm = document.querySelector('#delivery-form');
const recipient = deliveryForm.elements.recipient;
const feedback = document.querySelector('#delivery-status');
const save = deliveryForm.querySelector('button');

async function loadRecipient() {
  try {
    const response = await fetch('/api/admin/recipient');
    if (!response.ok) throw new Error();
    recipient.value = (await response.json()).email;
    recipient.disabled = save.disabled = false;
  } catch {
    feedback.textContent = 'Could not load the enquiry address. Refresh to try again.';
  }
}
loadRecipient();

deliveryForm.addEventListener('submit', async event => {
  event.preventDefault();
  save.disabled = true;
  try {
    const response = await fetch('/api/admin/recipient', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: recipient.value.trim() })
    });
    if (!response.ok) throw new Error();
    feedback.textContent = 'Address saved. Send a test enquiry to confirm delivery.';
  } catch {
    feedback.textContent = 'Could not save the address. Sign in again and retry.';
  } finally {
    save.disabled = false;
  }
});
