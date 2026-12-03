import React, { useState, useEffect } from 'react';
import { api } from '../services/apiClient.js';
import { BookOpen, Clock, User, ArrowLeft, ArrowRight, Share2 } from 'lucide-react';

interface BlogsMediaPageProps {
  onNavigate: (path: string) => void;
}

export const BlogsMediaPage: React.FC<BlogsMediaPageProps> = ({ onNavigate }) => {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [selectedBlog, setSelectedBlog] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getBlogs()
      .then((res) => {
        if (res.success) {
          setBlogs(res.blogs);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (selectedBlog) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <button
            onClick={() => setSelectedBlog(null)}
            className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Articles</span>
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="font-semibold text-amber-800 uppercase tracking-wider">
              {selectedBlog.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{selectedBlog.publishedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedBlog.readTime}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold font-display text-stone-950 leading-tight">
            {selectedBlog.title}
          </h1>

          <div className="flex items-center gap-3 pt-2 pb-4 border-b border-stone-200 text-xs text-stone-600">
            <div className="w-8 h-8 rounded-full bg-stone-900 text-amber-400 flex items-center justify-center font-bold font-display">
              {selectedBlog.author.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-stone-900">{selectedBlog.author}</p>
              <p className="text-stone-500">{selectedBlog.authorRole}</p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="prose prose-stone text-stone-700 text-sm leading-relaxed space-y-4 whitespace-pre-line">
          {selectedBlog.content}
        </div>

        {/* Footer CTAs */}
        <div className="pt-8 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => setSelectedBlog(null)}
            className="text-xs font-semibold text-stone-700 hover:text-stone-950"
          >
            ← Read other founder stories
          </button>
          <button
            onClick={() => onNavigate('/waitlist')}
            className="px-4 py-2 bg-stone-900 text-white rounded text-xs font-semibold hover:bg-stone-800 transition-colors"
          >
            Join the YBF Community
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-800 font-mono">
          Founder Editorial & Media
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-serif text-stone-950 tracking-tight">
          The YBF Journal
        </h1>
        <p className="text-base text-stone-600 leading-relaxed font-light">
          Tactical insights on unit economics, hiring struggles, working capital, and the emotional realities of building companies in India.
        </p>
      </div>

      {/* Featured Articles Grid */}
      {loading ? (
        <div className="py-20 text-center text-sm text-stone-500">
          Loading editorial articles...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {blogs.map((b) => (
            <article
              key={b.id}
              onClick={() => setSelectedBlog(b)}
              className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between hover:border-stone-400 transition-colors cursor-pointer group shadow-xs"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-semibold text-amber-800 uppercase tracking-widest font-mono text-[11px]">
                    {b.category}
                  </span>
                  <span className="font-mono text-[11px]">{b.readTime}</span>
                </div>

                <h2 className="text-xl font-bold font-serif text-stone-950 group-hover:text-stone-700 transition-colors leading-snug">
                  {b.title}
                </h2>

                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {b.excerpt}
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-stone-100 flex items-center justify-between text-xs">
                <span className="text-stone-500">
                  By {b.author}
                </span>
                <span className="font-semibold text-stone-900 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Read Article <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Community Contributor Callout */}
      <div className="bg-stone-100 border border-stone-200 rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <h3 className="text-xl font-bold font-display text-stone-900">
            Have an unfiltered founder lesson to contribute?
          </h3>
          <p className="text-xs text-stone-600 max-w-xl">
            We publish honest, non-promotional case studies written by founders on overcoming early failures, navigating regulation, and finding product-market fit.
          </p>
        </div>
        <button
          onClick={() => onNavigate('/membership')}
          className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded text-xs font-semibold whitespace-nowrap"
        >
          Create With Us
        </button>
      </div>

    </div>
  );
};
