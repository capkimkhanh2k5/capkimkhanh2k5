import type { KeyboardEvent } from 'react';
import { Language } from '../data/profileData';

interface StudioNavbarProps {
  lang: Language;
  onToggleLang: () => void;
}

const NAV_LINKS: { href: string; label: { vi: string; en: string } }[] = [
  { href: '#about', label: { vi: 'Giới thiệu', en: 'About' } },
  { href: '#arsenal', label: { vi: 'Năng lực', en: 'Stack' } },
  { href: '#rag-engine', label: { vi: 'Live RAG', en: 'Live RAG' } },
  { href: '#projects', label: { vi: 'Dự án', en: 'Projects' } },
  { href: '#contact', label: { vi: 'Liên hệ', en: 'Contact' } },
];

export function StudioNavbar({ lang, onToggleLang }: StudioNavbarProps) {
  const handleLangKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      onToggleLang();
    }
  };

  return (
    <header className="sticky top-4 z-40 mx-auto max-w-5xl px-4">
      <div className="flex h-16 items-center justify-between gap-3 rounded-full border border-[#E6DFCE] bg-[#FFFDF9]/85 px-4 shadow-[0_14px_34px_-18px_hsl(38_30%_32%_/_0.18)] backdrop-blur-md sm:px-6">
        <a
          href="#top"
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap font-display-title text-sm font-bold tracking-tight text-[#1C1A17] transition-colors duration-200 hover:text-[#976B1B]"
        >
          <span
            className="inline-block h-2.5 w-2.5 rotate-45 bg-gradient-to-br from-[#ECCB69] to-[#976B1B]"
            aria-hidden="true"
          />
          <span>{lang === 'vi' ? 'Cáp Kim Khánh' : 'Cap Kim Khanh'}</span>
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 whitespace-nowrap md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-normal text-[#666057] transition-colors duration-200 hover:bg-[#F5EFE1]/70 hover:text-[#1C1A17]"
            >
              {link.label[lang]}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={onToggleLang}
          onKeyDown={handleLangKey}
          aria-label={lang === 'vi' ? 'Switch language to English' : 'Chuyển ngôn ngữ sang Tiếng Việt'}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#E6DFCE] bg-[#FFFDF9] px-4 font-display-title text-xs font-bold tracking-wider uppercase text-[#1C1A17] transition-colors duration-200 hover:border-[#C79738]"
        >
          <span className={lang === 'vi' ? 'text-[#976B1B]' : 'text-[#666057]'}>VI</span>
          <span className="text-[#E6DFCE]">/</span>
          <span className={lang === 'en' ? 'text-[#976B1B]' : 'text-[#666057]'}>EN</span>
        </button>
      </div>
    </header>
  );
}
