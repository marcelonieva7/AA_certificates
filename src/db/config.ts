import { DB_NAME, DB_VERSION, STORE_MEMBERS, STORE_SETTINGS, STORE_TEMPLATES, TEMPLATE_INDEXES } from "./constants";
import { SEED_DATA } from "./seed";

class DBManager {
  private static instance: DBManager;
  private dbPromise: Promise<IDBDatabase> | null = null;

  private constructor(
    private dbName: string,
    private version: number,
    private upgradeCallback: (db: IDBDatabase, event: IDBVersionChangeEvent) => void
  ) { }

  static getInstance(
    dbName: string,
    version: number,
    upgradeCallback: (db: IDBDatabase, event: IDBVersionChangeEvent) => void
  ): DBManager {
    if (!DBManager.instance || DBManager.instance.dbName !== dbName) {
      DBManager.instance = new DBManager(dbName, version, upgradeCallback);
    }
    return DBManager.instance;
  }

  async getDB(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.version);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          this.upgradeCallback(db, event);
        };
      });
    }
    return this.dbPromise;
  }

  close(): void {
    if (this.dbPromise) {
      this.dbPromise.then(db => db.close());
      this.dbPromise = null;
    }
  }
}

export const dbManager = DBManager.getInstance(
  DB_NAME,
  DB_VERSION,
  async (db,) => {
    if (!db.objectStoreNames.contains(STORE_MEMBERS)) {
      const memberStore = db.createObjectStore(STORE_MEMBERS, { keyPath: 'id', autoIncrement: true });
      SEED_DATA.members.forEach(m => memberStore.add(m))
    }
    if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
      const settingsStore = db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      SEED_DATA.settings.forEach(s => settingsStore.add(s))
    }
    if (!db.objectStoreNames.contains(STORE_TEMPLATES)) {
      const templatesStore = db.createObjectStore(STORE_TEMPLATES, { keyPath: 'id', autoIncrement: true });
      templatesStore.createIndex(TEMPLATE_INDEXES.typeIdx, 'type', { unique: false })
      SEED_DATA.templates.forEach(t => templatesStore.add(t))
    }
  }
);