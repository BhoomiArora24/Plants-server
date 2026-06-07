import mongoose from "mongoose";

const colorCategorySchema =  new mongoose.Schema({
    subCategoryId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'SubCategories',
        required:true
    },
    colorCategoryName:{
        type:[String],
        required:true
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

const colorCategoryModel = mongoose.model("colorCategory", colorCategorySchema);
export default colorCategoryModel;