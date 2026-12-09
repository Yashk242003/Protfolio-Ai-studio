import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface LightboxImageItem {
  url: string;
  caption?: string;
}

interface LightboxModalProps {
  images: LightboxImageItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function LightboxModal({
  images,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((activeIndex + 1) % images.length);
      if (e.key === 'ArrowLeft') onNavigate((activeIndex - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, images.length, onClose, onNavigate]);

  const current = activeIndex !== null ? images[activeIndex] : null;

  return (
    <AnimatePresence>
      {current && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label="Project gallery viewer"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#151515]/96 p-4 md:p-8"
          onClick={onClose}
        >
          <div
            className="flex items-center justify-between text-xs font-mono text-[#F7F7F5]/70"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close image viewer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#F7F7F5]/20 text-[#F7F7F5] transition-colors hover:bg-[#D5FF3F] hover:text-[#151515] hover:border-[#D5FF3F]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative mx-auto flex max-h-[76vh] w-full max-w-6xl items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((activeIndex - 1 + images.length) % images.length)}
                aria-label="Previous image"
                className="absolute left-0 z-10 inline-flex h-12 w-12 items-center justify-center rounded-sm bg-[#151515]/80 text-[#F7F7F5] border border-[#F7F7F5]/20 transition-colors hover:bg-[#D5FF3F] hover:text-[#151515]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={current.url}
              alt={current.caption || 'Project gallery visual'}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] max-w-full object-contain"
            />

            {images.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % images.length)}
                aria-label="Next image"
                className="absolute right-0 z-10 inline-flex h-12 w-12 items-center justify-center rounded-sm bg-[#151515]/80 text-[#F7F7F5] border border-[#F7F7F5]/20 transition-colors hover:bg-[#D5FF3F] hover:text-[#151515]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          <div
            className="mx-auto max-w-2xl text-center text-sm text-[#F7F7F5]/80"
            onClick={(e) => e.stopPropagation()}
          >
            {current.caption || ''}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
