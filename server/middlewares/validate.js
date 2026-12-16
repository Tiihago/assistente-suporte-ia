import { AppError } from '../errors.js';

export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) throw new AppError(400, 'INVALID_INPUT', result.error.issues[0].message);
  req.valid = result.data;
  next();
};
