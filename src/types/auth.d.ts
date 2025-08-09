import { User as BaseUser } from '../types';

declare module '../contexts/AuthContext' {
  interface User extends BaseUser {
    codeforcesHandle?: string;
  }
}
