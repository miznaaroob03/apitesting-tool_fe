// deployment trigger
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AceEditor from "react-ace";

// Firebase and Utils
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { saveHistoryItem, getUserHistory } from "./utils/history";
import { loadUserCollections } from "./utils/collections";

// Editor Modes
import "ace-builds/src-noconflict/mode-json";
import "ace-builds/src-noconflict/theme-chrome";

export default function App() {
  // FIXED: Moved these inside the function
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedCollection, setSelectedCollection] = useState("");

  const [url, setUrl] = useState("");
  const [method, setMethod] = useState("GET");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [body, setBody] = useState("");
  const [user, setUser] = useState(null);
  const [collections, setCollections] = useState([]);
  const [history, setHistory] = useState([]); 
  const [responseTime, setResponseTime] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        loadData(currentUser.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  const loadData = async (uid) => {
    const cols = await loadUserCollections(uid);
    setCollections(cols || []);
    const hist = await getUserHistory(uid);
    setHistory(hist.items || []);
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this request from history?")) {
      setHistory(history.filter(item => item.id !== id));
    }
  };

  const handleEdit = (item) => {
    setUrl(item.url);
    setMethod(item.method);
    setBody(item.body || "");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sendRequest = async () => {
    if (!url) return alert("Please enter a URL");
    setLoading(true);
    const start = performance.now();
    try {
      const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
      const res = await fetch(`${API_BASE}/proxy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, method, body: body ? JSON.parse(body) : null })
      });
      const result = await res.json();
// This looks inside the proxy response and grabs only the API result
setResponse(result.data || result); 
setResponseTime(Math.round(performance.now() - start));
      setResponseTime(Math.round(performance.now() - start));
      
      const newItem = { 
        id: Date.now(), 
        url, 
        method, 
        body, 
        timestamp: new Date().toLocaleTimeString() 
      };

      setHistory(prev => [newItem, ...prev]);

      if (user) {
        await saveHistoryItem(user.uid, newItem);
      }
    } catch (err) {
      setResponse("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* HEADER */}
      <nav className="h-16 px-6 border-b bg-white flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-indigo-200 shadow-lg">
            <span className="text-white font-black text-xs">API</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-800">
            Tester<span className="text-indigo-600">Dash</span>
          </h1>
        </div>
        
        <div className="flex gap-4 items-center">
  {user ? (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-slate-500">Welcome, {user.email?.split('@')[0]}</span>
      <button 
        onClick={() => signOut(auth)} 
        className="bg-white text-rose-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-rose-50 transition-all border border-rose-100 shadow-sm"
      >
        Logout
      </button>
    </div>
  ) : (
    /* FIXED LOGIN BUTTON: Forced visible colors */
    <button 
      onClick={() => navigate("/login")} 
      style={{ 
        backgroundColor: '#4f46e5', 
        color: '#ffffff', 
        padding: '8px 24px', 
        borderRadius: '8px', 
        fontWeight: 'bold', 
        display: 'block', 
        border: 'none',
        cursor: 'pointer'
      }}
    >
      Login
    </button>
  )}
</div>
      </nav>

      <div className="flex h-[calc(100vh-64px)]">
        {/* SIDEBAR */}
        <aside className="w-72 border-r bg-white p-6 overflow-y-auto">
  <div className="flex items-center justify-between mb-6">
    <h2 className="font-bold text-slate-400 uppercase text-xs tracking-widest">Collections</h2>
  </div>
  <ul className="space-y-3">
    {/* This part maps your saved items to the sidebar */}
    {collections.map(c => (
      <li 
    key={c.id} 
    onClick={() => {
      // This will set your URL bar to the saved request path
      setUrl(c.url || "https://jsonplaceholder.typicode.com/posts/1");
      alert(`Loading ${c.name}...`);
    }}
    className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-600 text-sm font-medium hover:bg-indigo-50 hover:text-indigo-600 transition-all cursor-pointer flex items-center gap-2"
  >
    <span className="text-lg">📁</span> {c.name}
  </li>
))}
    {collections.length === 0 && (
      <p className="text-xs text-slate-400 italic">No collections yet.</p>
    )}
  </ul>
</aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 p-8 overflow-y-auto">
          {/* URL BAR SECTION */}
          <div className="flex gap-2 mb-4 p-2 bg-white rounded-lg shadow-sm border border-gray-200">
            <select 
              value={method} 
              onChange={(e) => setMethod(e.target.value)} 
              className="border-none p-2 rounded text-blue-600 font-bold bg-gray-50"
            >
              <option>GET</option>
              <option>POST</option>
              <option>PUT</option>
              <option>DELETE</option>
            </select>
            
            <input 
              className="flex-1 p-2 border rounded text-black outline-none focus:ring-2 focus:ring-blue-500" 
              value={url} 
              onChange={(e) => setUrl(e.target.value)} 
              placeholder="https://api.example.com" 
            />

            <button 
              onClick={sendRequest} 
              disabled={loading}
              style={{ backgroundColor: '#16a34a', color: 'white', padding: '0 25px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', border: 'none' }}
            >
              {loading ? "..." : "SEND"}
            </button>

            <button 
              onClick={() => setShowSaveModal(true)} 
              style={{ backgroundColor: 'white', color: '#1e293b', padding: '0 24px', borderRadius: '8px', fontWeight: 'bold', border: '1px solid #cbd5e1', cursor: 'pointer' }}
            >
              SAVE
            </button>
          </div>

          {/* EDITOR SECTION */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm mb-8 bg-white">
            <div className="bg-slate-50 px-4 py-2 border-b text-xs font-bold text-slate-500">JSON REQUEST BODY</div>
            <AceEditor 
              mode="json" 
              theme="chrome" 
              value={body} 
              onChange={setBody} 
              width="100%" 
              height="180px" 
              setOptions={{ useWorker: false, fontSize: 14 }} 
            />
          </div>

     {/* PRO RESPONSE SECTION */}
<div className="mt-6 rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm">
  <div className="bg-slate-50 px-4 py-2 border-b flex justify-between items-center">
    <div className="flex gap-4">
      <button className="text-xs font-bold text-indigo-600 border-b-2 border-indigo-600 pb-1">Body</button>
      <button className="text-xs font-bold text-slate-400 hover:text-slate-600 pb-1">Headers</button>
    </div>
    {responseTime && <span className="text-[10px] font-mono text-slate-400">{responseTime}ms</span>}
  </div>
  
  <div className="p-4 bg-[#1e293b] min-h-[150px]">
    <pre className="text-emerald-400 text-xs font-mono overflow-auto leading-relaxed" style={{ whiteSpace: 'pre-wrap' }}>
  {response ? JSON.stringify(response, null, 2) : "// No response yet."}
</pre>
  </div>
</div>

          {/* HISTORY TABLE */}
          <div className="mt-12">
            <div className="flex items-center gap-3 mb-6">
               <h3 className="text-lg font-black text-slate-800">Recent History</h3>
               <span className="bg-indigo-100 text-indigo-600 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">CRUD Logs</span>
            </div>
            
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-widest font-bold">
                    <th className="p-4">Method</th>
                    <th className="p-4">Endpoint URL</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black ${
                          item.method === 'GET' ? 'bg-blue-100 text-blue-600' : 
                          item.method === 'POST' ? 'bg-emerald-100 text-emerald-600' : 
                          'bg-amber-100 text-amber-600'
                        }`}>
                          {item.method}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="text-sm font-medium text-slate-600 truncate max-w-md">{item.url}</p>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(item)} className="p-2 hover:bg-amber-50 text-amber-600 rounded-lg transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L17 9.375l-3-3L16.5 3.5z" /></svg>
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* SAVE MODAL */}
      {showSaveModal && (
  <div style={{ 
    position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', 
    backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', 
    justifyContent: 'center', zIndex: 100 
  }}>
    <div style={{ 
      backgroundColor: '#1e293b', borderRadius: '24px', width: '400px', 
      color: 'white', border: '1px solid #334155', overflow: 'hidden',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)' 
    }}>
      {/* HEADER SECTION */}
      <div style={{ padding: '24px', borderBottom: '1px solid #334155', backgroundColor: '#1e293b' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '800', margin: 0 }}>Save Request</h3>
        <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Name this request to find it later</p>
      </div>

      {/* SINGLE INPUT CONTENT */}
      <div style={{ padding: '24px' }}>
        <div style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '16px', border: '1px solid #334155' }}>
          <label style={{ fontSize: '11px', color: '#6366f1', textTransform: 'uppercase', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
            Description
          </label>
          <input 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: '100%', background: 'none', border: 'none', color: 'white', outline: 'none', fontSize: '14px' }}
            placeholder="e.g. My First Post Test"
          />
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div style={{ padding: '20px 24px', backgroundColor: '#0f172a', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
        <button 
          onClick={() => setShowSaveModal(false)} 
          style={{ color: '#94a3b8', fontWeight: 'bold', background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px' }}
        >
          Cancel
        </button>
        <button 
           onClick={() => {
             if (!description) return alert("Please enter a description");
             const newCol = { id: Date.now(), name: description };
             setCollections(prev => [...prev, newCol]); 
             setDescription(""); 
             setShowSaveModal(false);
             alert("Saved to Sidebar!");
           }}
           style={{ backgroundColor: '#4f46e5', color: 'white', padding: '10px 24px', borderRadius: '10px', fontWeight: 'bold', border: 'none', cursor: 'pointer', fontSize: '13px' }}
        >
          Save to Sidebar
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  ); // FIXED: Properly closed the return statement
} // FIXED: Properly closed the function