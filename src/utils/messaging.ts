export const COUNSELOR_PHONE_DISPLAY = '6388603391';
export const COUNSELOR_PHONE_E164 = '+916388603391';
export const COUNSELOR_WHATSAPP_NUMBER = '916388603391';
export const MESSAGE_SOURCE_TAG = '[Source: Online LPU Website]';

export interface MessagePayload {
  studentName?: string;
  programTitle?: string;
  query?: string;
  referenceId?: string;
}

export function buildTrackedStudentMessage(payload: MessagePayload = {}): string {
  const lines = [
    MESSAGE_SOURCE_TAG,
    'Hello, I am messaging from the Online LPU Website for admission details.',
  ];

  if (payload.studentName?.trim()) {
    lines.push(`Student Name: ${payload.studentName.trim()}`);
  }
  if (payload.programTitle?.trim()) {
    lines.push(`Program: ${payload.programTitle.trim()}`);
  }
  if (payload.referenceId?.trim()) {
    lines.push(`Ref ID: ${payload.referenceId.trim()}`);
  }
  if (payload.query?.trim()) {
    lines.push(`Message: ${payload.query.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(payload: MessagePayload = {}): string {
  const text = encodeURIComponent(buildTrackedStudentMessage(payload));
  return `https://wa.me/${COUNSELOR_WHATSAPP_NUMBER}?text=${text}`;
}

export function buildSmsUrl(payload: MessagePayload = {}): string {
  const body = encodeURIComponent(buildTrackedStudentMessage(payload));
  return `sms:${COUNSELOR_PHONE_E164}?body=${body}`;
}
