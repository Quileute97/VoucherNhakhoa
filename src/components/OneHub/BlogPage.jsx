import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Tag, Search, Calendar, Sparkles } from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import { getBlogPosts, getBlogPostBySlug } from '../../services/onehubService.js';
import SimpleMarkdown from './shared/SimpleMarkdown.jsx';
import { SITE_ORIGIN } from '../../config/siteConfig.js';
import { normalizeEmbedImageUrl, handleEmbedImageError } from '../../utils/imageUrl.js';

export default function BlogPage({ postSlug = '', onNavigate }) {
  const { categories, version } = useOneHub();
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');

  const activePost = postSlug ? getBlogPostBySlug(postSlug) : null;
  const posts = getBlogPosts({
    status: 'published',
    categorySlug: selectedCat,
    search,
  });

  // Dynamic SEO <title> & <meta name="description"> when viewing an article
  useEffect(() => {
    const prevTitle = document.title;
    const metaDescEl = document.querySelector('meta[name="description"]');
    const prevDesc = metaDescEl?.getAttribute('content') || '';

    if (activePost) {
      document.title = activePost.metaTitle || `${activePost.title} | Toàn Mỹ Group Blog`;
      if (metaDescEl && activePost.metaDescription) {
        metaDescEl.setAttribute('content', activePost.metaDescription);
      }
      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) {
        canonicalEl.setAttribute(
          'href',
          activePost.canonicalUrl || `${SITE_ORIGIN}/blog/${activePost.slug}`
        );
      }
    } else {
      document.title = 'Blog Kiến Thức & Cẩm Nang Dịch Vụ | Toàn Mỹ Group';
    }

    return () => {
      document.title = prevTitle;
      if (metaDescEl && prevDesc) metaDescEl.setAttribute('content', prevDesc);
    };
  }, [activePost]);

  if (postSlug) {
    if (!activePost) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="text-xl font-bold text-white">Không tìm thấy bài viết</h1>
          <button
            type="button"
            onClick={() => onNavigate('blog')}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-bold text-slate-950"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Quay lại danh sách Blog</span>
          </button>
        </div>
      );
    }

    const catObj = categories.find((c) => c.slug === activePost.categorySlug);

    return (
      <article className="py-10 sm:py-14" data-version={version}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-7">
          <button
            type="button"
            onClick={() => onNavigate('blog')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-4 py-1.5 text-xs font-semibold text-slate-200 transition-colors"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Tất cả bài viết Blog</span>
          </button>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {catObj && (
                <button
                  type="button"
                  onClick={() => onNavigate('category-vertical', { category: catObj.slug })}
                  className="rounded-full border border-teal-500/30 bg-teal-500/15 px-3 py-1 font-semibold text-teal-300 hover:bg-teal-500/25"
                >
                  {catObj.name}
                </button>
              )}
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock className="size-3.5" aria-hidden="true" />
                {activePost.readingMinutes || 2} phút đọc
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400 tabular-nums">
                <Calendar className="size-3.5" aria-hidden="true" />
                {activePost.publishedAt
                  ? new Date(activePost.publishedAt).toLocaleDateString('vi-VN')
                  : ''}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight text-balance">
              {activePost.title}
            </h1>

            {activePost.excerpt && (
              <p className="text-base text-slate-300 leading-relaxed text-pretty">
                {activePost.excerpt}
              </p>
            )}
          </header>

          {activePost.coverImageUrl && (
            <div className="aspect-[21/10] w-full overflow-hidden rounded-3xl border border-white/10 bg-slate-900">
              <img
                src={normalizeEmbedImageUrl(activePost.coverImageUrl)}
                alt={activePost.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={(e) => handleEmbedImageError(e, activePost.coverImageUrl, '/hhdental/tech-ct-cone-beam.webp')}
              />
            </div>
          )}

          <div className="rounded-3xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-6 sm:p-10">
            <SimpleMarkdown content={activePost.content} />
          </div>

          {Array.isArray(activePost.tags) && activePost.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Tag className="size-4 text-slate-400" aria-hidden="true" />
              {activePost.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="min-h-[80vh] py-10 sm:py-14" data-version={version}>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
              <Sparkles className="size-3" aria-hidden="true" />
              <span>Toàn Mỹ Group Editorial &amp; SEO Blog</span>
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
              Kiến thức chuyên môn &amp; Cẩm nang trải nghiệm
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Tổng hợp bài viết tư vấn, kinh nghiệm thực tế từ hệ sinh thái đa ngành Toàn Mỹ Group.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm bài viết, từ khóa..."
              className="w-full h-10 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl pl-4 pr-10 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#FF5722]"
            />
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-clean py-1">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-xs font-semibold transition-colors ${
              selectedCat === 'all'
                ? 'bg-white text-slate-950'
                : 'border border-white/15 bg-[#0F172A]/75 text-slate-300 hover:bg-white/10'
            }`}
          >
            Tất cả bài viết
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.slug)}
              className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-xs font-semibold transition-colors ${
                selectedCat === cat.slug
                  ? 'bg-white text-slate-950'
                  : 'border border-white/15 bg-[#0F172A]/75 text-slate-300 hover:bg-white/10'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 p-12 text-center text-sm text-slate-400">
            Chưa có bài viết nào trong chuyên mục này.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {posts.map((post) => {
              const catObj = categories.find((c) => c.slug === post.categorySlug);
              return (
                <article
                  key={post.id}
                  onClick={() => onNavigate('blog-post', { slug: post.slug })}
                  className="cursor-pointer glass-panel rounded-2xl overflow-hidden flex flex-col justify-between transition-all hover:border-white/25 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                      <img
                        src={normalizeEmbedImageUrl(post.coverImageUrl) || '/hhdental/tech-ct-cone-beam.webp'}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={(e) => handleEmbedImageError(e, post.coverImageUrl, '/hhdental/tech-ct-cone-beam.webp')}
                      />
                    </div>
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="rounded-full bg-teal-500/15 border border-teal-500/30 px-2.5 py-0.5 font-semibold text-teal-300">
                          {catObj?.name || 'Toàn Mỹ Group'}
                        </span>
                        <span className="text-slate-400 tabular-nums">
                          {post.readingMinutes || 2} phút đọc
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-white line-clamp-2 leading-snug">
                        {post.title}
                      </h2>
                      <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-white/10">
                    <span>{post.authorName}</span>
                    <span className="font-semibold text-white">Đọc bài →</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
