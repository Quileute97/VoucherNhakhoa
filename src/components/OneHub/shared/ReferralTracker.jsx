import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, QrCode, ExternalLink } from 'lucide-react';
import { formatVnd } from './BusinessCard.jsx';
import { getCanonicalOrigin } from '../../../config/siteConfig.js';

export default function ReferralTracker({
  referralCode = 'P102',
  joinedBusinesses = [],
  attributedBookings = [],
  liveDentalLeads = [],
  onOpenDentalVoucherStudio,
}) {
  const [selectedBizSlug, setSelectedBizSlug] = useState(
    joinedBusinesses[0]?.slug || 'hh-dental'
  );
  const [copied, setCopied] = useState(false);

  const origin = getCanonicalOrigin();

  const selectedBiz =
    joinedBusinesses.find((b) => b.slug === selectedBizSlug) || joinedBusinesses[0];

  const shareUrl =
    selectedBiz?.slug === 'hh-dental'
      ? `${origin}/dat-lich?ref=${referralCode}`
      : `${origin}/doanh-nghiep/${selectedBiz?.slug || 'hh-dental'}?ref=${referralCode}`;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Khối tạo Link & QR đa doanh nghiệp */}
      <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Liên kết &amp; Mã QR định danh CTV
            </span>
            <h3 className="mt-1 text-lg font-bold text-white">
              Mã giới thiệu thống nhất: <span className="font-mono">#{referralCode}</span>
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              Chọn Thương hiệu (Brand) bạn đang hợp tác để lấy đường dẫn đặt lịch kèm mã QR tự động ghi nhận hoa hồng.
            </p>
          </div>

          {joinedBusinesses.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {joinedBusinesses.map((biz) => {
                const active = biz.slug === (selectedBiz?.slug || selectedBizSlug);
                return (
                  <button
                    key={biz.id}
                    type="button"
                    onClick={() => setSelectedBizSlug(biz.slug)}
                    className={`inline-flex h-9 items-center rounded-full px-3.5 text-xs font-medium whitespace-nowrap outline-none transition-colors ${
                      active
                        ? 'bg-white text-slate-950 font-semibold'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    {biz.name} ({biz.defaultCommissionRate || 10}%)
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1 h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 flex items-center text-xs font-mono text-slate-300 truncate">
              {shareUrl}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white text-slate-950 px-4 py-2 text-sm font-medium  whitespace-nowrap outline-none hover:bg-slate-200 transition-colors shrink-0"
            >
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              <span>{copied ? 'Đã sao chép' : 'Sao chép link'}</span>
            </button>

            {onOpenDentalVoucherStudio && (
              <button
                type="button"
                onClick={onOpenDentalVoucherStudio}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-4 py-2 text-sm font-medium text-slate-100 whitespace-nowrap outline-none hover:bg-black/40 transition-colors shrink-0"
              >
                <QrCode className="size-4" aria-hidden="true" />
                <span>Thiết kế Voucher Nha khoa 4K</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl border border-white/15 bg-black/40">
          <div className="p-3 bg-white rounded-xl border border-white/15">
            <QRCodeSVG value={shareUrl} size={132} level="M" />
          </div>
          <span className="mt-2 text-xs font-mono text-slate-400">
            QR #{referralCode} · {selectedBiz?.name || 'Toàn Mỹ Group'}
          </span>
        </div>
      </div>

      {/* Bảng theo dõi lịch hẹn giới thiệu */}
      <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-white">
            Lịch sử khách hàng được giới thiệu
          </h3>
          <span className="text-xs text-slate-400 tabular-nums">
            Tổng {attributedBookings.length + liveDentalLeads.length} lượt đặt lịch
          </span>
        </div>

        {attributedBookings.length === 0 && liveDentalLeads.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            Chưa có lịch hẹn nào phát sinh qua mã <span className="font-mono font-semibold">#{referralCode}</span>. Hãy chia sẻ link hoặc mã QR phía trên để bắt đầu nhận hoa hồng.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-black/40 text-xs font-medium text-slate-400 border-b border-white/10">
                <tr>
                  <th className="px-5 py-3">Mã hẹn</th>
                  <th className="px-5 py-3">Khách hàng</th>
                  <th className="px-5 py-3">Thương hiệu / Dịch vụ</th>
                  <th className="px-5 py-3 text-right">Giá trị</th>
                  <th className="px-5 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {attributedBookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-transparent">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-100 tabular-nums whitespace-nowrap">
                      {bk.bookingCode}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-100 whitespace-nowrap">
                      {bk.customerName}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">
                      <span className="font-medium text-slate-100">{bk.businessName}</span> · {bk.serviceName}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium text-slate-100 tabular-nums whitespace-nowrap">
                      {formatVnd(bk.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          bk.status === 'completed'
                            ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {bk.status === 'completed' ? 'Đã hoàn thành' : 'Đang xử lý'}
                      </span>
                    </td>
                  </tr>
                ))}

                {liveDentalLeads.slice(0, 10).map((lead) => (
                  <tr key={lead.id} className="hover:bg-transparent">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-100 tabular-nums whitespace-nowrap">
                      {lead.code}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-100 whitespace-nowrap">
                      {lead.name}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">
                      <span className="font-medium text-slate-100">Nha Khoa Toàn Mỹ (CRM)</span> ·{' '}
                      <span className="line-clamp-1">{lead.treatment}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-slate-400 whitespace-nowrap">
                      Theo phác đồ CRM
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          lead.status === 'completed'
                            ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                            : 'bg-amber-500/150/10 text-amber-700'
                        }`}
                      >
                        <span>
                          {lead.status === 'completed'
                            ? 'Đã hoàn thành (CRM)'
                            : lead.status === 'treating'
                              ? 'Đang khám'
                              : 'Chờ tiếp nhận'}
                        </span>
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
