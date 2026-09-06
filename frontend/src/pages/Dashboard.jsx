import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";


const Dashboard = () => {
    const {id} = useParams();
    const [cvs, setCvs] = useState([]);
    const [userName, setUserName] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [sortConfig, setSortConfig] = useState({key: 'updated_at', direction: 'desc'});
    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc'){
            direction = 'desc';
        }
        setSortConfig({key, direction});
    };
    const [selectedIds, setSelectedIds] = useState([]);
    const [userRole, setUserRole] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            const token = sessionStorage.getItem("token");
            if (!token) {
                console.error("Nincs token, átirányítás a Login oldalra!");
                navigate("/login");
                return;
            }

            const apiUrl = id 
                ? `http://127.0.0.1:8000/api/admin/teacher-dashboard/${id}`
                : "http://127.0.0.1:8000/api/teacher/dashboard";

            
            try {
                const response = await fetch(apiUrl, {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Accept": "application/json"
                    }
                });
                


                /*const response = await fetch("http://127.0.0.1:8000/api/teacher/dashboard", {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Accept": "application/json"
                    }
                });*/

                if (response.status === 401) {
                    sessionStorage.removeItem("token");
                    navigate("/login");
                    return;
                }

                const data = await response.json();
                const role = data?.user?.role || "";
                setUserRole(role);
                
                console.log("Dashboard adatok:", data);

                if (data.success || (id && data.cvs)) {
                    setUserName(data.user_name);
                    setCvs(data.cvs);
                    console.log("Név mentése:", data.user_name)
                    setLoading(false);
                }
            } catch (err) {
                console.error("Hiba:", err);
            } /*finally {
                setLoading(false);
            }*/
        };
        fetchDashboard();
    }, [id, navigate]);

    const handleDelete = async (cvId) =>{
        const isConfirmed = window.confirm("Biztosan törölni szeretnéd ezt az önéletrajzot?");
        if(!isConfirmed){
           return;
        }
        const token = sessionStorage.getItem("token");

        try{
            const response = await fetch(`http://127.0.0.1:8000/api/teacher/cv/delete/${cvId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                }
            });

            if(response.ok){
                setCvs(prevCVs => prevCVs.filter(cv => cv.id !== cvId));
            } else{
                alert("Hiba a törlés során.");
            }
        } catch (err){
            console.error("Hálózati hiba:", err);
        }
         
    };

    const sortedCvs = [...cvs].sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });

    const selectAll = (e) => {
        if(e.target.checked){
            const allFinalizedIds = cvs.filter(cv =>cv.status==='finalized').map(cv => cv.id);
            setSelectedIds(allFinalizedIds);
        } else{
            setSelectedIds([]);
        }
    };

    const toggleSelect = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const goToTemplates = () => {
        const validSelectedIds = selectedIds.filter(id => 
            cvs.find(cv => cv.id === id && cv.status === 'finalized')
        );
        if(validSelectedIds.length === 0){
            alert("Válassz ki legalább egy önéletrajzot!");
            return;
        }
        navigate("/select-template", {state: {selectedIds: validSelectedIds}});
    };

    const isOutdated = (updatedAt) => {
        if(!updatedAt){
            return false;
        }

        const updatedDate = new Date(updatedAt);
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

        return updatedDate < oneYearAgo;
    };

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-gray-800">Üdvözöljük, {userName}!</h1>
                <div className="flex gap-4">
                    <button onClick={goToTemplates} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-lg animate-pulse">PDF generálása ({selectedIds.length})</button>
                    <p className="text-xs text-gray-500 mt-1">
                        * Csak a véglegesített önéletrajzok generálhatóak PDF-be.
                    </p>
                    {userRole !== 'admin' && !id && (
                        <button onClick={() => {console.log("Navigáció indítása..."); navigate("/newcv");}} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition">
                            + Új önéletrajz
                        </button>
                    )}
                    
                </div>
                
            </header>

            <div className="max-h-[500px] overflow-y-auto bg-white shadow-md rounded-xl overflow-x-auto border border-gray-200">
                <table className="w-full text-left">
                    <thead className=" bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th>
                                <h3 className="px-6 py-2 text-sm font-semibold text-gray-600">Összes kijelölése</h3>
                                <input className="w-4 h-4 rounded mx-6" type="checkbox" onChange={selectAll} checked={selectedIds.length === cvs.length && cvs.length > 0}/>
                            </th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Önéletrajz ID</th>
                            <th onClick={() => requestSort('language')} className="px-6 py-4 text-sm font-semibold text-gray-600">Nyelv {sortConfig.key === 'language' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
                            <th onClick={() => requestSort('long_form')} className="px-6 py-4 text-sm font-semibold text-gray-600">Hossz {sortConfig.key === 'long_form' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
                            <th onClick={() => requestSort('updated_at')} className="px-6 py-4 text-sm font-semibold text-gray-600">Utolsó frissítés {sortConfig.key === 'updated_at' && (sortConfig.direction === 'asc' ? '↓' : '↑')}</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600">Státusz</th>
                            <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-center">Műveletek</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {cvs.length > 0 ? (
                            sortedCvs.map((cv) => (
                                <tr key={cv.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">
                                        <input className="w-4 h-4 rounded" type="checkbox" onChange={() => toggleSelect(cv.id)} checked={selectedIds.includes(cv.id) } disabled={cv.status!=='finalized'}/>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        <div className="flex items-center gap-2">
                                            <span>
                                                {cv.updated_at ? new Date(cv.updated_at).toLocaleDateString('hu-HU') : "-"}
                                            </span>

                                            {/* Narancssárga felkiáltójel, ha több mint 1 éve frissült utoljára */}
                                            {isOutdated(cv.updated_at) && (
                                                <span 
                                                    className="inline-flex items-center justify-center w-5 h-5 text-orange-600 rounded-full font-bold text-xs border border-orange-300"
                                                    title="Ez az önéletrajz több mint 1 éve nem frissült!"
                                                >
                                                    !
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {String(cv.id)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-800 uppercase">
                                        {cv.language || "Nincs megadva"}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {cv.long_form ? "Hosszú" : "Rövid"}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {cv.updated_at ? new Date(cv.updated_at).toLocaleDateString('hu-HU') : "-"}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            cv.status === 'finalized' 
                                            ? "bg-green-100 text-green-700" 
                                            : "bg-yellow-100 text-yellow-700"
                                        }`}>
                                            {cv.status === 'finalized' ? "Véglegesített" : "Mentett"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {/* Szerkesztés gomb */}
                                            {(cv.status !== 'finalized' || id) ? (
                                                <button onClick={() => navigate(`/editcv/${cv.id}`)} className="flex items-center gap-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-all font-medium text-sm">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                    <span className="hidden md:inline">Szerkesztés</span>
                                                </button>
                                            ) : (
                                                <span className="text-gray-400 italic text-sm">Nem módosítható</span>
                                            )}
                                            

                                            {/* Törlés gomb */}
                                            <button onClick={() => handleDelete(cv.id)} className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-600 hover:text-white transition-all font-medium text-sm">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                <span className="hidden md:inline">Törlés</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="p-10 text-center text-gray-500">
                                    Még nincs létrehozott önéletrajza.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
                {cvs.length === 0 && !loading && (
                    <div className="p-10 text-center text-gray-500">Még nincs létrehozott önéletrajza.</div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;