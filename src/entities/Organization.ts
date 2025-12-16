import { OrganizationId } from '../value-objects/OrganizationId';

export class Organization {
  constructor(
    private readonly id: OrganizationId,
    private name: string,
    private readonly createdAt: Date
  ) {}

  getId(): OrganizationId {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  changeName(newName: string): void {
    if (!newName || newName.trim().length === 0) {
      throw new Error("Organization name cannot be empty");
    }
    this.name = newName;
  }
}
