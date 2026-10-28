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

export function getAttendanceStatusLabel(status: unknown): string {
  const value = String(status ?? '').trim();

  if (!value) {
    return '-';
  }

  const normalized = value.toLowerCase();
  return STATUS_TRANSLATIONS[normalized] || value;
}
