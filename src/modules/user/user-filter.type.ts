export enum UserRole {
  SUPER_ADMIN = 'super-admin',
  ADMIN = 'admin',
  USER = 'user',
  DEBTOR = 'debtor',
}

export interface IUserFilter {
  name?: string;
  email?: string;
  role?: UserRole;
}

// add sorting type
