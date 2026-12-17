import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertPrice,
  formatPrice,
  validateCheckoutForm,
  validateConsultForm,
  isValidEmail,
} from './pricing';
import {
  parseUtmParams,
  createTrackingPayload,
  buildWhatsAppUrl,
} from './tracking';
import { PROGRAMS, filterPrograms, AUDIENCE_SEGMENTS } from './data';

test('currency conversion and formatting work accurately for USD and EGP', () => {
  assert.equal(convertPrice(29, 'USD'), 29);
  assert.equal(convertPrice(29, 'EGP'), 1450);
  assert.equal(formatPrice(149, 'USD'), '$149');
  assert.equal(formatPrice(249, 'EGP'), '12,450 ج.م');
});

test('checkout form validation rejects invalid inputs and accepts valid data', () => {
  const invalid = validateCheckoutForm({
    fullName: 'أ',
    email: 'not-an-email',
    phone: '123',
    paymentMethod: 'card',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);

  const valid = validateCheckoutForm({
    fullName: 'محمود عبدالرحمن',
    email: 'mahmoud@example.com',
    phone: '+201060623482',
    paymentMethod: 'instapay',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('consulting form validation and email validator behave deterministically', () => {
  assert.equal(isValidEmail('info@qeshawy.com'), true);
  assert.equal(isValidEmail('invalid@domain'), false);

  const badConsult = validateConsultForm({
    fullName: '',
    company: 'شركة',
    city: 'الرياض',
    service: '',
    phone: 'abc',
    notes: '',
  });
  assert.equal(badConsult.valid, false);
  assert.ok(badConsult.errors.fullName);
  assert.ok(badConsult.errors.service);
  assert.ok(badConsult.errors.phone);

  const goodConsult = validateConsultForm({
    fullName: 'خالد الشريف',
    company: 'الشريف للمقاولات',
    city: 'الرياض',
    service: 'تأسيس PMO',
    phone: '+966501234567',
    notes: 'نرغب في تأسيس مكتب PMO للربع القادم',
  });
  assert.equal(goodConsult.valid, true);
});

test('UTM parameter parsing and WhatsApp URL builder preserve attribution', () => {
  const utm = parseUtmParams('?utm_source=meta&utm_medium=cpc&utm_campaign=growth_2026&ignored=1');
  assert.deepEqual(utm, {
    utm_source: 'meta',
    utm_medium: 'cpc',
    utm_campaign: 'growth_2026',
  });

  const payload = createTrackingPayload('InitiateCheckout', { plan: 'advanced-cohort', value: 249 }, utm);
  assert.equal(payload.event, 'InitiateCheckout');
  assert.equal(payload.utm.utm_source, 'meta');
  assert.equal(payload.data.value, 249);

  const waUrl = buildWhatsAppUrl('مرحباً، أرغب في استشارة PMO', utm);
  assert.ok(waUrl.startsWith('https://wa.me/201060623482?text='));
  assert.ok(decodeURIComponent(waUrl).includes('meta / growth_2026'));
});

test('program filtering and audience segment routing cover all categories', () => {
  assert.equal(filterPrograms(PROGRAMS, 'all').length, 4);
  assert.equal(filterPrograms(PROGRAMS, 'growth').length, 1);
  assert.equal(filterPrograms(PROGRAMS, 'pmo').length, 1);
  assert.equal(filterPrograms(PROGRAMS, 'branding').length, 1);
  assert.equal(filterPrograms(PROGRAMS, 'mentorship').length, 1);

  assert.equal(AUDIENCE_SEGMENTS.length, 5);
  for (const seg of AUDIENCE_SEGMENTS) {
    const matched = PROGRAMS.find((p) => p.id === seg.recommendedProgramId);
    assert.ok(matched, `Segment ${seg.id} must map to a valid program`);
  }
});
