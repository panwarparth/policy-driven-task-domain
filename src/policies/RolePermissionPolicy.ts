import { Role, RoleType } from '../value-objects/RoleType';
import { Permission, PermissionType } from '../value-objects/Permission';

export class RolePermissionPolicy {
  private static readonly ROLE_PERMISSIONS: Map<RoleType, Set<PermissionType>> = new Map([
    [RoleType.WORKER, new Set([
      PermissionType.CREATE_TASK,
      PermissionType.TRANSITION_TASK
    ])],
    [RoleType.MANAGER, new Set([
      PermissionType.CREATE_TASK,
      PermissionType.TRANSITION_TASK,
      PermissionType.DELETE_TASK,
      PermissionType.ASSIGN_TASK,
      PermissionType.OVERRIDE_TRANSITION
    ])],
    [RoleType.ADMIN, new Set([
      PermissionType.CREATE_TASK,
      PermissionType.TRANSITION_TASK,
      PermissionType.DELETE_TASK,
      PermissionType.ASSIGN_TASK,
      PermissionType.OVERRIDE_TRANSITION,
      PermissionType.MODIFY_WORKFLOW
    ])]
  ]);

  static hasPermission(role: Role, permission: Permission): boolean {
    const permissions = this.ROLE_PERMISSIONS.get(role.getType());
    return permissions ? permissions.has(permission.getType()) : false;
  }

  static getPermissionsForRole(roleType: RoleType): Set<PermissionType> {
    return new Set(this.ROLE_PERMISSIONS.get(roleType) || []);
  }
}
