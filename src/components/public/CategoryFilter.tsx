'use client';

import { useState } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import type { ArticleSummary } from '@/types';
import ArticleCard from './ArticleCard';
import { BookOpen, ChevronDown } from 'lucide-react';

interface CategoryFilterProps {
  articles: ArticleSummary[];
  categories: string[];
}

const INITIAL_VISIBLE_COUNT = 12;
const PAGE_INCREMENT = 12;

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.2 },
  },
};

export default function CategoryFilter({ articles, categories }: CategoryFilterProps) {
  const [active, setActive] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE_COUNT);

  const allTabs = ['All', ...categories];

  const filtered =
    active === 'All'
      ? articles
      : articles.filter((a) => (a.category || '').toLowerCase() === active.toLowerCase());

  const displayed = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const handleSelectTab = (tab: string) => {
    setActive(tab);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  return (
    <div className="space-y-6">
      {/* Filter tab bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {allTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleSelectTab(tab)}
            className={`relative shrink-0 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brass-500 ${
              active === tab
                ? 'text-white dark:text-stone-950 font-extrabold'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-alt/60'
            }`}
          >
            {active === tab && (
              <motion.span
                layoutId="filter-pill"
                className="absolute inset-0 rounded-full bg-brand-800 dark:bg-brass-400 border border-brass-500/30 shadow-sm"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{tab}</span>
          </button>
        ))}
        <span className="ml-auto shrink-0 text-xs text-text-muted font-medium">
          {filtered.length} {filtered.length === 1 ? 'story' : 'stories'}
        </span>
      </div>

      {/* Article Grid with AnimatePresence */}
      {displayed.length > 0 ? (
        <>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {displayed.map((article) => (
                <motion.div
                  key={article.id}
                  variants={cardVariants}
                  layout
                  exit="exit"
                >
                  <ArticleCard article={article} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {hasMore && (
            <div className="pt-6 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_INCREMENT)}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 text-sm font-semibold text-text-primary hover:border-brass-500/50 hover:bg-surface-alt shadow-xs transition-all cursor-pointer"
              >
                <span>Load More Biographies</span>
                <ChevronDown className="h-4 w-4 text-brass-600 dark:text-brass-400" />
              </button>
              <span className="text-xs text-text-muted">
                Showing {displayed.length} of {filtered.length} published biographies
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-14 text-center bg-surface-alt/40">
          <BookOpen className="mx-auto h-8 w-8 text-brass-600 dark:text-brass-400 mb-3" />
          <h3 className="font-serif text-xl font-bold text-text-primary">No stories in this vault yet</h3>
          <p className="mt-2 text-sm text-text-secondary max-w-sm mx-auto">
            New biographical narratives from this domain will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
