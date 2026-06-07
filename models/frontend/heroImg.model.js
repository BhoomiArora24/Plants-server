import mongoose from "mongoose";

const heroImgSchema = new mongoose.Schema(
    {
        heroImg:{
            type:[String],
            required:true
        },
        createdBy:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"employe"
        },
        updatedBy:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"employe"
        }
    },
    {timestamps:true}
)

const heroImgModel = mongoose.model("heroImg",heroImgSchema);

export default heroImgModel;