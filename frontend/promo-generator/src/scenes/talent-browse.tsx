/**
 * Talent Browse Scene - Find Talent page with horizontal card carousel
 * Shows talent profiles, skills, rates, and smooth horizontal scroll
 */

import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneProps } from './types';

export interface TalentBrowseProps extends SceneProps {
  scrollProgress: number;
}

const mockTalents = [
  {
    id: 1,
    name: 'Sarah Chen',
    title: 'Senior React/React Native Developer',
    avatar: 'SC',
    rate: '$75/hr',
    monthly: '$12,000/mo',
    location: 'San Francisco, US',
    timezone: 'PST (UTC-8)',
    skills: ['React', 'React Native', 'TypeScript', 'Next.js', 'GraphQL', 'Node.js'],
    rating: 5.0,
    reviews: 127,
    jobs: 89,
    earnings: '$485K+',
    availability: 'Available now',
    featured: true,
    responseTime: '< 2 hours',
    english: 'Native',
    topRated: true
  },
  {
    id: 2,
    name: 'Marcus Johnson',
    title: 'Full Stack Engineer & Architect',
    avatar: 'MJ',
    rate: '$95/hr',
    monthly: '$15,200/mo',
    location: 'London, UK',
    timezone: 'GMT (UTC+0)',
    skills: ['Node.js', 'Python', 'AWS', 'PostgreSQL', 'Kubernetes', 'Terraform'],
    rating: 4.9,
    reviews: 203,
    jobs: 156,
    earnings: '$1.2M+',
    availability: 'Available in 1 week',
    featured: false,
    responseTime: '< 4 hours',
    english: 'Native',
    topRated: true
  },
  {
    id: 3,
    name: 'Elena Rodriguez',
    title: 'UI/UX Designer & Design Systems Lead',
    avatar: 'ER',
    rate: '$85/hr',
    monthly: '$13,600/mo',
    location: 'Barcelona, ES',
    timezone: 'CET (UTC+1)',
    skills: ['Figma', 'Design Systems', 'React', 'Prototyping', 'User Research', 'Accessibility'],
    rating: 5.0,
    reviews: 94,
    jobs: 67,
    earnings: '$312K+',
    availability: 'Available now',
    featured: true,
    responseTime: '< 1 hour',
    english: 'Fluent',
    topRated: true
  },
  {
    id: 4,
    name: 'David Park',
    title: 'AI/ML Engineer - LLMs & Computer Vision',
    avatar: 'DP',
    rate: '$120/hr',
    monthly: '$19,200/mo',
    location: 'Seoul, KR',
    timezone: 'KST (UTC+9)',
    skills: ['PyTorch', 'TensorFlow', 'Transformers', 'LangChain', 'MLOps', 'Kubernetes'],
    rating: 4.9,
    reviews: 56,
    jobs: 42,
    earnings: '$278K+',
    availability: 'Available in 2 weeks',
    featured: false,
    responseTime: '< 6 hours',
    english: 'Fluent',
    topRated: true
  },
  {
    id: 5,
    name: 'Aisha Patel',
    title: 'Backend Engineer - Go & Distributed Systems',
    avatar: 'AP',
    rate: '$80/hr',
    monthly: '$12,800/mo',
    location: 'Bangalore, IN',
    timezone: 'IST (UTC+5:30)',
    skills: ['Go', 'gRPC', 'Kafka', 'Redis', 'PostgreSQL', 'Docker', 'AWS'],
    rating: 4.8,
    reviews: 134,
    jobs: 98,
    earnings: '$567K+',
    availability: 'Available now',
    featured: true,
    responseTime: '< 3 hours',
    english: 'Fluent',
    topRated: false
  },
  {
    id: 6,
    name: 'James Wilson',
    title: 'DevOps & Cloud Infrastructure Expert',
    avatar: 'JW',
    rate: '$100/hr',
    monthly: '$16,000/mo',
    location: 'Austin, US',
    timezone: 'CST (UTC-6)',
    skills: ['AWS', 'Terraform', 'Kubernetes', 'Prometheus', 'CI/CD', 'Linux', 'Security'],
    rating: 4.9,
    reviews: 167,
    jobs: 124,
    earnings: '$892K+',
    availability: 'Available in 1 week',
    featured: false,
    responseTime: '< 2 hours',
    english: 'Native',
    topRated: true
  },
  {
    id: 7,
    name: 'Sofia Andersson',
    title: 'Frontend Architect - Vue & Performance',
    avatar: 'SA',
    rate: '$90/hr',
    monthly: '$14,400/mo',
    location: 'Stockholm, SE',
    timezone: 'CET (UTC+1)',
    skills: ['Vue.js', 'Nuxt', 'Vite', 'Web Vitals', 'TypeScript', 'Micro-frontends'],
    rating: 5.0,
    reviews: 78,
    jobs: 54,
    earnings: '$234K+',
    availability: 'Available now',
    featured: true,
    responseTime: '< 2 hours',
    english: 'Fluent',
    topRated: true
  },
  {
    id: 8,
    name: 'Roberto Silva',
    title: 'Blockchain Developer - Solidity & Rust',
    avatar: 'RS',
    rate: '$110/hr',
    monthly: '$17,600/mo',
    location: 'Lisbon, PT',
    timezone: 'WET (UTC+0)',
    skills: ['Solidity', 'Rust', 'Solana', 'Foundry', 'Hardhat', 'Zero-Knowledge'],
    rating: 4.9,
    reviews: 45,
    jobs: 31,
    earnings: '$198K+',
    availability: 'Available in 2 weeks',
    featured: false,
    responseTime: '< 4 hours',
    english: 'Fluent',
    topRated: true
  }
];

const avatarColors = [
  'linear-gradient(135deg, #00d4ff, #0099cc)',
  'linear-gradient(135deg, #ff0080, #cc0066)',
  'linear-gradient(135deg, #00ff88, #00cc6a)',
  'linear-gradient(135deg, #ffaa00, #cc8800)',
  'linear-gradient(135deg, #aa00ff, #8800cc)',
  'linear-gradient(135deg, #ff4444, #cc3333)',
  'linear-gradient(135deg, #00ffaa, #00cc88)',
  'linear-gradient(135deg, #ff6600, #cc5200)'
];

export const TalentBrowse: React.FC<TalentBrowseProps> = ({
  scrollProgress,
  width = 1080,
  height = 1920,
  startFrame = 0,
  durationInFrames = 200
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localProgress = interpolate(
    frame - startFrame,
    [0, durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const progress = Math.min(1, localProgress + scrollProgress * 0.15);

  // Horizontal scroll
  const cardWidth = 320;
  const gap = 20;
  const totalWidth = mockTalents.length * (cardWidth + gap) - gap;
  const scrollX = interpolate(progress, [0, 1], [0, -(totalWidth - width + 80)]);

  // Header animations
  const headerOpacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
  const filterOpacity = interpolate(progress, [0, 0.15, 0.85, 1], [0, 1, 1, 0]);

  // Stats counter animation
  const statsProgress = interpolate(progress, [0, 0.3, 1], [0, 1, 1]);

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        background: '#0a0a0f',
        fontFamily: 'Montserrat, system-ui, sans-serif',
        color: 'white'
      }}
    >
      {/* Background gradient orbs */}
      <div
        style={{
          position: 'absolute',
          top: '-30%',
          right: '-10%',
          width: '80%',
          height: '80%',
          background: 'radial-gradient(ellipse at center, rgba(255, 0, 128, 0.05) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-20%',
          left: '-10%',
          width: '60%',
          height: '60%',
          background: 'radial-gradient(ellipse at center, rgba(0, 255, 136, 0.04) 0%, transparent 70%)',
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
              background: 'linear-gradient(135deg, #00d4ff, #ff0080)',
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
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'white', fontSize: 14, fontWeight: 600 }}>
            Post a Job
          </button>
          <button style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #00d4ff, #0099cc)', color: 'white', fontSize: 14, fontWeight: 700 }}>
            Hire Talent
          </button>
        </div>
      </div>

      {/* Page Title & Stats */}
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 40,
          right: 40,
          opacity: headerOpacity
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
          <div>
            <h1 style={{ fontSize: 42, fontWeight: 900, letterSpacing: -1, marginBottom: 8 }}>
              Find Top Talent
            </h1>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.6)', fontWeight: 400 }}>
              {mockTalents.length}+ verified experts ready to start
            </p>
          </div>
          <div style={{ display: 'flex', gap: 32, textAlign: 'right' }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#00d4ff' }}>
                {Math.floor(interpolate(statsProgress, [0, 1], [0, 150000]))}+
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1 }}>
                Registered Talent
              </div>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#00ff88' }}>
                {Math.floor(interpolate(statsProgress, [0, 1], [0, 25000]))}+
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1 }}>
                Jobs Completed
              </div>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#ff0080' }}>
                ${Math.floor(interpolate(statsProgress, [0, 1], [0, 50]))}M+
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1 }}>
                Paid Out
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', opacity: filterOpacity }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['All', 'Frontend', 'Backend', 'AI/ML', 'Design', 'DevOps', 'Mobile', 'Blockchain'].map((filter, i) => (
              <button
                key={filter}
                style={{
                  padding: '8px 18px',
                  borderRadius: 24,
                  border: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.2)',
                  background: i === 0 ? 'linear-gradient(135deg, #00d4ff, #0099cc)' : 'rgba(255,255,255,0.03)',
                  color: 'white',
                  fontSize: 13,
                  fontWeight: i === 0 ? 700 : 500,
                  cursor: 'pointer'
                }}
              >
                {filter}
              </button>
            ))}
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
            <select style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.03)', color: 'white', fontSize: 13 }}>
              <option>Best Match</option>
              <option>Hourly Rate: Low to High</option>
              <option>Hourly Rate: High to Low</option>
              <option>Highest Rated</option>
              <option>Most Reviews</option>
              <option>Available Now</option>
            </select>
          </div>
        </div>
      </div>

      {/* Horizontal Talent Carousel */}
      <div
        style={{
          position: 'absolute',
          top: 280,
          left: 0,
          right: 0,
          bottom: 0,
          padding: '0 40px 100px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: gap,
          transform: `translateX(${scrollX}px)`,
          pointerEvents: 'none'
        }}
      >
        {mockTalents.map((talent, index) => {
          const cardProgress = interpolate(
            progress,
            [index * 0.08, index * 0.08 + 0.12, 1],
            [0, 1, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );

          const cardOpacity = interpolate(cardProgress, [0, 0.3, 1], [0, 1, 1]);
          const cardTranslateY = interpolate(cardProgress, [0, 1], [40, 0]);
          const cardScale = interpolate(cardProgress, [0, 1], [0.92, 1]);

          return (
            <div
              key={talent.id}
              style={{
                width: cardWidth,
                flexShrink: 0,
                transform: `translateY(${cardTranslateY}px) scale(${cardScale})`,
                opacity: cardOpacity,
                background: talent.featured
                  ? 'linear-gradient(135deg, rgba(255, 0, 128, 0.05), rgba(0, 212, 255, 0.03))'
                  : 'rgba(255,255,255,0.02)',
                border: talent.featured
                  ? '1px solid rgba(255, 0, 128, 0.3)'
                  : '1px solid rgba(255,255,255,0.06)',
                borderRadius: 20,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                height: 'calc(100% - 40px)',
                maxHeight: 1400,
                position: 'relative',
                overflow: 'hidden',
                backdropFilter: 'blur(20px)'
              }}
            >
              {/* Featured badge */}
              {talent.featured && (
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    padding: '3px 10px',
                    borderRadius: 10,
                    background: 'linear-gradient(135deg, #ff0080, #ff4444)',
                    fontSize: 10,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    zIndex: 5
                  }}
                >
                  Top Rated
                </div>
              )}

              {/* Top rated badge */}
              {talent.topRated && !talent.featured && (
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    padding: '3px 10px',
                    borderRadius: 10,
                    background: 'rgba(0, 212, 255, 0.2)',
                    border: '1px solid rgba(0, 212, 255, 0.4)',
                    fontSize: 10,
                    fontWeight: 600,
                    color: '#00d4ff',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                    zIndex: 5
                  }}
                >
                  Pro Verified
                </div>
              )}

              {/* Avatar & Name */}
              <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 16,
                    background: avatarColors[index % avatarColors.length],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    fontWeight: 800,
                    color: 'white',
                    flexShrink: 0,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
                  }}
                >
                  {talent.avatar}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {talent.name}
                    </h3>
                    {talent.topRated && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#00d4ff">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    )}
                  </div>
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {talent.title}
                  </p>
                </div>
              </div>

              {/* Rate */}
              <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#00ff88' }}>{talent.rate}</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>
                  ~{talent.monthly} full-time
                </div>
              </div>

              {/* Location & Availability */}
              <div style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                  </svg>
                  <span>{talent.location}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  <span>{talent.timezone}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: talent.availability === 'Available now' ? '#00ff88' : 'rgba(255,170,0,0.8)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: talent.availability === 'Available now' ? '#00ff88' : '#ffaa00' }} />
                  <span>{talent.availability}</span>
                </div>
              </div>

              {/* Skills */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {talent.skills.slice(0, 5).map((skill, i) => (
                    <span
                      key={skill}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 500,
                        background: i < 3 ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255,255,255,0.05)',
                        border: i < 3 ? '1px solid rgba(0, 212, 255, 0.3)' : '1px solid rgba(255,255,255,0.1)',
                        color: i < 3 ? '#00d4ff' : 'rgba(255,255,255,0.7)'
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                  {talent.skills.length > 5 && (
                    <span style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
                      +{talent.skills.length - 5} more
                    </span>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div style={{ marginBottom: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 16 }}>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#00d4ff' }}>{talent.rating}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Rating</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.06)', borderRight: '1px solid rgba(255,255,255,0.06)', padding: '0 16px' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#ff0080' }}>{talent.reviews}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Reviews</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#00ff88' }}>{talent.jobs}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Jobs Done</div>
                </div>
              </div>

              {/* Response time & English */}
              <div style={{ marginBottom: 16, display: 'flex', gap: 16, fontSize: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'rgba(255,255,255,0.6)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                  <span>Typically replies in {talent.responseTime}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'rgba(255,255,255,0.5)' }}>
                  <span style={{ fontWeight: 600 }}>{talent.english}</span>
                  <span>English</span>
                </div>
              </div>

              {/* Earnings */}
              <div style={{ marginBottom: 20, padding: '12px', background: 'rgba(0, 212, 255, 0.05)', borderRadius: 10, border: '1px solid rgba(0, 212, 255, 0.1)' }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                  Lifetime Earnings
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#00d4ff' }}>{talent.earnings}</div>
              </div>

              {/* CTA Button */}
              <button
                style={{
                  marginTop: 'auto',
                  padding: '14px 24px',
                  borderRadius: 12,
                  border: talent.featured ? 'none' : '1px solid rgba(0, 212, 255, 0.5)',
                  background: talent.featured ? 'linear-gradient(135deg, #00d4ff, #0099cc)' : 'transparent',
                  color: 'white',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'center'
                }}
              >
                {talent.featured ? 'Invite to Project' : 'View Profile'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Scroll progress indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          left: 40,
          right: 40,
          height: 4,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 2,
          overflow: 'hidden',
          opacity: interpolate(progress, [0, 0.2, 0.8, 1], [0, 1, 1, 0])
        }}
      >
        <div
          style={{
            width: `${Math.min(100, progress * 100)}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #00d4ff, #ff0080, #00ff88)',
            borderRadius: 2,
            transition: 'width 0.1s linear'
          }}
        />
      </div>

      {/* Scroll hint */}
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          opacity: interpolate(progress, [0, 0.3, 0.7, 1], [0, 1, 1, 0])
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)' }}>
          Swipe to explore 150K+ talent
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                background: i === Math.floor(progress * 3) % 3 ? '#00d4ff' : 'rgba(255,255,255,0.2)',
                transition: 'all 0.3s ease'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TalentBrowse;