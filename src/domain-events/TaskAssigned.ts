import { DomainEvent } from './DomainEvent';
import { TaskId, UserId } from '../value-objects/OrganizationId';

export class TaskAssigned implements DomainEvent {
  readonly eventType = "TaskAssigned";

  constructor(
    readonly taskId: TaskId,
    readonly assignedTo: UserId,
    readonly previousAssignee: UserId | null,
    readonly performedBy: UserId,
    readonly occurredAt: Date
  ) {}
}
