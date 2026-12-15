import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { WeddingInvitationConfig } from '../../../core/config/wedding-invitation.config';
import {
  RsvpAttendance,
  RsvpService,
  RsvpSubmissionResult,
} from '../../../core/services/rsvp.service';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';

function nonBlankValidator(control: AbstractControl<string>): ValidationErrors | null {
  const trimmed = (control.value ?? '').trim();
  if (trimmed.length === 0) {
    return { required: true };
  }
  if (trimmed.length < 2) {
    return { minlength: true };
  }
  return null;
}

@Component({
  selector: 'app-rsvp-section',
  imports: [ReactiveFormsModule, ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="stationery-section rsvp-section"
      appScrollReveal
      aria-labelledby="rsvp-heading"
    >
      <div class="stationery-inner rsvp-inner">
        <div class="rsvp-card-sheet">
          <div class="rsvp-hairline-inset" aria-hidden="true"></div>

          <p class="stationery-eyebrow" data-reveal-item>
            {{ config().rsvp.eyebrow }}
          </p>

          <h2
            id="rsvp-heading"
            class="stationery-heading"
            data-reveal-item
            data-reveal-delay="1"
          >
            {{ config().rsvp.heading }}
          </h2>

          <p class="rsvp-deadline" data-reveal-item data-reveal-delay="1">
            {{ config().rsvp.deadlineNote }}
          </p>

          @if (submissionResult(); as result) {
            <!-- Submitted / Demo Preview Confirmation State -->
            <div class="rsvp-confirmation" role="status" aria-live="polite">
              <div class="confirmation-seal-wrap" aria-hidden="true">
                <img
                  class="confirmation-seal"
                  [src]="sealAsset()"
                  alt=""
                  width="92"
                  height="88"
                />
              </div>

              @if (result.kind === 'demo-preview') {
                <p class="rsvp-demo-pill">Local Demo Preview · Not Sent to Couple</p>
              }

              <h3 class="confirmation-title">
                {{
                  result.payload.attendance === 'yes'
                    ? config().rsvp.attendingSuccessTitle
                    : config().rsvp.declinedSuccessTitle
                }}
              </h3>

              <p class="confirmation-copy">
                {{
                  result.payload.attendance === 'yes'
                    ? config().rsvp.attendingSuccessMessage
                    : config().rsvp.declinedSuccessMessage
                }}
              </p>

              <dl class="confirmation-summary">
                <div class="summary-row">
                  <dt>Guest</dt>
                  <dd>{{ result.payload.guestName }}</dd>
                </div>
                <div class="summary-row">
                  <dt>Response</dt>
                  <dd>
                    {{
                      result.payload.attendance === 'yes'
                        ? 'Joyfully Accepts'
                        : 'Regretfully Declines'
                    }}
                  </dd>
                </div>
                @if (result.payload.attendance === 'yes') {
                  <div class="summary-row">
                    <dt>Guests</dt>
                    <dd>{{ result.payload.guestCount }}</dd>
                  </div>
                }
                @if (result.payload.message) {
                  <div class="summary-row">
                    <dt>Note</dt>
                    <dd>{{ result.payload.message }}</dd>
                  </div>
                }
              </dl>

              <button type="button" class="rsvp-secondary-btn" (click)="onEditReply()">
                Update Reply
              </button>
            </div>
          } @else if (!isFormOpen()) {
            <!-- Wax-Seal Sealed RSVP Cover State -->
            <div class="rsvp-sealed-state" data-reveal-item data-reveal-delay="2">
              <p class="stationery-body rsvp-prompt">
                {{ config().rsvp.invitationMessage }}
              </p>

              <button
                type="button"
                class="rsvp-seal-trigger"
                aria-label="Open RSVP response card"
                (click)="onOpenForm()"
              >
                <span class="rsvp-seal-halo" aria-hidden="true"></span>
                <img
                  class="rsvp-seal-image"
                  [src]="sealAsset()"
                  alt=""
                  width="126"
                  height="120"
                  loading="lazy"
                  decoding="async"
                />
              </button>

              <button type="button" class="rsvp-primary-btn" (click)="onOpenForm()">
                {{ config().rsvp.revealCtaLabel }}
              </button>
            </div>
          } @else {
            <!-- Accessible Stationery RSVP Form -->
            <form
              class="rsvp-form"
              [formGroup]="rsvpForm"
              (ngSubmit)="onSubmit()"
              novalidate
            >
              @if (config().rsvp.mode === 'demo') {
                <p class="rsvp-demo-banner" role="note">
                  {{ config().rsvp.demoNotice }}
                </p>
              }

              @if (submissionError()) {
                <div class="rsvp-error-banner" role="alert">
                  {{ submissionError() }}
                </div>
              }

              <!-- Guest Name -->
              <div class="form-field">
                <label class="field-label" for="rsvp-guest-name">
                  Full Name <span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  #guestNameInput
                  id="rsvp-guest-name"
                  type="text"
                  class="field-input"
                  formControlName="guestName"
                  autocomplete="name"
                  placeholder="e.g. Layla Hassan"
                  [attr.aria-invalid]="showGuestNameError()"
                  [attr.aria-describedby]="showGuestNameError() ? 'rsvp-name-error' : null"
                />
                @if (showGuestNameError()) {
                  <p id="rsvp-name-error" class="field-error" role="alert">
                    Please enter your name (at least 2 characters).
                  </p>
                }
              </div>

              <!-- Attendance -->
              <fieldset
                class="form-fieldset"
                [attr.aria-invalid]="showAttendanceError()"
                [attr.aria-describedby]="showAttendanceError() ? 'rsvp-attendance-error' : null"
              >
                <legend class="field-label">
                  Will You Be Attending? <span class="required-mark" aria-hidden="true">*</span>
                </legend>

                <div class="attendance-options">
                  <label
                    class="attendance-choice"
                    [class.is-selected]="rsvpForm.controls.attendance.value === 'yes'"
                  >
                    <input
                      type="radio"
                      name="attendance"
                      value="yes"
                      formControlName="attendance"
                    />
                    <span class="choice-title">Joyfully Accepts</span>
                    <span class="choice-sub">We will be there</span>
                  </label>

                  <label
                    class="attendance-choice"
                    [class.is-selected]="rsvpForm.controls.attendance.value === 'no'"
                  >
                    <input
                      type="radio"
                      name="attendance"
                      value="no"
                      formControlName="attendance"
                    />
                    <span class="choice-title">Regretfully Declines</span>
                    <span class="choice-sub">Celebrating from afar</span>
                  </label>
                </div>

                @if (showAttendanceError()) {
                  <p id="rsvp-attendance-error" class="field-error" role="alert">
                    Please let us know whether you can attend.
                  </p>
                }
              </fieldset>

              <!-- Guest Count (only when attending) -->
              @if (rsvpForm.controls.attendance.value === 'yes') {
                <div class="form-field">
                  <label class="field-label" for="rsvp-guest-count">
                    Number of Guests <span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <div class="guest-count-row">
                    <button
                      type="button"
                      class="stepper-btn"
                      aria-label="Decrease number of guests"
                      [disabled]="rsvpForm.controls.guestCount.value <= 1"
                      (click)="adjustGuestCount(-1)"
                    >
                      &minus;
                    </button>
                    <input
                      id="rsvp-guest-count"
                      type="number"
                      inputmode="numeric"
                      class="field-input field-input-count"
                      formControlName="guestCount"
                      [min]="1"
                      [max]="config().rsvp.maxGuests"
                      [attr.aria-invalid]="showGuestCountError()"
                      [attr.aria-describedby]="showGuestCountError() ? 'rsvp-count-error' : null"
                    />
                    <button
                      type="button"
                      class="stepper-btn"
                      aria-label="Increase number of guests"
                      [disabled]="rsvpForm.controls.guestCount.value >= config().rsvp.maxGuests"
                      (click)="adjustGuestCount(1)"
                    >
                      +
                    </button>
                  </div>
                  @if (showGuestCountError()) {
                    <p id="rsvp-count-error" class="field-error" role="alert">
                      Please enter between 1 and {{ config().rsvp.maxGuests }} guests.
                    </p>
                  }
                </div>
              }

              <!-- Optional Message -->
              <div class="form-field">
                <label class="field-label" for="rsvp-message">
                  A Note for the Couple <span class="optional-tag">(Optional)</span>
                </label>
                <textarea
                  id="rsvp-message"
                  rows="3"
                  class="field-input field-textarea"
                  formControlName="message"
                  maxlength="400"
                  placeholder="Share a warm wish or dietary note..."
                ></textarea>
              </div>

              <div class="form-actions">
                <button
                  type="submit"
                  class="rsvp-primary-btn"
                  [disabled]="isSubmitting()"
                >
                  {{
                    isSubmitting()
                      ? config().rsvp.submittingLabel
                      : config().rsvp.submitLabel
                  }}
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .rsvp-section {
      background: linear-gradient(
        180deg,
        transparent 0%,
        rgba(232, 189, 180, 0.16) 20%,
        rgba(232, 189, 180, 0.16) 80%,
        transparent 100%
      );
    }

    .rsvp-inner {
      max-width: 540px;
    }

    .rsvp-card-sheet {
      position: relative;
      padding: clamp(32px, 6.5vw, 52px) clamp(20px, 5vw, 44px);
      background: rgba(252, 244, 238, 0.82);
      border: 1px solid rgba(198, 161, 109, 0.56);
      box-shadow: 0 22px 44px -26px rgba(87, 59, 53, 0.34);
    }

    .rsvp-hairline-inset {
      position: absolute;
      inset: 8px;
      border: 1px solid rgba(198, 161, 109, 0.3);
      pointer-events: none;
    }

    .rsvp-deadline {
      margin: 10px 0 0;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.88rem;
      color: var(--dawa-brown-soft);
    }

    .rsvp-sealed-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
      margin-top: 22px;
    }

    .rsvp-prompt {
      max-width: 38ch;
      font-size: clamp(0.94rem, 2.8vw, 1.04rem);
    }

    .rsvp-seal-trigger {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 6px;
      border: 0;
      background: transparent;
      cursor: pointer;
      border-radius: 50%;
      transition: transform 280ms var(--ease-luxury);
    }

    .rsvp-seal-trigger:hover {
      transform: scale(1.04);
    }

    .rsvp-seal-trigger:active {
      transform: scale(0.97);
    }

    .rsvp-seal-halo {
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 1px solid rgba(198, 161, 109, 0.45);
      pointer-events: none;
    }

    .rsvp-seal-image {
      width: clamp(92px, 24vw, 114px);
      height: auto;
      filter: drop-shadow(0 10px 16px rgba(87, 35, 42, 0.28));
    }

    .rsvp-primary-btn,
    .rsvp-secondary-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 46px;
      padding: 12px 28px;
      font-family: var(--font-sans);
      font-size: 0.72rem;
      font-weight: 500;
      letter-spacing: 0.22em;
      padding-inline-start: calc(28px + 0.22em);
      text-transform: uppercase;
      cursor: pointer;
      transition:
        background-color 240ms ease,
        color 240ms ease,
        border-color 240ms ease,
        transform 220ms var(--ease-luxury);
    }

    .rsvp-primary-btn {
      border: 1px solid var(--dawa-burgundy);
      background: var(--dawa-burgundy);
      color: var(--dawa-ivory-light);
    }

    .rsvp-primary-btn:hover:not(:disabled) {
      background: var(--dawa-burgundy-deep);
      border-color: var(--dawa-burgundy-deep);
      transform: translateY(-1px);
    }

    .rsvp-primary-btn:disabled {
      opacity: 0.65;
      cursor: wait;
    }

    .rsvp-secondary-btn {
      border: 1px solid rgba(112, 37, 54, 0.48);
      background: transparent;
      color: var(--dawa-burgundy);
    }

    .rsvp-secondary-btn:hover {
      background: rgba(112, 37, 54, 0.08);
    }

    .rsvp-form {
      position: relative;
      z-index: 2;
      margin-top: 26px;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .rsvp-demo-banner {
      margin: 0;
      padding: 10px 14px;
      border-left: 2px solid var(--dawa-gold);
      background: rgba(247, 232, 221, 0.75);
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.82rem;
      line-height: 1.5;
      color: var(--dawa-brown-soft);
    }

    .rsvp-error-banner {
      padding: 12px 14px;
      border: 1px solid rgba(112, 37, 54, 0.55);
      background: rgba(112, 37, 54, 0.08);
      font-family: var(--font-sans);
      font-size: 0.78rem;
      line-height: 1.5;
      color: var(--dawa-burgundy);
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-fieldset {
      margin: 0;
      padding: 0;
      border: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .field-label {
      font-family: var(--font-sans);
      font-size: 0.66rem;
      font-weight: 500;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--dawa-brown);
    }

    .required-mark {
      color: var(--dawa-burgundy);
    }

    .optional-tag {
      font-weight: 400;
      letter-spacing: 0.08em;
      text-transform: none;
      color: var(--dawa-brown-soft);
    }

    .field-input {
      width: 100%;
      min-height: 44px;
      padding: 10px 12px;
      border: 0;
      border-bottom: 1px solid rgba(198, 161, 109, 0.72);
      background: rgba(247, 232, 221, 0.36);
      font-family: var(--font-serif);
      font-size: 1rem;
      color: var(--dawa-brown);
      transition: border-color 200ms ease, background-color 200ms ease;
    }

    .field-input::placeholder {
      color: rgba(122, 92, 85, 0.62);
      font-style: italic;
    }

    .field-input:focus {
      outline: none;
      border-bottom-color: var(--dawa-burgundy);
      background: rgba(255, 251, 247, 0.75);
    }

    .field-input[aria-invalid='true'] {
      border-bottom-color: var(--dawa-burgundy);
    }

    .field-textarea {
      resize: vertical;
      min-height: 84px;
      line-height: 1.55;
    }

    .attendance-options {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }

    .attendance-choice {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 12px 14px;
      border: 1px solid rgba(198, 161, 109, 0.56);
      background: rgba(247, 232, 221, 0.35);
      cursor: pointer;
      transition: border-color 200ms ease, background-color 200ms ease;
    }

    .attendance-choice input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
    }

    .attendance-choice:has(input:focus-visible) {
      outline: 2px solid var(--dawa-burgundy);
      outline-offset: 2px;
    }

    .attendance-choice.is-selected {
      border-color: var(--dawa-burgundy);
      background: rgba(112, 37, 54, 0.08);
    }

    .choice-title {
      font-family: var(--font-serif);
      font-size: 0.96rem;
      font-weight: 500;
      color: var(--dawa-burgundy);
    }

    .choice-sub {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 0.8rem;
      color: var(--dawa-brown-soft);
    }

    .guest-count-row {
      display: flex;
      align-items: center;
      gap: 8px;
      max-width: 196px;
    }

    .stepper-btn {
      width: 44px;
      height: 44px;
      flex-shrink: 0;
      border: 1px solid rgba(198, 161, 109, 0.65);
      background: rgba(252, 244, 238, 0.8);
      color: var(--dawa-burgundy);
      font-size: 1.15rem;
      cursor: pointer;
    }

    .stepper-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .field-input-count {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }

    .field-error {
      margin: 2px 0 0;
      font-family: var(--font-sans);
      font-size: 0.72rem;
      color: var(--dawa-burgundy);
    }

    .form-actions {
      display: flex;
      justify-content: center;
      margin-top: 6px;
    }

    .rsvp-confirmation {
      position: relative;
      z-index: 2;
      margin-top: 22px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }

    .confirmation-seal {
      width: 72px;
      height: auto;
      filter: drop-shadow(0 8px 14px rgba(87, 35, 42, 0.22));
    }

    .rsvp-demo-pill {
      margin: 0;
      padding: 5px 12px;
      border: 1px solid rgba(198, 161, 109, 0.65);
      background: rgba(247, 232, 221, 0.85);
      font-family: var(--font-sans);
      font-size: 0.6rem;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--dawa-brown);
    }

    .confirmation-title {
      margin: 0;
      font-family: var(--font-serif);
      font-size: 1.32rem;
      font-weight: 500;
      color: var(--dawa-burgundy);
    }

    .confirmation-copy {
      margin: 0;
      max-width: 38ch;
      font-family: var(--font-serif);
      font-size: 0.94rem;
      line-height: 1.65;
      color: var(--dawa-brown);
    }

    .confirmation-summary {
      width: 100%;
      margin: 6px 0 10px;
      padding: 14px 16px;
      border-top: 1px solid rgba(198, 161, 109, 0.45);
      border-bottom: 1px solid rgba(198, 161, 109, 0.45);
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 0.88rem;
    }

    .summary-row dt {
      font-family: var(--font-sans);
      font-size: 0.66rem;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--dawa-gold-muted);
    }

    .summary-row dd {
      margin: 0;
      font-family: var(--font-serif);
      color: var(--dawa-brown);
      text-align: right;
      word-break: break-word;
    }

    @media (min-width: 480px) {
      .attendance-options {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
})
export class RsvpSection {
  private readonly rsvpService = inject(RsvpService);

  readonly config = input.required<WeddingInvitationConfig>();

  protected readonly isFormOpen = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly hasAttemptedSubmit = signal(false);
  protected readonly submissionError = signal<string | null>(null);
  protected readonly submissionResult = signal<RsvpSubmissionResult | null>(null);

  private readonly guestNameInputRef =
    viewChild<ElementRef<HTMLInputElement>>('guestNameInput');

  protected readonly sealAsset = computed(() => {
    const cfg = this.config();
    return cfg.couple.initials.toUpperCase() === 'MA'
      ? cfg.assets.burgundyMonogramSeal
      : cfg.assets.champagneBotanicalSeal;
  });

  protected readonly rsvpForm = new FormGroup({
    guestName: new FormControl<string>('', {
      nonNullable: true,
      validators: [nonBlankValidator],
    }),
    attendance: new FormControl<RsvpAttendance | ''>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    guestCount: new FormControl<number>(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.max(6)],
    }),
    message: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.maxLength(400)],
    }),
  });

  constructor() {
    effect(() => {
      const max = Math.max(1, this.config().rsvp.maxGuests);
      this.rsvpForm.controls.guestCount.setValidators([
        Validators.required,
        Validators.min(1),
        Validators.max(max),
      ]);
      this.rsvpForm.controls.guestCount.updateValueAndValidity({ emitEvent: false });
    });
  }

  protected showGuestNameError(): boolean {
    const ctrl = this.rsvpForm.controls.guestName;
    return ctrl.invalid && (ctrl.touched || this.hasAttemptedSubmit());
  }

  protected showAttendanceError(): boolean {
    const ctrl = this.rsvpForm.controls.attendance;
    return ctrl.invalid && (ctrl.touched || this.hasAttemptedSubmit());
  }

  protected showGuestCountError(): boolean {
    if (this.rsvpForm.controls.attendance.value !== 'yes') {
      return false;
    }
    const ctrl = this.rsvpForm.controls.guestCount;
    return ctrl.invalid && (ctrl.touched || this.hasAttemptedSubmit());
  }

  protected onOpenForm(): void {
    this.isFormOpen.set(true);
    queueMicrotask(() => {
      this.guestNameInputRef()?.nativeElement.focus();
    });
  }

  protected adjustGuestCount(delta: number): void {
    const max = Math.max(1, this.config().rsvp.maxGuests);
    const current = Number(this.rsvpForm.controls.guestCount.value) || 1;
    const next = Math.max(1, Math.min(max, current + delta));
    this.rsvpForm.controls.guestCount.setValue(next);
    this.rsvpForm.controls.guestCount.markAsTouched();
  }

  protected onEditReply(): void {
    this.submissionResult.set(null);
    this.submissionError.set(null);
    this.isFormOpen.set(true);
    queueMicrotask(() => {
      this.guestNameInputRef()?.nativeElement.focus();
    });
  }

  protected async onSubmit(): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    this.hasAttemptedSubmit.set(true);
    this.submissionError.set(null);

    const attendance = this.rsvpForm.controls.attendance.value;
    const guestCountCtrl = this.rsvpForm.controls.guestCount;

    if (attendance === 'no') {
      guestCountCtrl.setValue(0, { emitEvent: false });
    } else if (!Number.isInteger(guestCountCtrl.value) || guestCountCtrl.value < 1) {
      guestCountCtrl.markAsTouched();
    }

    const isNameInvalid = this.rsvpForm.controls.guestName.invalid;
    const isAttendanceInvalid = attendance !== 'yes' && attendance !== 'no';
    const isCountInvalid = attendance === 'yes' && guestCountCtrl.invalid;

    if (isNameInvalid || isAttendanceInvalid || isCountInvalid) {
      this.rsvpForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    try {
      const result = await this.rsvpService.submit(
        {
          guestName: this.rsvpForm.controls.guestName.value.trim(),
          attendance,
          guestCount: attendance === 'yes' ? guestCountCtrl.value : 0,
          message: this.rsvpForm.controls.message.value.trim(),
          submittedAtIso: new Date().toISOString(),
        },
        this.config().rsvp,
      );
      this.submissionResult.set(result);
    } catch {
      // Preserve all entered form values so the guest can recover and retry
      if (attendance === 'no') {
        guestCountCtrl.setValue(1, { emitEvent: false });
      }
      this.submissionError.set(this.config().rsvp.errorMessage);
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
