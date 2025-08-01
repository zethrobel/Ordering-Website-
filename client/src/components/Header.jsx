import React from "react";

function Header() {

    return (

        <div>

            <nav className="navbar bg-success navbar-shadow  ">
                <div className="container-fluid ">
                    <a className="navbar-brand brand-color " href="#">
                        <img
                            src="images/logo.jpg"
                            alt="Logo"
                            width="40"
                            height="40"
                            className="d-inline-block align-text-top logo-padding "/>
                        HPP Ordering site
                    </a>
                </div>
            </nav>

        </div>
    )
}

export default Header