export interface AuthPayload {
  name: string;
  email: string;
  password: string;
  role?: string;
}

export interface LoginPayoad {
  email: string;
  password: string;
}
