/**
 * Shared types for all scenes
 */

export interface SceneProps {
  width?: number;
  height?: number;
  startFrame?: number;
  durationInFrames?: number;
  scrollProgress?: number;
}

export interface SceneConfig {
  id: string;
  name: string;
  component: React.ComponentType<SceneProps>;
  duration: number; // in frames
  startFrame: number;
}

export interface VideoComposition {
  scenes: SceneConfig[];
  totalDuration: number;
  width: number;
  height: number;
  fps: number;
}

export interface AudioScript {
  id: number;
  language: 'en' | 'ru';
  text: string;
  duration: number; // estimated seconds
  sceneMapping: number[]; // which scenes this script covers
  emphasisWords: string[];
}

export interface RenderJob {
  id: string;
  language: 'en' | 'ru';
  hookNumber: number; // 1-5
  status: 'pending' | 'recording' | 'generating-audio' | 'composing' | 'rendering' | 'complete' | 'failed';
  progress: number;
  outputPath?: string;
  error?: string;
  startedAt: Date;
  completedAt?: Date;
}

// 5 Hook variations for A/B testing
export const HOOK_SCRIPTS: Record<'en' | 'ru', AudioScript[]> = {
  en: [
    {
      id: 1,
      language: 'en',
      text: "Stop overpaying for talent. Freelance Marketplace connects you with vetted experts at zero platform fees. Post a project, get matched in hours, not weeks. And right now, your first 200 users get PRO free forever. Link in bio.",
      duration: 18,
      sceneMapping: [0, 1, 2, 3],
      emphasisWords: ['zero', 'free', 'hours', 'weeks', 'PRO', 'forever']
    },
    {
      id: 2,
      language: 'en',
      text: "What if you could hire a senior React developer for $75 an hour with zero fees? That's not a typo. Freelance Marketplace: 150 thousand verified freelancers, zero platform fees, and PRO free for the first 200 signups. Link in bio.",
      duration: 18,
      sceneMapping: [0, 2, 3],
      emphasisWords: ['$75', 'zero', '150 thousand', 'verified', 'PRO', 'free']
    },
    {
      id: 3,
      language: 'en',
      text: "Most platforms take 20 percent. We take zero. Freelance Marketplace: post unlimited projects, direct message talent, priority matching. Plus PRO free for the first 200 users. No credit card. Cancel anytime. Link in bio.",
      duration: 18,
      sceneMapping: [0, 1, 3],
      emphasisWords: ['20 percent', 'zero', 'unlimited', 'direct', 'priority', 'PRO', 'free']
    },
    {
      id: 4,
      language: 'en',
      text: "I hired three engineers in forty eight hours. Zero fees. Freelance Marketplace's PRO tier: unlimited posts, AI matching, dispute protection. First 200 users get it free forever. Link in bio to claim yours.",
      duration: 18,
      sceneMapping: [0, 1, 2, 3],
      emphasisWords: ['three', 'forty eight hours', 'zero', 'PRO', 'unlimited', 'AI', 'free', 'forever']
    },
    {
      id: 5,
      language: 'en',
      text: "Stop scrolling Upwork. Freelance Marketplace: vetted talent, zero fees, PRO free for the first 200. Your next senior hire is one click away. Link in bio.",
      duration: 15,
      sceneMapping: [0, 2, 3],
      emphasisWords: ['Stop', 'Upwork', 'vetted', 'zero', 'PRO', 'free', 'senior', 'one click']
    }
  ],
  ru: [
    {
      id: 1,
      language: 'ru',
      text: "Перестаньте переплачивать за таланты. Freelance Marketplace связывает вас с проверенными экспертами без комиссий платформы. Разместите проект, найдите исполнителя за часы, а не недели. И прямо сейчас первые 200 пользователей получают PRO бесплатно навсегда. Ссылка в профиле.",
      duration: 20,
      sceneMapping: [0, 1, 2, 3],
      emphasisWords: ['переплачивать', 'бесплатно', 'часы', 'недели', 'PRO', 'навсегда']
    },
    {
      id: 2,
      language: 'ru',
      text: "А что если нанять сеньор React-разработчика за 75 долларов в час без комиссий? Это не опечатка. Freelance Marketplace: 150 тысяч верифицированных фрилансеров, ноль комиссий, и PRO бесплатно для первых 200 регистраций. Ссылка в профиле.",
      duration: 20,
      sceneMapping: [0, 2, 3],
      emphasisWords: ['75 долларов', 'ноль', '150 тысяч', 'верифицированных', 'PRO', 'бесплатно']
    },
    {
      id: 3,
      language: 'ru',
      text: "Большинство платформ берут 20 процентов. Мы — ноль. Freelance Marketplace: нелимитные проекты, прямые сообщения, приоритетный подбор. Плюс PRO бесплатно для первых 200. Без карты. Отмена в любой момент. Ссылка в профиле.",
      duration: 20,
      sceneMapping: [0, 1, 3],
      emphasisWords: ['20 процентов', 'ноль', 'нелимитные', 'прямые', 'приоритетный', 'PRO', 'бесплатно']
    },
    {
      id: 4,
      language: 'ru',
      text: "Я нанял трёх инженеров за сорок восемь часов. Ноль комиссий. PRO-тариф Freelance Marketplace: нелимит, ИИ-подбор, защита споров. Первые 200 — бесплатно навсегда. Ссылка в профиле, чтобы получить свой.",
      duration: 20,
      sceneMapping: [0, 1, 2, 3],
      emphasisWords: ['трёх', 'сорок восемь часов', 'ноль', 'PRO', 'нелимит', 'ИИ', 'бесплатно', 'навсегда']
    },
    {
      id: 5,
      language: 'ru',
      text: "Хватит листать Upwork. Freelance Marketplace: проверенные таланты, ноль комиссий, PRO бесплатно для первых 200. Ваш следующий сеньор — в одном клике. Ссылка в профиле.",
      duration: 18,
      sceneMapping: [0, 2, 3],
      emphasisWords: ['Хватит', 'Upwork', 'проверенные', 'ноль', 'PRO', 'бесплатно', 'сеньор', 'один клик']
    }
  ]
};

export const SCENE_ORDER = [
  { id: 'hero', name: 'Hero Scroll', duration: 150 },
  { id: 'projects', name: 'Projects Browse', duration: 180 },
  { id: 'talent', name: 'Talent Browse', duration: 200 },
  { id: 'pro', name: 'Pro Activation', duration: 300 }
];

export const VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  totalFrames: 830 // sum of all scene durations
};