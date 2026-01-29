
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, 
  Trash2, 
  Search, 
  Download, 
  AlertCircle, 
  RefreshCcw, 
  CheckCircle2, 
  FileText,
  UserCheck,
  LayoutGrid,
  Filter,
  UserMinus,
  ChevronLeft,
  ChevronRight,
  ChevronLast,
  ChevronFirst,
  Loader2,
  XCircle,
  PhoneOff,
  UserX
} from 'lucide-react';
import FileUploader from './components/FileUploader';
import StatsCard from './components/StatsCard';
import { Contact, Stats } from './types';
import { normalizePhone, generateId, flagDuplicates, isValidPhone } from './utils/formatter';

import * as XLSX from 'xlsx';
import Papa from 'papaparse';

const App: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewOnlyDuplicates, setViewOnlyDuplicates] = useState(false);
  const [viewOnlyInvalid, setViewOnlyInvalid] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(100);
  
  const addFilesInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, viewOnlyDuplicates, viewOnlyInvalid]);

  const getPhoneValue = (row: any): string => {
    const keywords = ['tel', 'cel', 'phone', 'fone', 'whats', 'mobile', 'numero', 'whatsapp', 'contato'];
    const keys = Object.keys(row);
    const foundKey = keys.find(key => keywords.some(kw => key.toLowerCase().includes(kw)));
    if (foundKey) return String(row[foundKey]);

    for (const val of Object.values(row)) {
      const sVal = String(val);
      if (sVal.replace(/\D/g, '').length >= 8) return sVal;
    }
    return String(Object.values(row)[1] || '');
  };

  const getNameValue = (row: any): string => {
    const keywords = ['nome', 'name', 'contato', 'cliente', 'user', 'usuario', 'first'];
    const keys = Object.keys(row);
    const foundKey = keys.find(key => keywords.some(kw => key.toLowerCase().includes(kw)));
    if (foundKey) return String(row[foundKey]);
    return String(Object.values(row)[0] || 'Sem Nome');
  };

  const processFiles = async (files: FileList) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);
    const newContacts: Contact[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileName = file.name;
        const extension = fileName.split('.').pop()?.toLowerCase();

        if (extension === 'csv') {
          await new Promise<void>((resolve, reject) => {
            Papa.parse(file, {
              header: true,
              skipEmptyLines: true,
              error: reject,
              complete: (results: any) => {
                results.data.forEach((row: any) => {
                  const phone = getPhoneValue(row);
                  newContacts.push({
                    id: generateId(),
                    name: getNameValue(row).trim(),
                    phone: phone.trim(),
                    normalizedPhone: normalizePhone(phone),
                    email: row.email || row.Email || '',
                    otherData: JSON.stringify(row),
                    originalFile: fileName,
                    isDuplicate: false,
                  });
                });
                resolve();
              }
            });
          });
        } else if (extension === 'xlsx' || extension === 'xls') {
          const buffer = await file.arrayBuffer();
          const workbook = XLSX.read(buffer, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet);
          
          jsonData.forEach((row: any) => {
            const phone = getPhoneValue(row);
            newContacts.push({
              id: generateId(),
              name: getNameValue(row).trim(),
              phone: phone.trim(),
              normalizedPhone: normalizePhone(phone),
              email: '', 
              otherData: JSON.stringify(row),
              originalFile: fileName,
              isDuplicate: false,
            });
          });
        } else if (extension === 'txt') {
          const text = await file.text();
          text.split(/\r?\n/).forEach(line => {
            if (line.trim()) {
              const parts = line.split(/[;:,|\t]/);
              const name = parts.length > 1 ? parts[0].trim() : 'Sem Nome';
              const phone = parts.length > 1 ? parts[1].trim() : parts[0].trim();
              newContacts.push({
                id: generateId(),
                name,
                phone,
                normalizedPhone: normalizePhone(phone),
                otherData: line,
                originalFile: fileName,
                isDuplicate: false,
              });
            }
          });
        }
      }

      if (newContacts.length > 0) {
        setContacts(prev => flagDuplicates([...prev, ...newContacts]));
      }
    } catch (err) {
      console.error("Erro no processamento:", err);
      alert("Houve um erro ao processar seus arquivos.");
    } finally {
      setIsProcessing(false);
    }
  };

  const removeContact = (id: string) => {
    setContacts(prev => flagDuplicates(prev.filter(c => c.id !== id)));
  };

  const handleAutoRemoveDuplicates = () => {
    const dups = contacts.filter(c => c.isDuplicate);
    if (dups.length === 0) {
      alert('Não há contatos repetidos para remover.');
      return;
    }

    if (confirm(`Isso irá remover as ${dups.length} cópias repetidas e manter apenas uma versão de cada número. Continuar?`)) {
      const seen = new Set<string>();
      const uniqueList: Contact[] = [];
      
      for (const c of contacts) {
        const p = c.normalizedPhone;
        // Se não tem telefone, mantemos (será tratado pelo outro botão).
        // Se tem telefone e ainda não vimos, mantemos.
        if (!p || !seen.has(p)) {
          if (p) seen.add(p);
          uniqueList.push({ ...c, isDuplicate: false });
        }
      }
      setContacts(uniqueList);
    }
  };

  const handleRemoveNoPhone = () => {
    const withoutPhone = contacts.filter(c => !isValidPhone(c.phone));
    if (withoutPhone.length === 0) {
      alert('Não há contatos sem número de telefone na lista.');
      return;
    }

    if (confirm(`Remover os ${withoutPhone.length} contatos que estão sem número de telefone?`)) {
      setContacts(prev => flagDuplicates(prev.filter(c => isValidPhone(c.phone))));
    }
  };

  const clearAll = () => {
    if (confirm('Deseja realmente apagar toda a lista carregada?')) {
      setContacts([]);
    }
  };

  const allFilteredContacts = useMemo(() => {
    return contacts.filter(c => {
      const search = searchTerm.toLowerCase();
      const matchesSearch = c.name.toLowerCase().includes(search) || c.phone.includes(searchTerm);
      const matchesDup = viewOnlyDuplicates ? c.isDuplicate : true;
      const matchesInvalid = viewOnlyInvalid ? !isValidPhone(c.phone) : true;
      return matchesSearch && matchesDup && matchesInvalid;
    });
  }, [contacts, searchTerm, viewOnlyDuplicates, viewOnlyInvalid]);

  const stats = useMemo(() => {
    const total = contacts.length;
    const dups = contacts.filter(c => c.isDuplicate).length;
    const inv = contacts.filter(c => !isValidPhone(c.phone)).length;
    return {
      total,
      duplicates: dups,
      invalid: inv,
      uniques: total - dups - inv
    };
  }, [contacts]);

  const paginatedContacts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return allFilteredContacts.slice(start, start + itemsPerPage);
  }, [allFilteredContacts, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(allFilteredContacts.length / itemsPerPage) || 1;

  const downloadCleanList = () => {
    if (contacts.length === 0) return;
    const data = contacts.map(({ name, phone, email, originalFile }) => ({
      Nome: name, Telefone: phone, Email: email || '', Arquivo: originalFile
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Contatos");
    XLSX.writeFile(wb, `lista_de_contatos_limpa.xlsx`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {isProcessing && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center">
          <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl flex flex-col items-center gap-6 border border-slate-100">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
              <RefreshCcw className="absolute inset-0 m-auto text-blue-600 animate-pulse" size={24} />
            </div>
            <div className="text-center">
              <p className="font-black text-2xl text-slate-800">Limpando seus dados...</p>
              <p className="text-slate-400 mt-1 font-medium">Isso pode levar alguns segundos dependendo do tamanho.</p>
            </div>
          </div>
        </div>
      )}

      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight flex items-center gap-4">
            <div className="bg-blue-600 p-2 rounded-2xl shadow-lg shadow-blue-200">
              <RefreshCcw className="text-white" size={40} />
            </div> 
            Contact Cleaner
          </h1>
          <p className="text-slate-500 mt-3 text-lg font-medium">Compare arquivos e remova duplicatas ou contatos vazios instantaneamente.</p>
        </div>

        {contacts.length > 0 && (
          <div className="flex flex-wrap gap-3">
            <button onClick={handleAutoRemoveDuplicates} className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2 transition-all shadow-xl shadow-amber-100 active:scale-95">
              <UserMinus size={20} /> Duplicatas ({stats.duplicates})
            </button>
            <button onClick={handleRemoveNoPhone} className="bg-red-600 hover:bg-red-700 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2 transition-all shadow-xl shadow-red-100 active:scale-95">
              <PhoneOff size={20} /> Remover Sem Fone ({stats.invalid})
            </button>
            <button onClick={clearAll} className="bg-white border-2 border-slate-200 text-slate-400 hover:text-slate-600 px-6 py-4 rounded-2xl font-black hover:bg-slate-50 transition-all active:scale-95">
              <Trash2 size={20} /> Limpar Tudo
            </button>
            <button onClick={downloadCleanList} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-blue-200 transition-all active:scale-95">
              <Download size={20} /> Exportar Excel
            </button>
          </div>
        )}
      </header>

      <main className="space-y-10">
        {contacts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <StatsCard label="Total Carregado" value={stats.total} color="blue" icon={<Users size={24} />} />
            <StatsCard label="Contatos Únicos" value={stats.uniques} color="green" icon={<UserCheck size={24} />} />
            <StatsCard label="Repetidos" value={stats.duplicates} color="red" icon={<AlertCircle size={24} />} />
            <StatsCard label="Sem Telefone" value={stats.invalid} color="red" icon={<UserX size={24} />} />
          </div>
        )}

        {contacts.length === 0 ? (
          <div className="max-w-3xl mx-auto">
            <FileUploader onFilesProcessed={processFiles} isProcessing={isProcessing} />
          </div>
        ) : (
          <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden ring-1 ring-slate-200/50">
            <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex flex-col lg:flex-row gap-6 justify-between items-center">
              <div className="relative w-full lg:w-1/2">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
                <input
                  type="text"
                  placeholder="Pesquisar por nome ou número..."
                  className="w-full pl-14 pr-6 py-5 rounded-[1.5rem] border-2 border-slate-100 outline-none text-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-400 transition-all font-medium placeholder:text-slate-300"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-3 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
                <button
                  onClick={() => { setViewOnlyDuplicates(!viewOnlyDuplicates); setViewOnlyInvalid(false); }}
                  className={`px-6 py-4 rounded-2xl font-black border-2 transition-all whitespace-nowrap active:scale-95 ${viewOnlyDuplicates ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-200' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                >
                  {viewOnlyDuplicates ? 'Filtrado: Duplicatas' : 'Ver Duplicatas'}
                </button>
                <button
                  onClick={() => { setViewOnlyInvalid(!viewOnlyInvalid); setViewOnlyDuplicates(false); }}
                  className={`px-6 py-4 rounded-2xl font-black border-2 transition-all whitespace-nowrap active:scale-95 ${viewOnlyInvalid ? 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-200' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                >
                  {viewOnlyInvalid ? 'Filtrado: Sem Fone' : 'Ver Sem Fone'}
                </button>
                <button 
                  onClick={() => addFilesInputRef.current?.click()} 
                  className="px-6 py-4 rounded-2xl font-black bg-blue-50 text-blue-600 border-2 border-blue-100 hover:bg-blue-100 transition-all whitespace-nowrap active:scale-95"
                >
                  + Adicionar Mais
                </button>
                <input type="file" ref={addFilesInputRef} onChange={(e) => e.target.files && processFiles(e.target.files)} multiple accept=".csv,.xlsx,.xls,.txt" className="hidden" />
              </div>
            </div>

            <div className="overflow-x-auto overflow-y-auto max-h-[700px] custom-scrollbar">
              <table className="w-full border-collapse">
                <thead className="sticky top-0 bg-white/95 backdrop-blur-sm text-slate-400 text-xs font-black uppercase tracking-widest z-10 border-b">
                  <tr>
                    <th className="px-10 py-6 text-left">Status</th>
                    <th className="px-10 py-6 text-left">Nome do Contato</th>
                    <th className="px-10 py-6 text-left">Número de Telefone</th>
                    <th className="px-10 py-6 text-left">Origem</th>
                    <th className="px-10 py-6 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {paginatedContacts.length > 0 ? paginatedContacts.map(contact => {
                    const hasPhone = isValidPhone(contact.phone);
                    return (
                      <tr key={contact.id} className={`group transition-all duration-200 ${contact.isDuplicate ? 'bg-red-50/30' : !hasPhone ? 'bg-orange-50/20' : 'hover:bg-blue-50/30'}`}>
                        <td className="px-10 py-7">
                          {contact.isDuplicate ? (
                            <span className="px-4 py-1.5 bg-red-100 text-red-700 text-[11px] font-black rounded-xl uppercase ring-1 ring-red-200/50">Duplicado</span>
                          ) : !hasPhone ? (
                            <span className="px-4 py-1.5 bg-orange-100 text-orange-700 text-[11px] font-black rounded-xl uppercase ring-1 ring-orange-200/50">Vazio</span>
                          ) : (
                            <span className="px-4 py-1.5 bg-emerald-100 text-emerald-700 text-[11px] font-black rounded-xl uppercase ring-1 ring-emerald-200/50">Único</span>
                          )}
                        </td>
                        <td className="px-10 py-7">
                          <p className="font-black text-slate-800 text-xl">{contact.name}</p>
                          {contact.email && <p className="text-xs text-slate-400 font-medium mt-0.5">{contact.email}</p>}
                        </td>
                        <td className="px-10 py-7">
                          <span className={`font-mono font-black text-lg px-4 py-2 rounded-2xl ${hasPhone ? 'text-blue-600 bg-blue-50/50 border border-blue-100' : 'text-slate-300 italic bg-slate-50 border border-slate-100'}`}>
                            {hasPhone ? contact.phone : 'Número não encontrado'}
                          </span>
                        </td>
                        <td className="px-10 py-7">
                          <span className="bg-slate-100 text-slate-500 px-3 py-1.5 rounded-xl text-xs font-black border border-slate-200/50">
                            {contact.originalFile}
                          </span>
                        </td>
                        <td className="px-10 py-7 text-right">
                          <button onClick={() => removeContact(contact.id)} className="p-3 text-slate-300 hover:text-red-600 hover:bg-red-100 rounded-2xl transition-all active:scale-90">
                            <Trash2 size={24} />
                          </button>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={5} className="py-40 text-center">
                        <div className="flex flex-col items-center justify-center space-y-4 max-w-sm mx-auto">
                          <div className="bg-slate-100 p-8 rounded-[2rem]">
                            <XCircle className="text-slate-300" size={80} />
                          </div>
                          <p className="font-black text-3xl text-slate-800">Nada encontrado</p>
                          <p className="text-slate-400 font-medium">Tente buscar por outro termo ou remova os filtros ativos.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-8 bg-slate-50/80 flex flex-col md:flex-row justify-between items-center border-t border-slate-100 gap-6">
              <div className="flex flex-col">
                <span className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Status da Visualização</span>
                <span className="text-lg font-bold text-slate-600">
                  Mostrando <span className="text-blue-600">{paginatedContacts.length}</span> de <span className="text-slate-900">{allFilteredContacts.length}</span> contatos filtrados
                </span>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-slate-400 uppercase">Exibir:</span>
                  <select 
                    value={itemsPerPage} 
                    onChange={e => {setItemsPerPage(Number(e.target.value)); setCurrentPage(1);}}
                    className="bg-white border-2 border-slate-200 rounded-2xl px-4 py-2 outline-none font-black text-slate-700 focus:border-blue-400 transition-all cursor-pointer"
                  >
                    <option value={100}>100</option>
                    <option value={500}>500</option>
                    <option value={1000}>1000</option>
                    <option value={5000}>5000</option>
                  </select>
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border-2 border-slate-200">
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage(1)} className="p-2 border border-slate-100 rounded-xl bg-slate-50 disabled:opacity-30 hover:bg-white transition-all"><ChevronFirst size={20}/></button>
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-2 border border-slate-100 rounded-xl bg-slate-50 disabled:opacity-30 hover:bg-white transition-all"><ChevronLeft size={20}/></button>
                    <span className="px-4 font-black text-slate-800 tabular-nums">Pág. {currentPage} / {totalPages}</span>
                    <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-2 border border-slate-100 rounded-xl bg-slate-50 disabled:opacity-30 hover:bg-white transition-all"><ChevronRight size={20}/></button>
                    <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(totalPages)} className="p-2 border border-slate-100 rounded-xl bg-slate-50 disabled:opacity-30 hover:bg-white transition-all"><ChevronLast size={20}/></button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 12px; height: 12px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 20px; border: 4px solid white; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
