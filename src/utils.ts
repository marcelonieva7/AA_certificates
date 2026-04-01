import type { Member, Template } from './types';

export type Data = {
  members: Member[]
  templates: Template[]
  groupName: string
};

export type BlobRef = {
  id: string;
  type: string;
  size: number;
};

export type SerializableTemplate = Omit<Template, 'backgroundBlob'> & {
  backgroundBlobId?: string;
};

export type SerializableData = {
  version: 1;
  groupName: string;
  members: Member[];
  templates: SerializableTemplate[];
  blobs: BlobRef[];
};

const SEPARATOR = '\n---BIN---\n';

export async function serializeData(data: Data): Promise<Blob> {
  const blobs: BlobRef[] = [];
  const binaryParts: Blob[] = [];

  const templates: SerializableTemplate[] = data.templates.map(t => {
    if (!t.backgroundBlob) return t;

    const id = crypto.randomUUID();

    blobs.push({
      id,
      type: t.backgroundBlob.type,
      size: t.backgroundBlob.size
    });

    binaryParts.push(t.backgroundBlob);

    const { backgroundBlob: _, ...rest } = t;

    return {
      ...rest,
      backgroundBlobId: id
    };
  });

  const json: SerializableData = {
    version: 1,
    groupName: data.groupName,
    members: data.members,
    templates,
    blobs
  };

  return new Blob(
    [
      JSON.stringify(json),
      SEPARATOR,
      ...binaryParts
    ],
    { type: 'application/octet-stream' }
  );
}

function findSubarray(haystack: Uint8Array, needle: Uint8Array): number {
  const hLen = haystack.length;
  const nLen = needle.length;
  if (nLen === 0) return 0;
  outer: for (let i = 0; i <= hLen - nLen; i++) {
    for (let j = 0; j < nLen; j++) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

export async function deserializeData(blob: Blob): Promise<Data> {
  const ab = await blob.arrayBuffer();
  const bytes = new Uint8Array(ab);

  const sepBytes = new TextEncoder().encode(SEPARATOR);
  const sepIndex = findSubarray(bytes, sepBytes);

  if (sepIndex === -1) {
    throw new Error('Formato inválido: separador no encontrado');
  }

  const jsonBytes = bytes.subarray(0, sepIndex);
  const jsonText = new TextDecoder().decode(jsonBytes);
  const meta: SerializableData = JSON.parse(jsonText);

  let offset = sepIndex + sepBytes.length;

  const blobMap = new Map<string, Blob>();

  for (const ref of meta.blobs) {
    const b = blob.slice(offset, offset + ref.size, ref.type);
    blobMap.set(ref.id, b);
    offset += ref.size;
  }

  const templates: Template[] = meta.templates.map(t => ({
    ...t,
    backgroundBlob: t.backgroundBlobId ? blobMap.get(t.backgroundBlobId) : undefined
  }));

  return {
    groupName: meta.groupName,
    members: meta.members,
    templates
  };
}

export function downloadBinary(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);
}

export function dateTo_YYYY_MM_DD(date?: Date) {
  const pad = (date: number): string => String(date).padStart(2, '0')

  if (date) {
    return `${String(date.getFullYear())}-${pad(date.getMonth())}-${pad(date.getDate())}` as const
  }
  const today = new Date()

  return `${String(today.getFullYear())}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}` as const
}

export const formatDisplayDate = (dateStr: string) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;

  const [year, month, day] = parts;
  const dateObj = new Date(parseInt(year === '0000' ? '2000' : year), parseInt(month) - 1, parseInt(day));

  const dayName = dateObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

  if (year === '0000') {
    return dayName; // "15 de octubre"
  }
  return `${dayName} ${year}`; // "15 de octubre 2023"
};

export const formatShortDate = (dateStr: string) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;

  const year = parts[0];
  const month = parts[1];
  const day = parts[2].split('T')[0]; // Handle '15T00:00:00' format
  const paddedDay = day.padStart(2, '0');
  const paddedMonth = month.padStart(2, '0');

  if (year === '0000') {
    return `${paddedDay}/${paddedMonth}`; // "15/10"
  }
  return `${paddedDay}/${paddedMonth}/${year}`; // "15/10/2023"
};