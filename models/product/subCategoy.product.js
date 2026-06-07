import mongoose from "mongoose";

const subCategorySchema = new mongoose.Schema({
    categoryId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Categories',
        required:true
    },
    subCategoryName:{
        type:[String],
        required:true,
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

const subCategoryModel = mongoose.model("SubCategories", subCategorySchema);

export default subCategoryModel;