const mongoose=require("mongoose");

const noteSchema = new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true,
    },
    subject:{
        type:String,
        required:true
    },
    filePath:String,
    likes:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }],
    ratings:[{
        user:{type:mongoose.Schema.Types.ObjectId,
            ref:"User",
        },
        stars:{type:Number,min:1,max:5}
    }],
    uploadedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
    },
    createdAt:{
        type:Date,
        default:Date.now()
    },
});

module.exports=mongoose.model("Note",noteSchema);