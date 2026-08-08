import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  UserCheck,
  Stethoscope,
  ShoppingBag,
  Shield,
  Bot,
  QrCode,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Building2
} from 'lucide-react';
import ECGPulseAccent from '../components/ECGPulseAccent';
import { useLanguage } from '../context/LanguageContext';

const Home = ({ onOpenSOS }) => {
  const { t } = useLanguage();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0b4a3f 0%, #0f5c4e 60%, #177a68 100%)',
          borderRadius: 'var(--radius-lg)',
          padding: '3.5rem 2.5rem',
          color: '#ffffff',
          boxShadow: 'var(--shadow-lg)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ maxWidth: '780px', position: 'relative', zIndex: 2 }}>
          <div className="role-badge" style={{ background: 'rgba(201, 138, 43, 0.2)', color: 'var(--accent-gold)', border: '1px solid rgba(201, 138, 43, 0.4)', marginBottom: '1rem', width: 'fit-content' }}>
            <Activity size={14} /> Integrated Multi-Role Platform
          </div>

          <h1 style={{ color: '#ffffff', fontSize: '2.8rem', lineHeight: '1.2', marginBottom: '1.2rem' }}>
            Unified Healthcare Operations for <span style={{ color: 'var(--accent-gold)' }}>Patients, Hospitals & Pharmacies</span>
          </h1>

          <p style={{ fontSize: '1.15rem', opacity: 0.9, lineHeight: '1.6', marginBottom: '2rem' }}>
            HealNova connects patient care, doctor roster scheduling, QR appointment check-ins, xAI Grok symptom triage, and pharmacy stock invoicing into one high-performance system.
          </p>

          {/* Signature ECG Stroke Accent on Hero */}
          <ECGPulseAccent width="100%" height="45" />

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link to="/register" className="btn btn-gold" style={{ padding: '0.85rem 1.8rem' }}>
              Get Started <ArrowRight size={18} />
            </Link>
            <button onClick={onOpenSOS} className="btn btn-danger" style={{ padding: '0.85rem 1.6rem', fontWeight: 700 }}>
              <AlertTriangle size={18} /> Emergency SOS Call
            </button>
          </div>
        </div>
      </section>

      {/* Role Portals Grid */}
      <section>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ marginBottom: '0.6rem' }}>Four Specialized Portals</h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: '1.05rem' }}>
            Tailored dashboard workflows designed specifically for every stakeholder in the healthcare ecosystem.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {/* Patient Portal Card */}
          <div className="card" style={{ borderTop: '4px solid var(--role-patient)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'var(--primary-light)', color: 'var(--primary-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <UserCheck size={26} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Patient Portal</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', marginBottom: '1.2rem', lineHeight: '1.5' }}>
              Book appointments with QR check-in, consult xAI Grok specialist personas, view medical records, and order medications.
            </p>

            <Link to="/login?role=patient" className="btn btn-secondary" style={{ width: '100%' }}>
              Patient Login <ArrowRight size={16} />
            </Link>
          </div>

          {/* Hospital Staff Portal Card */}
          <div className="card" style={{ borderTop: '4px solid var(--role-staff)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: '#e6f0fa', color: '#1d4e89', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Stethoscope size={26} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Hospital Staff</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', marginBottom: '1.2rem', lineHeight: '1.5' }}>
              Manage doctor shifts & rosters, admit patients, verify QR appointment codes, and issue printable discharge summaries.
            </p>

            <Link to="/login?role=staff" className="btn btn-secondary" style={{ width: '100%' }}>
              Staff Login <ArrowRight size={16} />
            </Link>
          </div>

          {/* Pharmacy Portal Card */}
          <div className="card" style={{ borderTop: '4px solid var(--role-pharmacy)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: '#f3ebfc', color: '#6b3fa0', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <ShoppingBag size={26} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Medical Shop / Pharmacy</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', marginBottom: '1.2rem', lineHeight: '1.5' }}>
              Track inventory with low-stock alerts, generate stock-in supplier invoices, and process patient medicine orders.
            </p>

            <Link to="/login?role=pharmacy" className="btn btn-secondary" style={{ width: '100%' }}>
              Pharmacy Login <ArrowRight size={16} />
            </Link>
          </div>

          {/* Admin Portal Card */}
          <div className="card" style={{ borderTop: '4px solid var(--role-admin)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: '#eaeaea', color: '#3a3f37', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Shield size={26} />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Platform Admin</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', marginBottom: '1.2rem', lineHeight: '1.5' }}>
              Oversee hospitals, doctors, registered patients, and pharmacies across system data tables with live metric analytics.
            </p>

            <Link to="/login?role=admin" className="btn btn-secondary" style={{ width: '100%' }}>
              Admin Login <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Core Features Highlight */}
      <section className="card" style={{ padding: '2.5rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Platform Capabilities</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.8rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Bot size={28} style={{ color: 'var(--primary-teal)', shrink: 0 }} />
            <div>
              <h4 style={{ marginBottom: '0.3rem' }}>xAI Grok Symptom Triage</h4>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                Consult cardiology, dermatology, neurology, pediatrics, and general medicine AI personas with persistent chat history.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <QrCode size={28} style={{ color: 'var(--accent-gold)', shrink: 0 }} />
            <div>
              <h4 style={{ marginBottom: '0.3rem' }}>QR Check-In Codes</h4>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                Instant QR pass generation for scheduled appointments with hospital staff scanner verification.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <AlertTriangle size={28} style={{ color: '#d93838', shrink: 0 }} />
            <div>
              <h4 style={{ marginBottom: '0.3rem' }}>Geolocation SOS Emergency</h4>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                One-click browser GPS positioning dispatch to emergency services and emergency contacts.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <Building2 size={28} style={{ color: '#1d4e89', shrink: 0 }} />
            <div>
              <h4 style={{ marginBottom: '0.3rem' }}>Discharge Summaries & Invoicing</h4>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                Generate printable hospital discharge summaries and manage pharmacy stock-in supplier invoices.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
