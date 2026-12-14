import User from "../../Models/User.js";

const fetchManagerTeam=async(req,res)=>{
    try {
        const {id}=req.params;
        console.log("id",id);
        const teams=await User.find({role:'EMPLOYEE',manager:id});
        console.log("team",teams)
        if(!teams){
            return res.status(200).json({message:"not team member is allocated",success:true})
        }
         return res.status(200).json({teams,success:true})


    } catch (error) {
         return res.status(500).json({message:error,success:false})
    }
}
export default fetchManagerTeam;