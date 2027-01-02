import type { KeyboardEvent } from 'react';
import { Language } from '../data/profileData';

interface StudioNavbarProps {
  lang: Language;
  onToggleLang: () => void;
}

const NAV_LINKS: { href: string; label: { vi: string; en: string } }[] = [
  { href: '#about', label: { vi: 'Giới thiệu', en: 'About' } },
  { href: '#hometown', label: { vi: 'Quảng Trị', en: 'Heritage' } },
  { href: '#rag-engine', label: { vi: 'RAG 3D', en: 'RAG 3D' } },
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
    <header className="sticky top-0 z-40 border-b border-[#E6DFCE] bg-[#FCFBF7]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-12">
        <a
          href="#top"
          className="inline-flex min-h-11 shrink-0 items-center gap-3 whitespace-nowrap font-display-title text-sm font-bold tracking-tight text-[#1C1A17] transition-colors duration-200 hover:text-[#976B1B]"
        >
          <span
            className="inline-block h-3 w-3 rotate-45 bg-gradient-to-br from-[#ECCB69] to-[#976B1B]"
            aria-hidden="true"
          />
          <span>{lang === 'vi' ? 'Cáp Kim Khánh' : 'Cap Kim Khanh'}</span>
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 whitespace-nowrap md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-normal text-[#666057] transition-colors duration-200 hover:bg-[#F4F1EA] hover:text-[#1C1A17]"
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
          className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#E6DFCE] bg-[#FFFDF8] px-4 font-display-title text-xs font-bold tracking-wider uppercase text-[#1C1A17] transition-colors duration-200 hover:border-[#C79738]"
        >
          <span className={lang === 'vi' ? 'text-[#976B1B]' : 'text-[#666057]'}>VI</span>
          <span className="text-[#E6DFCE]">/</span>
          <span className={lang === 'en' ? 'text-[#976B1B]' : 'text-[#666057]'}>EN</span>
        </button>
      </div>
    </header>
  );
}
