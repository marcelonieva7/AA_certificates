import { IndexedDBRepository } from "./base";
import type { Member, NewMember } from "../../types";
import { STORE_MEMBERS } from "../constants";

export class MemberRepository extends IndexedDBRepository<Member, NewMember> {
  constructor(db: IDBDatabase) {
    super(db, STORE_MEMBERS);
  }
}