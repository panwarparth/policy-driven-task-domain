import { User } from '../entities/User';
import { WorkflowDefinition } from '../value-objects/WorkflowDefinition';
import { TaskStatus } from '../value-objects/TaskStatus';
import { Permission, PermissionType } from '../value-objects/Permission';

export interface TransitionPolicy {
  canTransition(
    user: User,
    workflow: WorkflowDefinition,
    fromStatus: TaskStatus,
    toStatus: TaskStatus
  ): boolean;
}

export class StandardTransitionPolicy implements TransitionPolicy {
  canTransition(
    user: User,
    workflow: WorkflowDefinition,
    fromStatus: TaskStatus,
    toStatus: TaskStatus
  ): boolean {
    // Hard invariants (final status, same status, invalid status)
    // are enforced in Task.transition() BEFORE this policy is consulted
    // Override permission bypasses TransitionRules only, not invariants

    if (user.hasPermission(new Permission(PermissionType.OVERRIDE_TRANSITION))) {
      return true;
    }

    const rule = workflow.findTransitionRule(fromStatus, toStatus);
    
    if (!rule) {
      return false;
    }

    return rule.isAllowedFor(user.getRole(), fromStatus, toStatus);
  }
}
