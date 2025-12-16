import { TaskStatus } from './TaskStatus';
import { TransitionRule } from './TransitionRule';

export class WorkflowDefinition {
  constructor(
    private readonly allowedStatuses: Set<TaskStatus>,
    private readonly transitionRules: TransitionRule[],
    private readonly initialStatus: TaskStatus
  ) {
    if (!allowedStatuses.has(initialStatus)) {
      throw new Error("Initial status must be in allowed statuses");
    }
  }

  hasStatus(status: TaskStatus): boolean {
    return Array.from(this.allowedStatuses).some(s => s.equals(status));
  }

  getInitialStatus(): TaskStatus {
    return this.initialStatus;
  }

  findTransitionRule(from: TaskStatus, to: TaskStatus): TransitionRule | null {
    return this.transitionRules.find(rule => 
      rule.canTransition(from, to)
    ) || null;
  }

  getAllowedStatuses(): TaskStatus[] {
    return Array.from(this.allowedStatuses);
  }

  getTransitionRules(): TransitionRule[] {
    return [...this.transitionRules];
  }
}
