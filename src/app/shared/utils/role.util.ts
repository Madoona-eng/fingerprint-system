export type UserRole = 'SuperAdmin' | 'LocationAdmin' | 'DepartmentManager';

const USER_ROLE_TRANSLATIONS: Record<string, string> = {
  superadmin: 'أدمن',
  locationadmin: 'مدير موقع',
  departmentmanager: 'مدير إدارة',
};

export const USER_ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'SuperAdmin', label: USER_ROLE_TRANSLATIONS['superadmin'] },
  { value: 'LocationAdmin', label: USER_ROLE_TRANSLATIONS['locationadmin'] },
  { value: 'DepartmentManager', label: USER_ROLE_TRANSLATIONS['departmentmanager'] },
];

export function getUserRoleLabel(role: unknown): string {
  const value = String(role ?? '').trim();

  if (!value) {
    return '—';
  }

  return USER_ROLE_TRANSLATIONS[value.toLowerCase()] || value;
}
