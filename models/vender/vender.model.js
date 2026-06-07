import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema({
    vendorName: {
        type: String,
        required: true,
        trim: true
    },
    vendorEmail: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    vendorPhone: {
        type: String,
        required: true,
        trim: true
    },
    GSTNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    address: {
        type:String,
        required:true,
        trim:true
    },
    city: {
        type: String,
        required: true,
    },
    state: { 
        type: String, 
        required: true
    },
    dueAmount: {
        type: Number,
        default: 0
    },
    isBlocked: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, { timestamps: true });

const VendorModel = mongoose.model("Vendor", vendorSchema);

export default VendorModel;
