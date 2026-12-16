import React from 'react';
import { OrganDefinition } from '../utils/ultrasoundEngine';

interface OrganIconProps {
  name: OrganDefinition['iconName'] | 'probe';
  className?: string;
}

export const OrganIcon: React.FC<OrganIconProps> = ({ name, className = 'w-4 h-4' }) => {
  switch (name) {
    case 'probe':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M9 3h6l1 5H8L9 3Z" />
          <path d="M5 19a9 9 0 0 1 14 0" />
          <path d="M7.5 15.5a5.5 5.5 0 0 1 9 0" />
          <path d="M12 8v3" />
        </svg>
      );
    case 'liver':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 10c0-3.5 3-6 7.5-6 4.5 0 8.5 2 8.5 5.5 0 4-4.5 8.5-11 9.5-3 .4-5-1.5-5-4.5V10Z" />
          <path d="M12 4.5v9" />
        </svg>
      );
    case 'gallbladder':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3c1.5 0 2.5 1 2.5 2.5 0 1-.5 2-.5 3 2.5 1.8 4 4.5 4 7.2a6 6 0 1 1-12 0c0-2.7 1.5-5.4 4-7.2 0-1-.5-2-.5-3C9.5 4 10.5 3 12 3Z" />
        </svg>
      );
    case 'pancreas':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 13.5c0-2.5 2-4.5 4.8-4.5 2.2 0 4.2-.8 6.7-2 2.2-1 4.5.2 4.5 2.4 0 2-1.6 3.6-3.8 4.4-2.5.9-4.7 2.2-6.7 3.4C7 18.8 4 16.8 4 13.5Z" />
          <path d="M8 13.5h6" />
        </svg>
      );
    case 'kidneys':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8.5 5C5.5 5 3.5 7.6 3.5 11.5S5.5 18 8.5 18c2 0 3-.9 3-2.5 0-1.2-1-2-1-3.5s1-2.3 1-3.5C11.5 5.9 10.5 5 8.5 5Z" />
          <path d="M15.5 5c3 0 5 2.6 5 6.5S18.5 18 15.5 18c-2 0-3-.9-3-2.5 0-1.2 1-2 1-3.5s-1-2.3-1-3.5c0-1.6 1-2.5 3-2.5Z" />
        </svg>
      );
    case 'spleen':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M15 4c-5 0-9 4-9 9.5C6 17.5 8.5 20 12 20c3.5 0 6-2.8 6-6.5 0-2-1.5-3.2-1.5-5C16.5 6.5 17.5 4 15 4Z" />
          <path d="M10 12h4" />
        </svg>
      );
    case 'bladder':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6 9c0-2.5 2.7-4.5 6-4.5s6 2 6 4.5c0 4.5-3.5 8-6 10.5C9.5 17 6 13.5 6 9Z" />
          <path d="M8 4l2 1.5M16 4l-2 1.5" />
        </svg>
      );
    case 'aorta':
    case 'vascular':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3v10" />
          <path d="M12 13l-4.5 7" />
          <path d="M12 13l4.5 7" />
          <circle cx="12" cy="11" r="2.5" />
        </svg>
      );
    case 'prostate':
    case 'uterus':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 6c3.5 0 6 2.2 6 5.2 0 3.5-3 6.8-6 8.8-3-2-6-5.3-6-8.8C6 8.2 8.5 6 12 6Z" />
          <path d="M12 6v14" />
        </svg>
      );
    case 'thyroid':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M7.5 5C5 5 4 7.5 4 11s1.5 7 4 7c1.8 0 2.8-1.5 4-3.5 1.2 2 2.2 3.5 4 3.5 2.5 0 4-3.5 4-7s-1-6-3.5-6c-1.8 0-3 2-4.5 4.2C10.5 7 9.3 5 7.5 5Z" />
        </svg>
      );
    case 'muscle':
    case 'layers':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M3 7h18M3 12h18M3 17h18" />
        </svg>
      );
    case 'notes':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
  }
};
