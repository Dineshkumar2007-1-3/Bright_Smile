import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export const BackToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-5 left-5 z-30 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#C5D8E2] bg-white text-[#0F2736] shadow-md shadow-[#0F2736]/10 transition-all duration-200 hover:border-[#0D7F87] hover:bg-[#E6F5F6] hover:text-[#0D7F87]"
      aria-label="Back to top"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
};
