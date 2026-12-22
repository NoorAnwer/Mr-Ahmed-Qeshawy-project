export interface AdminLoginValidationResult {
  valid: boolean;
  errors: {
    email?: string;
    password?: string;
  };
}

/**
 * Converts a 3- or 6-digit hex color string into normalized RGB floats in [0, 1]
 * for WebGL shader uniforms. Falls back to Qeshawy Emerald (#10B981) if invalid.
 */
export function hexToRgbNormalized(hex: string): [number, number, number] {
  const cleaned = hex.trim().replace(/^#/, '');
  let expanded = cleaned;
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    expanded =
      cleaned[0] +
      cleaned[0] +
      cleaned[1] +
      cleaned[1] +
      cleaned[2] +
      cleaned[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    // Qeshawy Brand Emerald fallback (#10B981)
    return [16 / 255, 185 / 255, 129 / 255];
  }
  const r = parseInt(expanded.slice(0, 2), 16) / 255;
  const g = parseInt(expanded.slice(2, 4), 16) / 255;
  const b = parseInt(expanded.slice(4, 6), 16) / 255;
  return [r, g, b];
}

/**
 * Validates admin email/password form fields before calling Firebase Auth.
 */
export function validateAdminLoginInput(
  email: string,
  password: string
): AdminLoginValidationResult {
  const errors: AdminLoginValidationResult['errors'] = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'يرجى إدخال البريد الإلكتروني الخاص بالإدارة.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
    errors.email = 'صيغة البريد الإلكتروني غير صحيحة.';
  }

  if (!password) {
    errors.password = 'يرجى إدخال كلمة المرور.';
  } else if (password.length < 6) {
    errors.password = 'كلمة المرور يجب أن لا تقل عن 6 أحرف.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Translates Firebase Auth error codes/messages into concise Arabic copy.
 */
export function mapFirebaseAuthErrorToArabic(error: unknown): string {
  const raw =
    error instanceof Error
      ? `${(error as { code?: string }).code ?? ''} ${error.message}`
      : String(error ?? '');

  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'بيانات الدخول غير صحيحة. تأكد من البريد الإلكتروني وكلمة المرور أو استخدم الدخول بحساب Google المعتمد.';
  }
  if (raw.includes('auth/user-not-found')) {
    return 'لا يوجد حساب إدارة مسجّل بهذا البريد الإلكتروني. جرّب الدخول عبر حساب Google المعتمد.';
  }
  if (raw.includes('auth/operation-not-allowed')) {
    return 'الدخول بالبريد وكلمة المرور غير مفعّل في Firebase حالياً. استخدم زر الدخول بحساب Google المعتمد بالأسفل.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'تم تجاوز عدد محاولات الدخول المسموح بها مؤقتاً. انتظر قليلاً ثم أعد المحاولة.';
  }
  if (raw.includes('auth/popup-closed-by-user') || raw.includes('auth/cancelled-popup-request')) {
    return 'تم إغلاق نافذة تسجيل الدخول عبر Google قبل إكمال العملية.';
  }
  if (raw.includes('auth/popup-blocked')) {
    return 'المتصفح منع فتح نافذة Google. اسمح بالنوافذ المنبثقة ثم حاول مرة أخرى.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'صيغة البريد الإلكتروني غير صالحة.';
  }
  if (raw.includes('auth/network-request-failed')) {
    return 'تعذّر الاتصال بخادم المصادقة. تحقق من اتصالك بالإنترنت وحاول مجدداً.';
  }
  return 'تعذّر إتمام تسجيل الدخول. يرجى المحاولة مرة أخرى أو استخدام حساب Google المعتمد.';
}

export interface TraineeAuthFormInput {
  mode: 'signin' | 'signup';
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
}

export interface TraineeAuthValidationResult {
  valid: boolean;
  errors: {
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    terms?: string;
  };
}

/**
 * Validates trainee sign-in or sign-up fields before creating/opening the trainee session.
 */
export function validateTraineeAuthForm(
  input: TraineeAuthFormInput
): TraineeAuthValidationResult {
  const errors: TraineeAuthValidationResult['errors'] = {};
  const email = input.email.trim();
  const password = input.password;

  if (input.mode === 'signup') {
    if (input.firstName.trim().length < 2) {
      errors.firstName = 'يرجى إدخال الاسم الأول (حرفان على الأقل).';
    }
    if (input.lastName.trim().length < 2) {
      errors.lastName = 'يرجى إدخال اسم العائلة (حرفان على الأقل).';
    }
    if (!input.acceptedTerms) {
      errors.terms = 'يرجى الموافقة على الشروط وسياسة الخصوصية للمتابعة.';
    }
  }

  if (!email) {
    errors.email = 'يرجى إدخال البريد الإلكتروني (Gmail أو بريدك المسجل).';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'صيغة البريد الإلكتروني غير صحيحة.';
  }

  if (!password || password.trim().length < 4) {
    errors.password = 'يرجى إدخال كلمة المرور أو رمز الدفعة (4 أحرف على الأقل).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface GoogleUserLike {
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}

/**
 * Derives clean Arabic/English display names and normalized email from a Firebase Google/Gmail user.
 */
export function buildTraineeProfileFromGoogleUser(user: GoogleUserLike): {
  nameAr: string;
  nameEn: string;
  email: string;
  photoURL?: string;
} {
  const email = (user.email ?? '').trim().toLowerCase() || 'trainee@gmail.com';
  const rawName = (user.displayName ?? '').trim();
  const handleFallback = email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const resolvedName = rawName || handleFallback || 'Qeshawy Trainee';
  return {
    nameAr: resolvedName,
    nameEn: resolvedName,
    email,
    photoURL: user.photoURL || undefined,
  };
}
