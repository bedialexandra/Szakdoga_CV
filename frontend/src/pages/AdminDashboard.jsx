import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
    const [stats, setStats] = useState({ teacherCount: 0, cvCount: 0 });
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const [sortConfig, setSortConfig] = useState({key: 'updated_at', direction: 'desc'});
    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc'){
            direction = 'desc';
        }
        setSortConfig({key, direction});
    };

    console.log("Dashboard betöltése elindult");

    useEffect(() => {
        // Ellenőrizzük, hogy admin-e az illető
        const role = sessionStorage.getItem("role");
        const token = sessionStorage.getItem("token");
        console.log("Token állapota:", token ? "Van token" : "Nincs token");
    console.log("Szerepkör:", role);
        if (!token || role !== "admin") {
            navigate("/login");
            return;
        }

        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const response = await fetch("http://127.0.0.1:8000/api/admin/dashboard", {
                headers: {
                    "Authorization": `Bearer ${sessionStorage.getItem("token")}`,
                    "Accept": "application/json"
                }
            });
            const data = await response.json();

            if (data.success) {
                setStats(data.stats);
                setTeachers(data.teachers);
            } else {
                setError("Hiba történt az adatok lekérésekor.");
            }
        } catch (err) {
            setError("A szerver nem elérhető.");
        } finally {
            setLoading(false);
        }
    };

    

    const sortedTeachers = [...teachers].sort((a, b) => {
        
        let valA, valB;

        // Mivel a név a user objektumban van, speciálisan kezeljük
        if (sortConfig.key === 'name') {
            valA = a.user?.name?.toLowerCase() || "";
            valB = b.user?.name?.toLowerCase() || "";
        } else {
            valA = a[sortConfig.key];
            valB = b[sortConfig.key];
        }

        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
        
        /*if (a[sortConfig.key] < b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;*/
    });

    if (loading) return <div className="text-center mt-20 font-bold">Betöltés...</div>;

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">
            {/* Fejléc */}
            <div className="max-w-6xl mx-auto flex justify-between items-center mb-8">
                <h1 className="text-3xl font-black text-gray-800 uppercase tracking-tight">Admin Irányítópult</h1>
                
            </div>

            {error && <p className="text-red-600 text-center mb-4">{error}</p>}

            

            {/* Oktatók-k listája */}
            <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">Oktatók</h2>
                </div>
                <div className="max-h-[500px] overflow-y-auto bg-white shadow-md rounded-xl overflow-x-auto border border-gray-200">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 uppercase text-xs font-bold">
                                <th onClick={() => requestSort('name')} className="p-4">Oktató neve {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</th>
                                <th className="p-4">Oktató Neptunkódja</th>
                                <th className="p-4 text-center">Műveletek</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {sortedTeachers.length > 0 ? sortedTeachers.map((teacher) => (
                                <tr key={teacher.id} className="hover:bg-gray-50 transition">
                                    <td className="p-4 font-semibold text-gray-700">
                                        {teacher?.user?.name || "N/A"}
                                    </td>
                                    
                                    <td className="p-4 text-gray-600">
                                        
                                        {teacher.user?.neptun || "-"}
                                       
                                    </td>
                                    <td className="p-4 text-center">
                                        <button 
                                            className="text-blue-600 hover:underline font-bold text-sm"
                                            onClick={() => navigate(`/teacher/dashboard/${teacher.id}`)}
                                        >
                                            Megtekintés
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="p-10 text-center text-gray-400 font-medium">
                                        Még nincs létrehozott önéletrajz.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;