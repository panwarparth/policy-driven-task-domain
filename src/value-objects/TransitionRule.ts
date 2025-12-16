import { TaskStatus } from './TaskStatus';
import { Role, RoleType } from './RoleType';

export class TransitionRule {
  constructor(
    private readonly fromStatus: TaskStatus,
    private readonly toStatus: TaskStatus,
    private readonly allowedRoles: Set<RoleType>
  ) {
    if (allowedRoles.size === 0) {
      throw new Error("TransitionRule must have at least one allowed role");
    }
  }

  isAllowedFor(role: Role, currentStatus: TaskStatus, targetStatus: TaskStatus): boolean {
    if (!this.fromStatus.equals(currentStatus)) {
      return false;
    }
    if (!this.toStatus.equals(targetStatus)) {
      return false;
    }
    return this.allowedRoles.has(role.getType());
  }

  canTransition(from: TaskStatus, to: TaskStatus): boolean {
    return this.fromStatus.equals(from) && this.toStatus.equals(to);
  }

  getAllowedRoles(): Set<RoleType> {
    return new Set(this.allowedRoles);
  }
}
