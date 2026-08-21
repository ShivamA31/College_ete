import{Router}from'express';import{mine}from'../controllers/registrationController.js';import{protect}from'../middleware/auth.js';let r=Router();r.get('/me',protect,mine);export default r;
