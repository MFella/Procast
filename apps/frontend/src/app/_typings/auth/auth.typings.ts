export type AuthProvider = 'local' | 'google';

export type LoggedUser = {
  id: string;
  username: string;
  mail: string;
  provider: AuthProvider;
};
