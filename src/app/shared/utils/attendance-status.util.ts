const STATUS_TRANSLATIONS: Record<string, string> = {
  present: 'حضور',
  late: 'تأخير',
  absent: 'غياب',
  earlydeparture: 'خروج قبل الميعاد',
  personalleave: 'إذن شخصي',
  mission: 'مأمورية',
  drivingroute: 'خط سير',
  onleave: 'إجازة',
  online: 'أونلاين',
  missingcheckout: 'عدم توقيع الانصراف',
  abandonedwork: 'ترك عمل',
};

const STATUS_CLASSES: Record<string, string> = {
  present: 'status-present',
  absent: 'status-absent',
  late: 'status-late',
  earlydeparture: 'status-early',
  missingcheckout: 'status-missing-checkout',
  abandonedwork: 'status-abandoned-work',
  personalleave: 'status-personal-leave',
  mission: 'status-mission',
  drivingroute: 'status-driving-route',
  onleave: 'status-on-leave',
  online: 'status-online',
};

export function getAttendanceStatusLabel(status: unknown): string {
  const value = String(status ?? '').trim();

  if (!value) {
    return '-';
  }

  const normalized = value.toLowerCase();
  return STATUS_TRANSLATIONS[normalized] || value;
}

export function getAttendanceStatusClass(status: unknown): string {
  const value = String(status ?? '').trim();

  if (!value) {
    return 'status-default';
  }

  const normalized = value.toLowerCase();
  return STATUS_CLASSES[normalized] || 'status-default';
}
