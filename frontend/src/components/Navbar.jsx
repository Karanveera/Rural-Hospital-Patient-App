import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Activity,
  Calendar,
  FileText,
  Bot,
  ShoppingBag,
  AlertTriangle,
  User,
  LogOut,
  Menu,
  X,
  Globe,
  Shield,
  Stethoscope,
  Building2,
  PackageCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const Navbar = ({ onOpenSOS }) => {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const renderRoleNavLinks = () => {
    if (!user) {
      return (
        <>
          <li>
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              {t('home')}
            </Link>
          </li>
          <li>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.4rem 1rem' }}>
              {t('login')}
            </Link>
          </li>
          <li>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.4rem 1rem' }}>
              {t('register')}
            </Link>
          </li>
        </>
      );
    }

    if (user.role === 'patient') {
      return (
        <>
          <li>
            <Link to="/patient/dashboard" className={`nav-link ${isActive('/patient/dashboard') ? 'active' : ''}`}>
              <Activity size={18} /> {t('home')}
            </Link>
          </li>
          <li>
            <Link to="/patient/appointments" className={`nav-link ${isActive('/patient/appointments') ? 'active' : ''}`}>
              <Calendar size={18} /> {t('appointments')}
            </Link>
          </li>
          <li>
            <Link to="/patient/history" className={`nav-link ${isActive('/patient/history') ? 'active' : ''}`}>
              <FileText size={18} /> {t('medicalHistory')}
            </Link>
          </li>
          <li>
            <Link to="/patient/ai-consultation" className={`nav-link ${isActive('/patient/ai-consultation') ? 'active' : ''}`}>
              <Bot size={18} /> {t('aiConsultation')}
            </Link>
          </li>
          <li>
            <Link to="/patient/pharmacy" className={`nav-link ${isActive('/patient/pharmacy') ? 'active' : ''}`}>
              <ShoppingBag size={18} /> {t('pharmacyShop')}
            </Link>
          </li>
        </>
      );
    }

    if (user.role === 'ambulance') {
      return (
        <>
          <li>
            <Link to="/ambulance/dashboard" className={`nav-link ${isActive('/ambulance/dashboard') ? 'active' : ''}`} style={{ color: '#d93838', fontWeight: 700 }}>
              <Truck size={18} /> Ambulance Command
            </Link>
          </li>
        </>
      );
    }

    if (user.role === 'staff') {
      return (
        <>
          <li>
            <Link to="/staff/dashboard" className={`nav-link ${isActive('/staff/dashboard') ? 'active' : ''}`}>
              <Activity size={18} /> Dashboard
            </Link>
          </li>
          <li>
            <Link to="/staff/sos-control" className={`nav-link ${isActive('/staff/sos-control') ? 'active' : ''}`} style={{ color: '#d93838', fontWeight: 700 }}>
              <ShieldAlert size={18} /> SOS Control Room
            </Link>
          </li>
          <li>
            <Link to="/staff/roster" className={`nav-link ${isActive('/staff/roster') ? 'active' : ''}`}>
              <Stethoscope size={18} /> Doctor Roster
            </Link>
          </li>
          <li>
            <Link to="/staff/admissions" className={`nav-link ${isActive('/staff/admissions') ? 'active' : ''}`}>
              <Building2 size={18} /> Admissions & Discharge
            </Link>
          </li>
          <li>
            <Link to="/staff/appointments" className={`nav-link ${isActive('/staff/appointments') ? 'active' : ''}`}>
              <Calendar size={18} /> Check-In Scanner
            </Link>
          </li>
          <li>
            <Link to="/staff/patient-records" className={`nav-link ${isActive('/staff/patient-records') ? 'active' : ''}`}>
              <FileText size={18} /> Patient Records
            </Link>
          </li>
        </>
      );
    }

    if (user.role === 'pharmacy') {
      return (
        <>
          <li>
            <Link to="/pharmacy/dashboard" className={`nav-link ${isActive('/pharmacy/dashboard') ? 'active' : ''}`}>
              <Activity size={18} /> Inventory Overview
            </Link>
          </li>
          <li>
            <Link to="/pharmacy/inventory" className={`nav-link ${isActive('/pharmacy/inventory') ? 'active' : ''}`}>
              <PackageCheck size={18} /> Stock-In Invoicing
            </Link>
          </li>
          <li>
            <Link to="/pharmacy/catalog" className={`nav-link ${isActive('/pharmacy/catalog') ? 'active' : ''}`}>
              <ShoppingBag size={18} /> Product Catalog
            </Link>
          </li>
          <li>
            <Link to="/pharmacy/orders" className={`nav-link ${isActive('/pharmacy/orders') ? 'active' : ''}`}>
              <FileText size={18} /> Patient Orders
            </Link>
          </li>
        </>
      );
    }

    if (user.role === 'admin') {
      return (
        <>
          <li>
            <Link to="/admin/dashboard" className={`nav-link ${isActive('/admin/dashboard') ? 'active' : ''}`}>
              <Shield size={18} /> Platform Admin
            </Link>
          </li>
          <li>
            <Link to="/admin/sos-log" className={`nav-link ${isActive('/admin/sos-log') ? 'active' : ''}`} style={{ color: '#d93838', fontWeight: 700 }}>
              <ShieldAlert size={18} /> SOS Fleet Log
            </Link>
          </li>
          <li>
            <Link to="/admin/hospitals" className={`nav-link ${isActive('/admin/hospitals') ? 'active' : ''}`}>
              <Building2 size={18} /> Hospitals
            </Link>
          </li>
          <li>
            <Link to="/admin/doctors" className={`nav-link ${isActive('/admin/doctors') ? 'active' : ''}`}>
              <Stethoscope size={18} /> Doctors
            </Link>
          </li>
          <li>
            <Link to="/admin/patients" className={`nav-link ${isActive('/admin/patients') ? 'active' : ''}`}>
              <User size={18} /> Patients
            </Link>
          </li>
          <li>
            <Link to="/admin/shops" className={`nav-link ${isActive('/admin/shops') ? 'active' : ''}`}>
              <ShoppingBag size={18} /> Shops
            </Link>
          </li>
        </>
      );
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <span className="brand-icon">
            <Activity size={24} />
          </span>
          <span>Heal<span style={{ color: 'var(--accent-gold)' }}>Nova</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="nav-menu desktop-only">
          {renderRoleNavLinks()}
        </ul>

        {/* User & Controls Actions */}
        <div className="nav-actions">
          {/* Language Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Globe size={16} style={{ color: 'var(--ink-muted)' }} />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="lang-select"
              aria-label="Language Selector"
            >
              <option value="en">EN</option>
              <option value="es">ES</option>
              <option value="hi">HI</option>
              <option value="fr">FR</option>
            </select>
          </div>

          {/* SOS Button for Patient Role */}
          {user && user.role === 'patient' && (
            <button
              onClick={onOpenSOS}
              className="btn btn-danger"
              style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem', fontWeight: 700 }}
            >
              <AlertTriangle size={16} /> SOS
            </button>
          )}

          {/* User Profile & Role Info */}
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className={`role-badge ${user.role}`}>
                {user.role}
              </span>
              <button
                onClick={handleLogout}
                className="btn btn-secondary"
                title={t('logout')}
                style={{ padding: '0.4rem 0.8rem', minHeight: '36px' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          )}

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn btn-secondary hamburger-btn"
            style={{ display: 'none', padding: '0.4rem', minHeight: '40px' }}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{ padding: '1rem 0', borderTop: '1px solid var(--border-hairline)', marginTop: '0.5rem' }}>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {renderRoleNavLinks()}
          </ul>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
