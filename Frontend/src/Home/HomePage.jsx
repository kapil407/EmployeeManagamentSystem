import { Outlet } from "react-router-dom";

const Homepage=()=>{



    return(
        <div className="w-screen h-screen">
         
            {/* Show after login in to application */}
        
       
       <div className="w-screen h-[86%] ">
        
        <Outlet/>
       </div>
     
        </div>
    )
}
export default Homepage;