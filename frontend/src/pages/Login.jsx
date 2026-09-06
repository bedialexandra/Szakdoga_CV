import React from "react";
import logo from "../images/sze_logo.png";
import {useNavigate} from "react-router-dom";
import { useState } from "react";


const Login = () => {
    const navigate = useNavigate();

    const [neptun, setNeptun] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const loginClick = async ()=>{
        setError("");

        try {
            const response = await fetch("http://127.0.0.1:8000/api/login", {
                method: "POST",
                headers:{
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    neptun: neptun.toUpperCase(),
                    password: password
                })
            });
            const data = await response.json();

            if(data.success){
                //localStorage.setItem("token", data.token);
                sessionStorage.setItem("token", data.token);
                sessionStorage.setItem("role", data.role);
                if(data.role === "admin"){
                    navigate("/admin");
                }
                else{
                    navigate("/");
                }
                
            }
            else{
                setError(data.message || "Hibás adatok");
            }
        }
        catch(err){
            setError("A szerver nem elérhető")
        }
    };
    return(
        <div className="bg-white flex flex-col items-center justify-center min-h-screen ">
            <div className="w-full max-w-sm h-30">
                <img className="w-full h-30" src={logo} alt="logó" />
            </div>
            <div className="border-solid border-gray-400 border-2 rounded-xl p-4 m-5 w-full max-w-sm">
                <h1 className="font-bold text-2xl text-center">Bejelentkezés</h1>
                <div>
                    <input className="mt-3 rounded-xl h-12 p-1 border-solid border-gray-400 border-2 w-full bg-gray-100" placeholder="Azonosító" value={neptun} onChange={(e) => setNeptun(e.target.value)}/>
                </div>
                <div>
                    <input className="mt-3 rounded-xl h-12 p-1 border-solid border-gray-400 border-2 w-full bg-gray-100" type="password"  placeholder="Jelszó" value={password} onChange={(e) => setPassword(e.target.value)}/>
                </div>
                <div>
                    <button type="button" className="mt-3 bg-blue-600 text-white p-4 rounded-xl w-full font-bold text-lg" onClick={loginClick}>Bejelentkezés</button>
                
                </div>
                {error && (
                    <p className="text-red-600 text-center font-semibold mt-3">
                        {error}    
                    </p>
                )}
            </div>
            
            
        </div>
    );
};

export default Login;