import { IndexedDBRepository } from "./base";
import type { Settings } from "../../types";
import { STORE_SETTINGS } from "../constants";

export class SettingRepository extends IndexedDBRepository<Settings, Settings> {
  constructor(db: IDBDatabase) {
    super(db, STORE_SETTINGS);
  }
}