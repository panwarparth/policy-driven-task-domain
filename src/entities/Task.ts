import { TaskId, BoardId, UserId } from '../value-objects/OrganizationId';
import { TaskStatus } from '../value-objects/TaskStatus';
import { WorkflowDefinition } from '../value-objects/WorkflowDefinition';
import { Permission, PermissionType } from '../value-objects/Permission';
import { User } from './User';
import { TransitionPolicy } from '../policies/TransitionPolicy';
import { DomainEvent } from '../domain-events/DomainEvent';
import { TaskAssigned } from '../domain-events/TaskAssigned';
import { TaskTransitioned } from '../domain-events/TaskTransitioned';
import {
  InvalidTransitionError,
  UnauthorizedActionError,
  InvariantViolationError
} from '../errors/DomainErrors';

export class Task {
  private domainEvents: DomainEvent[] = [];

  constructor(
    private readonly id: TaskId,
    private readonly boardId: BoardId,
    private title: string,
    private description: string,
    private status: TaskStatus,
    private assignedTo: UserId | null,
    private readonly createdBy: UserId,
    private readonly createdAt: Date
  ) {}

  getId(): TaskId {
    return this.id;
  }

  getBoardId(): BoardId {
    return this.boardId;
  }

  getStatus(): TaskStatus {
    return this.status;
  }

  getAssignedTo(): UserId | null {
    return this.assignedTo;
  }

  getTitle(): string {
    return this.title;
  }

  updateTitle(newTitle: string): void {
    if (!newTitle || newTitle.trim().length === 0) {
      throw new Error("Task title cannot be empty");
    }
    this.title = newTitle;
  }

  updateDescription(newDescription: string): void {
    this.description = newDescription;
  }

  assign(userId: UserId, performedBy: User, now: Date): void {
    if (!performedBy.hasPermission(new Permission(PermissionType.ASSIGN_TASK))) {
      throw new UnauthorizedActionError("User cannot assign tasks");
    }
    
    const oldAssignee = this.assignedTo;
    this.assignedTo = userId;
    
    this.addDomainEvent(new TaskAssigned(
      this.id,
      userId,
      oldAssignee,
      performedBy.getId(),
      now
    ));
  }

  unassign(performedBy: User): void {
    if (!performedBy.hasPermission(new Permission(PermissionType.ASSIGN_TASK))) {
      throw new UnauthorizedActionError("User cannot unassign tasks");
    }
    
    this.assignedTo = null;
  }

  transition(
    targetStatus: TaskStatus,
    performedBy: User,
    workflow: WorkflowDefinition,
    transitionPolicy: TransitionPolicy,
    now: Date
  ): void {
    if (this.status.isFinalStatus()) {
      throw new InvalidTransitionError("Cannot transition from final status");
    }

    if (this.status.equals(targetStatus)) {
      throw new InvalidTransitionError("Task already in target status");
    }

    if (!workflow.hasStatus(targetStatus)) {
      throw new InvariantViolationError("Target status does not exist in workflow");
    }

    const canTransition = transitionPolicy.canTransition(
      performedBy,
      workflow,
      this.status,
      targetStatus
    );

    if (!canTransition) {
      throw new UnauthorizedActionError(
        `User cannot transition task from ${this.status.getName()} to ${targetStatus.getName()}`
      );
    }

    const previousStatus = this.status;
    this.status = targetStatus;
    
    this.addDomainEvent(new TaskTransitioned(
      this.id,
      previousStatus,
      targetStatus,
      performedBy.getId(),
      now
    ));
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
