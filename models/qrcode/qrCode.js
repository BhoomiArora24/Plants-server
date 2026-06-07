import mongoose  from "mongoose";

const qrCodeSchema = new mongoose.Schema({
    plantId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'item'
    },
    qrCode:{
        type:String,
        required:true
    },
    itemId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'item'
    }
},{timestamps:true})

const qrCodeModel = mongoose.model("qrcode",qrCodeSchema);

export default qrCodeModel;