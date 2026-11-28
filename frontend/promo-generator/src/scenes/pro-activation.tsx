/**
 * Pro Activation Scene - Free PRO for first 200 users
 * Shows the PRO upgrade flow with countdown, benefits, and CTA
 */

import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneProps } from './types';

export interface ProActivationProps extends SceneProps {
  scrollProgress: number;
}

const proBenefits = [
  {
    icon: '∞',
    title: 'Unlimited Projects',
    description: 'Post unlimited projects with no restrictions',
    highlight: 'No monthly limits'
  },
  {
    icon: '0%',
    title: 'Zero Platform Fees',
    description: 'Keep 100% of your earnings, forever',
    highlight: 'Save $500+/project'
  },
  {
    icon: '⚡',
    title: 'Priority Matching',
    description: 'Get matched with top talent 3x faster',
    highlight: 'Average 2.4 hours to first proposal'
  },
  {
    icon: '🛡️',
    title: 'Pro Dispute Protection',
    description: 'Free mediation & escrow protection',
    highlight: '$10K coverage included'
  },
  {
    icon: '📊',
    title: 'Advanced Analytics',
    description: 'Market insights, rate benchmarks, trends',
    highlight: 'Data-driven hiring decisions'
  },
  {
    icon: '🎯',
    title: 'Direct Contact Access',
    description: 'Message talent directly before hiring',
    highlight: 'No communication barriers'
  },
  {
    icon: '🔍',
    title: 'Enhanced Search',
    description: 'AI-powered talent discovery & filters',
    highlight: 'Find perfect matches in seconds'
  },
  {
    icon: '💎',
    title: 'Verified Pro Badge',
    description: 'Stand out to top-tier freelancers',
    highlight: 'Attract 40% more quality proposals'
  }
];

export const ProActivation: React.FC<ProActivationProps> = ({
  scrollProgress,
  width = 1080,
  height = 1920,
  startFrame = 0,
  durationInFrames = 300
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localProgress = interpolate(
    frame - startFrame,
    [0, durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const progress = Math.min(1, localProgress + scrollProgress * 0.1);

  // Animations
  const headerOpacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
  const countdownProgress = interpolate(progress, [0.1, 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const benefitsProgress = interpolate(progress, [0.3, 0.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ctaProgress = interpolate(progress, [0.6, 0.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Countdown animation
  const secondsElapsed = frame / fps;
  const animatedSeconds = Math.max(0, 56 - Math.floor(secondsElapsed * 2) % 60);
  const animatedMinutes = Math.max(0, 34 - Math.floor(secondsElapsed * 2 / 60) % 60);
  const animatedHours = Math.max(0, 12 - Math.floor(secondsElapsed * 2 / 3600) % 24);

  // Scroll through benefits
  const benefitScrollY = interpolate(progress, [0.3, 1], [0, -400]);

  // Pulse animation for CTA
  const pulseScale = 1 + Math.sin(frame * 0.15) * 0.03;

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #0a0a0f 0%, #1a0a1a 50%, #0a1a2e 100%)',
        fontFamily: 'Montserrat, system-ui, sans-serif',
        color: 'white'
      }}
    >
      {/* Background effects */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: `
            radial-gradient(ellipse at 30% 20%, rgba(255, 0, 128, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 70% 80%, rgba(0, 212, 255, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(170, 0, 255, 0.04) 0%, transparent 70%)
          `,
          pointerEvents: 'none'
        }}
      />

      {/* Floating particles */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `
            radial-gradient(circle at 10% 10%, rgba(255, 0, 128, 0.1) 1px, transparent 1px),
            radial-gradient(circle at 90% 90%, rgba(0, 212, 255, 0.1) 1px, transparent 1px),
            radial-gradient(circle at 50% 50%, rgba(0, 255, 136, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: '200px 200px, 300px 300px, 150px 150px',
          animation: 'floatParticles 20s linear infinite',
          pointerEvents: 'none'
        }}
      />

      {/* Header */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          left: 40,
          right: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10,
          opacity: headerOpacity
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #ff0080, #aa00ff)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span style={{ fontSize: 22, fontWeight: 800 }}>FreelanceMarketplace</span>
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>PRO LAUNCH</span>
      </div>

      {/* Main Content - Scrollable */}
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 0,
          right: 0,
          bottom: 0,
          padding: '0 40px 100px',
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${benefitScrollY}px)`
        }}
      >
        {/* Headline Section */}
        <div style={{ textAlign: 'center', marginBottom: 40, opacity: headerOpacity }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 24px',
              borderRadius: 50,
              background: 'rgba(255, 0, 128, 0.15)',
              border: '1px solid rgba(255, 0, 128, 0.3)',
              marginBottom: 24,
              fontSize: 14,
              fontWeight: 600
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff0080', animation: 'pulse 1.5s ease-in-out infinite' }} />
            <span>LIMITED TIME: First 200 users only</span>
          </div>

          <h1 style={{ fontSize: 52, fontWeight: 900, letterSpacing: -2, lineHeight: 1.1, marginBottom: 16 }}>
            Upgrade to <span style={{ background: 'linear-gradient(135deg, #ff0080, #aa00ff, #00d4ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>PRO</span> Free
          </h1>
          <p style={{ fontSize: 22, fontWeight: 400, color: 'rgba(255,255,255,0.7)', maxWidth: 700, margin: '0 auto' }}>
            Zero fees. Unlimited projects. Priority access. Forever.
            <br />
            <span style={{ color: '#00ff88', fontWeight: 700 }}>No credit card required. Cancel anytime.</span>
          </p>
        </div>

        {/* Countdown Timer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 24,
            marginBottom: 48,
            opacity: countdownProgress,
            transform: `translateY(${interpolate(countdownProgress, [0, 1], [40, 0])}px)`
          }}
        >
          {[
            { label: 'DAYS', value: 0, color: '#ff0080' },
            { label: 'HOURS', value: animatedHours, color: '#aa00ff' },
            { label: 'MINUTES', value: animatedMinutes, color: '#00d4ff' },
            { label: 'SECONDS', value: animatedSeconds, color: '#00ff88' }
          ].map((item, i) => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                minWidth: 100
              }}
            >
              <div
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 20,
                  background: `linear-gradient(135deg, rgba(${hexToRgb(item.color).join(',')}, 0.15), rgba(${hexToRgb(item.color).join(',')}, 0.05))`,
                  border: `1px solid ${item.color}40`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  backdropFilter: 'blur(20px)'
                }}
              >
                <span style={{ fontSize: 36, fontWeight: 900, color: item.color, fontVariantNumeric: 'tabular-nums' }}>
                  {item.value.toString().padStart(2, '0')}
                </span>
                <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5, color: 'rgba(255,255,255,0.5)' }}>
                  {item.label}
                </span>
              </div>
              {i < 3 && (
                <div style={{ marginTop: 12, fontSize: 24, fontWeight: 700, color: 'rgba(255,255,255,0.3)' }}>:</div>
              )}
            </div>
          ))}
        </div>

        {/* Spots Remaining */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: 48,
            opacity: countdownProgress
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: 'rgba(255, 0, 128, 0.1)', border: '1px solid rgba(255, 0, 128, 0.3)', borderRadius: 50, padding: '16px 32px' }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: i < Math.floor(interpolate(progress, [0, 1], [0, 8])) ? '#ff0080' : 'rgba(255,255,255,0.1)',
                    border: i < Math.floor(interpolate(progress, [0, 1], [0, 8])) ? 'none' : '1px solid rgba(255,255,255,0.2)',
                    transition: 'all 0.3s ease'
                  }}
                />
              ))}
            </div>
            <span style={{ fontSize: 16, fontWeight: 700 }}>
              {Math.max(0, 200 - Math.floor(interpolate(progress, [0, 1], [0, 200])))} spots remaining
            </span>
          </div>
        </div>

        {/* Benefits Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 20,
            opacity: benefitsProgress,
            transform: `translateY(${interpolate(benefitsProgress, [0, 1], [40, 0])}px)`
          }}
        >
          {proBenefits.map((benefit, index) => {
            const benefitProgress = interpolate(
              benefitsProgress,
              [index * 0.1, index * 0.1 + 0.15, 1],
              [0, 1, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );

            return (
              <div
                key={benefit.title}
                style={{
                  transform: `translateY(${interpolate(benefitProgress, [0, 1], [30, 0])}px) scale(${interpolate(benefitProgress, [0, 1], [0.9, 1])})`,
                  opacity: benefitProgress,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 20,
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: 'linear-gradient(90deg, #ff0080, #aa00ff, #00d4ff)',
                    opacity: 0.8
                  }}
                />
                <div
                  style={{
                    fontSize: 40,
                    fontWeight: 800,
                    marginBottom: 16,
                    lineHeight: 1,
                    background: 'linear-gradient(135deg, #ff0080, #aa00ff)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  {benefit.icon}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5, marginBottom: 8 }}>
                  {benefit.title}
                </h3>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.6)', marginBottom: 16, flex: 1 }}>
                  {benefit.description}
                </p>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#00ff88', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  {benefit.highlight}
                </div>
              </div>
            );
          })}
        </div>

        {/* Social Proof */}
        <div
          style={{
            marginTop: 48,
            opacity: interpolate(benefitsProgress, [0.7, 1], [0, 1]),
            transform: `translateY(${interpolate(benefitsProgress, [0.7, 1], [30, 0])}px)`
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>Trusted by 50,000+ companies worldwide</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 40, flexWrap: 'wrap', opacity: 0.4 }}>
              {['TechCrunch', 'Y Combinator', 'Product Hunt', 'GitHub', 'Vercel'].map((logo, i) => (
                <span key={logo} style={{ fontSize: 18, fontWeight: 700, color: 'rgba(255,255,255,0.3)' }}>{logo}</span>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div style={{ display: 'flex', gap: 20, overflowX: 'auto', paddingBottom: 20, scrollbarWidth: 'none' }}>
            {[
              { text: '"Switched to PRO and hired 3 senior devs in 48 hours. Zero fees saved us $12K on the first project alone."', author: 'Sarah M.', role: 'CTO at StartupXYZ', avatar: 'SM' },
              { text: '"The priority matching is unreal. Posted a React Native job at 9am, had 5 qualified proposals by noon."', author: 'James K.', role: 'Founder at AppStudio', avatar: 'JK' },
              { text: '"Best decision for our agency. Direct contact with talent cut our hiring time from weeks to days."', author: 'Maria L.', role: 'VP Engineering at ScaleUp', avatar: 'ML' }
            ].map((testimonial, i) => (
              <div
                key={i}
                style={{
                  flexShrink: 0,
                  width: 340,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16,
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', marginBottom: 20, flex: 1 }}>
                  {testimonial.text}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: 'linear-gradient(135deg, #00d4ff, #ff0080)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                      fontWeight: 700
                    }}
                  >
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{testimonial.author}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 40,
            textAlign: 'center',
            opacity: ctaProgress,
            transform: `translateY(${interpolate(ctaProgress, [0, 1], [40, 0])}px) scale(${pulseScale})`
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <button
              style={{
                padding: '22px 56px',
                fontSize: 20,
                fontWeight: 800,
                borderRadius: 60,
                border: 'none',
                background: 'linear-gradient(135deg, #ff0080, #aa00ff, #00d4ff)',
                backgroundSize: '200% 200%',
                animation: 'gradientShift 3s ease infinite',
                color: 'white',
                cursor: 'pointer',
                boxShadow: '0 16px 48px rgba(255, 0, 128, 0.4), 0 0 0 1px rgba(255, 0, 128, 0.2)',
                textTransform: 'uppercase',
                letterSpacing: 1
              }}
            >
              Claim Free PRO Now
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 32, flexWrap: 'wrap', marginBottom: 24, fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8h20"/><path d="M10 12h10"/><path d="M10 16h6"/>
              </svg>
              No credit card
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M8 14l2 2 4-4"/>
              </svg>
              Cancel anytime
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
              </svg>
              30-day money back
            </span>
          </div>

          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>
            By clicking above, you agree to our <span style={{ color: 'rgba(255,255,255,0.6)' }}>Terms of Service</span> and <span style={{ color: 'rgba(255,255,255,0.6)' }}>Privacy Policy</span>
          </p>
        </div>

        {/* Bottom note */}
        <div
          style={{
            marginTop: 40,
            textAlign: 'center',
            opacity: interpolate(ctaProgress, [0.5, 1], [0, 1])
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: 'rgba(0, 212, 255, 0.1)', border: '1px solid rgba(0, 212, 255, 0.2)', borderRadius: 50, fontSize: 13, color: '#00d4ff' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
            </svg>
            <span>Already have an account? <span style={{ fontWeight: 700, color: '#00d4ff' }}>Sign in</span> to activate PRO instantly</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes floatParticles {
          0% { transform: translate(0, 0); }
          100% { transform: translate(-200px, -200px); }
        }
      `}</style>
    </div>
  );
};

// Helper function
function hexToRgb(hex: string): number[] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : [255, 255, 255];
}

export default ProActivation;