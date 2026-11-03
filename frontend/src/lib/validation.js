// Mirrors backend/app/schemas.py MessageSchema so most errors are caught before a round trip.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  subject: { max: 150 },
  message: { min: 10, max: 5000 },
};

export function validateMessage(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) errors.name = 'Please enter your name.';
  else if (name.length < LIMITS.name.min) errors.name = `Name must be at least ${LIMITS.name.min} characters.`;
  else if (name.length > LIMITS.name.max) errors.name = `Name must be at most ${LIMITS.name.max} characters.`;

  if (!email) errors.email = 'Please enter your email.';
  else if (email.length > LIMITS.email.max || !EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';

  if (subject.length > LIMITS.subject.max) errors.subject = `Subject must be at most ${LIMITS.subject.max} characters.`;

  if (!message) errors.message = 'Please write a message.';
  else if (message.length < LIMITS.message.min) errors.message = `Message must be at least ${LIMITS.message.min} characters.`;
  else if (message.length > LIMITS.message.max) errors.message = `Message must be at most ${LIMITS.message.max} characters.`;

  return errors;
}

export function firstErrors(serverErrors = {}) {
  const out = {};
  for (const [field, value] of Object.entries(serverErrors)) {
    out[field] = Array.isArray(value) ? value[0] : String(value);
  }
  return out;
}
