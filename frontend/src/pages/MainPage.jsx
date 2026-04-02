import React from "react";
import logo from "../images/sze_logo_feher.png"
import profil from "../images/profil.webp"
//import {useNavigate} from "react-router-dom";

const Main = () => {
    return(    
        <div className="bg-white flex items-center justify-center min-h-screen ">
           {/* <h1>Üdvözöllek a főmenűben</h1>*/}
            <h1 className="text-2xl mb-4">Önéletrajzok</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/*  {cvs.map(cv => <CVCard key={cv.id} cv={cv} />)}*/}
            </div>    
        </div>
    );
};

export default Main;