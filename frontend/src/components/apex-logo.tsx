"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

export interface ApexLogoProps {
  variant?: 'landing' | 'loading';
  size?: 'small' | 'medium' | 'large';
  className?: string;
  enableIdleReanimation?: boolean;
  idleTimeoutMs?: number;
}

export function ApexLogo({ 
  variant = 'landing', 
  size = 'medium',
  className = '',
  enableIdleReanimation = false,
  idleTimeoutMs = 20000
}: ApexLogoProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Function to trigger animation
  const triggerAnimation = useCallback(() => {
    if (variant === 'landing') {
      setIsAnimating(false);
      // Force re-render to restart animation
      setAnimationKey(prev => prev + 1);
      setTimeout(() => setIsAnimating(true), 50);
    }
  }, [variant]);

  // Reset idle timer
  const resetIdleTimer = useCallback(() => {
    if (!enableIdleReanimation) return;
    
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    
    idleTimerRef.current = setTimeout(() => {
      triggerAnimation();
    }, idleTimeoutMs);
  }, [enableIdleReanimation, idleTimeoutMs, triggerAnimation]);

  // Initial animation trigger for landing page entrance
  useEffect(() => {
    if (variant === 'landing') {
      const timer = setTimeout(() => setIsAnimating(true), 100);
      return () => clearTimeout(timer);
    }
  }, [variant]);

  // Setup idle detection
  useEffect(() => {
    if (!enableIdleReanimation || variant !== 'landing') return;

    const handleUserActivity = () => {
      resetIdleTimer();
    };

    // Add event listeners for user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, handleUserActivity, true);
    });

    // Start initial timer
    resetIdleTimer();

    // Cleanup
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      events.forEach(event => {
        document.removeEventListener(event, handleUserActivity, true);
      });
    };
  }, [enableIdleReanimation, variant, resetIdleTimer]);

  // Size configurations
  const sizeConfig = {
    small: { width: '120px', height: '36px', fontSize: '24px' },
    medium: { width: '200px', height: '60px', fontSize: '40px' },
    large: { width: '280px', height: '84px', fontSize: '56px' }
  };

  const currentSize = sizeConfig[size];

  // Letter styling based on design spec
  const letterStyles = [
    { color: '#9ca3af', transform: 'translateX(0px) translateY(2px)' },    // A - gray-400
    { color: '#6b7280', transform: 'translateX(8px) translateY(-2px)' },   // P - gray-500  
    { color: '#4b5563', transform: 'translateX(16px) translateY(2px)' },   // E - gray-600
    { color: '#374151', transform: 'translateX(24px) translateY(-2px)' },  // X - gray-700
  ];

  const letters = ['A', 'P', 'E', 'X'];

  // Animation classes based on variant
  const getAnimationClass = (index: number) => {
    if (variant === 'landing') {
      return isAnimating ? `animate-slide-in-${index}` : 'opacity-0';
    } else if (variant === 'loading') {
      return `animate-pulse-${index}`;
    }
    return '';
  };

  return (
    <>
      <style jsx>{`
        .apex-logo {
          font-family: 'Arial', 'Helvetica', sans-serif;
          font-weight: bold;
          font-style: italic;
          letter-spacing: 4px;
          transform: skewX(-15deg);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .apex-letter {
          transition: all 0.3s ease;
          display: inline-block;
        }

        /* Landing page entrance animations */
        @keyframes slideInA {
          from { opacity: 0; transform: translateX(-50px) translateY(2px) scale(0.8); }
          to { opacity: 1; transform: translateX(0px) translateY(2px) scale(1); }
        }
        @keyframes slideInP {
          from { opacity: 0; transform: translateX(-42px) translateY(-2px) scale(0.8); }
          to { opacity: 1; transform: translateX(8px) translateY(-2px) scale(1); }
        }
        @keyframes slideInE {
          from { opacity: 0; transform: translateX(-34px) translateY(2px) scale(0.8); }
          to { opacity: 1; transform: translateX(16px) translateY(2px) scale(1); }
        }
        @keyframes slideInX {
          from { opacity: 0; transform: translateX(-26px) translateY(-2px) scale(0.8); }
          to { opacity: 1; transform: translateX(24px) translateY(-2px) scale(1); }
        }

        .animate-slide-in-0 {
          animation: slideInA 0.8s ease-out 0.1s both;
        }
        .animate-slide-in-1 {
          animation: slideInP 0.8s ease-out 0.3s both;
        }
        .animate-slide-in-2 {
          animation: slideInE 0.8s ease-out 0.5s both;
        }
        .animate-slide-in-3 {
          animation: slideInX 0.8s ease-out 0.7s both;
        }

        /* Loading page pulse animations */
        @keyframes pulseA {
          0%, 100% { opacity: 0.4; transform: translateX(0px) translateY(2px) scale(1); }
          25% { opacity: 1; transform: translateX(0px) translateY(2px) scale(1.1); }
        }
        @keyframes pulseP {
          0%, 100% { opacity: 0.4; transform: translateX(8px) translateY(-2px) scale(1); }
          50% { opacity: 1; transform: translateX(8px) translateY(-2px) scale(1.1); }
        }
        @keyframes pulseE {
          0%, 100% { opacity: 0.4; transform: translateX(16px) translateY(2px) scale(1); }
          75% { opacity: 1; transform: translateX(16px) translateY(2px) scale(1.1); }
        }
        @keyframes pulseX {
          0%, 100% { opacity: 0.4; transform: translateX(24px) translateY(-2px) scale(1); }
          100% { opacity: 1; transform: translateX(24px) translateY(-2px) scale(1.1); }
        }

        .animate-pulse-0 {
          animation: pulseA 2s ease-in-out infinite;
        }
        .animate-pulse-1 {
          animation: pulseP 2s ease-in-out infinite;
        }
        .animate-pulse-2 {
          animation: pulseE 2s ease-in-out infinite;
        }
        .animate-pulse-3 {
          animation: pulseX 2s ease-in-out infinite;
        }

        /* Hover effects */
        .apex-logo:hover .apex-letter {
          transform: scale(1.05);
        }

        .apex-logo:hover .apex-letter:nth-child(1) {
          transform: translateX(0px) translateY(2px) scale(1.05);
        }
        .apex-logo:hover .apex-letter:nth-child(2) {
          transform: translateX(8px) translateY(-2px) scale(1.05);
        }
        .apex-logo:hover .apex-letter:nth-child(3) {
          transform: translateX(16px) translateY(2px) scale(1.05);
        }
        .apex-logo:hover .apex-letter:nth-child(4) {
          transform: translateX(24px) translateY(-2px) scale(1.05);
        }
      `}</style>
      
      <div 
        className={`apex-logo ${className}`}
        style={{
          width: currentSize.width,
          height: currentSize.height,
          fontSize: currentSize.fontSize,
        }}
      >
        {letters.map((letter, index) => (
          <span
            key={`${letter}-${animationKey}`}
            className={`apex-letter ${getAnimationClass(index)}`}
            style={{
              color: letterStyles[index].color,
              transform: letterStyles[index].transform,
            }}
          >
            {letter}
          </span>
        ))}
      </div>
    </>
  );
}

export default ApexLogo;