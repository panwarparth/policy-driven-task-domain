export enum RoleType {
  WORKER,
  MANAGER,
  ADMIN
}

export class Role {
  constructor(private readonly type: RoleType) {}

  getType(): RoleType {
    return this.type;
  }

  equals(other: Role): boolean {
    return this.type === other.type;
  }
}
