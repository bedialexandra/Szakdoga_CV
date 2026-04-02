import React from "react";
import logo from "../images/sze_logo_feher.png"
import profil from "../images/profil.webp"
//import {useNavigate} from "react-router-dom";

const Navbar = () => {
    return(
            <nav className="bg-white border-gray-200 dark:bg-gray-900 sticky top-0">
                <div className="max-w-screen-xl h-20 flex flex-wrap items-center justify-between mx-auto p-3">
                    <a href="localhost:5173" className="flex items-center ">
                        <img src={logo} alt="logo" className="h-14"/>
                    </a>
                    <div className="flex items-center md:order-2 space-x-3 md:space-x-0 rtl:space-x-reverse">
                        <button className="flex items-center">
                            <img src={profil} alt="profile" className="w-8 h-8 rounded-full"/>
                        </button>
                    </div>
                </div>
            </nav>
            

    );
};

export default Navbar;