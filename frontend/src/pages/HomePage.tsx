'use client';

import { useState, type FormEvent } from 'react';

// ─── Контакти: заміни на свої перед публікацією ───────────────────────────────
const CONTACT = {
  telegram: 'https://t.me/YOUR_TELEGRAM_USERNAME', // TODO: замінити на реальний @username
  email: 'hello@example.com', // TODO: замінити на реальний email
};
// ─────────────────────────────────────────────────────────────────────────────

const PORTFOLIO = [
  {
    title: 'BUSINESS CODE',
    tag: 'Веб-сервіс із базою даних',
    description:
      'Повноцінний веб-сервіс: реєстрація, збереження даних у базі (Neon PostgreSQL), розрахунок доходів та вороншок. Приклад сервісного продукту, а не просто сторінки.',
    href: 'https://businesscode.pp.ua',
    cta: 'Відкрити сайт',
  },
  {
    title: 'Ця вітрина',
    tag: 'Фронтенд',
    description:
      'Сам цей сайт: React + TypeScript + Tailwind, швидке завантаження, адаптив під телефон. Статична сторінка без бекенду — саме так виглядають лендінги, які я роблю.',
    href: 'https://freelancehub-io.vercel.app',
    cta: 'Переглянути джерело',
  },
  {
    title: 'Horror-гра для Roblox',
    tag: 'У роботі',
    description:
      'Власна гра з лобі, телепортацією та катсценами. Фінальна частина в розробці — відео та лінк з’являться тут після релізу.',
    href: null,
    cta: null,
  },
] as const;

function buildMailtoBody(name: string, contact: string, message: string) {
  return [
    `Ім'я / бізнес: ${name}`,
    `Зв'язок: ${contact}`,
    '',
    message,
  ].join('\n');
}

export function HomePage() {
  const [form, setForm] = useState({ name: '', contact: '', message: '' });
  const canSubmit = form.name.trim() && form.contact.trim();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    const subject = encodeURIComponent('Заявка з сайту — сайт-візитівка');
    const body = encodeURIComponent(buildMailtoBody(form.name, form.contact, form.message));
    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* ─── Навігація ─── */}
      <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-sm font-semibold uppercase tracking-widest">Web Studio</span>
          <div className="flex items-center gap-4 text-sm sm:gap-6">
            <a href="#portfolio" className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]">
              Роботи
            </a>
            <a href="#contacts" className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]">
              Контакти
            </a>
            <a
              href="#contacts"
              className="border border-[var(--color-text)] px-3 py-1.5 text-[var(--color-text)] transition-colors hover:bg-[var(--color-text)] hover:text-[var(--color-text-inverse)]"
            >
              Замовити
            </a>
          </div>
        </nav>
      </header>

      <main>
        {/* ─── Блок 1: Hero ─── */}
        <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="mb-4 text-sm uppercase tracking-widest text-[var(--color-text-muted)]">
            Лендінги та сайти-візитівки
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
            Сайт для вашого бізнесу під ключ за 3 дні
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-[var(--color-text-muted)]">
            Проста структура, але продаюча: сторінка з послугами, відгуками та
            формою зв'язку, адаптована під телефон. Фіксований обсяг робіт і 2 кола
            правок включені у вартість.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#contacts"
              className="bg-[var(--color-text)] px-6 py-3 font-medium text-[var(--color-text-inverse)] transition-opacity hover:opacity-85"
            >
              Обговорити проєкт
            </a>
            <span className="text-[var(--color-text-muted)]">від 3 000 грн</span>
          </div>
          <ul className="mt-12 grid gap-4 text-sm text-[var(--color-text-muted)] sm:grid-cols-3">
            <li className="border border-[var(--color-border)] p-4">
              <span className="mb-1 block font-semibold text-[var(--color-text)]">3 дні</span>
              від брифу до опублікованого сайту
            </li>
            <li className="border border-[var(--color-border)] p-4">
              <span className="mb-1 block font-semibold text-[var(--color-text)]">Фіксований обсяг</span>
              Структура, дизайн і текст узгоджуємо до старту
            </li>
            <li className="border border-[var(--color-border)] p-4">
              <span className="mb-1 block font-semibold text-[var(--color-text)]">2 кола правок</span>
              вносимо безкоштовно після першого перегляду
            </li>
          </ul>
        </section>

        {/* ─── Блок 2: Портфоліо ─── */}
        <section id="portfolio" className="border-t border-[var(--color-border)]">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
            <h2 className="text-2xl font-bold sm:text-3xl">Роботи</h2>
            <p className="mt-3 max-w-2xl text-[var(--color-text-muted)]">
              Живі приклади: сервіс із базою даних, фронтенд та ігровий проєкт.
            </p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {PORTFOLIO.map((item) => (
                <article
                  key={item.title}
                  className="flex flex-col border border-[var(--color-border)] p-6 transition-colors hover:border-[var(--color-border-hover)]"
                >
                  <span className="mb-3 self-start border border-[var(--color-border)] px-2 py-0.5 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                    {item.tag}
                  </span>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-[var(--color-text-muted)]">{item.description}</p>
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-block text-sm font-medium underline underline-offset-4 transition-opacity hover:opacity-70"
                    >
                      {item.cta} →
                    </a>
                  ) : (
                    <span className="mt-4 inline-block text-sm text-[var(--color-text-subtle)]">
                      Скоро — слот під відео
                    </span>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Блок 3: Контакти + форма ─── */}
        <section id="contacts" className="border-t border-[var(--color-border)]">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
            <h2 className="text-2xl font-bold sm:text-3xl">Зв'язатися</h2>
            <p className="mt-3 max-w-2xl text-[var(--color-text-muted)]">
              Напишіть у Telegram або заповніть форму — лист відкриється у вашій
              поштовій програмі з готовим текстом заявки.
            </p>

            <div className="mt-10 grid gap-10 md:grid-cols-2">
              {/* Прямі контакти */}
              <div className="space-y-4">
                <a
                  href={CONTACT.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border border-[var(--color-border)] p-5 transition-colors hover:border-[var(--color-border-hover)]"
                >
                  <span>
                    <span className="block font-semibold">Telegram</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Найшвидший спосіб зв'язку</span>
                  </span>
                  <span aria-hidden>→</span>
                </a>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="flex items-center justify-between border border-[var(--color-border)] p-5 transition-colors hover:border-[var(--color-border-hover)]"
                >
                  <span>
                    <span className="block font-semibold">Email</span>
                    <span className="text-sm text-[var(--color-text-muted)]">{CONTACT.email}</span>
                  </span>
                  <span aria-hidden>→</span>
                </a>
              </div>

              {/* Форма заявки (mailto, без бекенду) */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="f-name" className="mb-1 block text-sm text-[var(--color-text-muted)]">
                    Ім'я або назва бізнесу *
                  </label>
                  <input
                    id="f-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-[var(--color-border)] bg-transparent px-3 py-2 outline-none transition-colors focus:border-[var(--color-border-hover)]"
                    placeholder="Наприклад: кав'ярня «Тепло»"
                  />
                </div>
                <div>
                  <label htmlFor="f-contact" className="mb-1 block text-sm text-[var(--color-text-muted)]">
                    Telegram / телефон для зв'язку *
                  </label>
                  <input
                    id="f-contact"
                    type="text"
                    required
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                    className="w-full border border-[var(--color-border)] bg-transparent px-3 py-2 outline-none transition-colors focus:border-[var(--color-border-hover)]"
                    placeholder="@username або номер"
                  />
                </div>
                <div>
                  <label htmlFor="f-message" className="mb-1 block text-sm text-[var(--color-text-muted)]">
                    Коротко про задачу
                  </label>
                  <textarea
                    id="f-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full resize-y border border-[var(--color-border)] bg-transparent px-3 py-2 outline-none transition-colors focus:border-[var(--color-border-hover)]"
                    placeholder="Що за бізнес, які розділи потрібні, дедлайн"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full bg-[var(--color-text)] px-6 py-3 font-medium text-[var(--color-text-inverse)] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Надіслати заявку
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* ─── Мініфутер ─── */}
      <footer className="border-t border-[var(--color-border)]">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-[var(--color-text-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} Web Studio — сайти для локального бізнесу</span>
          <span>Зроблено на React + Tailwind</span>
        </div>
      </footer>
    </div>
  );
}

export { HomePage as default };