import { Injectable } from '@angular/core';
import { RsvpConfig } from '../config/wedding-invitation.config';

export type RsvpAttendance = 'yes' | 'no';

export interface RsvpSubmissionPayload {
  readonly guestName: string;
  readonly attendance: RsvpAttendance;
  readonly guestCount: number;
  readonly message: string;
  readonly submittedAtIso: string;
}

export interface RsvpSubmissionResult {
  readonly kind: 'demo-preview' | 'submitted';
  readonly payload: RsvpSubmissionPayload;
}

/**
 * Isolated RSVP submission boundary.
 *
 * In 'demo' mode (default when no backend is configured), validates and simulates
 * a short network transition locally and explicitly returns kind: 'demo-preview'
 * so the UI never claims the attendance was delivered to the couple.
 *
 * To connect a real backend later, set `config.rsvp.mode = 'endpoint'` and
 * provide `config.rsvp.endpointUrl` (or override this service in app.config.ts).
 */
@Injectable({ providedIn: 'root' })
export class RsvpService {
  async submit(
    payload: RsvpSubmissionPayload,
    config: RsvpConfig,
  ): Promise<RsvpSubmissionResult> {
    if (config.mode === 'endpoint' && config.endpointUrl) {
      const response = await fetch(config.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`RSVP endpoint returned HTTP ${response.status}`);
      }

      return {
        kind: 'submitted',
        payload,
      };
    }

    // Explicit local demo preview mode — no external request is made.
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 260);
    });

    return {
      kind: 'demo-preview',
      payload,
    };
  }
}
