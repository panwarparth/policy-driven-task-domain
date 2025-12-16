# Policy-Driven Task Management - Domain Layer

A pure domain layer implementation following **Domain-Driven Design (DDD)** and **Clean Architecture** principles for a policy-driven task management system.

## Overview

This domain layer models a task management system where:
- Organizations contain users and boards
- Boards define configurable workflows with states and transition rules
- Tasks belong to boards and follow board-specific workflows
- Role-based permissions control what actions users can perform
- State transitions are policy-driven, not hardcoded

## Domain Model

### Entities
- **Organization**: Top-level organizational context
- **User**: System user with a role (Worker, Manager, Admin)
- **Board**: Kanban-style board with configurable workflow
- **Task**: Work item with state that follows board workflow

### Value Objects
- **RoleType**: Worker | Manager | Admin
- **TaskStatus**: Represents a state in the workflow
- **Permission**: Specific action permission
- **TransitionRule**: Defines allowed state transitions by role
- **WorkflowDefinition**: Complete workflow configuration

### Aggregates
- **BoardAggregate**: Aggregate root containing Board + Tasks
  - Enforces consistency boundary
  - Validates all task operations against board workflow
  - Manages task lifecycle

### Domain Events
- `TaskCreated`: Task was created
- `TaskTransitioned`: Task changed state
- `TaskAssigned`: Task was assigned to user
- `TaskDeleted`: Task was removed
- `WorkflowModified`: Board workflow was updated

## Domain Rules (Invariants)

### Hard Invariants (Always Enforced)
1. **Task-Board Relationship**: Every task belongs to exactly one board
2. **Status Existence**: Task status must exist in board's workflow
3. **Final State**: Cannot transition from a final status
4. **Same State**: Cannot transition to current status
5. **Workflow Integrity**: Cannot update workflow if tasks have statuses not in new workflow
6. **Organization Boundary**: Users can only interact with tasks/boards in their organization

### Role-Based Permissions
- **Worker**:
  - ✓ Create tasks
  - ✓ Transition tasks (following rules)
  - ✗ Cannot delete tasks
  - ✗ Cannot assign tasks
  - ✗ Cannot modify workflows
  - ✗ Cannot override transitions

- **Manager**:
  - ✓ All Worker permissions
  - ✓ Delete tasks
  - ✓ Assign tasks
  - ✓ Override transition rules
  - ✗ Cannot modify workflows

- **Admin**:
  - ✓ All Manager permissions
  - ✓ Modify workflows
  - ✓ Full system control

### Transition Policy
- Normal users must follow `TransitionRule` defined in workflow
- Managers/Admins can override rules but NOT hard invariants
- Override allows bypassing rules, not violating consistency

## Architecture Principles

### Clean Architecture Compliance
- ✓ Zero infrastructure dependencies
- ✓ Framework-agnostic
- ✓ Persistence-agnostic
- ✓ UI-agnostic
- ✓ Pure business logic

### DDD Tactical Patterns
- ✓ Entities with identity
- ✓ Value objects for concepts
- ✓ Aggregates with clear boundaries
- ✓ Domain events for state changes
- ✓ Domain services for policies
- ✓ Ubiquitous language

### Encapsulation
- ✓ Entities own their state
- ✓ Aggregates enforce boundaries
- ✓ No public setters
- ✓ Behavior-rich domain model

### Testability
- ✓ Time dependencies injectable
- ✓ No static dependencies
- ✓ Clear interfaces
- ✓ Deterministic behavior

## Usage Example
```typescript
import {
  BoardAggregate,
  Board,
  Task,
  User,
  Role,
  RoleType,
  WorkflowDefinition,
  TaskStatus,
  TransitionRule,
  StandardTransitionPolicy
} from 'policy-driven-task-domain';

// Create workflow
const todoStatus = new TaskStatus('TODO', false);
const inProgressStatus = new TaskStatus('IN_PROGRESS', false);
const doneStatus = new TaskStatus('DONE', true);

const workflow = new WorkflowDefinition(
  new Set([todoStatus, inProgressStatus, doneStatus]),
  [
    new TransitionRule(todoStatus, inProgressStatus, new Set([RoleType.WORKER, RoleType.MANAGER, RoleType.ADMIN])),
    new TransitionRule(inProgressStatus, doneStatus, new Set([RoleType.MANAGER, RoleType.ADMIN]))
  ],
  todoStatus
);

// Create board
const board = new Board(
  new BoardId('board-1'),
  new OrganizationId('org-1'),
  'Development Board',
  workflow,
  new Date()
);

// Create aggregate
const boardAggregate = new BoardAggregate(board, new Map());

// Create user
const worker = new User(
  new UserId('user-1'),
  new OrganizationId('org-1'),
  'John Doe',
  new Role(RoleType.WORKER)
);

// Create task
const task = boardAggregate.createTask(
  new TaskId('task-1'),
  'Implement feature',
  'Add new feature to system',
  worker,
  new Date()
);

// Transition task
const policy = new StandardTransitionPolicy();
boardAggregate.transitionTask(
  task.getId(),
  inProgressStatus,
  worker,
  policy,
  new Date()
);

// Get domain events
const events = boardAggregate.getDomainEvents();
```

## Project Structure
```
src/
├── entities/           # Entities with identity
├── value-objects/      # Immutable value objects
├── aggregates/         # Aggregate roots
├── domain-events/      # Domain event definitions
├── policies/           # Domain services & policies
├── errors/             # Domain-specific errors
└── index.ts           # Public API exports
```

## Installation
```bash
npm install
npm run build
```

## Development
```bash
# Build
npm run build

# Clean
npm run clean
```

## Design Decisions

### Why BoardAggregate is the Aggregate Root
- Task state transitions require board workflow context
- Consistency boundary: all task operations must validate against board rules
- Tasks cannot exist independently of a board
- Transactional integrity for task operations

### Why No OrganizationAggregate
- Organization is an entity, not an aggregate root
- Cross-board operations belong in application services
- Aggregates model transactional boundaries, not organizational structure
- Keeps aggregates focused and performant

### Why Policy-Driven Transitions
- Different organizations have different workflows
- Business rules change frequently
- Workflows are data, not code
- Admins can modify workflows without deployment

## Future-Proof Design

This domain layer supports:
- Multiple interface types (WhatsApp, web, mobile, CLI)
- AI-powered assistants
- Multilingual interfaces
- Audit trails (via domain events)
- Event sourcing (if needed)
- CQRS patterns (if needed)

Without knowing any of these exist.

## License

MIT
