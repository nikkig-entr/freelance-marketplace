/**
 * Hero Scroll Scene - 3D Hero with cinematic scroll
 * Shows the main landing page with 3D hero animation and smooth scroll
 */

import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneProps } from './types';

export interface HeroScrollProps extends SceneProps {
  scrollProgress: number; // 0-1
}

export const HeroScroll: React.FC<HeroScrollProps> = ({
  scrollProgress,
  width = 1080,
  height = 1920,
  startFrame = 0,
  durationInFrames = 150
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Calculate local progress
  const localProgress = interpolate(
    frame - startFrame,
    [0, durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Combine with external scroll progress
  const progress = Math.min(1, localProgress + scrollProgress * 0.3);

  // 3D Hero elements animation
  const heroScale = interpolate(progress, [0, 0.3, 1], [1.1, 1, 0.85]);
  const heroTranslateY = interpolate(progress, [0, 1], [0, -200]);
  const heroOpacity = interpolate(progress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  // Floating particles
  const particleOffset = (progress * 100) % 100;

  // Text reveal animation
  const headlineOpacity = interpolate(progress, [0, 0.2, 0.7, 1], [0, 1, 1, 0]);
  const headlineTranslateY = interpolate(progress, [0, 0.3], [50, 0]);
  const subheadOpacity = interpolate(progress, [0.1, 0.3, 0.8, 1], [0, 1, 1, 0]);
  const ctaOpacity = interpolate(progress, [0.3, 0.5, 0.9, 1], [0, 1, 1, 0]);

  // Scroll indicator
  const scrollIndicatorOpacity = interpolate(progress, [0, 0.4, 0.6, 1], [0, 1, 0, 0]);
  const scrollIndicatorBounce = Math.sin(progress * Math.PI * 4) * 10;

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%)',
        fontFamily: 'Montserrat, system-ui, sans-serif',
        color: 'white'
      }}
    >
      {/* Background grid/particles */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `
            radial-gradient(circle at 20% 50%, rgba(0, 212, 255, 0.08) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 0, 128, 0.06) 0%, transparent 50%),
            radial-gradient(circle at 50% 80%, rgba(0, 255, 136, 0.05) 0%, transparent 50%)
          `,
          transform: `translateY(${particleOffset}px)`
        }}
      />

      {/* Geometric shapes */}
      <div
        style={{
          position: 'absolute',
          top: '10%',
          right: '5%',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(255, 0, 128, 0.1))',
          filter: 'blur(60px)',
          transform: `scale(${heroScale}) translateY(${heroTranslateY * 0.5}px)`,
          opacity: heroOpacity
        }}
      />

      <div
        style={{
          position: 'absolute',
          bottom: '20%',
          left: '5%',
          width: 200,
          height: 200,
          borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
          background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.08), rgba(0, 212, 255, 0.08))',
          filter: 'blur(40px)',
          transform: `rotate(${progress * 360}deg) scale(${heroScale})`,
          opacity: heroOpacity
        }}
      />

      {/* Main content */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) translateY(${heroTranslateY}px)`,
          textAlign: 'center',
          zIndex: 10,
          opacity: heroOpacity
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 24,
            opacity: headlineOpacity,
            transform: `translateY(${headlineTranslateY}px)`
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #00d4ff, #ff0080)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>
            Freelance<span style={{ background: 'linear-gradient(135deg, #00d4ff, #ff0080)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Marketplace</span>
          </span>
        </div>

        {/* Headline */}
        <h1
          style={{
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: 20,
            letterSpacing: -2,
            opacity: headlineOpacity,
            transform: `translateY(${headlineTranslateY}px)`,
            background: 'linear-gradient(180deg, #ffffff 0%, #00d4ff 50%, #ff0080 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          Build Your Dream{' '}
          <br />
          <span style={{ fontSize: 52 }}>Team</span>
          <br />
          <span style={{ fontSize: 48, fontWeight: 700 }}>Instantly</span>
        </h1>

        {/* Subheadline */}
        <p
          style={{
            fontSize: 22,
            fontWeight: 400,
            lineHeight: 1.6,
            maxWidth: 700,
            margin: '0 auto 36px',
            opacity: subheadOpacity,
            color: 'rgba(255,255,255,0.8)'
          }}
        >
          Post a project → Get matched with vetted talent → Ship in days, not months.
          <br />
          <span style={{ color: '#00d4ff', fontWeight: 600 }}>Zero platform fees. Ever.</span>
        </p>

        {/* CTA Buttons */}
        <div
          style={{
            display: 'flex',
            gap: 16,
            justifyContent: 'center',
            flexWrap: 'wrap',
            opacity: ctaOpacity
          }}
        >
          <button
            style={{
              padding: '18px 40px',
              fontSize: 18,
              fontWeight: 700,
              borderRadius: 50,
              border: 'none',
              background: 'linear-gradient(135deg, #00d4ff, #0099cc)',
              color: 'white',
              cursor: 'pointer',
              boxShadow: '0 8px 32px rgba(0, 212, 255, 0.4)',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
          >
            Start Hiring Free
          </button>
          <button
            style={{
              padding: '18px 40px',
              fontSize: 18,
              fontWeight: 600,
              borderRadius: 50,
              border: '2px solid rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.05)',
              color: 'white',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)'
            }}
          >
            Browse Talent
          </button>
        </div>

        {/* Trust indicators */}
        <div
          style={{
            marginTop: 48,
            display: 'flex',
            gap: 40,
            justifyContent: 'center',
            flexWrap: 'wrap',
            opacity: subheadOpacity * 0.7
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#00d4ff' }}>50K+</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>Projects Posted</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#ff0080' }}>100K+</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>Verified Talent</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#00ff88' }}>$2M+</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>Paid to Freelancers</div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: 60,
          left: '50%',
          transform: `translateX(-50%) translateY(${scrollIndicatorBounce}px)`,
          opacity: scrollIndicatorOpacity,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)' }}>
          Scroll to explore
        </span>
        <div
          style={{
            width: 28,
            height: 48,
            border: '2px solid rgba(255,255,255,0.3)',
            borderRadius: 14,
            position: 'relative'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 8,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 6,
              height: 6,
              borderRadius: 3,
              background: 'white',
              animation: 'scrollBounce 1.5s ease-in-out infinite'
            }}
          />
        </div>
      </div>

      {/* Floating cards preview */}
      <div
        style={{
          position: 'absolute',
          bottom: -100,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 20,
          padding: '0 40px',
          transform: `translateY(${progress * 300 - 100}px)`,
          opacity: interpolate(progress, [0.5, 0.8, 1], [0, 1, 1]),
          pointerEvents: 'none'
        }}
      >
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              width: 280,
              height: 180,
              borderRadius: 20,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(20px)',
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 2,
                  background: i === 1 ? '#00d4ff' : i === 2 ? '#ff0080' : '#00ff88'
                }}
              />
              <span style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
                {['React Developer', 'UI/UX Designer', 'Backend Engineer'][i - 1]}
              </span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              {['$3,200/mo', '$4,500/mo', '$5,800/mo'][i - 1]}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
              {['12 proposals', '8 proposals', '15 proposals'][i - 1]} • Posted 2h ago
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes scrollBounce {
          0%, 100% { transform: translateX(-50%) translateY(0); opacity: 1; }
          50% { transform: translateX(-50%) translateY(16px); opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default HeroScroll;