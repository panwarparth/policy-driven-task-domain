export enum PermissionType {
  CREATE_TASK,
  TRANSITION_TASK,
  DELETE_TASK,
  ASSIGN_TASK,
  MODIFY_WORKFLOW,
  OVERRIDE_TRANSITION
}

export class Permission {
  constructor(private readonly type: PermissionType) {}

  getType(): PermissionType {
    return this.type;
  }

  equals(other: Permission): boolean {
    return this.type === other.type;
  }
}
