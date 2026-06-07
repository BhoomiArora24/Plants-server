import express from 'express';
import { roleValidator } from '../../middleware/validators/roleValidator.js';
import { addRole, deleteRole, getRole } from '../../controllers/admin/role.controller.js';
import authAdmin from '../../middleware/authAdmin.js';

const roleRouter= express.Router();

roleRouter.post('/add-role',authAdmin,roleValidator,addRole)
roleRouter.get('/get-roles',authAdmin,getRole)
roleRouter.post('/delete/:id',authAdmin,deleteRole)
export default roleRouter;