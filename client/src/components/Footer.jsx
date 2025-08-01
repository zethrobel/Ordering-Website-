import React from "react";

function Footer(){
     const time=new Date().toLocaleDateString()
    return(
        <div className="footer" style={{textAlign:"center"}}>
            <h6>©copyright <a href="https://robelzeleke.vercel.app" style={{textDecoration:"none"}}>robelZeleke</a>,{time}</h6>
        </div>
    )
}


export default Footer