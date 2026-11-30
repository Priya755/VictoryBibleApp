import type { AdminRole } from '../generated/prisma/client.js';

export type AdminSession = {
  sub: string;
  email: string;
  role: AdminRole;
};
