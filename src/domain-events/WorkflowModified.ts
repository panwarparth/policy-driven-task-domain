import { DomainEvent } from './DomainEvent';
import { BoardId, UserId } from '../value-objects/OrganizationId';
import { WorkflowDefinition } from '../value-objects/WorkflowDefinition';

export class WorkflowModified implements DomainEvent {
  readonly eventType = "WorkflowModified";

  constructor(
    readonly boardId: BoardId,
    readonly previousWorkflow: WorkflowDefinition,
    readonly newWorkflow: WorkflowDefinition,
    readonly performedBy: UserId,
    readonly occurredAt: Date
  ) {}
}
