export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterCredentials = LoginCredentials & { name: string };

export type AuthUser = {
  id: number | string;
  name: string;
  email: string;
};

export type AuthResponse = {
  user?: AuthUser;
  message?: string;
};
