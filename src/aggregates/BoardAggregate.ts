import { Board } from '../entities/Board';
import { Task } from '../entities/Task';
import { User } from '../entities/User';
import { TaskId, BoardId, UserId } from '../value-objects/OrganizationId';
import { TaskStatus } from '../value-objects/TaskStatus';
import { WorkflowDefinition } from '../value-objects/WorkflowDefinition';
import { Permission, PermissionType } from '../value-objects/Permission';
import { TransitionPolicy } from '../policies/TransitionPolicy';
import { DomainEvent } from '../domain-events/DomainEvent';
import { TaskCreated } from '../domain-events/TaskCreated';
import { TaskDeleted } from '../domain-events/TaskDeleted';
import { WorkflowModified } from '../domain-events/WorkflowModified';
import {
  UnauthorizedActionError,
  EntityNotFoundError,
  InvariantViolationError
} from '../errors/DomainErrors';

export class BoardAggregate {
  constructor(
    private readonly board: Board,
    private readonly tasks: Map<TaskId, Task>
  ) {}

  getBoard(): Board {
    return this.board;
  }

  createTask(
    taskId: TaskId,
    title: string,
    description: string,
    createdBy: User,
    now: Date
  ): Task {
    if (!createdBy.getOrganizationId().equals(this.board.getOrganizationId())) {
      throw new InvariantViolationError("User cannot create task in different organization");
    }

    const initialStatus = this.board.getInitialTaskStatus();
    
    const task = new Task(
      taskId,
      this.board.getId(),
      title,
      description,
      initialStatus,
      null,
      createdBy.getId(),
      now
    );

    this.tasks.set(taskId, task);
    
    task.addDomainEvent(new TaskCreated(
      taskId,
      this.board.getId(),
      createdBy.getId(),
      initialStatus,
      now
    ));

    return task;
  }

  transitionTask(
    taskId: TaskId,
    targetStatus: TaskStatus,
    performedBy: User,
    transitionPolicy: TransitionPolicy,
    now: Date
  ): void {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new EntityNotFoundError("Task not found");
    }

    const workflow = this.board.getWorkflowDefinition();

    task.transition(targetStatus, performedBy, workflow, transitionPolicy, now);
  }

  deleteTask(taskId: TaskId, performedBy: User, now: Date): void {
    if (!performedBy.hasPermission(new Permission(PermissionType.DELETE_TASK))) {
      throw new UnauthorizedActionError("User cannot delete tasks");
    }

    const task = this.tasks.get(taskId);
    if (!task) {
      throw new EntityNotFoundError("Task not found");
    }

    this.tasks.delete(taskId);
    
    task.addDomainEvent(new TaskDeleted(
      taskId,
      this.board.getId(),
      performedBy.getId(),
      now
    ));
  }

  updateWorkflow(newWorkflow: WorkflowDefinition, performedBy: User, now: Date): void {
    if (!performedBy.hasPermission(new Permission(PermissionType.MODIFY_WORKFLOW))) {
      throw new UnauthorizedActionError("User cannot modify workflow");
    }

    const existingStatuses = Array.from(this.tasks.values())
      .map(task => task.getStatus());

    for (const taskStatus of existingStatuses) {
      if (!newWorkflow.hasStatus(taskStatus)) {
        throw new InvariantViolationError(
          `Cannot update workflow: existing tasks have status '${taskStatus.getName()}' ` +
          `which is not present in new workflow`
        );
      }
    }

    const previousWorkflow = this.board.getWorkflowDefinition();
    this.board.setWorkflowDefinition(newWorkflow);

    this.board.addDomainEvent(new WorkflowModified(
      this.board.getId(),
      previousWorkflow,
      newWorkflow,
      performedBy.getId(),
      now
    ));
  }

  getTask(taskId: TaskId): Task | null {
    return this.tasks.get(taskId) || null;
  }

  getAllTasks(): Task[] {
    return Array.from(this.tasks.values());
  }

  getDomainEvents(): DomainEvent[] {
    const boardEvents = this.board.getDomainEvents();
    const taskEvents = Array.from(this.tasks.values())
      .flatMap(task => task.getDomainEvents());
    return [...boardEvents, ...taskEvents];
  }

  clearDomainEvents(): void {
    this.board.clearDomainEvents();
    this.tasks.forEach(task => task.clearDomainEvents());
  }
}
