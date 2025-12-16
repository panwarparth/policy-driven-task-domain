export class OrganizationId {
  constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error("OrganizationId cannot be empty");
    }
  }

  getValue(): string {
    return this.value;
  }

  equals(other: OrganizationId): boolean {
    return this.value === other.value;
  }
}

export class UserId {
  constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error("UserId cannot be empty");
    }
  }

  getValue(): string {
    return this.value;
  }

  equals(other: UserId): boolean {
    return this.value === other.value;
  }
}

export class BoardId {
  constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error("BoardId cannot be empty");
    }
  }

  getValue(): string {
    return this.value;
  }

  equals(other: BoardId): boolean {
    return this.value === other.value;
  }
}

export class TaskId {
  constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error("TaskId cannot be empty");
    }
  }

  getValue(): string {
    return this.value;
  }

  equals(other: TaskId): boolean {
    return this.value === other.value;
  }
}
