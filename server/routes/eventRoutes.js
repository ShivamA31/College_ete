import { Router } from 'express';
import * as c from '../controllers/eventController.js';
import { protect, admin } from '../middleware/auth.js';
import { register, cancel } from '../controllers/registrationController.js';

const r = Router();

/** Optional authentication — attach req.user if token present, else skip */
function protectOptional(req, res, next) {
  if (!req.headers.authorization) return next();
  return protect(req, res, next);
}

// Public routes (with optional auth for isRegistered flag)
r.get('/upcoming',         c.upcoming);
r.get('/',                 protectOptional, c.list);   // optional auth → isRegistered flag on list
r.get('/:id',              protectOptional, c.get);

// Protected admin routes
r.post('/',                protect, admin, c.create);
r.put('/:id',              protect, admin, c.edit);
r.delete('/:id',           protect, admin, c.remove);
r.get('/:id/statistics',   protect, admin, c.statistics);

// Protected student routes
r.post('/:id/register',    protect, register);
r.delete('/:id/register',  protect, cancel);

export default r;
