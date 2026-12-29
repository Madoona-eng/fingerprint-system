import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService, RegisterDto } from '../../Services/auth.service';
import { DepartmentItem, LocationItem } from '../../../pages/departments/model/models';
import { DepartmentsService } from '../../../pages/departments/service/departments.service';

type AccountRole = 'SuperAdmin' | 'LocationAdmin' | 'DepartmentManager';

const USERNAME_PATTERN = /^[a-zA-Z0-9._@+-]+$/;
const PASSWORD_UPPER_PATTERN = /[A-Z]/;
const PASSWORD_LOWER_PATTERN = /[a-z]/;
const PASSWORD_DIGIT_PATTERN = /\d/;
const PASSWORD_SYMBOL_PATTERN = /[^a-zA-Z0-9]/;

function strongPasswordValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value || '');
  if (!value) {
    return null;
  }

  const errors: ValidationErrors = {};
  if (value.length < 6) errors['minLength'] = true;
  if (!PASSWORD_UPPER_PATTERN.test(value)) errors['missingUpper'] = true;
  if (!PASSWORD_LOWER_PATTERN.test(value)) errors['missingLower'] = true;
  if (!PASSWORD_DIGIT_PATTERN.test(value)) errors['missingDigit'] = true;
  if (!PASSWORD_SYMBOL_PATTERN.test(value)) errors['missingSymbol'] = true;

  return Object.keys(errors).length > 0 ? errors : null;
}

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value ?? '';
  const confirmPassword = group.get('confirmPassword')?.value ?? '';

  if (!confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-create-account',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatIconModule],
  templateUrl: './create-account.component.html',
  styleUrls: ['./create-account.component.css'],
})
export class CreateAccountComponent implements OnInit {
  accountForm: FormGroup;

  locations: LocationItem[] = [];
  departments: DepartmentItem[] = [];

  isLoadingLocations = false;
  isLoadingDepartments = false;
  isSubmitting = false;

  showPassword = false;
  showConfirmPassword = false;

  successMessage = '';
  errorMessage = '';

  readonly roleOptions: { value: AccountRole; label: string }[] = [
    { value: 'SuperAdmin', label: 'أدمن' },
    { value: 'LocationAdmin', label: 'مدير موقع' },
    { value: 'DepartmentManager', label: 'مدير إدارة' },
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private departmentsService: DepartmentsService,
  ) {
    this.accountForm = this.fb.group(
      {
        userName: ['', [Validators.required, Validators.minLength(3), Validators.pattern(USERNAME_PATTERN)]],
        password: ['', [Validators.required, strongPasswordValidator]],
        confirmPassword: ['', [Validators.required]],
        role: ['', [Validators.required]],
        locationId: [null],
        departmentId: [null],
      },
      { validators: passwordMatchValidator },
    );
  }

  ngOnInit(): void {
    this.loadLocations();
    this.setupRoleAndLocationListeners();
  }

  get selectedRole(): AccountRole | '' {
    return (this.accountForm.get('role')?.value as AccountRole | '') || '';
  }

  get needsLocation(): boolean {
    return this.selectedRole === 'LocationAdmin' || this.selectedRole === 'DepartmentManager';
  }

  get needsDepartment(): boolean {
    return this.selectedRole === 'DepartmentManager';
  }

  get passwordValue(): string {
    return String(this.accountForm.get('password')?.value || '');
  }

  get hasMinLength(): boolean {
    return this.passwordValue.length >= 6;
  }

  get hasUppercase(): boolean {
    return PASSWORD_UPPER_PATTERN.test(this.passwordValue);
  }

  get hasLowercase(): boolean {
    return PASSWORD_LOWER_PATTERN.test(this.passwordValue);
  }

  get hasDigit(): boolean {
    return PASSWORD_DIGIT_PATTERN.test(this.passwordValue);
  }

  get hasSymbol(): boolean {
    return PASSWORD_SYMBOL_PATTERN.test(this.passwordValue);
  }

  private setupRoleAndLocationListeners(): void {
    this.accountForm.get('role')?.valueChanges.subscribe((role: AccountRole | '') => {
      const locationControl = this.accountForm.get('locationId');
      const departmentControl = this.accountForm.get('departmentId');

      if (role === 'SuperAdmin' || !role) {
        locationControl?.clearValidators();
        departmentControl?.clearValidators();
        locationControl?.setValue(null, { emitEvent: false });
        departmentControl?.setValue(null, { emitEvent: false });
        this.departments = [];
      } else if (role === 'LocationAdmin') {
        locationControl?.setValidators([Validators.required]);
        departmentControl?.clearValidators();
        departmentControl?.setValue(null, { emitEvent: false });
        this.departments = [];
      } else if (role === 'DepartmentManager') {
        locationControl?.setValidators([Validators.required]);
        departmentControl?.setValidators([Validators.required]);

        const currentLocationId = locationControl?.value;
        if (currentLocationId) {
          this.loadDepartmentsForLocation(currentLocationId);
        } else {
          this.departments = [];
        }
      }

      locationControl?.updateValueAndValidity({ emitEvent: false });
      departmentControl?.updateValueAndValidity({ emitEvent: false });
    });

    this.accountForm.get('locationId')?.valueChanges.subscribe((locationId: number | null) => {
      const departmentControl = this.accountForm.get('departmentId');
      departmentControl?.setValue(null, { emitEvent: false });
      this.departments = [];

      if (this.needsDepartment && locationId) {
        this.loadDepartmentsForLocation(locationId);
      }
    });
  }

  private loadLocations(): void {
    this.isLoadingLocations = true;
    this.departmentsService.getLocations().subscribe({
      next: (res: any) => {
        this.isLoadingLocations = false;
        this.locations = res?.data || [];
      },
      error: () => {
        this.isLoadingLocations = false;
        this.errorMessage = 'تعذر تحميل قائمة المواقع، يرجى المحاولة مرة أخرى.';
      },
    });
  }

  private loadDepartmentsForLocation(locationId: number): void {
    this.isLoadingDepartments = true;
    this.departmentsService.getDepartments(locationId).subscribe({
      next: (res: any) => {
        this.isLoadingDepartments = false;
        if (res?.isSuccess === false) {
          this.departments = [];
          this.errorMessage = res?.message || 'تعذر تحميل الإدارات الخاصة بهذا الموقع.';
          return;
        }
        this.departments = res?.data || [];
      },
      error: () => {
        this.isLoadingDepartments = false;
        this.departments = [];
        this.errorMessage = 'حدث خطأ أثناء تحميل الإدارات الخاصة بالموقع المختار.';
      },
    });
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.accountForm.get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  get hasPasswordMismatch(): boolean {
    const confirmControl = this.accountForm.get('confirmPassword');
    return (
      !!confirmControl &&
      (confirmControl.touched || confirmControl.dirty) &&
      this.accountForm.hasError('passwordMismatch')
    );
  }

  onSubmit(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.accountForm.invalid) {
      this.accountForm.markAllAsTouched();
      return;
    }

    const raw = this.accountForm.getRawValue();
    const role = raw.role as AccountRole;

    const payload: RegisterDto = {
      userName: String(raw.userName).trim(),
      password: String(raw.password),
      confirmPassword: String(raw.confirmPassword),
      role,
      locationId: role === 'SuperAdmin' ? null : Number(raw.locationId),
      departmentId: role === 'DepartmentManager' ? Number(raw.departmentId) : null,
    };

    this.isSubmitting = true;

    this.authService.register(payload).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        if (res?.isSuccess) {
          this.successMessage = `تم إنشاء حساب "${payload.userName}" بنجاح بصلاحية ${this.getRoleLabel(role)}.`;
          this.resetForm();
          return;
        }
        this.errorMessage = res?.message || 'تعذر إنشاء الحساب.';
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = this.extractErrorMessage(err);
      },
    });
  }

  resetForm(): void {
    this.accountForm.reset({
      userName: '',
      password: '',
      confirmPassword: '',
      role: '',
      locationId: null,
      departmentId: null,
    });
    this.departments = [];
    this.showPassword = false;
    this.showConfirmPassword = false;
  }

  private getRoleLabel(role: AccountRole): string {
    return this.roleOptions.find((r) => r.value === role)?.label || role;
  }

  private extractErrorMessage(err: any): string {
    if (err?.status === 403) {
      return 'غير مصرح لك بإنشاء حسابات جديدة.';
    }
    if (err?.error?.message) {
      return err.error.message;
    }
    if (Array.isArray(err?.error?.errors) && err.error.errors.length > 0) {
      return err.error.errors.join('، ');
    }
    if (err?.error?.errors && typeof err.error.errors === 'object') {
      const messages = Object.values(err.error.errors).flat();
      if (messages.length > 0) {
        return messages.join('، ');
      }
    }
    return 'حدث خطأ أثناء إنشاء الحساب، يرجى المحاولة مرة أخرى.';
  }
}
