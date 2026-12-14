import User from "../../Models/User.js";

const getAllEmployees=async(req,res)=>{
        try {
            const allEmployees=await User.find();

            if(!allEmployees){
            return res.status(400).json({message:"no employee",success:true});
            }
             return res.status(200).json({allEmployees,success:true});
        } catch (error) {
            
        }
}
export default getAllEmployees;