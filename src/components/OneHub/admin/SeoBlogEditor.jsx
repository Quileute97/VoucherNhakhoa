import React, { useState, useRef, useMemo } from 'react';
import {
  Heading2,
  Heading3,
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Link2,
  Image as ImageIcon,
  Eye,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Globe,
  Save,
  Send,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import SimpleMarkdown from '../shared/SimpleMarkdown.jsx';

function toSlug(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_FORM = {
  id: '',
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverImageUrl: '',
  categorySlug: 'dental-care',
  tags: '',
  focusKeyword: '',
  metaTitle: '',
  metaDescription: '',
  canonicalUrl: '',
  status: 'published',
  authorName: 'Ban Biên Tập Toàn Mỹ Group',
};

export default function SeoBlogEditor({
  categories = [],
  initialPost = null,
  onSave,
  onResetEditing,
}) {
  const [form, setForm] = useState(() =>
    initialPost
      ? {
          ...EMPTY_FORM,
          ...initialPost,
          tags: Array.isArray(initialPost.tags) ? initialPost.tags.join(', ') : initialPost.tags || '',
        }
      : EMPTY_FORM
  );
  const [slugLocked, setSlugLocked] = useState(Boolean(initialPost?.slug));
  const [editorMode, setEditorMode] = useState('write'); // 'write' | 'preview'
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef(null);

  const updateField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !slugLocked) {
        next.slug = toSlug(value);
      }
      return next;
    });
  };

  const insertSyntax = (before, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? form.content.length;
    const end = el.selectionEnd ?? form.content.length;
    const selected = form.content.slice(start, end) || placeholder;
    const nextContent =
      form.content.slice(0, start) + before + selected + after + form.content.slice(end);
    updateField('content', nextContent);
    setTimeout(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    }, 20);
  };

  const seoReport = useMemo(() => {
    const kw = (form.focusKeyword || '').trim().toLowerCase();
    const title = (form.title || '').trim();
    const metaTitle = (form.metaTitle || title).trim();
    const metaDesc = (form.metaDescription || form.excerpt || '').trim();
    const slug = (form.slug || '').trim().toLowerCase();
    const content = (form.content || '').trim();
    const words = content ? content.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const first100 = words.slice(0, 100).join(' ').toLowerCase();
    const hasHeadings = /^##\s+/m.test(content);
    const kwSlug = toSlug(kw);

    const checks = [
      {
        id: 'kw-set',
        label: 'Đã thiết lập Từ khóa chính (Focus Keyword)',
        ok: kw.length >= 2,
        points: 15,
      },
      {
        id: 'kw-title',
        label: 'Từ khóa chính xuất hiện trong Tiêu đề SEO / H1',
        ok: Boolean(kw) && (title.toLowerCase().includes(kw) || metaTitle.toLowerCase().includes(kw)),
        points: 15,
      },
      {
        id: 'kw-slug',
        label: 'Từ khóa chính có trong đường dẫn URL (Slug)',
        ok: Boolean(kwSlug) && slug.includes(kwSlug),
        points: 10,
      },
      {
        id: 'kw-meta',
        label: 'Từ khóa chính xuất hiện trong Meta Description',
        ok: Boolean(kw) && metaDesc.toLowerCase().includes(kw),
        points: 10,
      },
      {
        id: 'kw-intro',
        label: 'Từ khóa chính xuất hiện trong 100 từ đầu tiên',
        ok: Boolean(kw) && first100.includes(kw),
        points: 10,
      },
      {
        id: 'title-len',
        label: `Độ dài Meta Title tối ưu 40–65 ký tự (hiện tại: ${metaTitle.length})`,
        ok: metaTitle.length >= 40 && metaTitle.length <= 65,
        points: 10,
      },
      {
        id: 'desc-len',
        label: `Độ dài Meta Description tối ưu 120–160 ký tự (hiện tại: ${metaDesc.length})`,
        ok: metaDesc.length >= 120 && metaDesc.length <= 160,
        points: 10,
      },
      {
        id: 'headings',
        label: 'Có cấu trúc thẻ phụ chuẩn SEO (## H2 / ### H3)',
        ok: hasHeadings,
        points: 10,
      },
      {
        id: 'length',
        label: `Độ dài bài viết ≥ 150 từ (hiện tại: ${wordCount} từ)`,
        ok: wordCount >= 150,
        points: 10,
      },
    ];

    const score = checks.reduce((sum, c) => sum + (c.ok ? c.points : 0), 0);
    const grade =
      score >= 80
        ? { label: 'Chuẩn SEO Tốt', color: 'text-emerald-400', bar: 'bg-emerald-400' }
        : score >= 50
          ? { label: 'Khá (Cần tối ưu thêm)', color: 'text-amber-300', bar: 'bg-amber-400' }
          : { label: 'Cần bổ sung SEO', color: 'text-rose-400', bar: 'bg-rose-400' };

    return {
      checks,
      score,
      grade,
      wordCount,
      readingMinutes: Math.max(1, Math.ceil(wordCount / 200)),
      previewTitle: metaTitle || 'Tiêu đề bài viết chuẩn SEO trên Toàn Mỹ Group',
      previewDesc:
        metaDesc ||
        'Nhập Meta Description (120–160 ký tự) chứa từ khóa chính để tăng tỷ lệ click (CTR) trên Google Search.',
      previewUrl: `https://vouchernhakhoa.drminhdat-work.workers.dev/blog/${slug || 'duong-dan-bai-viet'}`,
    };
  }, [form]);

  const handleSubmit = async (targetStatus) => {
    setSaving(true);
    try {
      await onSave({ ...form, status: targetStatus });
      if (!form.id) {
        setForm(EMPTY_FORM);
        setSlugLocked(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* LEFT 8 COLS: Content & Formatting Studio */}
      <div className="xl:col-span-8 space-y-5">
        <div className="rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-[#FF5722]" aria-hidden="true" />
              <h2 className="text-base font-bold text-white">
                {form.id ? 'Chỉnh sửa bài viết Blog' : 'Soạn thảo bài viết Blog mới (Chuẩn SEO)'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {form.id && onResetEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setForm(EMPTY_FORM);
                    setSlugLocked(false);
                    onResetEditing();
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  <span>Viết bài mới</span>
                </button>
              )}

              <div className="inline-flex rounded-lg bg-black/40 border border-white/10 p-0.5">
                <button
                  type="button"
                  onClick={() => setEditorMode('write')}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                    editorMode === 'write'
                      ? 'bg-white text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Edit3 className="size-3.5" aria-hidden="true" />
                  <span>Soạn thảo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('preview')}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                    editorMode === 'preview'
                      ? 'bg-white text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Eye className="size-3.5" aria-hidden="true" />
                  <span>Xem trước</span>
                </button>
              </div>
            </div>
          </div>

          {/* H1 Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Tiêu đề bài viết (Thẻ H1) <span className="text-[#FF5722]">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="VD: Top 5 lưu ý khi chụp phim CT Cone Beam 3D trước khi trồng răng Implant..."
              className="w-full h-11 rounded-xl border border-white/15 bg-black/40 px-4 text-sm font-semibold text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
            />
          </div>

          {/* Slug + Category + Cover Image */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Đường dẫn thân thiện SEO (URL Slug)
              </label>
              <div className="flex items-center rounded-xl border border-white/15 bg-black/40 overflow-hidden focus-within:border-[#FF5722]">
                <span className="px-3 text-xs font-mono text-slate-500 border-r border-white/10 shrink-0">
                  /blog/
                </span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    updateField('slug', toSlug(e.target.value));
                  }}
                  placeholder="duong-dan-bai-viet"
                  className="w-full h-10 bg-transparent px-3 text-xs font-mono text-teal-300 placeholder:text-slate-600 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Chuyên mục bài viết</label>
              <select
                value={form.categorySlug}
                onChange={(e) => updateField('categorySlug', e.target.value)}
                className="w-full h-10 rounded-xl border border-white/15 bg-[#090D14] px-3.5 text-sm text-white outline-none focus:border-[#FF5722]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug} className="bg-[#090D14] text-white">
                    {cat.name} ({cat.nameVi})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Ảnh bìa bài viết (OG Image URL)</label>
              <input
                type="text"
                value={form.coverImageUrl}
                onChange={(e) => updateField('coverImageUrl', e.target.value)}
                placeholder="/hhdental/hero-implant.webp hoặc https://..."
                className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Thẻ Tags (cách nhau bằng dấu phẩy)</label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => updateField('tags', e.target.value)}
                placeholder="VD: Nha khoa Quận 10, Implant, Khám 0đ"
                className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
              />
            </div>
          </div>

          {/* Formatting Toolbar */}
          {editorMode === 'write' ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 px-2.5 py-1.5">
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { icon: Heading2, title: 'Tiêu đề H2', action: () => insertSyntax('\n## ', '\n', 'Tiêu đề mục chính H2') },
                    { icon: Heading3, title: 'Tiêu đề H3', action: () => insertSyntax('\n### ', '\n', 'Tiêu đề phụ H3') },
                    { icon: Bold, title: 'In đậm', action: () => insertSyntax('**', '**', 'từ khóa nổi bật') },
                    { icon: Italic, title: 'In nghiêng', action: () => insertSyntax('*', '*', 'nhấn mạnh') },
                    { icon: List, title: 'Danh sách chấm', action: () => insertSyntax('\n- ', '', 'Ý chính 1') },
                    { icon: ListOrdered, title: 'Danh sách số', action: () => insertSyntax('\n1. ', '', 'Bước 1') },
                    { icon: Quote, title: 'Trích dẫn nổi bật', action: () => insertSyntax('\n> ', '\n', 'Lời khuyên từ chuyên gia Toàn Mỹ Group') },
                    { icon: Link2, title: 'Chèn liên kết nội bộ', action: () => insertSyntax('[', '](/nha-khoa)', 'Đặt lịch khám ngay') },
                    { icon: ImageIcon, title: 'Chèn ảnh kèm Alt SEO', action: () => insertSyntax('\n![Mô tả ảnh chuẩn SEO](', ')\n', '/hhdental/hero-implant.webp') },
                  ].map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <button
                        key={tool.title}
                        type="button"
                        title={tool.title}
                        onClick={tool.action}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums px-2">
                  {seoReport.wordCount} từ · ~{seoReport.readingMinutes} phút đọc
                </span>
              </div>

              <textarea
                ref={textareaRef}
                rows={13}
                value={form.content}
                onChange={(e) => updateField('content', e.target.value)}
                placeholder={`## Mở đầu hấp dẫn chứa từ khóa chính...\n\nViết đoạn giới thiệu trong 100 từ đầu tiên.\n\n### 1. Điểm nổi bật đầu tiên\n- Ý chi tiết 1\n- Ý chi tiết 2`}
                className="w-full rounded-xl border border-white/15 bg-black/40 p-4 text-sm text-slate-100 placeholder:text-slate-500 font-mono leading-relaxed outline-none focus:border-[#FF5722]"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#090D14] p-6 space-y-5 min-h-[340px]">
              {form.coverImageUrl && (
                <img
                  src={form.coverImageUrl}
                  alt={form.title || 'Cover preview'}
                  className="w-full aspect-[21/9] object-cover rounded-xl border border-white/10"
                />
              )}
              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                {form.title || 'Chưa có tiêu đề bài viết'}
              </h1>
              <SimpleMarkdown content={form.content || '_Chưa có nội dung bài viết._'} />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-white/10">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit('draft')}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <Save className="size-4" aria-hidden="true" />
              <span>Lưu bản nháp</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit('published')}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] px-5 py-2 text-xs font-bold text-white shadow-lg transition-colors disabled:opacity-50"
            >
              <Send className="size-4" aria-hidden="true" />
              <span>{form.id ? 'Cập nhật & Xuất bản' : 'Xuất bản bài Blog'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT 4 COLS: Live SEO Optimizer & Google SERP Preview */}
      <div className="xl:col-span-4 space-y-5">
        {/* SEO Score Card */}
        <div className="rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Điểm tối ưu SEO
              </p>
              <p className={`text-sm font-bold mt-0.5 ${seoReport.grade.color}`}>
                {seoReport.grade.label}
              </p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold text-white font-mono tabular-nums">
                {seoReport.score}
              </span>
              <span className="text-xs text-slate-400">/100</span>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${seoReport.grade.bar}`}
              style={{ width: `${seoReport.score}%` }}
            />
          </div>

          {/* Focus Keyword & Meta Fields */}
          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">
                Từ khóa chính (Focus Keyword)
              </label>
              <input
                type="text"
                value={form.focusKeyword}
                onChange={(e) => updateField('focusKeyword', e.target.value)}
                placeholder="VD: chụp phim CT 3D"
                className="w-full h-9 rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-300">Meta Title (SEO)</label>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {(form.metaTitle || form.title).length}/65
                </span>
              </div>
              <input
                type="text"
                value={form.metaTitle}
                onChange={(e) => updateField('metaTitle', e.target.value)}
                placeholder="Mặc định lấy theo Tiêu đề H1..."
                className="w-full h-9 rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-300">Meta Description</label>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {(form.metaDescription || '').length}/160
                </span>
              </div>
              <textarea
                rows={3}
                value={form.metaDescription}
                onChange={(e) => updateField('metaDescription', e.target.value)}
                placeholder="Mô tả tóm tắt 120–160 ký tự chứa từ khóa chính hiển thị trên kết quả Google..."
                className="w-full rounded-xl border border-white/15 bg-black/40 p-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
              />
            </div>
          </div>

          {/* Live Google SERP Preview */}
          <div className="rounded-xl border border-white/10 bg-[#090D14] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Globe className="size-3.5 text-teal-400 shrink-0" aria-hidden="true" />
              <span className="truncate font-mono">{seoReport.previewUrl}</span>
            </div>
            <p className="text-sm font-semibold text-sky-400 leading-snug line-clamp-2">
              {seoReport.previewTitle}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
              {seoReport.previewDesc}
            </p>
          </div>

          {/* SEO Checklist */}
          <ul className="space-y-2 pt-2 border-t border-white/10">
            {seoReport.checks.map((item) => (
              <li key={item.id} className="flex items-start gap-2 text-xs">
                {item.ok ? (
                  <CheckCircle2 className="size-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="size-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className={item.ok ? 'text-slate-200' : 'text-slate-400'}>
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
