import mongoose from "mongoose";

const employeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "roles",
    },
    email:{
        type:String,
        unique:true,
        required:true
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    contact: {
      type: Number,
      require: true,
    },
    joiningDate: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Other"],
    },
    qualification: {
      type: String,
      required: true,
    },
     image: {
      type: String,
      default:
        "https://firebasestorage.googleapis.com/v0/b/learning-63a18.appspot.com/o/users%2F21bed273-2706-4708-a35b-7d9bd0b8140e-1733399052578.jpeg?alt=media&token=b235cc0c-d341-4216-9e33-e95bded48224",
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"employe"
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employe",
    },
    refreshToken:{
      type:String,
      select:false
    },
    isBlocked:{
      type:Boolean,
      default:false
    }
  },
  { timestamps: true }
);

const employeModel = mongoose.model("employe", employeSchema);
export default employeModel;
