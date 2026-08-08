import React from 'react';
import { Activity, Shield, PhoneCall } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{ background: '#ffffff', borderTop: '1px solid var(--border-hairline)', padding: '2.5rem 1.5rem 1.5rem 1.5rem', marginTop: 'auto' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem' }}>
        <div>
          <div className="brand-logo" style={{ marginBottom: '0.8rem' }}>
            <span className="brand-icon"><Activity size={22} /></span>
            <span>Heal<span style={{ color: 'var(--accent-gold)' }}>Nova</span></span>
          </div>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
            Multi-role hospital & care management platform powering seamless care for patients, doctors, medical staff, and pharmacies.
          </p>
        </div>

        <div>
          <h4 style={{ marginBottom: '0.8rem' }}>Care Portals</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
            <li>Patient Health Portal</li>
            <li>Hospital Staff Roster & Admission</li>
            <li>Pharmacy Stock & Inventory</li>
            <li>System Admin Overseer</li>
          </ul>
        </div>

        <div>
          <h4 style={{ marginBottom: '0.8rem' }}>Emergency Dispatch</h4>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-gold)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.4rem' }}>
            <PhoneCall size={18} /> 24/7 Hotline: 911 / 1-800-HEAL-NOW
          </p>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>
            Integrated with real-time browser GPS location dispatch for instant emergency response.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: '1320px', margin: '2rem auto 0 auto', paddingTop: '1rem', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', color: 'var(--ink-subtle)', fontSize: '0.85rem' }}>
        <span>&copy; 2026 HealNova Medical System. All rights reserved.</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Shield size={14} /> HIPAA Compliant & Secure Token Auth
        </span>
      </div>
    </footer>
  );
};

export default Footer;
