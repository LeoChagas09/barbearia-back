/* eslint-disable @typescript-eslint/no-explicit-any */
 declare namespace Express {
  interface Request {
    customProperties: {
      email: string;
      id: string;
      token_data?: any;
    };
  }
}
