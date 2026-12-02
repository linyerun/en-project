import type { TokenPayload } from '@en/common';

declare module 'express' {
  interface Request {
    user: TokenPayload;
  }
}
