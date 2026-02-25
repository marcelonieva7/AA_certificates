import { IndexedDBRepository } from "./base";
import type { Template, NewTemplate } from "../../types";
import { STORE_TEMPLATES, TEMPLATE_INDEXES } from "../constants";

export class TemplateRepository extends IndexedDBRepository<Template, NewTemplate> {
  constructor(db: IDBDatabase) {
    super(db, STORE_TEMPLATES);
  }

  async getAll(type?: Template['type']): Promise<Template[]> {
    return new Promise((resolve, reject) => {
      const store = this.store();
      const request = type
        ? store.index(TEMPLATE_INDEXES.typeIdx).getAll(type)
        : store.getAll();

      request.onsuccess = () => {
        resolve(request.result as Template[])
      };
      request.onerror = () => reject(request.error);
    });
  }

}