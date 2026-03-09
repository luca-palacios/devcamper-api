// to avoid using try & catch in every async process
import type { Request, RequestHandler, Response, NextFunction } from "express";

export const asyncHandler = <Req extends Request = Request, ResBody = any>(
  fn: (req: Req, res: Response<ResBody>, next: NextFunction) => Promise<any>,
): RequestHandler => {
  return (req, res, next) => {
    // TypeScript ahora sabe que fn acepta cualquier req que extienda Request
    fn(req as Req, res, next).catch(next);
  };
};
