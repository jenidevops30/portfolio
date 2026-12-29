import { useState } from 'react';
import { Mail, Phone, MapPin, Download, MessageCircle, Copy, Check } from 'lucide-react';
import { contact } from '../data/contactData';
import { GithubIcon, LinkedinIcon } from './BrandIcons';

const Contact = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact">
      <div className="container">
        <div className="section-label">Contact</div>
        <h2 className="section-title">Let's Work Together</h2>
        <div className="contact-card">
          <h3 className="contact-title">Have a project in mind?</h3>
          <p className="contact-sub">
            I’m happy to connect about DevOps, AWS infrastructure, automation, and engineering opportunities.
          </p>
          <div className="contact-primary-btns">
            <a href={`mailto:${contact.email}`} className="btn-outline">
              <Mail size={16} aria-hidden="true" /> Email me
            </a>
            <button
              type="button"
              className="btn-outline"
              onClick={handleCopyEmail}
              aria-label={copied ? 'Email address copied to clipboard' : `Copy email address ${contact.email}`}
            >
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
            </button>
            <a href={contact.resume} download className="btn-outline">
              <Download size={16} aria-hidden="true" /> Download Resume
            </a>
          </div>
          <div className="contact-links">
            <a href={`tel:${contact.phone.replaceAll(" ", "")}`} className="contact-link">
              <Phone size={16} aria-hidden="true" /> {contact.phone}
            </a>
            <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="contact-link">
              <MessageCircle size={16} aria-hidden="true" /> WhatsApp
            </a>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="contact-link">
              <LinkedinIcon size={16} /> LinkedIn
            </a>
            <a href={contact.github} target="_blank" rel="noopener noreferrer" className="contact-link">
              <GithubIcon size={16} /> GitHub
            </a>
            <span className="contact-link" style={{ cursor: 'default' }}>
              <MapPin size={16} aria-hidden="true" /> {contact.location}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
