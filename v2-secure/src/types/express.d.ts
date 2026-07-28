import 'express-session';

declare global {
  namespace Express {
    interface Request {
      correlationId: string;
    }
  }
}

declare module 'express-session' {
  interface SessionData {
    user?: {
      id: number;
      email: string;
      role: string;
    };
  }
}
