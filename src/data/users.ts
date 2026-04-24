import type { User, Status, Role } from '../types';

const firstNames = ['Alex', 'Maria', 'James', 'Sofia', 'Noah', 'Emma', 'Liam', 'Olivia', 'Ethan', 'Ava',
  'Lucas', 'Isabella', 'Mason', 'Mia', 'Logan', 'Charlotte', 'Aiden', 'Amelia', 'Elijah', 'Harper',
  'Ryan', 'Evelyn', 'Nathan', 'Abigail', 'Tyler', 'Emily', 'Brandon', 'Elizabeth', 'Justin', 'Avery'];

const lastNames = ['Johnson', 'Smith', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez',
  'Clark', 'Ramirez', 'Lewis', 'Robinson'];

const departments = ['Engineering', 'Design', 'Marketing', 'Sales', 'Finance', 'HR', 'Product', 'Legal', 'Support', 'DevOps'];
const countries = ['USA', 'Canada', 'Germany', 'France', 'UK', 'Japan', 'Brazil', 'Australia', 'India', 'Spain'];
const statuses: Status[] = ['active', 'inactive', 'pending', 'blocked'];
const roles: Role[] = ['admin', 'editor', 'viewer', 'moderator'];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

// pickRandom helper (available for future use)

export function generateUsers(count: number): User[] {
  // Use seeded-like generation for consistency
  const users: User[] = [];
  for (let i = 1; i <= count; i++) {
    const firstName = firstNames[(i * 7) % firstNames.length];
    const lastName = lastNames[(i * 13) % lastNames.length];
    const statusIdx = (i * 3 + 1) % statuses.length;
    const roleIdx = (i * 5) % roles.length;

    users.push({
      id: i,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@company.io`,
      role: roles[roleIdx],
      status: statuses[statusIdx],
      department: departments[(i * 11) % departments.length],
      joinDate: randomDate(new Date('2019-01-01'), new Date('2024-01-01')),
      lastActive: randomDate(new Date('2024-01-01'), new Date('2025-04-01')),
      sessionsCount: randomInt(1, 2400),
      country: countries[(i * 17) % countries.length],
    });
  }
  return users;
}

export const ALL_USERS: User[] = generateUsers(200);
