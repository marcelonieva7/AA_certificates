type ValidKeyPath = { id: IDBValidKey } | { key: IDBValidKey }
type KeyPath<E extends ValidKeyPath> = E extends { id: IDBValidKey } ? E['id'] : (E extends { key: IDBValidKey } ? E['key'] : never)

export interface Repository<
  Entity extends ValidKeyPath,
  NewEntity,
> {
  getById(keyPath: KeyPath<Entity>): Promise<Entity | null>;
  getAll(): Promise<Entity[]>;
  addMany(entities: NewEntity[]): Promise<KeyPath<Entity>[]>;
  add(entity: NewEntity): Promise<KeyPath<Entity>>;
  update(entity: Entity): Promise<void>;
  delete(keyPath: KeyPath<Entity>): Promise<void>;
  clear(): Promise<void>;
}

export abstract class IndexedDBRepository<
  Entity extends ({ id: IDBValidKey } | { key: IDBValidKey }),
  NewEntity
> implements Repository<Entity, NewEntity> {

  constructor(
    protected readonly db: IDBDatabase,
    protected readonly storeName: string
  ) { }

  protected store(mode: IDBTransactionMode = "readonly") {
    return this.db
      .transaction(this.storeName, mode)
      .objectStore(this.storeName);
  }

  async getById(keyPath: KeyPath<Entity>): Promise<Entity | null> {
    return new Promise((resolve, reject) => {
      const req = this.store().get(keyPath);
      req.onsuccess = () => resolve((req.result ?? null) as Entity | null);
      req.onerror = () => reject(req.error);
    });
  }

  async clear(): Promise<void> {
    return new Promise((resolve, reject) => {
      const req = this.store("readwrite").clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async add(entity: NewEntity): Promise<KeyPath<Entity>> {
    return new Promise((resolve, reject) => {
      const req = this.store("readwrite").add(entity);
      req.onsuccess = () => resolve(req.result as KeyPath<Entity>);
      req.onerror = () => reject(req.error);
    });
  }

  async addMany(entities: NewEntity[]): Promise<KeyPath<Entity>[]> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(this.storeName, "readwrite");
      const store = tx.objectStore(this.storeName);

      const keys: KeyPath<Entity>[] = [];

      tx.oncomplete = () => resolve(keys);
      tx.onerror = () => reject(tx.error);

      for (const entity of entities) {
        const req = store.add(entity);
        req.onsuccess = () => {
          keys.push(req.result as KeyPath<Entity>);
        };
      }
    });
  }

  async update(entity: Entity): Promise<void> {
    return new Promise((resolve, reject) => {
      const req = this.store("readwrite").put(entity);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async getAll(): Promise<Entity[]> {
    return new Promise((resolve, reject) => {
      const req = this.store().getAll();
      req.onsuccess = () => resolve(req.result as Entity[]);
      req.onerror = () => reject(req.error);
    });
  }

  async delete(id: KeyPath<Entity>): Promise<void> {
    return new Promise((resolve, reject) => {
      const req = this.store("readwrite").delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
}
