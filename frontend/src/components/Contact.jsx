import { memo, useRef, useState } from 'react';
import Section from './Section';
import { CV_URL, sendMessage } from '../lib/api';
import { LIMITS, firstErrors, validateMessage } from '../lib/validation';

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };
const FIELD_ORDER = ['name', 'email', 'subject', 'message'];

function Field({ name, label, error, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={`contact-${name}`} className="form-label fw-semibold">
        {label}
      </label>
      {children}
      {error && (
        <div id={`contact-${name}-error`} className="invalid-feedback d-block">
          {error}
        </div>
      )}
    </div>
  );
}

function Contact({ profile }) {
  const formRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');

  const focusFirstError = (errs) => {
    const first = FIELD_ORDER.find((f) => errs[f]);
    if (first) formRef.current?.elements.namedItem(first)?.focus();
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (status !== 'idle' && status !== 'sending') setStatus('idle');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validateMessage(values);
    if (Object.keys(found).length) {
      setErrors(found);
      focusFirstError(found);
      return;
    }
    setStatus('sending');
    try {
      const res = await sendMessage(values);
      if (res.ok) {
        setValues(EMPTY);
        setErrors({});
        setStatus('sent');
      } else if (res.status === 422) {
        const serverErrors = firstErrors(res.errors);
        setErrors(serverErrors);
        setStatus('idle');
        focusFirstError(serverErrors);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  const fieldProps = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange,
    className: `form-control form-control-lg ${errors[name] ? 'is-invalid' : ''}`,
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  });

  const firstName = profile.name.split(' ')[0];

  return (
    <Section
      id="contact"
      eyebrow="Get in touch"
      title={`Let's work together`}
      lead="Tell me what's taking up your time. I'll reply within one business day."
      icon="bi-chat-heart"
      theme="dark"
      className="section-contact"
    >
      <div className="row g-4 g-lg-5">
        <div className="col-lg-5">
          <p className="fs-5 mb-4">
            Need a dependable executive assistant for your inbox, calendar, travel or client communications? Send {firstName} a
            message, or grab the full CV.
          </p>
          <ul className="list-unstyled d-grid gap-3 mb-0">
            <li>
              <a className="contact-pill contact-pill--gold" href={CV_URL} download>
                <i className="bi bi-file-earmark-arrow-down-fill" aria-hidden="true" />
                <span>Download CV (.docx)</span>
                <i className="bi bi-arrow-up-right ms-auto contact-pill__arrow" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a className="contact-pill" href={`mailto:${profile.email}`}>
                <i className="bi bi-envelope-fill" aria-hidden="true" />
                <span>{profile.email}</span>
              </a>
            </li>
            <li>
              <a className="contact-pill" href={`tel:${profile.phone.replace(/\s+/g, '')}`}>
                <i className="bi bi-telephone-fill" aria-hidden="true" />
                <span>{profile.phone}</span>
              </a>
            </li>
            {profile.linkedin && (
              <li>
                <a className="contact-pill" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-linkedin" aria-hidden="true" />
                  <span>LinkedIn profile</span>
                  <i className="bi bi-arrow-up-right ms-auto contact-pill__arrow" aria-hidden="true" />
                </a>
              </li>
            )}
            <li className="contact-pill">
              <i className="bi bi-geo-alt-fill" aria-hidden="true" />
              <span>{profile.location}</span>
            </li>
            <li className="contact-pill">
              <i className="bi bi-globe2" aria-hidden="true" />
              <span>{profile.availability}</span>
            </li>
          </ul>
        </div>

        <div className="col-lg-7">
          <form ref={formRef} className="card contact-form p-4 p-md-5" noValidate onSubmit={onSubmit} aria-label="Contact form">
            <div className="row g-0 gx-md-3">
              <div className="col-md-6">
                <Field name="name" label="Name" error={errors.name}>
                  <input type="text" autoComplete="name" maxLength={LIMITS.name.max} {...fieldProps('name')} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field name="email" label="Email" error={errors.email}>
                  <input type="email" autoComplete="email" maxLength={LIMITS.email.max} {...fieldProps('email')} />
                </Field>
              </div>
            </div>
            <Field name="subject" label="Subject (optional)" error={errors.subject}>
              <input type="text" maxLength={LIMITS.subject.max} {...fieldProps('subject')} />
            </Field>
            <Field name="message" label="Message" error={errors.message}>
              <textarea rows={5} maxLength={LIMITS.message.max} {...fieldProps('message')} />
            </Field>

            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={onChange} />
            </div>

            <div aria-live="polite">
              {status === 'sent' && (
                <div className="alert alert-success d-flex align-items-center gap-2" role="status">
                  <i className="bi bi-check-circle-fill" aria-hidden="true" />
                  Thanks! Your message has been sent.
                </div>
              )}
              {status === 'error' && (
                <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
                  <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
                  Something went wrong. Please try again or email {profile.email}.
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-shine w-100" disabled={status === 'sending'}>
              {status === 'sending' ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <i className="bi bi-send-fill me-2" aria-hidden="true" />
                  Send message
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </Section>
  );
}

export default memo(Contact);
