import { deny } from './auth.js';
export default function middleware(request) { return deny(request); }
