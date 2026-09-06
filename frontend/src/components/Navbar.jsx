import React from "react";
import logo from "../images/sze_logo_feher.png"
import profil from "../images/profil.webp"
import {useNavigate} from "react-router-dom";

const Navbar = () => {
    const navigate = useNavigate();

    const logout= () => {
        //Törli a tokent
        sessionStorage.removeItem("token");

        //Átirányít a bejelentkezés oldalra
        navigate("/login");
    };

    return(
            <nav className="bg-white border-gray-200 dark:bg-gray-900 sticky top-0">
                <div className="max-w-screen-xl h-20 flex flex-wrap items-center justify-between mx-auto p-3">
                    
                    <img src={logo} alt="logo" className="h-14"/>
                    
                    <div className="flex items-center md:order-2 space-x-4">
                        {/* Profilkép dekorációnak */}
                        <div className="flex items-center">
                            <img src={profil} alt="profile" className="w-8 h-8 rounded-full border border-gray-300" />
                        </div>

                        {/* Kijelentkezés gomb */}
                        <button 
                            onClick={logout}
                            className="flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-all font-medium text-sm border border-blue-200"
                        >
                            <svg 
                                xmlns="http://www.w3.org/2000/svg" 
                                className="h-4 w-4" 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                stroke="currentColor"
                            >
                                <path 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                    strokeWidth={2} 
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                                />
                            </svg>
                            Kijelentkezés
                        </button>
                    </div>
                </div>
            </nav>
            

    );
};

export default Navbar;