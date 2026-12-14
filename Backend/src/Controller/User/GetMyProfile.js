import User from "../../Models/User.js";
const getMyProfileController=async(req,res)=>{
    try {
        const {id} =req.params;
        if (req.mode === "LEAVE" && id !== req.userId) {
            return res.status(403).json({ message: "Only your own profile is available." });
        }
        const user=await User.findById(id).select("-password");
        if(!user){
            return res.status(400).json({message:"User not found",success:false});
        }   
        return res.status(200).json({message:"profile fetch successfully",user,success:true});

    } catch (error) {   
        console.log("error in profile fetch",error);

         return res.status(500).json({message:"error in fetch profile",success:false});
    }
}
export default getMyProfileController ;