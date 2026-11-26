/**
 * ServiceVisuals - Lightweight inline SVG visuals for the services showcase
 * Each visual is <2KB, uses CSS tokens, aria-hidden, responds to reduced motion
 */

import React from 'react';

export function WebDevelopmentVisual({ isActive }) {
  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true">
      <rect x="20" y="20" width="360" height="200" rx="12" fill="rgba(13,158,130,0.08)" stroke="rgba(13,158,130,0.25)" strokeWidth="1.5"/>
      <rect x="20" y="20" width="360" height="40" rx="12" fill="rgba(13,158,130,0.12)"/>
      <circle cx="45" cy="40" r="6" fill="rgba(13,158,130,0.4)"/>
      <circle cx="65" cy="40" r="6" fill="rgba(13,158,130,0.4)"/>
      <circle cx="85" cy="40" r="6" fill="rgba(13,158,130,0.4)"/>
      <rect x="120" y="32" width="140" height="16" rx="8" fill="rgba(13,158,130,0.15)"/>
      
      <rect x="40" y="80" width="320" height="60" rx="8" fill="rgba(13,158,130,0.1)" className={isActive ? 'shimmer-pulse' : ''} style={{ animationDelay: '0s' }}/>
      <rect x="40" y="155" width="150" height="12" rx="6" fill="rgba(13,158,130,0.12)" className={isActive ? 'shimmer-pulse' : ''} style={{ animationDelay: '0.3s' }}/>
      <rect x="40" y="175" width="200" height="12" rx="6" fill="rgba(13,158,130,0.1)" className={isActive ? 'shimmer-pulse' : ''} style={{ animationDelay: '0.6s' }}/>
      
      {isActive && (
        <g className="score-counter">
          <circle cx="340" cy="100" r="30" fill="rgba(13,158,130,0.2)" stroke="rgba(13,158,130,0.5)" strokeWidth="3"/>
          <text x="340" y="108" textAnchor="middle" fill="rgba(13,158,130,1)" fontSize="20" fontWeight="700" fontFamily="JetBrains Mono, monospace">100</text>
        </g>
      )}
    </svg>
  );
}

export function MobileAppsVisual({ isActive }) {
  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true">
      <rect x="120" y="20" width="160" height="200" rx="20" fill="rgba(13,158,130,0.08)" stroke="rgba(13,158,130,0.25)" strokeWidth="1.5"/>
      <rect x="120" y="30" width="160" height="30" rx="15" fill="rgba(13,158,130,0.1)"/>
      <rect x="130" y="70" width="140" height="60" rx="12" fill="rgba(13,158,130,0.12)" className={isActive ? 'card-scroll' : ''} style={{ animationDelay: '0s' }}/>
      <rect x="130" y="140" width="140" height="60" rx="12" fill="rgba(13,158,130,0.1)" className={isActive ? 'card-scroll' : ''} style={{ animationDelay: '0.5s' }}/>
      
      {isActive && (
        <g className="notification-pop">
          <rect x="90" y="50" width="100" height="40" rx="20" fill="rgba(13,158,130,0.95)" stroke="rgba(13,158,130,1)" strokeWidth="1.5"/>
          <circle cx="110" cy="70" r="8" fill="white"/>
          <text x="130" y="75" fill="white" fontSize="12" fontWeight="600">New</text>
        </g>
      )}
    </svg>
  );
}

export function ERPSystemsVisual({ isActive }) {
  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true">
      <rect x="40" y="40" width="100" height="80" rx="12" fill="rgba(13,158,130,0.08)" stroke="rgba(13,158,130,0.3)" strokeWidth="1.5"/>
      <text x="90" y="85" textAnchor="middle" fill="rgba(13,158,130,0.8)" fontSize="12" fontWeight="600">Finance</text>
      
      <rect x="260" y="40" width="100" height="80" rx="12" fill="rgba(13,158,130,0.08)" stroke="rgba(13,158,130,0.3)" strokeWidth="1.5"/>
      <text x="310" y="85" textAnchor="middle" fill="rgba(13,158,130,0.8)" fontSize="12" fontWeight="600">HR</text>
      
      <rect x="40" y="140" width="100" height="80" rx="12" fill="rgba(13,158,130,0.08)" stroke="rgba(13,158,130,0.3)" strokeWidth="1.5"/>
      <text x="90" y="185" textAnchor="middle" fill="rgba(13,158,130,0.8)" fontSize="12" fontWeight="600">Inventory</text>
      
      <rect x="260" y="140" width="100" height="80" rx="12" fill="rgba(13,158,130,0.08)" stroke="rgba(13,158,130,0.3)" strokeWidth="1.5"/>
      <text x="310" y="185" textAnchor="middle" fill="rgba(13,158,130,0.8)" fontSize="12" fontWeight="600">Sales</text>
      
      <line x1="140" y1="80" x2="260" y2="80" stroke="rgba(13,158,130,0.3)" strokeWidth="2"/>
      <line x1="90" y1="120" x2="90" y2="140" stroke="rgba(13,158,130,0.3)" strokeWidth="2"/>
      <line x1="310" y1="120" x2="310" y2="140" stroke="rgba(13,158,130,0.3)" strokeWidth="2"/>
      <line x1="140" y1="180" x2="260" y2="180" stroke="rgba(13,158,130,0.3)" strokeWidth="2"/>
      
      {isActive && (
        <>
          <circle cx="140" cy="80" r="6" fill="rgba(13,158,130,1)" className="data-pulse" style={{ animationDelay: '0s' }}/>
          <circle cx="90" cy="120" r="6" fill="rgba(13,158,130,1)" className="data-pulse" style={{ animationDelay: '0.5s' }}/>
          <circle cx="310" cy="140" r="6" fill="rgba(13,158,130,1)" className="data-pulse" style={{ animationDelay: '1s' }}/>
        </>
      )}
    </svg>
  );
}

export function CRMSolutionsVisual({ isActive }) {
  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true">
      <rect x="30" y="40" width="100" height="180" rx="8" fill="rgba(13,158,130,0.05)" stroke="rgba(13,158,130,0.2)" strokeWidth="1.5"/>
      <text x="80" y="30" textAnchor="middle" fill="rgba(13,158,130,0.7)" fontSize="11" fontWeight="600">Lead</text>
      
      <rect x="150" y="40" width="100" height="180" rx="8" fill="rgba(13,158,130,0.05)" stroke="rgba(13,158,130,0.2)" strokeWidth="1.5"/>
      <text x="200" y="30" textAnchor="middle" fill="rgba(13,158,130,0.7)" fontSize="11" fontWeight="600">Qualified</text>
      
      <rect x="270" y="40" width="100" height="180" rx="8" fill="rgba(13,158,130,0.05)" stroke="rgba(13,158,130,0.2)" strokeWidth="1.5"/>
      <text x="320" y="30" textAnchor="middle" fill="rgba(13,158,130,0.7)" fontSize="11" fontWeight="600">Won</text>
      
      <rect x="40" y="60" width="80" height="40" rx="6" fill="rgba(13,158,130,0.15)" stroke="rgba(13,158,130,0.3)" strokeWidth="1.5" className={isActive ? 'deal-move' : ''}/>
      <text x="80" y="85" textAnchor="middle" fill="rgba(13,158,130,0.9)" fontSize="10" fontWeight="600">Deal #1</text>
    </svg>
  );
}

export function DataBIVisual({ isActive }) {
  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true">
      <rect x="60" y="180" width="40" height="40" rx="4" fill="rgba(13,158,130,0.3)" className={isActive ? 'bar-grow' : ''} style={{ animationDelay: '0s', transformOrigin: '80px 200px' }}/>
      <rect x="120" y="140" width="40" height="80" rx="4" fill="rgba(13,158,130,0.4)" className={isActive ? 'bar-grow' : ''} style={{ animationDelay: '0.2s', transformOrigin: '140px 200px' }}/>
      <rect x="180" y="100" width="40" height="120" rx="4" fill="rgba(13,158,130,0.5)" className={isActive ? 'bar-grow' : ''} style={{ animationDelay: '0.4s', transformOrigin: '200px 200px' }}/>
      <rect x="240" y="120" width="40" height="100" rx="4" fill="rgba(13,158,130,0.4)" className={isActive ? 'bar-grow' : ''} style={{ animationDelay: '0.6s', transformOrigin: '260px 200px' }}/>
      <rect x="300" y="80" width="40" height="140" rx="4" fill="rgba(13,158,130,0.6)" className={isActive ? 'bar-grow' : ''} style={{ animationDelay: '0.8s', transformOrigin: '320px 200px' }}/>
      
      {isActive && (
        <circle cx="80" cy="160" r="5" fill="rgba(13,158,130,1)" className="chart-dot">
          <animate attributeName="cx" values="80;140;200;260;320" dur="3s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="160;120;80;100;60" dur="3s" repeatCount="indefinite"/>
        </circle>
      )}
    </svg>
  );
}

export function AIChatbotVisual({ isActive }) {
  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true">
      <rect x="50" y="40" width="180" height="50" rx="20" fill="rgba(13,158,130,0.1)" stroke="rgba(13,158,130,0.25)" strokeWidth="1.5" className={isActive ? 'chat-appear' : ''} style={{ animationDelay: '0s' }}/>
      <text x="140" y="70" textAnchor="middle" fill="rgba(13,158,130,0.7)" fontSize="12">Hello! How can I help?</text>
      
      <rect x="170" y="110" width="180" height="50" rx="20" fill="rgba(13,158,130,0.15)" stroke="rgba(13,158,130,0.3)" strokeWidth="1.5" className={isActive ? 'chat-appear' : ''} style={{ animationDelay: '0.8s' }}/>
      <text x="260" y="140" textAnchor="middle" fill="rgba(13,158,130,0.8)" fontSize="12">I need a web app</text>
      
      <rect x="50" y="180" width="200" height="40" rx="20" fill="rgba(13,158,130,0.2)" stroke="rgba(13,158,130,0.4)" strokeWidth="1.5" className={isActive ? 'chat-appear' : ''} style={{ animationDelay: '1.6s' }}/>
      
      {isActive && (
        <g className="typing-dots">
          <circle cx="90" cy="200" r="4" fill="rgba(13,158,130,0.6)"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.4s" repeatCount="indefinite" begin="0s"/></circle>
          <circle cx="110" cy="200" r="4" fill="rgba(13,158,130,0.6)"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.4s" repeatCount="indefinite" begin="0.2s"/></circle>
          <circle cx="130" cy="200" r="4" fill="rgba(13,158,130,0.6)"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.4s" repeatCount="indefinite" begin="0.4s"/></circle>
        </g>
      )}
      
      <circle cx="340" cy="60" r="30" fill="rgba(13,158,130,0.1)" stroke="rgba(13,158,130,0.3)" strokeWidth="2" className={isActive ? 'node-glow' : ''}/>
      <circle cx="340" cy="140" r="25" fill="rgba(13,158,130,0.08)" stroke="rgba(13,158,130,0.25)" strokeWidth="2" className={isActive ? 'node-glow' : ''} style={{ animationDelay: '0.3s' }}/>
      <circle cx="320" cy="200" r="20" fill="rgba(13,158,130,0.06)" stroke="rgba(13,158,130,0.2)" strokeWidth="2" className={isActive ? 'node-glow' : ''} style={{ animationDelay: '0.6s' }}/>
    </svg>
  );
}

export const visualComponents = {
  'web-development': WebDevelopmentVisual,
  'mobile-apps': MobileAppsVisual,
  'erp-systems': ERPSystemsVisual,
  'crm-solutions': CRMSolutionsVisual,
  'data-bi': DataBIVisual,
  'ai-chatbot': AIChatbotVisual,
};

export function getServiceVisual(slug) {
  return visualComponents[slug] || WebDevelopmentVisual;
}
