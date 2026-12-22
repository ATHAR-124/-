export type PermissionViewer = {
  role: string;
  canViewSupport: boolean;
  canViewAi: boolean;
};

export function canViewSupport(admin: PermissionViewer): boolean {
  return admin.role === "SUPER_ADMIN" || admin.canViewSupport;
}

export function canViewAi(admin: PermissionViewer): boolean {
  return admin.role === "SUPER_ADMIN" || admin.canViewAi;
}
