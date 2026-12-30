import assert from 'node:assert/strict';
import {
  resetEcosystemStateForTests,
  getCategories,
  createServiceCategory,
  getBusinesses,
  getBusinessBySlugOrId,
  registerBusiness,
  canUserAccessBusiness,
  getTenantWorkspaceData,
  updateBusinessProfile,
  addBusinessService,
  updateBusinessService,
  deleteBusinessService,
  upsertCommissionRule,
  calculateCommissionAmount,
  registerOrGetCollaborator,
  joinBusinessAsCollaborator,
  resolveReferralCollaborator,
  createUnifiedBooking,
  updateBookingLifecycleStatus,
  getCollaboratorDashboardData,
  getCustomerBookings,
  checkRateLimit,
  getOrCreateSupportThread,
  sendCustomerSupportMessage,
  replySupportThread,
  getSupportThreads,
} from '../src/services/onehubService.js';

async function runOneHubSuite() {
  console.log('=== TOÀN MỸ GROUP PHASE 10 AUTOMATED TEST SUITE ===\n');
  resetEcosystemStateForTests();

  // 1. Initial 6 Service Categories (including New Hair Salon) & Dynamic Extensibility
  console.log('1. Testing 6 Initial Service Categories & Dynamic Category Configuration...');
  const initialCats = getCategories();
  assert.equal(initialCats.length, 6, 'Must ship with 6 initial categories');
  const expectedSlugs = [
    'dental-care',
    'new-hair-salon',
    'weight-control',
    'studio',
    'live-music',
    'business-training',
  ];
  assert.deepEqual(
    initialCats.map((c) => c.slug),
    expectedSlugs
  );

  // Non-admin cannot create category
  await assert.rejects(
    () => createServiceCategory({ id: 'u1', role: 'customer' }, { name: 'Spa' }),
    /FORBIDDEN/
  );

  // Platform Admin adds a 7th category dynamically without code changes
  const spaCat = await createServiceCategory(
    { id: 'admin-1', role: 'platform_admin' },
    { name: 'Wellness & Spa', nameVi: 'Chăm sóc sức khoẻ & Spa', shortDescription: 'Thư giãn trị liệu' }
  );
  assert.equal(getCategories().length, 7);
  assert.equal(spaCat.slug, 'wellness-spa');
  console.log('   ✅ Passed: 6 initial categories (incl. New Hair Salon) + RBAC-protected dynamic category creation.\n');

  // 2. Multi-Category Business Registration & Discovery
  console.log('2. Testing Multi-Category Business Registration & Catalog...');
  const ownerAlpha = { id: 'owner-alpha', fullName: 'Owner Alpha', email: 'alpha@test.vn', role: 'business_owner' };
  const ownerBeta = { id: 'owner-beta', fullName: 'Owner Beta', email: 'beta@test.vn', role: 'business_owner' };

  const alphaBiz = await registerBusiness(ownerAlpha, {
    name: 'Alpha Studio & Live Cafe',
    phone: '0901112233',
    address: '10 Lê Lợi, Quận 1',
    categoryIds: ['cat-studio', 'cat-live-music'], // Multi-category!
    initialServiceName: 'Thu âm Acoustic Live Session',
    initialServicePrice: 2000000,
    defaultCommissionRate: 15,
  });

  const betaBiz = await registerBusiness(ownerBeta, {
    name: 'Beta Executive Training',
    phone: '0902223344',
    address: '20 Nguyễn Huệ, Quận 1',
    categoryIds: ['cat-business-training'],
    initialServiceName: 'CEO Mastermind Workshop',
    initialServicePrice: 3000000,
    defaultCommissionRate: 20,
  });

  assert.equal(alphaBiz.categories.length, 2, 'Business must belong to multiple categories');
  assert.ok(
    getBusinesses({ categorySlug: 'studio' }).some((b) => b.id === alphaBiz.id),
    'Found in Studio category'
  );
  assert.ok(
    getBusinesses({ categorySlug: 'live-music' }).some((b) => b.id === alphaBiz.id),
    'Found in Live Music category'
  );
  console.log('   ✅ Passed: Multi-category business registration & discovery.\n');

  // 3. Strict Tenant Isolation (Phase 6 & Phase 9 Security)
  console.log('3. Testing Strict Business-Level Tenant Isolation...');
  assert.equal(canUserAccessBusiness(ownerAlpha, alphaBiz.id), true);
  assert.equal(canUserAccessBusiness(ownerAlpha, betaBiz.id), false);

  assert.throws(
    () => getTenantWorkspaceData(ownerAlpha, betaBiz.id),
    (err) => err.code === 'TENANT_ISOLATION_VIOLATION'
  );

  await assert.rejects(
    () => addBusinessService(ownerAlpha, betaBiz.id, { name: 'Unauthorized Service', defaultPrice: 100000 }),
    (err) => err.code === 'TENANT_ISOLATION_VIOLATION'
  );
  console.log('   ✅ Passed: Cross-tenant access strictly blocked with TENANT_ISOLATION_VIOLATION.\n');

  // 4. Unified Multi-Business Collaborator & Live Supabase Partner Resolution
  console.log('4. Testing Multi-Business Collaborator & Existing P102 Referral Attribution...');
  const p102Collab = await resolveReferralCollaborator('P102');
  assert.ok(p102Collab, 'Existing partner P102 must resolve');
  assert.equal(p102Collab.referralCode, 'P102');

  const multiCollab = await registerOrGetCollaborator({
    fullName: 'CTV Đa Ngành',
    phone: '0988777666',
    referralCode: 'OH-MULTI',
  });
  joinBusinessAsCollaborator(multiCollab.id, alphaBiz.id);
  joinBusinessAsCollaborator(multiCollab.id, betaBiz.id);
  assert.ok(multiCollab.joinedBusinessIds.includes(alphaBiz.id));
  assert.ok(multiCollab.joinedBusinessIds.includes(betaBiz.id));
  console.log('   ✅ Passed: Collaborator registers once and joins multiple businesses.\n');

  // 5. Unified Customer Account Booking Across Multiple Businesses + Lifecycle + Commission
  console.log('5. Testing Unified Customer Booking Lifecycle & Commission Calculation...');
  const unifiedCustomer = {
    id: 'cust-unified-01',
    fullName: 'Lê Minh Khách Hàng',
    phone: '0933444555',
    email: 'khach@toanmygroup.vn',
    role: 'customer',
  };

  // Book at Alpha Studio with referral OH-MULTI (15% of 2,000,000 = 300,000)
  const bkAlpha = await createUnifiedBooking({
    businessId: alphaBiz.id,
    serviceId: alphaBiz.services[0].id,
    customerUser: unifiedCustomer,
    customerName: unifiedCustomer.fullName,
    customerPhone: unifiedCustomer.phone,
    appointmentDate: '2026-12-05',
    appointmentTime: '14:00',
    referralCode: 'OH-MULTI',
  });
  assert.equal(bkAlpha.success, true);
  assert.equal(bkAlpha.booking.referralCode, 'OH-MULTI');

  // Book at Beta Training with fixed commission rule override (500,000 VND fixed)
  await upsertCommissionRule(ownerBeta, betaBiz.id, {
    name: 'Thưởng cố định khóa CEO',
    commissionType: 'fixed',
    commissionValue: 500000,
  });

  const bkBeta = await createUnifiedBooking({
    businessId: betaBiz.id,
    serviceId: betaBiz.services[0].id,
    customerUser: unifiedCustomer,
    customerName: unifiedCustomer.fullName,
    customerPhone: unifiedCustomer.phone,
    appointmentDate: '2026-12-10',
    appointmentTime: '09:30',
    referralCode: 'OH-MULTI',
  });
  assert.equal(bkBeta.success, true);

  // Customer sees bookings from BOTH businesses under one unified account
  const customerHistory = getCustomerBookings(unifiedCustomer);
  assert.equal(customerHistory.length, 2, 'Customer account sees all cross-business bookings');

  // Owner Alpha ONLY sees Alpha's customer & booking (never Beta's!)
  const alphaWorkspaceBefore = getTenantWorkspaceData(ownerAlpha, alphaBiz.id);
  assert.equal(alphaWorkspaceBefore.bookings.length, 1);
  assert.equal(alphaWorkspaceBefore.bookings[0].id, bkAlpha.booking.id);

  // Complete both bookings and verify commission transactions
  const completedAlpha = await updateBookingLifecycleStatus(
    ownerAlpha,
    bkAlpha.booking.id,
    'completed'
  );
  assert.equal(completedAlpha.commission.commissionAmount, 300000); // 15% of 2,000,000

  const completedBeta = await updateBookingLifecycleStatus(
    ownerBeta,
    bkBeta.booking.id,
    'completed'
  );
  assert.equal(completedBeta.commission.commissionAmount, 500000); // Fixed 500,000

  const collabDash = await getCollaboratorDashboardData('OH-MULTI');
  assert.equal(collabDash.commissions.length, 2);
  assert.equal(collabDash.summary.pendingCommission, 800000);
  console.log('   ✅ Passed: Cross-business booking lifecycle, tenant isolation & commission engine (300k + 500k = 800k).\n');

  // 6. Existing Dental Care Flagship Preservation Check
  console.log('6. Testing Preserved Dental Care Vertical (Nha Khoa Toàn Mỹ)...');
  const dentalClinic = getBusinessBySlugOrId('hh-dental');
  assert.ok(dentalClinic, 'Flagship Nha Khoa Toàn Mỹ must exist');
  assert.equal(dentalClinic.name, 'Nha Khoa Toàn Mỹ');
  assert.equal(dentalClinic.legacyCrmMode, 'hh_dental_customers');
  assert.equal(
    calculateCommissionAmount({
      bookingAmount: 10000000,
      serviceId: null,
      commissionRules: dentalClinic.commissionRules,
    }).commissionAmount,
    2000000,
    'Nha Khoa Toàn Mỹ preserves 20% collaborator commission rule'
  );
  console.log('   ✅ Passed: Nha Khoa Toàn Mỹ flagship vertical & 20% commission rule intact.\n');

  // 7. Rate Limiting Guard Check
  console.log('7. Testing Security Rate Limiter...');
  let blocked = false;
  for (let i = 0; i < 6; i++) {
    const res = checkRateLimit('test_burst', 5, 60_000);
    if (!res.allowed) blocked = true;
  }
  assert.equal(blocked, true, 'Burst exceeding threshold must be rate-limited');
  console.log('   ✅ Passed: Security rate limiter active.\n');

  // 8. Customer Live Support & Admin Live Reply Flow
  console.log('8. Testing Customer Live Support Widget & Admin Reply Flow...');
  const initSup = getOrCreateSupportThread({ sessionId: 'sess-test-01', routeContext: 'Trang chủ' });
  assert.equal(initSup.messages.length, 1, 'Initial welcome message created');

  const afterCust = sendCustomerSupportMessage({
    sessionId: 'sess-test-01',
    text: 'Cho mình hỏi khám răng CT 3D 0đ, số mình là 0909888777',
    customerName: 'Chị Lan',
    routeContext: 'Nha Khoa Toàn Mỹ',
  });
  assert.equal(afterCust.customerPhone, '0909888777', 'Auto-extracted customer phone number');
  assert.equal(afterCust.unreadForAdmin, true);
  assert.equal(afterCust.messages.length, 3, 'Includes welcome + customer message + smart reply');

  const adminActor = { id: 'admin-1', fullName: 'CSKH Toàn Mỹ Group', role: 'platform_admin' };
  const afterAdmin = await replySupportThread(
    adminActor,
    afterCust.id,
    'Dạ chào chị Lan, em đã giữ lịch khám CT 3D 0đ cho chị ạ!'
  );
  assert.equal(afterAdmin.humanAssigned, true);
  assert.equal(afterAdmin.unreadForCustomer, true);
  assert.equal(getSupportThreads().length, 1);
  console.log('   ✅ Passed: Live Support customer chat, phone capture & admin live reply.\n');

  // 9. New Hair Salon Partner & Optional-Service Multi-Partner Booking Check
  console.log('9. Testing New Hair Salon Partner & Optional Service Package Booking...');
  const newHair = getBusinessBySlugOrId('new-hair-salon');
  assert.ok(newHair, 'New Hair Salon partner must exist');
  assert.equal(newHair.address, 'MM2 Trường Sơn, Phường 15, Quận 10, TP. Hồ Chí Minh');
  assert.ok(newHair.services.length >= 8, 'New Hair Salon must include hair & student training services');
  assert.ok(
    newHair.services.some((s) => s.id === 'srv-nh-academy-basic'),
    'New Hair Salon must include student training course service'
  );

  const bkOptionalService = await createUnifiedBooking({
    businessId: newHair.id,
    serviceId: null,
    serviceName: '',
    customerName: 'Nguyễn Minh Thư',
    customerPhone: '0908777666',
    appointmentDate: '2026-12-30',
    appointmentTime: '14:00',
    notes: 'Muốn tư vấn kiểu tóc trực tiếp tại salon',
  });
  assert.equal(bkOptionalService.success, true);
  assert.equal(bkOptionalService.booking.businessId, 'biz-new-hair-salon');
  assert.equal(bkOptionalService.booking.serviceId, null, 'Empty serviceId must remain null when omitted');
  assert.match(bkOptionalService.booking.serviceName, /Chưa chọn gói/);
  console.log('   ✅ Passed: New Hair Salon & optional-service multi-partner booking verified.\n');

  // 10. Business Self-Service Dashboard: Edit Intro, Products & Package Pricing + Tenant Isolation
  console.log('10. Testing Business Self-Service Dashboard (Intro, Products & Package Pricing)...');
  const updatedAlpha = await updateBusinessProfile(ownerAlpha, alphaBiz.id, {
    tagline: 'Phòng thu chuẩn OneTouch Quận 1',
    description: 'Giới thiệu doanh nghiệp tự cập nhật trực tiếp từ Dashboard riêng.',
    highlights: 'Thiết bị chuẩn phòng thu\nBảng giá gói công khai\nĐặt lịch QR 30 giây',
  });
  assert.equal(updatedAlpha.tagline, 'Phòng thu chuẩn OneTouch Quận 1');
  assert.equal(updatedAlpha.metadata.highlights.length, 3);

  // Cross-tenant edit must be rejected
  await assert.rejects(
    () => updateBusinessProfile(ownerBeta, alphaBiz.id, { tagline: 'Hacked' }),
    (err) => err.code === 'TENANT_ISOLATION_VIOLATION'
  );

  // Owner updates product/package price and deletes a temporary package
  const tempPkg = await addBusinessService(ownerAlpha, alphaBiz.id, {
    name: 'Gói Thu Âm Demo',
    defaultPrice: 900000,
    priceUnit: 'gói',
  });
  const editedPkg = await updateBusinessService(ownerAlpha, alphaBiz.id, tempPkg.id, {
    defaultPrice: 1200000,
    description: 'Đã cập nhật giá gói từ Dashboard',
  });
  assert.equal(editedPkg.defaultPrice, 1200000);
  await deleteBusinessService(ownerAlpha, alphaBiz.id, tempPkg.id);
  const alphaAfterDelete = getBusinessBySlugOrId(alphaBiz.id);
  assert.ok(!alphaAfterDelete.services.some((s) => s.id === tempPkg.id));
  console.log('   ✅ Passed: Business Dashboard intro, product/package pricing CRUD & tenant isolation verified.\n');

  console.log('=== ALL TOÀN MỸ GROUP PHASE 10 UNIT & INTEGRATION TESTS PASSED 100% ===\n');
}

runOneHubSuite().catch((err) => {
  console.error('❌ Test failure:', err);
  process.exit(1);
});
