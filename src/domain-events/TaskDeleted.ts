import { DomainEvent } from './DomainEvent';
import { TaskId, BoardId, UserId } from '../value-objects/OrganizationId';

export class TaskDeleted implements DomainEvent {
  readonly eventType = "TaskDeleted";

  constructor(
    readonly taskId: TaskId,
    readonly boardId: BoardId,
    readonly performedBy: UserId,
    readonly occurredAt: Date
  ) {}
}
