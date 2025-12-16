import { DomainEvent } from './DomainEvent';
import { TaskId, BoardId, UserId } from '../value-objects/OrganizationId';
import { TaskStatus } from '../value-objects/TaskStatus';

export class TaskCreated implements DomainEvent {
  readonly eventType = "TaskCreated";

  constructor(
    readonly taskId: TaskId,
    readonly boardId: BoardId,
    readonly createdBy: UserId,
    readonly initialStatus: TaskStatus,
    readonly occurredAt: Date
  ) {}
}
