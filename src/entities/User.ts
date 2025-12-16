import { UserId, OrganizationId } from '../value-objects/OrganizationId';
import { Role } from '../value-objects/RoleType';
import { Permission, PermissionType } from '../value-objects/Permission';
import { RolePermissionPolicy } from '../policies/RolePermissionPolicy';
import { UnauthorizedActionError } from '../errors/DomainErrors';

export class User {
  constructor(
    private readonly id: UserId,
    private readonly organizationId: OrganizationId,
    private name: string,
    private role: Role
  ) {}

  getId(): UserId {
    return this.id;
  }

  getOrganizationId(): OrganizationId {
    return this.organizationId;
  }

  getName(): string {
    return this.name;
  }

  getRole(): Role {
    return this.role;
  }

  changeRole(newRole: Role, performedBy: User): void {
    if (!RolePermissionPolicy.hasPermission(
      performedBy.getRole(),
      new Permission(PermissionType.MODIFY_WORKFLOW)
    )) {
      throw new UnauthorizedActionError("Only admins can change user roles");
    }
    this.role = newRole;
  }

  hasPermission(permission: Permission): boolean {
    return RolePermissionPolicy.hasPermission(this.role, permission);
  }
}
