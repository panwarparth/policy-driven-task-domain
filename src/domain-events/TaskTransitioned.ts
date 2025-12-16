import { DomainEvent } from './DomainEvent';
import { TaskId, UserId } from '../value-objects/OrganizationId';
import { TaskStatus } from '../value-objects/TaskStatus';

export class TaskTransitioned implements DomainEvent {
  readonly eventType = "TaskTransitioned";

  constructor(
    readonly taskId: TaskId,
    readonly fromStatus: TaskStatus,
    readonly toStatus: TaskStatus,
    readonly performedBy: UserId,
    readonly occurredAt: Date
  ) {}
}
