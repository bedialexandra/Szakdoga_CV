import React, { useEffect, useState } from "react";
import {useLocation, useNavigate} from "react-router-dom";

const SelectTemplate = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    //Dashboardról átküldött id-k
    const {selectedIds} = location.state || {selectedIds: []};

    useEffect(() => {
        const fetchTemplates = async () => {
            const token = sessionStorage.getItem("token");
            if(!token){
                navigate("/login");
                return;
            }
            try{
                const response = await fetch(`http://127.0.0.1:8000/api/teacher/cv/templates`, {
                    headers:{
                        "Authorization": `Bearer ${token}`,
                        "Accept": "application/json",
                        
                    }
                });

                if(response.status===404){
                    sessionStorage.removeItem("token");
                    navigate("login");
                    return;
                }

                const data = await response.json();
                if(data.success){
                    setTemplates(data.templates);
                }
                
            } catch (err){
                console.log("Hiba a sablon betöltésekor", err);
            } finally{
                setLoading(false);
            }
        };
        fetchTemplates();
    }, [selectedIds ,navigate]);

    /*const handleGenerate = (templateView) => {
        const token = localStorage.getItem("token");
        const ids = selectedIds.join(',');
        
        // A template_view (pl. templates.university1_short) paramétert küldjük el
        window.open(`http://127.0.0.1:8000/cv/preview/${selectedIds[0]}?template=${templateView}&token=${token}`, '_blank');
    };*/

    const handleGenerate = (templateView) => {
        const token = sessionStorage.getItem("token");
        const ids = selectedIds.join(',');
        window.open(`http://127.0.0.1:8000/api/teacher/cv/generatepdf?ids=${ids}&template=${templateView}&token=${token}`, '_blank');
    }

    if (loading) return <div>Betöltés...</div>;

    return (
        <div className="p-8">
            <h2 className="text-2xl font-bold mb-6">Sablon kiválasztása</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((tpl) => (
                    <div key={tpl.id} className="p-4 border rounded-lg shadow">
                        <h3 className="font-bold">{tpl.template_name}</h3>
                        <p className="text-sm text-gray-600">{tpl.description}</p>
                        <button 
                            onClick={() => handleGenerate(tpl.template_view)}
                            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
                        >
                            Megtekintés / PDF
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SelectTemplate;