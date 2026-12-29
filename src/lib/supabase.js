import { createClient } from '@supabase/supabase-js';

// Cấu hình Supabase cố định của hệ thống phòng khám Nha Khoa Toàn Mỹ CRM
export const supabaseUrl = 
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) || 
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) || 
  'https://cbumyrnukqqznfizcgwi.supabase.co';

export const supabaseAnonKey = 
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) || 
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) || 
  'sb_publishable_9HMdUlPmoyyVvGClSVUG7Q_pYyxErsI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Client công khai độc lập phiên đăng nhập (đảm bảo đẩy Lead đặt hẹn về CRM không bao giờ bị chặn bởi RLS của user OAuth mới)
export const publicCrmClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

/**
 * Kiểm tra Mã CTV / Số điện thoại từ bảng `partners`
 * Query chuẩn: select id, code, name, phone, title, status from partners where (code = :input or phone = :input) and status = 'ACTIVE'
 */
export async function verifyPartner(input) {
  if (!input || !input.trim()) {
    return {
      success: false,
      error: 'Vui lòng nhập Mã đối tác (Ref Code) hoặc Số điện thoại.',
      partner: null,
    };
  }

  const cleanInput = input.trim().replace(/[,()]/g, '');
  if (!cleanInput) {
    return {
      success: false,
      error: 'Mã đối tác không hợp lệ.',
      partner: null,
    };
  }
  const upperCode = cleanInput.toUpperCase();

  try {
    const { data, error } = await publicCrmClient
      .from('partners')
      .select('id, code, name, phone, title, status')
      .or(`code.eq.${upperCode},code.eq.${cleanInput},phone.eq.${cleanInput}`)
      .eq('status', 'ACTIVE')
      .limit(1);

    if (error) {
      console.error('Supabase query error:', error);
      return {
        success: false,
        error: 'Lỗi truy vấn hệ thống đối tác: ' + error.message,
        partner: null,
      };
    }

    if (!data || data.length === 0) {
      return {
        success: false,
        error: 'Mã đối tác hoặc Số điện thoại chưa được đăng ký trong hệ thống.',
        partner: null,
      };
    }

    return {
      success: true,
      error: null,
      partner: data[0],
    };
  } catch (err) {
    console.error('Network or client error verifying partner:', err);
    return {
      success: false,
      error: 'Không thể kết nối máy chủ xác thực: ' + (err.message || 'Lỗi không xác định'),
      partner: null,
    };
  }
}

/**
 * Đăng ký đặt lịch khách hàng gắn liền với CTV (owner_partner_id)
 * Tự động chèn khách hàng mới vào bảng `customers` với status = 'lead'
 */
export async function createBookingCustomer({
  name,
  phone,
  treatment,
  businessName = '',
  appointmentDate,
  appointmentTime,
  note,
  refCode,
  voucherAmount = 0,
}) {
  if (!name || !name.trim()) {
    return { success: false, error: 'Vui lòng nhập họ và tên của bạn.' };
  }
  if (!phone || !phone.trim()) {
    return { success: false, error: 'Vui lòng nhập số điện thoại liên hệ.' };
  }

  const rawRefInput = refCode && refCode.trim() ? refCode.trim().toUpperCase() : '';

  // 1. Kiểm tra đối tác bảo trợ qua refCode nếu có trong bảng `partners`
  let partnerId = null;
  let partnerCode = null;
  let campaignInviteCode = '';

  if (rawRefInput) {
    const verified = await verifyPartner(rawRefInput);
    if (verified.success && verified.partner) {
      partnerId = verified.partner.id;
      partnerCode = verified.partner.code;
    } else {
      // Nếu là mã chiến dịch / link mời Voucher (VD: TMG500K, TMG-XXXX) chưa nằm trong bảng partners
      campaignInviteCode = rawRefInput;
    }
  }

  // Tự động gán về Đối tác gốc (depth = 0) để thỏa mãn khóa ngoại NOT NULL và hiển thị ngay trên CRM
  if (!partnerId) {
    try {
      const { data: rootPartners } = await publicCrmClient
        .from('partners')
        .select('id, code')
        .eq('status', 'ACTIVE')
        .order('depth', { ascending: true })
        .limit(1);

      const rootPartner = Array.isArray(rootPartners) ? rootPartners[0] : null;
      if (rootPartner) {
        partnerId = rootPartner.id;
        if (!partnerCode) {
          partnerCode = rootPartner.code;
        }
      }
    } catch (err) {
      console.warn('Fallback root partner error:', err);
    }
  }

  // 2. Tạo mã khách hàng & mã booking chuyên nghiệp
  const year = new Date().getFullYear();
  const makeSuffix = () =>
    `${Math.floor(1000 + Math.random() * 9000)}${String(Date.now()).slice(-2)}`;
  const suffix = makeSuffix();
  const customerCode = `KH-${year}-${suffix}`;
  const bookingCode = `VIP-${year}-${suffix.slice(0, 4)}`;

  const has500kVoucher =
    Number(voucherAmount) >= 500000 ||
    campaignInviteCode === 'TMG500K' ||
    rawRefInput === 'TMG500K';

  const treatmentBase =
    (treatment && String(treatment).trim()) ||
    (businessName
      ? 'Tư vấn trực tiếp tại cơ sở (Chưa chọn gói)'
      : 'Khám tổng quát & Chụp X-Quang 0đ');
  const treatmentWithBiz =
    businessName && !treatmentBase.toLowerCase().includes(businessName.toLowerCase())
      ? `[${businessName}] ${treatmentBase}`
      : treatmentBase;

  const fullNote = [
    appointmentDate ? `Ngày hẹn: ${appointmentDate}` : '',
    appointmentTime ? `Giờ: ${appointmentTime}` : '',
    has500kVoucher ? 'Ưu đãi: Voucher giảm 500.000đ' : '',
    campaignInviteCode ? `Link mời: #${campaignInviteCode}` : '',
    note ? `Ghi chú: ${note}` : '',
    partnerCode ? `Mã CTV: ${partnerCode}` : '',
    `Mã đặt lịch: ${bookingCode}`,
  ]
    .filter(Boolean)
    .join(' | ');

  const payloadRow = {
    code: customerCode,
    name: name.trim(),
    phone: phone.trim(),
    owner_partner_id: partnerId,
    referrer_customer_id: null,
    depth: 1,
    treatment: `${treatmentWithBiz} [${fullNote}]`,
    status: 'lead', // Chuyển thẳng vào danh sách Tiếp nhận mới (Lead) trên https://crm-toanmygroup.cloud/
  };

  try {
    let { data, error } = await publicCrmClient
      .from('customers')
      .insert([payloadRow])
      .select()
      .single();

    // Nếu trùng mã code ngẫu nhiên hoặc trùng SĐT khách cũ đặt lịch lại
    if (error && error.code === '23505') {
      const msg = (error.message || '').toLowerCase();
      if (msg.includes('phone')) {
        const upd = await publicCrmClient
          .from('customers')
          .update({
            name: name.trim(),
            treatment: payloadRow.treatment,
            status: 'lead',
          })
          .eq('phone', phone.trim())
          .select()
          .maybeSingle();
        if (!upd.error && upd.data) {
          data = upd.data;
          error = null;
        }
      } else {
        const retrySuffix = makeSuffix();
        const retryRes = await publicCrmClient
          .from('customers')
          .insert([{ ...payloadRow, code: `KH-${year}-${retrySuffix}` }])
          .select()
          .single();
        data = retryRes.data;
        error = retryRes.error;
      }
    }

    // Dự phòng nếu RLS cho phép INSERT nhưng hạn chế SELECT dòng vừa tạo
    if (error && (error.code === '42501' || (error.message || '').includes('row-level security'))) {
      const insertOnly = await publicCrmClient.from('customers').insert([payloadRow]);
      if (!insertOnly.error) {
        return {
          success: true,
          bookingCode,
          customer: { code: customerCode, name: payloadRow.name, phone: payloadRow.phone },
          partnerCode: campaignInviteCode || partnerCode,
        };
      }
    }

    if (error) {
      console.error('Lỗi khi lưu khách hàng vào Supabase CRM:', error);
      return {
        success: false,
        error: 'Lỗi ghi nhận đặt lịch lên CRM: ' + error.message,
      };
    }

    return {
      success: true,
      bookingCode,
      customer: data,
      partnerCode: campaignInviteCode || partnerCode,
    };
  } catch (err) {
    console.error('Lỗi ngoại lệ khi đặt lịch:', err);
    return {
      success: false,
      error: 'Không thể kết nối máy chủ CRM: ' + (err.message || 'Lỗi không xác định'),
    };
  }
}

/**
 * LẤY DANH SÁCH CHỜ KHÁM DÀNH CHO USER LỄ TÂN (CRM RECEPTION DESK)
 * Bao gồm thông tin đối tác bảo trợ để tự động gắn CTV nhận 20%
 */
export async function fetchReceptionWaitingList() {
  try {
    const [cRes, pRes] = await Promise.all([
      supabase.from('customers').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('partners').select('id, code, name, phone, status'),
    ]);

    if (cRes.error) {
      console.error('Error fetching customers:', cRes.error);
      return { success: false, error: cRes.error.message, data: [] };
    }

    const partnersMap = new Map((pRes.data || []).map(p => [p.id, p]));

    const waitingList = (cRes.data || []).map(c => {
      const owner = c.owner_partner_id ? partnersMap.get(c.owner_partner_id) : null;
      return {
        ...c,
        partnerCode: owner ? owner.code : null,
        partnerName: owner ? owner.name : null,
      };
    });

    return {
      success: true,
      data: waitingList,
    };
  } catch (err) {
    console.error('Error in fetchReceptionWaitingList:', err);
    return { success: false, error: err.message, data: [] };
  }
}

/**
 * CẬP NHẬT TRẠNG THÁI KHÁCH HÀNG TẠI QUẦY LỄ TÂN
 * status: 'lead' (Chờ khám) | 'consulting' (Đang tư vấn) | 'treating' (Đang điều trị) | 'completed' (Đã xong)
 */
export async function updateCustomerStatus(customerId, newStatus) {
  try {
    const { data, error } = await supabase
      .from('customers')
      .update({ status: newStatus })
      .eq('id', customerId)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export default supabase;
