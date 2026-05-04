import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: 'STUDENT' | 'PARENT' | 'AUTHORITY' | 'ADMIN';
    };
  }

  interface User {
    role: 'STUDENT' | 'PARENT' | 'AUTHORITY' | 'ADMIN';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: 'STUDENT' | 'PARENT' | 'AUTHORITY' | 'ADMIN';
  }
}
