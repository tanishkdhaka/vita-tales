'use client';

import { useState } from 'react';
import { Milestone, ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sound } from '@/lib/sounds';
import type { TOCItem } from '@/types';

interface LifelineTimelineProps {
  title: string;
  slug: string;
  toc?: TOCItem[];
}

export default function LifelineTimeline({ title, toc = [] }: LifelineTimelineProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // Extract genuine H2 chapter milestones directly from the biography's actual headings.
  // Never fabricate dates, scores, or generic Phase I-IV boilerplate claims.
  const h2Chapters = toc.filter((item) => item.level === 2).slice(0, 8);

  if (h2Chapters.length < 2) {
    return null;
  }

  const handleToggle = () => {
    sound.playClick();
    setIsExpanded(!isExpanded);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className="my-8 sm:my-12 rounded-2xl sm:rounded-3xl border border-border bg-surface p-4 sm:p-8 shadow-xs transition-colors"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-3.5 sm:pb-4 mb-5 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-2.5">
          <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl bg-brand-800 text-brass-300 dark:bg-brass-500/20 dark:text-brass-300 shadow-xs shrink-0 border border-brass-500/30">
            <Milestone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
          <div>
            <h3 className="font-serif text-lg sm:text-2xl font-bold tracking-tight text-text-primary">
              Narrative Arc &amp; Chapters
            </h3>
            <span className="text-[11px] sm:text-xs text-text-muted">
              Key sections documented in {title}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggle}
          className="flex items-center gap-1 rounded-lg px-2 sm:px-2.5 py-1 text-xs text-text-muted hover:text-text-primary hover:bg-surface-alt transition-colors shrink-0"
        >
          <span className="hidden sm:inline">{isExpanded ? 'Collapse' : 'Expand'}</span>
          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Chapter Arc */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="relative pl-5 sm:pl-8 border-l-2 border-brass-500/40 space-y-4 sm:space-y-5 my-3 ml-4 sm:ml-5">
              {h2Chapters.map((chapter, idx) => (
                <a
                  key={chapter.id}
                  href={`#${chapter.id}`}
                  onClick={() => sound.playClick()}
                  className="relative group block"
                >
                  {/* Timeline Node */}
                  <div className="absolute -left-[27px] sm:-left-[39px] top-1 flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full bg-surface border-2 border-brass-600 dark:border-brass-400 ring-4 ring-surface group-hover:scale-125 transition-transform">
                    <span className="h-1.5 w-1.5 rounded-full bg-brass-500" />
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 -mx-2.5 group-hover:bg-surface-alt/60 transition-colors">
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="font-mono text-[11px] font-bold text-brass-700 dark:text-brass-400 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h4 className="font-sans font-semibold text-xs sm:text-sm text-text-primary group-hover:text-brass-700 dark:group-hover:text-brass-300 transition-colors truncate">
                        {chapter.text}
                      </h4>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
