import React from 'react';

export const Background: React.FC = () => (
  <div className="ambient" aria-hidden="true">
    <div className="ambient-blob b1" />
    <div className="ambient-blob b2" />
    <div className="ambient-blob b3" />
    <svg className="ambient-wave" viewBox="0 0 320 320" fill="none">
      <circle className="ambient-ring" cx="160" cy="160" r="110" />
      <circle className="ambient-ring" cx="160" cy="160" r="110" />
      <circle className="ambient-ring" cx="160" cy="160" r="110" />
      <path
        d="M136 108v104l48-36-48-32m0 68 48 32-48-32"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);
