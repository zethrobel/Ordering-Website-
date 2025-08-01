import React,{useEffect,useRef} from "react";

function TitleHeaders(props){
    
    
   //Cartoon size indicator
const buttonRef = useRef(null);
useEffect(() => {
    // Initialize tooltip
    const tooltip = new window
        .bootstrap
        .Tooltip(buttonRef.current);
    // Cleanup
    return() => {
        tooltip.dispose();
    };
}, []);


    return(
        <div>
            <div className="title"><h4 className="fw-medium">{props.title}</h4></div>
             
            <div>

                <nav className="navbar  headers-color navbar-shadow   headers">
                    <div className="container-fluid row  " ref={buttonRef}
                    data-bs-toggle="tooltip" data-bs-placement="top" data-bs-title={props.cartoonSize}
                    >

                        <a className="navbar-brand color-col col-lg-2 col-md-3 col" href="#">

                            Name</a>
                        <a className="navbar-brand color-col col-lg-2 col-md-3 col" href="#">

                            Price</a>

                        <a className="navbar-brand color-col col-lg-2 col-md-3 col" href="#">

                            Unit</a>

                        <a className="navbar-brand color-col col-lg-2 col-md-3 " href="#"></a>

                    </div>
                </nav>

            </div>
        </div>
    )
}
export default TitleHeaders