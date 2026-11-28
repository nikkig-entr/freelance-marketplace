/**
 * Projects Browse Scene - Discover Projects page with smooth scrolling
 * Shows project cards, filters, and cinematic scroll through listings
 */

import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneProps } from './types';

export interface ProjectsBrowseProps extends SceneProps {
  scrollProgress: number;
}

const mockProjects = [
  {
    id: 1,
    title: 'Build a React Native Mobile App',
    description: 'Need a cross-platform app for iOS and Android with real-time chat, push notifications, and offline sync.',
    budget: '$8,000 - $12,000',
    duration: '2-3 months',
    skills: ['React Native', 'TypeScript', 'Firebase', 'Redux'],
    proposals: 24,
    posted: '1 hour ago',
    client: 'TechStartup Inc.',
    rating: 4.9,
    featured: true
  },
  {
    id: 2,
    title: 'SaaS Dashboard Redesign',
    description: 'Complete redesign of our analytics dashboard. Need modern UI/UX with dark mode, data visualization, and responsive design.',
    budget: '$5,000 - $7,500',
    duration: '6-8 weeks',
    skills: ['Figma', 'React', 'D3.js', 'Tailwind CSS'],
    proposals: 18,
    posted: '3 hours ago',
    client: 'DataFlow Analytics',
    rating: 4.8,
    featured: false
  },
  {
    id: 3,
    title: 'Python Backend API Development',
    description: 'Build scalable REST API with FastAPI, PostgreSQL, Redis caching, and comprehensive test coverage. Docker deployment required.',
    budget: '$6,000 - $9,000',
    duration: '8-10 weeks',
    skills: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker', 'AWS'],
    proposals: 31,
    posted: '5 hours ago',
    client: 'FinTech Solutions',
    rating: 4.9,
    featured: true
  },
  {
    id: 4,
    title: 'E-commerce Platform Migration',
    description: 'Migrate legacy PHP store to Next.js + Shopify Headless. Preserve SEO, integrate payment gateways, add multi-currency support.',
    budget: '$15,000 - $25,000',
    duration: '3-4 months',
    skills: ['Next.js', 'Shopify', 'GraphQL', 'TypeScript', 'Vercel'],
    proposals: 12,
    posted: '1 day ago',
    client: 'FashionForward Ltd',
    rating: 4.7,
    featured: false
  },
  {
    id: 5,
    title: 'AI-Powered Content Generator',
    description: 'Build a content generation tool using GPT-4, with template system, brand voice training, and multi-language support.',
    budget: '$10,000 - $15,000',
    duration: '10-12 weeks',
    skills: ['Python', 'OpenAI API', 'LangChain', 'React', 'PostgreSQL'],
    proposals: 27,
    posted: '2 days ago',
    client: 'ContentScale AI',
    rating: 5.0,
    featured: true
  },
  {
    id: 6,
    title: 'Blockchain Smart Contract Audit',
    description: 'Security audit for DeFi protocol smart contracts. Need formal verification, gas optimization, and comprehensive report.',
    budget: '$12,000 - $20,000',
    duration: '4-6 weeks',
    skills: ['Solidity', 'Foundry', 'Echidna', 'Certora', 'Rust'],
    proposals: 9,
    posted: '3 days ago',
    client: 'DeFi Protocol Labs',
    rating: 4.9,
    featured: false
  }
];

export const ProjectsBrowse: React.FC<ProjectsBrowseProps> = ({
  scrollProgress,
  width = 1080,
  height = 1920,
  startFrame = 0,
  durationInFrames = 180
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localProgress = interpolate(
    frame - startFrame,
    [0, durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const progress = Math.min(1, localProgress + scrollProgress * 0.2);

  // Scroll animation
  const scrollY = interpolate(progress, [0, 1], [0, -1200]);
  const headerOpacity = interpolate(progress, [0, 0.15, 0.85, 1], [0, 1, 1, 0]);
  const filterOpacity = interpolate(progress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  // Card stagger animation
  const cardDelays = [0, 0.08, 0.16, 0.24, 0.32, 0.4];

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
      {/* Background glow */}
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '120%',
          height: '120%',
          background: 'radial-gradient(ellipse at center, rgba(0, 212, 255, 0.06) 0%, transparent 70%)',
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
            Post Project
          </button>
          <button style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #00d4ff, #0099cc)', color: 'white', fontSize: 14, fontWeight: 700 }}>
            Upgrade PRO
          </button>
        </div>
      </div>

      {/* Page Title */}
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 40,
          right: 40,
          opacity: headerOpacity
        }}
      >
        <h1 style={{ fontSize: 42, fontWeight: 900, letterSpacing: -1, marginBottom: 8 }}>
          Discover Projects
        </h1>
        <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.6)', fontWeight: 400 }}>
          {mockProjects.length}+ active projects • Updated just now
        </p>
      </div>

      {/* Filters */}
      <div
        style={{
          position: 'absolute',
          top: 210,
          left: 40,
          right: 40,
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
          opacity: filterOpacity
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['All', 'Web Dev', 'Mobile', 'AI/ML', 'Design', 'Backend', 'Blockchain'].map((filter, i) => (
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
            <option>Newest First</option>
            <option>Highest Budget</option>
            <option>Fewest Proposals</option>
            <option>Ending Soon</option>
          </select>
        </div>
      </div>

      {/* Project Cards - Scrolling Container */}
      <div
        style={{
          position: 'absolute',
          top: 280,
          left: 0,
          right: 0,
          bottom: 0,
          transform: `translateY(${scrollY}px)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          padding: '0 40px 100px',
          pointerEvents: 'none'
        }}
      >
        {mockProjects.map((project, index) => {
          const cardProgress = interpolate(
            progress,
            [cardDelays[index], cardDelays[index] + 0.15, 1],
            [0, 1, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );

          const cardOpacity = interpolate(cardProgress, [0, 0.3, 1], [0, 1, 1]);
          const cardTranslateY = interpolate(cardProgress, [0, 1], [60, 0]);
          const cardScale = interpolate(cardProgress, [0, 1], [0.9, 1]);

          return (
            <div
              key={project.id}
              style={{
                transform: `translateY(${cardTranslateY}px) scale(${cardScale})`,
                opacity: cardOpacity,
                width: '100%',
                background: project.featured
                  ? 'linear-gradient(135deg, rgba(0, 212, 255, 0.05), rgba(255, 0, 128, 0.03))'
                  : 'rgba(255,255,255,0.02)',
                border: project.featured
                  ? '1px solid rgba(0, 212, 255, 0.3)'
                  : '1px solid rgba(255,255,255,0.06)',
                borderRadius: 20,
                padding: 24,
                position: 'relative',
                overflow: 'hidden',
                backdropFilter: 'blur(20px)',
                transition: 'all 0.3s ease'
              }}
            >
              {/* Featured badge */}
              {project.featured && (
                <div
                  style={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    padding: '4px 12px',
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #00d4ff, #ff0080)',
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: 1
                  }}
                >
                  Featured
                </div>
              )}

              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ flex: 1, paddingRight: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid rgba(255,255,255,0.1)'
                      }}
                    >
                      <span style={{ fontSize: 16, fontWeight: 800, color: '#00d4ff' }}>
                        {project.client.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{project.client}</div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ color: '#00ff88' }}>{project.rating}</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#00ff88"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                        <span>{project.proposals} proposals</span>
                      </div>
                    </div>
                  </div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1.3 }}>
                    {project.title}
                  </h3>
                </div>
                <div style={{ textAlign: 'right', minWidth: 140 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#00ff88' }}>{project.budget}</div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>{project.duration}</div>
                </div>
              </div>

              {/* Description */}
              <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.7)', marginBottom: 16, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {project.description}
              </p>

              {/* Skills */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                {project.skills.map((skill, i) => (
                  <span
                    key={skill}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 500,
                      background: i < 3 ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255,255,255,0.05)',
                      border: i < 3 ? '1px solid rgba(0, 212, 255, 0.3)' : '1px solid rgba(255,255,255,0.1)',
                      color: i < 3 ? '#00d4ff' : 'rgba(255,255,255,0.7)'
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>Posted {project.posted}</span>
                <button style={{ padding: '10px 24px', borderRadius: 10, border: '1px solid rgba(0, 212, 255, 0.5)', background: 'transparent', color: '#00d4ff', fontSize: 13, fontWeight: 600 }}>
                  View Details
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: interpolate(progress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]),
          textAlign: 'center'
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>
          Scrolling through 50+ projects...
        </div>
        <div style={{ width: 60, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
          <div
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #00d4ff, #ff0080)',
              borderRadius: 2
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ProjectsBrowse;