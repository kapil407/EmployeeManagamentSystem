import Leave from "../../Models/Leave.js";

const getEmpLeave=async (req,res)=>{
try {
    const leaveRequests=await Leave.find({status:'Pending',admin:req.user._id})
    return res.status(200).json({leaveRequests,success:true});
} catch (error) {
    return res.status(500).json({message:"error",error});
}
}
export default getEmpLeave;