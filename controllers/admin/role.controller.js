import { BadRequestError } from "openai";
import RoleModel from "../../models/admin/role.model.js";
import { NotFoundError, UnauthorizedError } from "../../utils/customError.js";

// Add a new role
const addRole = async (req, res, next) => {
  try {
    const { role, description } = req?.body  || {};
    const roleData = new RoleModel({ role, description });
    await roleData.save();
    res.status(201).json({ success: true, message: "New role added",roleData });
  } catch (error) {
    next(error)
  }
};

const getRole = async (req, res, next) => {
  try {
    const userId = req?.user?.id;
    if (!userId) {
      throw new UnauthorizedError()
    }
    const roles = await RoleModel.find();
    res.status(200).json({ success: true, message: "Roles" ,roles});
  } catch (error) {
    next(error)
  }
};

const deleteRole = async (req, res, next) => {
  try {
      const roleId = req?.params?.id;
      if(!roleId){
        throw new BadRequestError("Role id is required");
      }
      await RoleModel.findByIdAndDelete(roleId);
      res.status(200).json({success:true,message:"Successfull"});
  } catch (error) {
    next(error)
  }
}

export { addRole, getRole, deleteRole };
