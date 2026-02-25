export interface Persisted<K extends IDBValidKey> {
  id: K;
}

export type New<T> = Omit<T, "id">

export interface Member extends Persisted<number> {
  id: number;
  name: string;
  sobrietyDate: string; // ISO string YYYY-MM-DD
}

export type NewMember = New<Member>;

export interface Settings {
  value: string;
  key: keyof typeof SETTINGS_KEYS
}

export const SETTINGS_KEYS = {
  groupName: 'groupName'
} as const

export enum CalculationType {
  YEARS = 'Años',
  MONTHS = 'Meses',
  DAYS = 'Días',
  HOURS = 'Horas'
}

export type ElementVariable = '{NOMBRE}' | '{00}' | '{00/00/0000}'

export type ElementKey = 'groupName' | 'memberName' | 'date' | 'phrase' | 'anniversaryList' | 'month' | 'year' | 'freeText' | 'yearsText'

export interface TemplateElement {
  id: string;
  type: 'text' | 'image' | 'list';
  label: string; // e.g. "{Nombre}", "{Lista}"
  key: ElementKey; // Internal key for mapping data e.g. "memberName", "anniversaryList"
  variable?: ElementVariable,
  content?: string
  altContent?: string
  x: number;
  y: number;
  width?: number;
  height?: number;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  align?: 'left' | 'center' | 'right';
  fontWeight?: 'normal' | 'bold';
  rotation?: number; // Rotation in degrees
}

export type NewTemplate = New<Template>

export interface Template extends Persisted<number> {
  id: number;
  name: string;
  type: 'certificate' | 'flyer';
  backgroundUrl: string; // Can be a remote URL or an ObjectURL created from backgroundBlob
  backgroundBlob?: Blob; // Stored binary data in IndexedDB
  width?: number; // New property for dynamic canvas width
  height?: number; // New property for dynamic canvas height
  elements: TemplateElement[];
  isBuiltIn?: boolean
}