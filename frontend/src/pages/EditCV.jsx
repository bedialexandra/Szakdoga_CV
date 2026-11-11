import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const EditCV = () => {
    const { id } = useParams(); // CV azonosító az URL-ből
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saveLoading, setSaveLoading] = useState(false);
    const [sections, setSections] = useState([]);
    const [userData, setUserData] = useState({ name: "", neptun: "" });
    const [formData, setFormData] = useState({
        language: "hu",
        long_form: 0,
        contents: {}
    });
    const [currentUser, setCurrentUser] = useState(null); // Bejelentkezett user (szerepkörhöz)
    const [cvMeta, setCvMeta] = useState(null); // CV tulajdonos adatai (teacher_id, nevek)

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // Képválasztás kezelése (előnézettel)
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // Placeholders fordításhoz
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

    const refreshSections = async (newLang, newLongForm) => {
        const token = sessionStorage.getItem("token");
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/teacher/cv/sections?lang=${newLang}&long_form=${newLongForm}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            setSections(data);

            // Megnézzük, van-e olyan új szekció, ami még nincs a contents-ben
            setFormData(prev => {
                const updatedContents = { ...prev.contents };
                data.forEach(s => {
                    if (!updatedContents[s.id]) {
                        // Alapértelmezett értékek az új szekcióknak
                        if (s.id == 8) updatedContents[s.id] = { phone: "", office: "" };
                        else if (s.id == 4) updatedContents[s.id] = "";
                        else updatedContents[s.id] = [""];
                    }
                });
                return { ...prev, contents: updatedContents };
            });
        } catch (err) {
            console.error("Hiba a szekciók frissítésekor:", err);
        }
    };

    const handleSettingsChange = (field, value) => {
        const newSettings = { ...formData, [field]: value };
        setFormData(newSettings);
        // Frissítjük a szekciókat az új beállítások alapján
        refreshSections(newSettings.language, newSettings.long_form);
    };

    const currentLabels = {
        image: formData.language === 'en' ? "Profile Picture" : "Profilkép"
    };

    useEffect(() => {
        const fetchAllData = async () => {
            const token = sessionStorage.getItem("token");
            try {
                // 1. Felhasználói adatok (Neptun a useren belül)
                const userRes = await fetch("http://127.0.0.1:8000/api/user", {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const userDataApi = await userRes.json();
                setCurrentUser(userDataApi.user)
                const neptun = userDataApi.user?.neptun || "Nincs megadva";
                setUserData({ name: userDataApi.user?.name, neptun });

               

                // 2. CV adatok betöltése
                const cvRes = await fetch(`http://127.0.0.1:8000/api/teacher/cv/show/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });

                if (!cvRes.ok) {
                    const errorLog = await cvRes.text(); // Ha 500-as hiba van, itt a HTML
                    console.error("Szerver hiba:", errorLog);
                    throw new Error("Nem sikerült betölteni a CV-t.");
                }

                

                const cvData = await cvRes.json();

                setCvMeta(cvData);

                //Profilkép beállítása
                const imagePath = cvData.teacher?.profile_image_path || 
                    cvData.user?.teacher?.profile_image_path ||
                    userDataApi.user?.teacher?.profile_image_path ||
                    userDataApi.teacher?.profile_image_path;

                if(imagePath){
                    const imageUrl = imagePath.startsWith('http') ? imagePath : `http://127.0.0.1:8000/storage/${imagePath.replace(/^\//, '')}`;
                    setImagePreview(imageUrl);
                }

                // 3. Szekciók lekérése a CV nyelve alapján
                const sectionsRes = await fetch(`http://127.0.0.1:8000/api/teacher/cv/sections?lang=${cvData.language}&long_form=${cvData.long_form}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const sectionsData = await sectionsRes.json();
                setSections(sectionsData);

                // 4. Tartalom feldolgozása (JSON parse a listákhoz)
                const processedContents = {};
                sectionsData.forEach(section => {
                    const sid = parseInt(section.id);
                    let rawVal = cvData.contents ? cvData.contents[sid] : null;

                    if (sid === 1) {
                        processedContents[sid] = { 
                            name: cvData.teacher_name, 
                            neptun: cvData.teacher_neptun  || userDataApi.user?.neptun
                        };
                    } else if (sid === 8) {
                        try {
                            processedContents[sid] = (typeof rawVal === 'string' && rawVal.startsWith('{')) ? JSON.parse(rawVal) : (rawVal || { phone: "", office: "" });
                        } catch { processedContents[sid] = { phone: "", office: "" }; }
                    } else if (sid === 4) {
                        processedContents[sid] = rawVal || "";
                    } else {
                        // Listák kezelése
                        try {
                            if(typeof rawVal === 'string' && (rawVal.startsWith('[') || rawVal.startsWith('"'))){
                                 // Megpróbáljuk parsolni, ha JSON string
                                const parsed = JSON.parse(rawVal);
                                processedContents[sid] = Array.isArray(parsed) ? parsed : [parsed];
                            } else{
                                // Ha nem JSON string, de van értéke, tegyük tömbbe
                                processedContents[sid] = rawVal ? [rawVal] : [""];
                            }
                           
                            
                        } catch {
                            processedContents[sid] = [""];
                        }
                    }
                });

                setFormData({
                    language: cvData.language,
                    long_form: cvData.long_form,
                    contents: processedContents
                });

            } catch (err) {
                console.error("Betöltési hiba:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
    }, [id]);

    // Segédfüggvények (Ugyanazok, mint a NewCV-nél)
    const handleContentChange = (sid, value) => {
        setFormData(prev => ({ ...prev, contents: { ...prev.contents, [sid]: value } }));
    };

    const handleListChange = (sid, index, value) => {
        const currentItems = [...(formData.contents[sid] || [""])];
        currentItems[index] = value;
        handleContentChange(sid, currentItems);
    };

    const addListItem = (sid) => {
        const currentItems = formData.contents[sid] || [""];
        handleContentChange(sid, [...currentItems, ""]);
    };

    const removeListItem = (sid, index) => {
        const currentItems = (formData.contents[sid] || [""]).filter((_, i) => i !== index);
        handleContentChange(sid, currentItems.length > 0 ? currentItems : [""]);
    };

    const uploadProfileImage = async (token) => {
        if (!imageFile) return true;
        const imageFormData = new FormData();
        imageFormData.append('image', imageFile);

        try {
            const imgResponse = await fetch('http://127.0.0.1:8000/api/teacher/profile-image', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                },
                body: imageFormData
            });
            return imgResponse.ok;
        } catch (err) {
            console.error("Kép feltöltési hiba:", err);
            return false;
        }
    };

    const updateButton = async () => {
        setSaveLoading(true);
        const token = sessionStorage.getItem("token");

        const imageSuccess = await uploadProfileImage(token);
        if (!imageSuccess) {
            alert("A profilkép feltöltése nem sikerült!");
            setSaveLoading(false);
            return false;
        }

        const processedContents = { ...formData.contents };
        Object.keys(processedContents).forEach(key => {
            const val = formData.contents[key];
            if (Array.isArray(val)) {
                processedContents[key] = JSON.stringify(val);
            } else {
                processedContents[key] = typeof val === 'object' ? JSON.stringify(val) : val;
            }
        });

        try {
            const response = await fetch(`http://127.0.0.1:8000/api/teacher/cv/update/${id}`, {
                method: "PUT", // Vagy POST, ha a Laravel route úgy van beállítva
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    language: formData.language,
                    long_form: formData.long_form,
                    contents: formData.contents
                })
            });

            if (response.ok) {
                //alert("Sikeres mentés!");

                // Ellenőrizzük, ki mentett
                if (currentUser?.role === 'admin') {
                    // Ha admin, akkor vissza az oktató listájához
                    // Feltételezve, hogy tárolod valahol az oktató ID-ját (pl. a CV adatból)
                    navigate(`/teacher/dashboard/${cvMeta.teacher_id}`);
                    //navigate(`/teacher/dashboard/${teacher.id}`)
                } else {
                    // Ha oktató, akkor a saját főoldalára
                    navigate('/');
                }
                //navigate("/");
            } else {
                const err = await response.json();
                alert("Hiba a mentés során!");
            }
        } catch (err) {
            console.error("Hálózati hiba:", err);
        } finally {
            setSaveLoading(false);
        }
    };

    const renderInput = (section) => {
        const sid = parseInt(section.id);
        const isEn = formData.language === 'en';

        switch (sid) {
            case 1:
                const ownerData = formData.contents[sid] || { name: "", neptun: "" };
                return (
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 shadow-sm space-y-4">
                        <div className="grid grid-cols-2 gap-4 bg-blue-50 p-4 rounded-xl border border-blue-100 shadow-sm">
                            <div>
                                <span className="text-xs text-blue-500 uppercase font-bold tracking-wider">{isEn ? "Name" : "Név"}</span>
                                <p className="text-lg font-bold text-gray-800">{ownerData.name}</p>
                            </div>
                            <div>
                                <span className="text-xs text-blue-500 uppercase font-bold tracking-wider">{isEn ? "Neptun" : "Neptun-kód"}</span>
                                <p className="text-lg font-bold text-gray-800">{ownerData.neptun}</p>
                            </div>
                        </div>

                        {/* Profilkép szerkesztő blokk */}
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
            case 8:
                const contact = formData.contents[sid] || { phone: "", office: "" };
                const p = placeholders[formData.language][8];
                return (
                    <div className="grid grid-cols-2 gap-4">
                        <input type="text" value={contact.phone} placeholder={p.phone} className="border p-2 rounded" onChange={(e) => handleContentChange(sid, { ...contact, phone: e.target.value })} />
                        <input type="text" value={contact.office} placeholder={p.office} className="border p-2 rounded" onChange={(e) => handleContentChange(sid, { ...contact, office: e.target.value })} />
                    </div>
                );
            case 4:
                return (
                    <div className="flex items-center space-x-2 border-b border-blue-400 pb-1">
                        <span className="text-blue-600 font-bold">MTMT:</span>
                        <input type="url" value={formData.contents[sid] || ""} className="w-full outline-none" onChange={(e) => handleContentChange(sid, e.target.value)} placeholder={formData.language === 'en' ? "Example: https://mtmt.hu/..." : "Példa: https://mtmt.hu/..."}/>
                    </div>
                );
            default:
                //const items = formData.contents[sid] || [""];
                const items = Array.isArray(formData.contents[sid]) 
                    ? formData.contents[sid] 
                    : (formData.contents[sid] ? [formData.contents[sid]] : [""]);
                return (
                    <div className="space-y-3">
                        {items.map((item, index) => (
                            <div key={index} className="flex gap-2">
                                <textarea
                                    className="w-full p-2 border rounded-lg resize-none"
                                    rows="2"
                                    value={item}
                                    placeholder={`${placeholders[formData.language][sid] || "Elem"} ${index + 1}`}
                                    onChange={(e) => handleListChange(sid, index, e.target.value)}
                                />
                                {items.length > 1 && (
                                    <button onClick={() => removeListItem(sid, index)} className="text-red-400">✕</button>
                                )}
                            </div>
                        ))}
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

    const saveButton = async () => {
        setLoading(true);

        const token = sessionStorage.getItem("token");

        const imageSuccess = await uploadProfileImage(token);
        if (!imageSuccess) {
            alert("A profilkép feltöltése nem sikerült!");
            setSaveLoading(false);
            return;
        }

        const processedContents = { ...formData.contents };
        

        Object.keys(processedContents).forEach(key => {
            const val = formData.contents[key];
            
           if(Array.isArray(val)){
                processedContents[key] = JSON.stringify(val);
           } else{
            processedContents[key] = typeof val === 'object' ? JSON.stringify(val) : val;
           }
        });

        const payload = {
            language: formData.language,
            long_form: formData.long_form ? 1 : 0,
            template_id: 1, 
            contents: processedContents
        };

        

        try {
            const response = await fetch("http://127.0.0.1:8000/api/teacher/cv/store", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                },
                body: JSON.stringify(/*formData*/payload)
            });

            const data = await response.json();
            if (data.success) {
                //alert("Sikeres mentés!");

                // Ellenőrizzük, ki mentett
                if (currentUser?.role === 'admin') {
                    // Ha admin, akkor vissza az oktató listájához
                    // Feltételezve, hogy tárolod valahol az oktató ID-ját (pl. a CV adatból)
                    navigate(`/teacher/dashboard/${cvMeta.teacher_id}`);
                    //navigate(`/teacher/dashboard/${teacher.id}`)
                } else {
                    // Ha oktató, akkor a saját főoldalára
                    navigate('/');
                }
                //navigate("/");
            } else {
                alert("Hiba történt a mentés során.");
            }
        } catch (err) {
            console.error("Hálózati hiba:", err);
        } finally {
            setLoading(false);
        }
    };

    const finalizeButton = async () => {
        const isConfirmed = window.confirm("Biztos véglegesíted? Véglegesítés után már nem lehet módosítani.");
        if(!isConfirmed){
            return;
        }

        setSaveLoading(true);
        const token = sessionStorage.getItem("token");

        try{
            //Elmenti a módosítást
            await updateButton();

            const response = await fetch(`http://127.0.0.1:8000/api/teacher/cv/finalize/${id}`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                }
            });

            if(response.ok){
                alert("Sikeres véglegesítés!");
                navigate("/");
            }
        } catch(err){
            console.log(err);
        } finally{
            setSaveLoading(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Betöltés...</div>;

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-8 border-b pb-4">
                <h1 className="text-2xl font-bold text-gray-800">
                    {formData.language === 'en' ? "Edit CV" : "Önéletrajz szerkesztése"}
                </h1>
                
            </header>

            <div className="bg-white shadow-md rounded-xl p-6 border border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-semibold mb-2">{formData.language === 'en' ? "Language" : "Nyelv"}</label>
                        <select 
                            className="w-full border rounded-lg p-2"
                            value={formData.language}
                            onChange={(e) => handleSettingsChange('language', e.target.value)}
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
                            onChange={(e) => handleSettingsChange('long_form', parseInt(e.target.value))}>
                            <option value="0">{formData.language === 'en' ? "Short" : "Rövid"}</option>
                            <option value="1">{formData.language === 'en' ? "Long" : "Hosszú"}</option>
                        </select>
                    </div>
                </div>

            <div className="space-y-8">
                {sections.map(section => (
                    <div key={section.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <label className="block text-lg font-bold text-blue-900 mb-4 border-b pb-2">
                            {section.section_name}
                        </label>
                        {renderInput(section)}
                    </div>
                ))}
            </div>
            <div className="flex flex-col md:flex-row justify-between items-center mt-12 py-6 border-t border-gray-200 gap-4">
                <button onClick={() => navigate("/")} className="bg-gray-200 px-4 py-2 rounded-lg">Mégse</button>
                <div className="flex flex-col md:flex-row gap-4 md:w-auto">
                    <button onClick={saveButton} disabled={saveLoading} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 active:transform active:scale-95 disabled:bg-gray-400 transition-all">
                        {saveLoading ? "Mentés..." : "Mentés újként"}
                    </button>
                    <button onClick={updateButton} disabled={saveLoading} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 active:transform active:scale-95 disabled:bg-gray-400 transition-all">
                        {saveLoading ? "Mentés..." : "Mentés"}
                    </button>
                    <button onClick={finalizeButton} disabled={saveLoading || formData.status === 'finalized'} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700 disabled:bg-gray-400 transition-all">
                        Véglegesítés
                    </button>
                </div>
                
            </div>
        </div>
    );
};

export default EditCV;