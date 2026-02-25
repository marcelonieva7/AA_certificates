import type { Member, Template, Settings } from '../types';
import { STORE_TEMPLATES, STORE_MEMBERS, STORE_SETTINGS } from './constants';


export type SeedData = {
  templates: Template[],
  members: Member[],
  settings: Settings[]
}

export const BUILT_IN_TEMPLATES: Template[] = [
  {
    id: 2,
    name: 'Volante Mensual Basico',
    type: 'flyer',
    backgroundUrl: '/flayers/flayer_1.avif',
    width: 1080,
    height: 1464,
    elements: [
      {
        "id": "1",
        "type": "text",
        "label": "Nombre Grupo",
        "key": "groupName",
        "x": 540,
        "y": 405,
        "fontSize": 48,
        "color": "#ffffff",
        "align": "center",
        "fontWeight": "bold",
        "rotation": 0,
        "width": 795,
        "height": 80
      },
      {
        "id": "2",
        "type": "text",
        "label": "Mes",
        "key": "month",
        "x": 81.25,
        "y": 725,
        "fontSize": 46,
        "color": "#ffffff",
        "align": "center",
        "fontWeight": "bold",
        "rotation": -90,
        "width": 395,
        "height": 92.5
      },
      {
        "id": "3",
        "type": "text",
        "label": "Año",
        "key": "year",
        "x": 1002.4999999999999,
        "y": 727.5,
        "fontSize": 46,
        "color": "#ffffff",
        "align": "center",
        "fontWeight": "bold",
        "rotation": 90,
        "width": 225,
        "height": 100
      },
      {
        "id": "4",
        "type": "list",
        "label": "Lista Aniversarios",
        "key": "anniversaryList",
        "x": 537.75,
        "y": 925.5,
        "fontSize": 40,
        "color": "#ffffffff",
        "align": "center",
        "fontWeight": "normal",
        "width": 762.5,
        "rotation": 0,
        "height": 505
      }
    ],
    isBuiltIn: true
  },
  {
    id: 1,
    name: 'Certificado Basico',
    type: 'certificate',
    backgroundUrl: "/certificates/Certificate_00.avif",
    width: 3600,
    height: 2640,
    elements: [
      {
        "id": "1",
        "type": "text",
        "label": "Nombre",
        "key": "memberName",
        "variable": "{NOMBRE}",
        "content": "se presenta a: {NOMBRE}",
        "x": 1800,
        "y": 1465,
        "width": 3000,
        "height": 175,
        "fontSize": 90,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "2",
        "type": "text",
        "label": "Tiempo",
        "key": "yearsText",
        "content": "en reconocimiento por la celebracion de\n{00} años de sobriedad",
        "altContent": "en reconocimiento por la celebracion de\nun nuevo año de sobriedad",
        "variable": "{00}",
        "x": 1800,
        "y": 1665,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "3",
        "type": "text",
        "label": "Frase",
        "key": "phrase",
        "content": "tu recuperacion es una inspiracion y\ntestimonio del poder del programa.",
        "x": 1800,
        "y": 1930,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "4",
        "type": "text",
        "label": "Fecha",
        "key": "date",
        "content": "fecha de sobriedad: {00/00/0000}",
        "variable": "{00/00/0000}",
        "x": 1825,
        "y": 2310,
        "width": 1800,
        "height": 240,
        "fontSize": 90,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "5",
        "type": "text",
        "label": "Grupo",
        "key": "groupName",
        "x": 1800,
        "y": 1165,
        "height": 190,
        "width": 3000,
        "fontSize": 115,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Merriweather', serif",
        "rotation": 0
      }
    ],
    isBuiltIn: true
  },
  {
    id: 3,
    name: 'Certificado Basico 2',
    type: 'certificate',
    backgroundUrl: "/certificates/Certificate_01.avif",
    width: 3600,
    height: 2640,
    elements: [
      {
        "id": "1",
        "type": "text",
        "label": "Nombre",
        "key": "memberName",
        "variable": "{NOMBRE}",
        "content": "se presenta a: {NOMBRE}",
        "x": 1800,
        "y": 1465,
        "width": 3000,
        "height": 175,
        "fontSize": 90,
        "color": "#706d65",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "2",
        "type": "text",
        "label": "Tiempo",
        "key": "yearsText",
        "content": "en reconocimiento por la celebracion de\n{00} años de sobriedad",
        "altContent": "en reconocimiento por la celebracion de\nun nuevo año de sobriedad",
        "variable": "{00}",
        "x": 1800,
        "y": 1665,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#706d65",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "3",
        "type": "text",
        "label": "Frase",
        "key": "phrase",
        "content": "tu recuperacion es una inspiracion y\ntestimonio del poder del programa.",
        "x": 1800,
        "y": 1930,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#706d65",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "4",
        "type": "text",
        "label": "Fecha",
        "key": "date",
        "content": "fecha de sobriedad: {00/00/0000}",
        "variable": "{00/00/0000}",
        "x": 1825,
        "y": 2310,
        "width": 1800,
        "height": 240,
        "fontSize": 90,
        "color": "#706d65",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "5",
        "type": "text",
        "label": "Grupo",
        "key": "groupName",
        "x": 1800,
        "y": 1165,
        "height": 190,
        "width": 3000,
        "fontSize": 115,
        "color": "#706d65",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Merriweather', serif",
        "rotation": 0
      }
    ],
    isBuiltIn: true
  },
  {
    id: 4,
    name: 'Certificado Basico 3',
    type: 'certificate',
    backgroundUrl: "/certificates/Certificate_02.avif",
    width: 3600,
    height: 2640,
    elements: [
      {
        "id": "1",
        "type": "text",
        "label": "Nombre",
        "key": "memberName",
        "variable": "{NOMBRE}",
        "content": "se presenta a: {NOMBRE}",
        "x": 1800,
        "y": 1420,
        "width": 3000,
        "height": 175,
        "fontSize": 90,
        "color": "#1d1c18",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "2",
        "type": "text",
        "label": "Tiempo",
        "key": "yearsText",
        "content": "en reconocimiento por la celebracion de\n{00} años de sobriedad",
        "altContent": "en reconocimiento por la celebracion de\nun nuevo año de sobriedad",
        "variable": "{00}",
        "x": 1800,
        "y": 1620,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#1d1c18",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "3",
        "type": "text",
        "label": "Frase",
        "key": "phrase",
        "content": "tu recuperacion es una inspiracion y\ntestimonio del poder del programa.",
        "x": 1800,
        "y": 1885,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#1d1c18",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "4",
        "type": "text",
        "label": "Fecha",
        "key": "date",
        "content": "fecha de sobriedad: {00/00/0000}",
        "variable": "{00/00/0000}",
        "x": 1825,
        "y": 2210,
        "width": 1800,
        "height": 240,
        "fontSize": 90,
        "color": "#1d1c18",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "5",
        "type": "text",
        "label": "Grupo",
        "key": "groupName",
        "x": 1800,
        "y": 1165,
        "height": 190,
        "width": 3000,
        "fontSize": 115,
        "color": "#1d1c18",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Merriweather', serif",
        "rotation": 0
      }
    ],
    isBuiltIn: true
  },
  {
    id: 5,
    name: 'Certificado Basico 4',
    type: 'certificate',
    backgroundUrl: "/certificates/Certificate_03.avif",
    width: 3600,
    height: 2640,
    elements: [
      {
        "id": "1",
        "type": "text",
        "label": "Nombre",
        "key": "memberName",
        "variable": "{NOMBRE}",
        "content": "se presenta a: {NOMBRE}",
        "x": 1800,
        "y": 1465,
        "width": 3000,
        "height": 175,
        "fontSize": 90,
        "color": "#725e3b",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "2",
        "type": "text",
        "label": "Tiempo",
        "key": "yearsText",
        "content": "en reconocimiento por la celebracion de\n{00} años de sobriedad",
        "altContent": "en reconocimiento por la celebracion de\nun nuevo año de sobriedad",
        "variable": "{00}",
        "x": 1800,
        "y": 1665,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#725e3b",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "3",
        "type": "text",
        "label": "Frase",
        "key": "phrase",
        "content": "tu recuperacion es una inspiracion y\ntestimonio del poder del programa.",
        "x": 1800,
        "y": 1930,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#725e3b",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "4",
        "type": "text",
        "label": "Fecha",
        "key": "date",
        "content": "fecha de sobriedad: {00/00/0000}",
        "variable": "{00/00/0000}",
        "x": 1825,
        "y": 2310,
        "width": 1800,
        "height": 240,
        "fontSize": 90,
        "color": "#725e3b",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "5",
        "type": "text",
        "label": "Grupo",
        "key": "groupName",
        "x": 1800,
        "y": 1165,
        "height": 190,
        "width": 3000,
        "fontSize": 115,
        "color": "#af9362",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Merriweather', serif",
        "rotation": 0
      }
    ],
    isBuiltIn: true
  },
  {
    id: 6,
    name: 'Certificado Basico 5',
    type: 'certificate',
    backgroundUrl: "/certificates/Certificate_04.avif",
    width: 3600,
    height: 2640,
    elements: [
      {
        "id": "1",
        "type": "text",
        "label": "Nombre",
        "key": "memberName",
        "variable": "{NOMBRE}",
        "content": "se presenta a: {NOMBRE}",
        "x": 1800,
        "y": 1520,
        "width": 3000,
        "height": 175,
        "fontSize": 90,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "2",
        "type": "text",
        "label": "Tiempo",
        "key": "yearsText",
        "content": "en reconocimiento por la celebracion de\n{00} años de sobriedad",
        "altContent": "en reconocimiento por la celebracion de\nun nuevo año de sobriedad",
        "variable": "{00}",
        "x": 1800,
        "y": 1720,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "3",
        "type": "text",
        "label": "Frase",
        "key": "phrase",
        "content": "tu recuperacion es una inspiracion y\ntestimonio del poder del programa.",
        "x": 1800,
        "y": 1985,
        "width": 3000,
        "height": 255,
        "fontSize": 90,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "4",
        "type": "text",
        "label": "Fecha",
        "key": "date",
        "content": "fecha de sobriedad: {00/00/0000}",
        "variable": "{00/00/0000}",
        "x": 1825,
        "y": 2300,
        "width": 1800,
        "height": 240,
        "fontSize": 90,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Lora', serif",
        "rotation": 0
      },
      {
        "id": "5",
        "type": "text",
        "label": "Grupo",
        "key": "groupName",
        "x": 1800,
        "y": 1330,
        "height": 190,
        "width": 3000,
        "fontSize": 115,
        "color": "#000000",
        "align": "center",
        "fontWeight": "bold",
        "fontFamily": "'Merriweather', serif",
        "rotation": 0
      }
    ],
    isBuiltIn: true
  },
]

export const DEFAULT_GROUP_NAME = 'Grupo AA'

const MEMBERS_DEV_MODE: Member[] = [
  { id: 1, name: 'Juan Pérez', sobrietyDate: '2013-10-15T00:00:00' },
  { id: 2, name: 'María López', sobrietyDate: '2021-10-20T00:00:00' },
  { id: 3, name: 'Carlos Rodríguez', sobrietyDate: '2022-10-22T00:00:00' },
  { id: 4, name: 'Roberto G.', sobrietyDate: '0000-10-24T00:00:00' },
]

export const SEED_DATA: SeedData = {
  members: import.meta.env.DEV ? MEMBERS_DEV_MODE : [],
  settings: [
    { key: 'groupName', value: DEFAULT_GROUP_NAME }
  ],
  templates: BUILT_IN_TEMPLATES
}

let isSeeding: boolean = false

function transactionToPromise(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => {
      resolve()
      isSeeding = false
      console.log("Seed successfully completed");

    };
    tx.onerror = () => {
      reject(tx.error)
      isSeeding = false
    }
    tx.onabort = () => {
      reject(new Error('Transaction aborted'))
      isSeeding = false
    }
  });
}

export async function seed(DB: IDBDatabase, data: SeedData): Promise<void> {
  console.log("START SEED");

  if (isSeeding) {
    console.warn("already there is a seed in progress");
    return
  }
  isSeeding = true

  const tx = DB.transaction(
    [STORE_MEMBERS, STORE_SETTINGS, STORE_TEMPLATES],
    "readwrite"
  );

  const request = (req: IDBRequest): Promise<unknown> => {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        reject(req.error);
        tx.abort();
      };
    });
  };

  try {
    await Promise.all([
      request(tx.objectStore(STORE_MEMBERS).clear()),
      request(tx.objectStore(STORE_SETTINGS).clear()),
      request(tx.objectStore(STORE_TEMPLATES).clear())
    ]);

    await Promise.all([
      ...data.members.map(m =>
        request(tx.objectStore(STORE_MEMBERS).add(m))
      ),
      ...data.settings.map(s =>
        request(tx.objectStore(STORE_SETTINGS).add(s))
      ),
      ...data.templates.map(t =>
        request(tx.objectStore(STORE_TEMPLATES).add(t))
      )
    ]);

    tx.commit();

    return transactionToPromise(tx)
  } catch (error) {
    console.error("Seeding failed, transaction aborted:", error);
    throw error;
  }
}