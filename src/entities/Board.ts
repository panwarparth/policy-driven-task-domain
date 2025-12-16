import { BoardId, OrganizationId } from '../value-objects/OrganizationId';
import { WorkflowDefinition } from '../value-objects/WorkflowDefinition';
import { TaskStatus } from '../value-objects/TaskStatus';
import { DomainEvent } from '../domain-events/DomainEvent';
import { InvariantViolationError } from '../errors/DomainErrors';

export class Board {
  private domainEvents: DomainEvent[] = [];

  constructor(
    private readonly id: BoardId,
    private readonly organizationId: OrganizationId,
    private name: string,
    private workflowDefinition: WorkflowDefinition,
    private readonly createdAt: Date
  ) {}

  getId(): BoardId {
    return this.id;
  }

  getOrganizationId(): OrganizationId {
    return this.organizationId;
  }

  getName(): string {
    return this.name;
  }

  getWorkflowDefinition(): WorkflowDefinition {
    return this.workflowDefinition;
  }

  setWorkflowDefinition(newWorkflow: WorkflowDefinition): void {
    this.workflowDefinition = newWorkflow;
  }

  validateStatusExists(status: TaskStatus): void {
    if (!this.workflowDefinition.hasStatus(status)) {
      throw new InvariantViolationError("Status does not exist in board workflow");
    }
  }

  getInitialTaskStatus(): TaskStatus {
    return this.workflowDefinition.getInitialStatus();
  }

  addDomainEvent(event: DomainEvent): void {
    this.domainEvents.push(event);
  }

  getDomainEvents(): DomainEvent[] {
    return [...this.domainEvents];
  }

  clearDomainEvents(): void {
    this.domainEvents = [];
  }
}
