import React from 'react';
import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

const AlertMessage = ({ type = 'info', message, onClose }) => {
  if (!message) return null;

  const styles = {
    error: { bg: '#fde8e8', color: '#c82323', border: '1px solid rgba(200, 35, 35, 0.3)', icon: <AlertCircle size={20} /> },
    success: { bg: '#e6f7ed', color: '#1e7e44', border: '1px solid rgba(30, 126, 68, 0.3)', icon: <CheckCircle size={20} /> },
    warning: { bg: '#fff8e6', color: '#b87c00', border: '1px solid rgba(184, 124, 0, 0.3)', icon: <AlertTriangle size={20} /> },
    info: { bg: '#e4efeb', color: '#0f5c4e', border: '1px solid rgba(15, 92, 78, 0.3)', icon: <Info size={20} /> }
  };

  const current = styles[type] || styles.info;

  return (
    <div
      style={{
        background: current.bg,
        color: current.color,
        border: current.border,
        padding: '0.85rem 1.2rem',
        borderRadius: 'var(--radius-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.8rem',
        marginBottom: '1.25rem',
        fontWeight: 500,
        fontSize: '0.92rem'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        {current.icon}
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          style={{ color: current.color, fontWeight: 700, padding: '0 0.4rem', cursor: 'pointer' }}
        >
          &times;
        </button>
      )}
    </div>
  );
};

export default AlertMessage;
