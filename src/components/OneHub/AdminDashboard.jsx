import React, { useState, useEffect } from 'react';
import { Shield, Plus, Layers, Activity } from 'lucide-react';
import { useOneHub, DEMO_WORKSPACE_ACCOUNTS } from '../../context/OneHubContext.jsx';
import {
  getPlatformAdminOverview,
  createServiceCategory,
} from '../../services/onehubService.js';

export default function AdminDashboard() {
  const { user, switchDemoAccount, refreshEcosystem, version } = useOneHub();
  const [overview, setOverview] = useState(null);
  const [catForm, setCatForm] = useState({
    name: '',
    nameVi: '',
    shortDescription: '',
  });
  const [notice, setNotice] = useState('');

  const isAdmin = user && ['super_admin', 'platform_admin'].includes(user.role);

  useEffect(() => {
    if (isAdmin) {
      getPlatformAdminOverview(user).then(setOverview).catch(() => setOverview(null));
    }
  }, [isAdmin, user, version]);

  if (!isAdmin) {
    const adminAcc = DEMO_WORKSPACE_ACCOUNTS.find((a) => a.role === 'platform_admin');
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <Shield className="size-10 text-slate-100 mx-auto" aria-hidden="true" />
        <h1 className="text-xl font-bold text-white">Khu vực Quản trị viên Nền tảng ONE HUB</h1>
        <p className="text-sm text-slate-300">
          Chỉ vai trò <strong>Super Admin</strong> hoặc <strong>Platform Admin</strong> mới được phép cấu hình danh mục toàn hệ thống và kiểm tra nhật ký bảo mật.
        </p>
        {adminAcc && (
          <button
            type="button"
            onClick={() => switchDemoAccount(adminAcc)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-white text-slate-950 px-5 py-2 text-sm font-medium  hover:bg-slate-200"
          >
            Chuyển sang tài khoản Platform Admin
          </button>
        )}
      </div>
    );
  }

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      const created = await createServiceCategory(user, catForm);
      setCatForm({ name: '', nameVi: '', shortDescription: '' });
      refreshEcosystem();
      setNotice(`Đã thêm danh mục mới "${created.name}" mà không cần sửa mã nguồn!`);
      setTimeout(() => setNotice(''), 3500);
    } catch (err) {
      setNotice(err.message);
    }
  };

  return (
    <div className="min-h-[82vh] bg-transparent py-8 sm:py-12">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            ONE HUB Platform Governance
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
            Bảng Điều Hành Tổng &amp; Cấu Hình Hệ Sinh Thái
          </h1>
        </div>

        {notice && (
          <div className="rounded-xl border border-white/25 bg-[#0F172A]/75 backdrop-blur-xl px-4 py-3 text-sm font-medium text-white">
            {notice}
          </div>
        )}

        {overview && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Danh mục hoạt động</span>
                <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                  {overview.categories.length}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Tổng Doanh nghiệp</span>
                <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                  {overview.businesses.length}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Cộng tác viên toàn sàn</span>
                <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                  {overview.collaborators.length}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Lịch hẹn trên ONE HUB</span>
                <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                  {overview.bookings.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Dynamic Service Category Configuration */}
              <section className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Layers className="size-4" aria-hidden="true" />
                  <span>Mở rộng Danh mục Dịch vụ Mới</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Thêm ngành hàng mới (VD: Spa &amp; Skincare, Thể thao, Tư vấn pháp lý) động ngay lập tức trên toàn nền tảng.
                </p>

                <form onSubmit={handleAddCategory} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={catForm.name}
                    onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                    placeholder="Tên danh mục (VD: Wellness & Spa)"
                    className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm outline-none focus:border-[#FF5722]"
                  />
                  <input
                    type="text"
                    required
                    value={catForm.nameVi}
                    onChange={(e) => setCatForm({ ...catForm, nameVi: e.target.value })}
                    placeholder="Tên tiếng Việt (VD: Chăm sóc da & Thư giãn)"
                    className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm outline-none focus:border-[#FF5722]"
                  />
                  <textarea
                    rows={2}
                    required
                    value={catForm.shortDescription}
                    onChange={(e) => setCatForm({ ...catForm, shortDescription: e.target.value })}
                    placeholder="Mô tả ngắn hiển thị trên thẻ danh mục..."
                    className="w-full rounded-xl border border-white/15 px-3.5 py-2 text-sm outline-none focus:border-[#FF5722]"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white text-slate-950 px-4 py-2 text-sm font-medium  hover:bg-slate-200"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    <span>Kích hoạt danh mục</span>
                  </button>
                </form>

                <div className="pt-4 border-t border-white/10 space-y-2">
                  {overview.categories.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-xl bg-black/40 px-3.5 py-2 text-sm"
                    >
                      <span className="font-medium text-slate-100">{c.name}</span>
                      <span className="text-xs text-slate-400 tabular-nums">{c.providerCount} cơ sở</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Security & Operational Audit Logs */}
              <section className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="size-4" aria-hidden="true" />
                  <span>Nhật ký Kiểm toán &amp; Bảo mật (Audit Logs)</span>
                </h2>

                <div className="max-h-[420px] overflow-y-auto divide-y divide-white/10">
                  {overview.auditLogs.length === 0 ? (
                    <p className="py-6 text-sm text-slate-400">Chưa có bản ghi kiểm toán nào.</p>
                  ) : (
                    overview.auditLogs.map((log, idx) => (
                      <div key={log.id || idx} className="py-3 flex items-start justify-between gap-4 text-xs">
                        <div className="min-w-0">
                          <span className="font-mono font-semibold text-slate-100">
                            {log.action}
                          </span>{' '}
                          <span className="text-slate-400">trên `{log.entity}`</span>
                          <p className="mt-0.5 text-slate-400 truncate font-mono">
                            Actor: {log.actor || 'system'}
                          </p>
                        </div>
                        <span className="text-slate-400 tabular-nums shrink-0">
                          {log.created_at ? new Date(log.created_at).toLocaleString('vi-VN') : ''}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
