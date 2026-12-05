// Copyright 2026 Poiema Ministries. All Rights Reserved.

export type RegistrationAnswer = {
  label: string;
  value: string;
};

export type StoredRegistration = {
  id: string;
  submittedAt: string;
  answers: RegistrationAnswer[];
};

const SUBMITTED_AT_COLUMN = 'Submitted At';

/**
 * Studio document ids can point at a draft or a content release.
 * Signups always reference the published event id.
 */
export function draftDocumentId(documentId: string): string {
  if (documentId.startsWith('drafts.') || documentId.startsWith('versions.')) {
    return documentId;
  }
  return `drafts.${documentId}`;
}

export function publishedDocumentId(documentId: string): string {
  if (documentId.startsWith('versions.')) {
    return documentId.split('.').slice(2).join('.');
  }
  if (documentId.startsWith('drafts.')) {
    return documentId.slice('drafts.'.length);
  }
  return documentId;
}

export function registrationDisplayName(answers: RegistrationAnswer[]): string {
  const fullName = answerValue(answers, /^(full )?name$/i);
  if (fullName) return fullName;

  const combined = [
    answerValue(answers, /first name/i),
    answerValue(answers, /last name/i),
  ]
    .filter(Boolean)
    .join(' ');
  if (combined) return combined;

  const named = answerValue(answers, /name/i);
  if (named) return named;

  const email = answerValue(answers, /e-?mail/i);
  if (email) return email;

  return 'Signup';
}

export function registrationCsvFilename(
  title: string,
  on = new Date(),
): string {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const day = Number.isNaN(on.getTime())
    ? 'undated'
    : on.toISOString().slice(0, 10);
  return `${slug || 'event'}-signups-${day}.csv`;
}

/**
 * Column order follows the event form, then any older questions that are no
 * longer on the form. Submitted At stays first so the sheet sorts by time.
 */
export function registrationColumns(
  registrations: StoredRegistration[],
  preferredLabels: string[] = [],
): string[] {
  const labels: string[] = [];
  const seen = new Set<string>();

  const add = (label: string) => {
    const trimmed = label.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    labels.push(trimmed);
  };

  for (const label of preferredLabels) add(label);
  for (const registration of registrations) {
    for (const answer of registration.answers) add(answer.label);
  }

  return [SUBMITTED_AT_COLUMN, ...labels];
}

export function registrationsToCsv(
  registrations: StoredRegistration[],
  preferredLabels: string[] = [],
): string {
  const columns = registrationColumns(registrations, preferredLabels);
  const lines = [
    columns.map((column) => escapeCsvCell(column)).join(','),
    ...registrations.map((registration) => {
      const values = new Map(
        registration.answers.map((answer) => [
          answer.label.trim(),
          answer.value,
        ]),
      );
      return columns
        .map((column, index) => {
          const raw =
            index === 0 ? registration.submittedAt : (values.get(column) ?? '');
          return escapeCsvCell(raw);
        })
        .join(',');
    }),
  ];

  return `\uFEFF${lines.join('\r\n')}`;
}

export function parseStoredRegistrations(value: unknown): StoredRegistration[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const record = item as Record<string, unknown>;
    const id = typeof record._id === 'string' ? record._id : '';
    if (!id) return [];

    const submittedAt =
      typeof record.submittedAt === 'string' ? record.submittedAt : '';
    const answers = Array.isArray(record.answers)
      ? record.answers.flatMap((answer) => {
          if (!answer || typeof answer !== 'object') return [];
          const entry = answer as Record<string, unknown>;
          const label = typeof entry.label === 'string' ? entry.label : '';
          if (!label.trim()) return [];
          const text = typeof entry.value === 'string' ? entry.value : '';
          return [{ label, value: text }];
        })
      : [];

    return [{ id, submittedAt, answers }];
  });
}

export function buildEventRegistrationDocument(input: {
  eventId: string;
  eventTitle: string;
  fields: Record<string, string>;
  submittedAt: string;
  createId?: () => string;
  createKey?: () => string;
}) {
  const createKey = input.createKey ?? createAnswerKey;
  const id = input.createId?.() ?? crypto.randomUUID();

  return {
    // Drafts are not readable from the public website API.
    _id: `drafts.${id}`,
    _type: 'eventRegistration' as const,
    event: {
      _type: 'reference' as const,
      _ref: publishedDocumentId(input.eventId),
      _weak: true,
    },
    eventTitle: input.eventTitle.trim() || 'Upcoming event',
    submittedAt: input.submittedAt,
    answers: Object.entries(input.fields).map(([label, value]) => ({
      _type: 'registrationAnswer' as const,
      _key: createKey(),
      label,
      value: String(value),
    })),
  };
}

function answerValue(answers: RegistrationAnswer[], pattern: RegExp): string {
  for (const answer of answers) {
    if (pattern.test(answer.label.trim()) && answer.value.trim()) {
      return answer.value.trim();
    }
  }
  return '';
}

function escapeCsvCell(value: string): string {
  const safe = neutralizeSpreadsheetFormula(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Stops Excel and Google Sheets from treating a typed answer as a formula.
 * Phone numbers that start with + and a digit are left alone.
 */
function neutralizeSpreadsheetFormula(value: string): string {
  if (/^[=@\t\r]/.test(value)) return `'${value}`;
  if (/^[+\-]/.test(value) && !/^[+\-]?\d/.test(value)) return `'${value}`;
  return value;
}

function createAnswerKey(): string {
  return crypto.randomUUID().replace(/-/g, '');
}
