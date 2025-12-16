export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class InvalidTransitionError extends DomainError {}

export class UnauthorizedActionError extends DomainError {}

export class InvariantViolationError extends DomainError {}

export class EntityNotFoundError extends DomainError {}
