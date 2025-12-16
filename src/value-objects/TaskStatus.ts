export class TaskStatus {
  constructor(
    private readonly name: string,
    private readonly isFinal: boolean
  ) {
    if (!name || name.trim().length === 0) {
      throw new Error("TaskStatus name cannot be empty");
    }
  }

  getName(): string {
    return this.name;
  }

  isFinalStatus(): boolean {
    return this.isFinal;
  }

  equals(other: TaskStatus): boolean {
    return this.name === other.name;
  }
}
