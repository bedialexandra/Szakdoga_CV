import React, {useEffect, useState} from "react";
import { useNavigate, useParams } from "react-router-dom";



const NewCV = () => {
   
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        language: "hu",
        long_form: 0,
        contents: {}
    });
    
    const [sections, setSections] = useState([]);
    const navigate = useNavigate();
    const [userData, setUserData] = useState({ name: "", neptun: "" });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    

    useEffect(() => {
        const fetchInitialData = async () => {
            const token = sessionStorage.getItem("token");
            try {

                /*const userUrl = id 
                    ? `http://127.0.0.1:8000/api/admin/teacher-dashboard/${id}` 
                    : "http://127.0.0.1:8000/api/user";

                const userResponse = await fetch(userUrl, {
                    headers: { "Authorization": `Bearer ${token}` }
                });*/

                const userResponse = await fetch("http://127.0.0.1:8000/api/user", {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const userDataApi = await userResponse.json();
                
                const extractedNeptun = userDataApi.user?.neptun ||
                                        "Nincs megadva";

                if (userDataApi.user) {
                    setUserData({
                        name: userDataApi.user.name,
                        neptun: extractedNeptun
                    });
                }

                const response = await fetch(`http://127.0.0.1:8000/api/teacher/cv/sections?lang=${formData.language}&long_form=${formData.long_form}`, {
                    headers: {
                        "Accept": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });

                if (!response.ok) throw new Error("Szerver hiba történt");

                const data = await response.json();

                const initialContents = {};

                // ELLENŐRZÉS: Csak akkor dolgozzunk vele, ha tömb
                if (Array.isArray(data)) {
                    setSections(data);
                    
                    data.forEach(section => {
                        const sid = parseInt(section.id);
                        if(sid == 1){
                            initialContents[sid] = {
                                name: userDataApi.user.name,
                                neptun: extractedNeptun
                            };
                        } else if(sid == 8){
                            initialContents[sid] = {
                                phone: "",
                                office: ""
                            };
                        } else{
                            initialContents[sid] = [""];
                        }
                    });
                }

                setFormData(prev => ({ ...prev, contents: initialContents }));
            } catch (err) {
                console.error("Nem sikerült betölteni a szekciókat:", err);
            }
        };

        fetchInitialData();
    }, [formData.language, formData.long_form]);

    const addListItem = (sectionId) => {
        const currentItems = formData.contents[sectionId] || [""];
        setFormData({
            ...formData,
            contents: {
                ...formData.contents,
                [sectionId]: [...currentItems, ""]
            }
        });
    };

    const handleContentChange = (sectionId, value) => {
        setFormData(prev => ({
            ...prev,
            contents: {
                ...prev.contents,
                [sectionId]: value
            }
        }));
    };
    const handleListChange = (sectionId, index, value) => {
        const currentItems = [...(formData.contents[sectionId] || [""])];
        currentItems[index] = value;
        

        setFormData({
            ...formData,
            contents: {
                ...formData.contents,
                [sectionId]: currentItems
            }
        });
    };

    const removeListItem = (sectionId, index) => {
        const currentItems = (formData.contents[sectionId] || [""]).filter((_, i) => i !== index);
        setFormData({
            ...formData,
            contents: {
                ...formData.contents,
                [sectionId]: currentItems.length > 0 ? currentItems : [""]
            }
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if(file){
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    }

    const renderInput = (section) => {
        const sid = parseInt(section.id);
        const items = formData.contents[sid] || [""];

        switch (sid) {
            case 1: // Személyes adatok - Fix
                const labels = {
                    hu: { name: "Név", neptun: "Neptun-kód", image: "Profilkép feltöltése" },
                    en: { name: "Full Name", neptun: "Neptun Code", image: "Upload Profile Picture" }
                };
                const currentLabels = labels[formData.language] || labels.hu;

                return (
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 shadow-sm space-y-4">
                        <div className="grid grid-cols-2 gap-4 bg-blue-50 p-4 rounded-xl border border-blue-100 shadow-sm">
                            <div>
                                <span className="text-xs text-blue-500 uppercase font-bold tracking-wider">{currentLabels.name}</span>
                                <p className="text-lg font-bold text-gray-800">{userData.name || (formData.language === 'en' ? "Loading..." : "Betöltés...")}</p>
                            </div>
                            <div>
                                <span className="text-xs text-blue-500 uppercase font-bold tracking-wider">{currentLabels.neptun}</span>
                                <p className="text-lg font-bold text-gray-800">{userData.neptun || (formData.language === 'en' ? "Loading..." : "Betöltés...")}</p>
                            </div>
                        </div>

                        {/*Profilkép feltöltése*/}
                        <div className="border-t border-blue-200 pt-4 flex items-center space-x-4">
                            <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center border border-gray-300 shrink-0">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Profil előnézet" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-gray-400 text-xs text-center px-1">Nincs kép</span>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs text-blue-500 uppercase font-bold tracking-wider mb-1">
                                    {currentLabels.image}
                                </label>
                                <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>
                     
                );

            case 8: // Elérhetőség - Bontott
                
                const contact = formData.contents[sid] || { phone: "", office: "" };
                // Kiválasztjuk az aktuális nyelvhez tartozó elérhetőség placeholder objektumot
                const contactPlaceholders = placeholders[formData.language]?.[8] || { phone: "Telefonszám", office: "Iroda" };

                

                return (
                    <div className="grid grid-cols-2 gap-4">
                        <input
                            type="tel"
                            value={contact.phone} // Ne felejtsd el a value-t is bekötni!
                            placeholder={contactPlaceholders.phone} 
                            className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
                            onChange={(e) => handleContentChange(sid, { ...contact, phone: e.target.value })}
                        />
                        <input 
                            type="text"
                            value={contact.office} // Ne felejtsd el a value-t is bekötni!
                            placeholder={contactPlaceholders.office} 
                            className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
                            onChange={(e) => handleContentChange(sid, { ...contact, office: e.target.value })}
                        />
                    </div>
                );

            case 4: // Publikációk - MTMT Link
                return (
                    <div className="flex items-center space-x-2 border-b border-blue-400 pb-1">
                        <span className="text-blue-600 font-bold">MTMT:</span>
                        <input 
                            type="url" 
                            value={formData.contents[sid] || ""}
                            placeholder="https://m2.mtmt.hu/..." 
                            className="w-full outline-none"
                            onChange={(e) => handleContentChange(sid, e.target.value)}
                        />
                    </div>
                );

            default: // Felsorolás típus (Textarea)
                return (
                    <div key={sid} className="mb-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            
                        <div className="space-y-3">
                            {items.map((item, index) => (
                                <div key={index} className="flex gap-2 items-start">
                                    <textarea
                                        className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition resize-none"
                                        rows="2" // Kisebb magasság, ahogy kérted
                                        placeholder={`${placeholders[formData.language]?.[sid] || "Elem"} ${index + 1}.`}
                                        value={item}
                                        onChange={(e) => handleListChange(sid, index, e.target.value)}
                                    />
                                    {items.length > 1 && (
                                        <button 
                                            onClick={() => removeListItem(sid, index)}
                                            className="text-red-400 hover:text-red-600 p-2"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => addListItem(sid)}
                            className="bg-blue-600 text-white px-10 mt-4 py-2 px-4 rounded-xl font-bold hover:bg-blue-700 transition disabled:bg-gray-400 shadow-lg"
                        >
                            <span className="flex items-center justify-center">+</span>
                            
                        </button>
                    </div>
                );
        }
    };


    const saveButton = async (shouldNavigate = true) => {
        setLoading(true);

        const token = sessionStorage.getItem("token");
        //Profilkép
        if (imageFile){
            const imageFormData = new FormData();
            imageFormData.append('image', imageFile);

            try {
                const imgResponse = await fetch('http://127.0.0.1:8000/api/teacher/profile-image', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                        // A Content-Type-ot NE állítsd be FormData esetén, a böngésző automatikusan intézi!
                    },
                    body: imageFormData
                });

                if (!imgResponse.ok) {
                    const imgErrorData = await imgResponse.json();
                    console.error("Szerver hiba a képpel:", imgErrorData);
                    throw new Error("Kép feltöltési hiba");
                    setLoading(false);
                    return null;
                }
            } catch (imageErr) {
                console.error("Hiba a kép feltöltése során:", imageErr);
                alert("A képet nem sikerült feltölteni!");
                setLoading(false);
                return null;
            }
        }

        const processedContents = { ...formData.contents };

        Object.keys(processedContents).forEach(key => {
            const val = formData.contents[key];
            
           if( typeof val === 'object' && val !== null){
                processedContents[key] = JSON.stringify(val);
           } else{
            //processedContents[key] = typeof val === 'object' ? JSON.stringify(val) : val;
            processedContents[key] = val;
           }
        });

        const payload = {
            language: formData.language,
            long_form: formData.long_form ? 1 : 0,
            template_id: 1, 
            contents: processedContents,
            
        };

        
        

        try {
            const response = await fetch("http://127.0.0.1:8000/api/teacher/cv/store", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (data.success && data.cv_id) {
                if(shouldNavigate){
                   navigate("/");
                }
                return data.cv_id;
                
            } else {
                alert("Hiba történt a mentés során.");
                return null;
            }
        } catch (err) {
            console.error("Hálózati hiba:", err);
            return null;
        } finally {
            if(shouldNavigate){
                setLoading(false);
            }
            
        }
    };

    const placeholders = {
        hu: {
            8: { phone: "Telefonszám (pl. +36 30...)", office: "Iroda helyszíne (pl. A/123)" },
            2: "Példa: Széchenyi István Egyetem, Gazdálkodási szak...",
            3: "Példa: Szoftverfejlesztő, ABC Kft. (2018-2022)",
            6: "Példa: Angol középfok, Német alapfok",
            4: "Példa: https://mtmt.hu/szerzo/100...",
            7: "Példa: Robot programozás", 
            5: "Példa: Mesterséges inteligencia",
            9: "Példa: Jogosítvány, Haladó MS Excel tudás"
        },
        en: {
            8: { phone: "Phone number (e.g. +36 30...)", office: "Office location (e.g. A/123)" },
            2: "Example: Széchenyi István University, Business Management...",
            3: "Example: Software Developer, ABC Ltd. (2018-2022)",
            6: "Example: English C1, German A2",
            4: "Example: https://mtmt.hu/author/100...",
            7: "Example: Robot programming",
            5: "Example: Artificial Intelligence",
            9: "Example: Driving license, Advanced MS Excel"
        }
    };

    const finalizeButton = async () => {
        const isConfirmed = window.confirm("Biztos véglegesíted? Véglegesítés után már nem lehet módosítani.");
        if(!isConfirmed){
            return;
        }

        setLoading(true);
        const token = sessionStorage.getItem("token");
        try{
            const newCvId = await saveButton(false);

            if(newCvId){
                
                const response = await fetch(`http://127.0.0.1:8000/api/teacher/cv/finalize/${newCvId}`, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Accept": "application/json"
                    }
                });

                if(response.ok){
                    alert("Sikeres véglegesítés!");
                    id ? navigate(`/teacher/dashboard/${id}`) : navigate("/");
                }
            }
        } catch(err){
            console.log(err);
        } finally{
            setLoading(false);
        }

    };

    

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-gray-800">Új önéletrajz</h1>
            </header>

            
            <div className="space-y-6">
                
                <div className="bg-white shadow-md rounded-xl p-6 border border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-semibold mb-2">{formData.language === 'en' ? "Language" : "Nyelv"}</label>
                        <select 
                            className="w-full border rounded-lg p-2"
                            value={formData.language}
                            onChange={(e) => setFormData({...formData, language: e.target.value})}
                        >
                            <option value="hu">{formData.language === 'en' ? "Hungarian" : "Magyar"}</option>
                            <option value="en">{formData.language === 'en' ? "English" : "Angol"}</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">{formData.language === 'en' ? "Lenght" : "Hossz"}</label>
                        <select 
                            className="w-full border rounded-lg p-3 bg-gray-50"
                            value={formData.long_form}
                            onChange={(e) => setFormData({...formData, long_form: parseInt(e.target.value)})}>
                            <option value="0">{formData.language === 'en' ? "Short" : "Rövid"}</option>
                            <option value="1">{formData.language === 'en' ? "Long" : "Hosszú"}</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-8">
                    {sections.map(section => (
                        <div key={section.id} className="animate-fadeIn">
                            <label className="block text-lg font-bold text-blue-900 mb-2">
                                {section.section_name}
                            </label>
                            {renderInput(section)}
                        </div>
                    ))}
                </div>

                
                <div className="flex flex-col md:flex-row justify-between items-center mt-12 py-6 border-t border-gray-200 gap-4">
                    <button onClick={() => navigate("/")} className="bg-gray-200 px-4 py-2 rounded-lg">Mégse</button>
                    
                    <button onClick={saveButton} disabled={loading} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 active:transform active:scale-95 disabled:bg-gray-400 transition-all">
                        {loading ? "Mentés..." : "Mentés"}
                    </button>
                    <button onClick={finalizeButton} disabled={loading || formData.status === 'finalized'} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700 disabled:bg-gray-400 transition-all">
                        Véglegesítés
                    </button>    
                    
                
                </div>
            </div>
        </div>
    );

};

export default NewCV;