import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    category:{
        type:String,
        required:true,
        unique:true
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"employe"
    },
    updatedBy:{
       type: mongoose.Schema.Types.ObjectId,
        ref:"employe"
    },
},{timestamp:true});

const categoryModel = mongoose.model('Categories', categorySchema)
export default categoryModel;