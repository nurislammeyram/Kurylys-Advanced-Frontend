export interface User {
  id: string;
  email: string;
  name: string;
  position: string;
  phone: string;
}

export type ProfileFields = Pick<User, 'name' | 'position' | 'phone'>;

export interface Credentials {
  email: string;
  password: string;
}
