import Attendance from "../../Models/Attendance.js";

const fetchMyAttendence=async(req,res)=>{
    try {
        console.log("id ",req.user._id);
        const myAttendence=await Attendance.find({employee:req.user._id});
        console.log("user",myAttendence)
        return res.status(200).json({myAttendence,success:true});
        
    } catch (error) {
        return res.status(500).json({message:"error",error,success:false});
    }
}
export default fetchMyAttendence;