// The 11 roles, in the order they appear in the Add Employee form
export const EMPLOYEE_ROLES: string[] = [
  "Content Creator",
  "Social Media",
  "Media Buyer",
  "Photographer",
  "Marketer",
  "PR Manager",
  "Logistics",
  "Event Organizer",
  "Store Manager",
  "Stock Keeper",
  "Web Developer",
];

// The three heads: they sit under Admin, and they are the only departments you can pick
export const HEAD_ROLES: string[] = ["Content Creator", "PR Manager", "Store Manager"];

export const isHeadRole = (role: string) => HEAD_ROLES.includes(role);

// The department that is selected first for each role (the admin can change it)
export const DEFAULT_DEPARTMENT: Record<string, string> = {
  "Social Media": "Content Creator",
  "Media Buyer": "Content Creator",
  Photographer: "Content Creator",
  Marketer: "Content Creator",
  Logistics: "PR Manager",
  "Event Organizer": "PR Manager",
  "Stock Keeper": "Store Manager",
  "Web Developer": "Store Manager",
};

export type PublicEmployee = {
  id: number;
  loginId: string;
  name: string;
  role: string;
  phone: string;
  createdAt: string;
  hasOwnPassword: boolean;
};