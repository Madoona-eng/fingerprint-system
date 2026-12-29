import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  forwardRef,
  HostListener,
  Input,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export interface SearchableSelectOption {
  id: number | string;
  name: string;
}

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './searchable-select.component.html',
  styleUrls: ['./searchable-select.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true,
    },
  ],
})
export class SearchableSelectComponent implements ControlValueAccessor {
  @Input() options: SearchableSelectOption[] = [];
  @Input() placeholder = 'اختر...';
  @Input() emptyOptionLabel: string | null = null;
  @Input() searchPlaceholder = 'ابحث...';
  @Input() disabled = false;
  @Input() invalid = false;
  @Input() variant: 'filter' | 'form' | 'inline' = 'filter';

  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;

  isOpen = false;
  searchTerm = '';
  value: number | string | null = null;
  private formDisabled = false;

  private onChange: (value: number | string | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private elementRef: ElementRef<HTMLElement>) {}

  get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  get selectedLabel(): string {
    if (this.value === null || this.value === undefined || this.value === '') {
      return this.emptyOptionLabel || this.placeholder;
    }

    const found = this.options.find((opt) => opt.id === this.value);
    return found ? found.name : this.emptyOptionLabel || this.placeholder;
  }

  get filteredOptions(): SearchableSelectOption[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      return this.options;
    }
    return this.options.filter((opt) => opt.name.toLowerCase().includes(term));
  }

  writeValue(value: number | string | null): void {
    this.value = value ?? null;
  }

  registerOnChange(fn: (value: number | string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled = isDisabled;
    if (isDisabled) {
      this.isOpen = false;
    }
  }

  toggleOpen(): void {
    if (this.isDisabled) {
      return;
    }

    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.searchTerm = '';
      setTimeout(() => {
        this.searchInput?.nativeElement?.focus();
      }, 0);
    } else {
      this.onTouched();
    }
  }

  selectOption(val: number | string | null): void {
    this.value = val;
    this.onChange(val);
    this.onTouched();
    this.isOpen = false;
    this.searchTerm = '';
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen) {
      return;
    }

    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isOpen = false;
      this.onTouched();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isOpen) {
      this.isOpen = false;
      this.onTouched();
    }
  }
}
