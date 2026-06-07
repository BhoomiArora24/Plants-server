import mongoose from 'mongoose'

const Schema = mongoose.Schema;
const contactSchema = new Schema({
    address: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: Number,
        required: true
    },
    alternateNumber: {
        type: Number,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    supportEmail: {
        type: String,
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true,
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
    }
},{timestamp:true})

const contactModel= mongoose.model("contactUs",contactSchema);
export default contactModel;