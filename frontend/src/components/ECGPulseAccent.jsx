import React from 'react';

const ECGPulseAccent = ({ width = "100%", height = "40", className = "" }) => {
  return (
    <div className={`ecg-stroke-container ${className}`}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 500 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: 'visible' }}
      >
        <path
          className="ecg-path"
          d="M0 30H120L130 15L140 45L155 5L170 55L185 25L195 35L205 30H500"
        />
      </svg>
    </div>
  );
};

export default ECGPulseAccent;
