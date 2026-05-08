import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  AlertTriangle,
  Plus,
  CheckCircle2,
  CheckCircle,
  XCircle,
  Info,
  Clock,
  ChevronRight,
  Menu,
  X,
  FileUp,
  Loader2,
  Search,
  Filter,
  Paperclip,
  AlertCircle,
  Edit,
  ChevronDown,
  FileDown,
  Trash2,
  Minus,
  Users,
  Eye,
  Pencil,
  Printer,
  FileText,
  Camera,
  Check,
  Truck,
  Copy,
  ExternalLink,
  Calendar,
  ChevronsUpDown,
  Settings,
  Save,
  MessageSquare,
  Lock,
  Layers,
  Zap,
  Delete,
  Maximize,
  Minimize,
  ArrowRight,
  CircleDashed,
  Box,
  Activity,
  Bell,
  Tag,
  Wrench,
  ClipboardList,
  ClipboardCheck,
  Receipt,
  PenBox,
  MessageCircle,
  BarChart3,
  Send,
  Calendar as CalendarIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
// @ts-ignore
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Configuração do Worker do PDF.js usando o bundle local do Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

// --- Fullscreen Utility ---
const FullscreenButton = () => {
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        localStorage.setItem('souplastic_fullscreen_intent', 'true');
        const docElm = document.documentElement as any;
        if (docElm.requestFullscreen) {
          docElm.requestFullscreen();
        } else if (docElm.mozRequestFullScreen) {
          docElm.mozRequestFullScreen();
        } else if (docElm.webkitRequestFullScreen) {
          docElm.webkitRequestFullScreen();
        } else if (docElm.msRequestFullscreen) {
          docElm.msRequestFullscreen();
        }
      } else {
        localStorage.setItem('souplastic_fullscreen_intent', 'false');
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if ((document as any).mozCancelFullScreen) {
          (document as any).mozCancelFullScreen();
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          (document as any).msExitFullscreen();
        }
      }
    } catch (err: any) {
      console.error(`Error with fullscreen: ${err.message}`);
    }
  };

  return (
    <button 
      onClick={(e) => {
        e.stopPropagation();
        toggleFullscreen();
      }}
      className={`p-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg active:scale-95 scroll-mt-20 ${
        isFullscreen 
          ? 'bg-amber-100 text-amber-700 border border-amber-200' 
          : 'bg-slate-100/80 hover:bg-slate-200 text-slate-600 border border-slate-200'
      }`}
      title={isFullscreen ? "Sair Tela Cheia" : "Tela Cheia"}
    >
      {isFullscreen ? (
        <><Minimize size={20} /> <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Sair Fullscreen</span></>
      ) : (
        <><Maximize size={20} /> <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Fullscreen</span></>
      )}
    </button>
  );
};

// --- Notifications System ---
interface CustomToast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

const ToastContainer = ({ toasts, onRemove }: { toasts: CustomToast[], onRemove: (id: string) => void }) => {
  return (
    <div className="fixed top-6 right-6 z-[99999] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`
              pointer-events-auto p-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-[300px] max-w-md border
              ${toast.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 
                toast.type === 'error' ? 'bg-red-50 border-red-100 text-red-800' : 
                'bg-blue-50 border-blue-100 text-blue-800'}
            `}
          >
            <div className={`
              w-10 h-10 rounded-xl flex items-center justify-center shrink-0
              ${toast.type === 'success' ? 'bg-emerald-500 text-white' : 
                toast.type === 'error' ? 'bg-red-500 text-white' : 
                'bg-blue-500 text-white'}
            `}>
              {toast.type === 'success' && <CheckCircle size={20} />}
              {toast.type === 'error' && <XCircle size={20} />}
              {toast.type === 'info' && <Info size={20} />}
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold leading-tight">{toast.message}</p>
            </div>
            <button 
              onClick={() => onRemove(toast.id)}
              className="p-1 hover:bg-black/5 rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

import { auth, db } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  doc, 
  addDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  getDocs,
  getDoc,
  serverTimestamp,
  Transaction,
  runTransaction,
  limit
} from 'firebase/firestore';

// --- Types ---
interface Client {
  id: string;
  name: string;
  cnpj: string;
  email?: string;
  fantasyName?: string;
  mobilePhone?: string;
  phone: string;
  zipCode?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  municipalRegistration?: string;
  stateRegistration?: string;
  asaasCustomerId?: string;
  address: string;
  cep?: string;
}

interface AsaasBoleto {
  id: string;
  asaasId: string;
  clientId: string;
  clientName: string;
  value: number;
  dueDate: string;
  description: string;
  bankSlipUrl: string;
  status: string;
  createdAt: string;
  invoiceUrl?: string;
  financeItemId?: string | null;
  orderId?: string | null;
  deliveryNoteId?: string | null;
}

interface Product {
  id: string; // Código do produto
  name: string;
  type: 'Sacola' | 'Saco' | 'Envelope' | 'Bobina';
  width: number;
  height: number;
  micra: number;
  color: string;
  weightPerThousand: number; // kg/milheiro
  extrusion: string; // Valor da extrusão
  cutting: string;   // Valor do corte
  materialMix: { materialId: string; percentage: number }[];
  materialType: 'HD' | 'BD' | 'PP' | 'BOPP';
  filmType?: 'Tubular' | 'Folha';
  printType?: 'Liso' | 'Impresso';
  printDescription?: string;
}

interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  calculatedWeight: number;
  color?: string;
  size?: string;
  printName?: string;
  isUrgent?: boolean;
  status?: string;
  finishedQuantity?: number;
}

interface DeliveryNote {
  id: string;
  orderId: string;
  clientName: string;
  date: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }[];
  totalValue: number;
}

interface Order {
  id: string;
  clientId: string;
  clientName: string;
  items: OrderItem[];
  totalValue: number;
  totalWeight: number;
  status: 'Pendente' | 'Em Produção' | 'Pronto' | 'Expedição' | 'Entregue';
  date: string;
}

interface StockItem {
  id: string;
  name: string;
  quantity: number;
  minQuantity: number;
  supplier: string;
  category: string;
  unit: string;
}

interface Payment {
  id: string;
  clientId: string;
  clientName: string;
  amount: number;
  date: string;
  method: 'PIX' | 'Boleto' | 'Dinheiro' | 'Transferência' | 'Cartão';
  observation?: string;
  orderId?: string;
}

interface FinanceItem {
  id: string;
  clientId?: string;
  clientName?: string;
  orderId?: string;
  orderNumber?: string;
  invoiceNumber?: string;
  description: string;
  value: number;
  dueDate: string;
  status: 'Pago' | 'Pendente' | 'Atrasado';
  type: 'Receber' | 'Pagar';
  category?: string;
  proofName?: string;
  boletos?: string[];
}

interface DashboardData {
  monthlySales: number;
  openOrdersCount: number;
  criticalStockCount: number;
  criticalStock: StockItem[];
  overdueBills: FinanceItem[];
  upcomingReminders: Reminder[];
}

interface ProductionOP {
  id: string;
  orderId: string;
  client: string;
  productId: string;
  productName: string;
  productType: string;
  color?: string;
  size?: string;
  printName?: string;
  isUrgent?: boolean;
  quantity: number;
  finishedQuantity?: number;
  deliveredQuantity?: number;
  unitPrice?: number;
  targetWeight: number;
  extrusion?: string;
  cutting?: string;
  materialMix?: { materialId: string; percentage: number }[];
  materialType?: string;
  status: 'Extrusão' | 'Impressão' | 'Corte/Solda' | 'Expedição' | 'Finalizado' | 'Entregue' | string;
  photoUrl?: string;
  history: any[];
  createdAt: string;
  finishedAt?: string;
}

interface QuoteItem {
  description: string;
  model: string;
  width: string | number;
  height: string | number;
  thickness: string | number;
  color: string;
  quantity: number;
  unitPrice: number|string;
  total: number;
  isCustom?: boolean;
}

interface Quote {
  id: string;
  quoteNumber: string;
  clientId: string;
  clientName: string;
  clientCnpj: string;
  date: string;
  time: string;
  items: QuoteItem[];
  totalValue: number;
  deliveryTime: string;
  paymentTerms: string;
  signalAmount: string;
  validity: string;
  introText: string;
  status: 'Pendente' | 'Aprovado' | 'Recusado';
  createdAt: string;
}

interface DailyProduction {
  id: string;
  area: 'EXTRUSÃO' | 'FLEXOGRAFIA' | 'CORTE' | 'EXPEDIÇÃO';
  title: string;
  goalQuantity: number;
  currentQuantity: number;
  status: 'Ativo' | 'Pausado' | 'Finalizado';
  startTime: string;
  endTime?: string;
  estimatedEndTime?: string;
  productionRate: number; // Unidades por segundo
  itemsPerDrop: number; // Quantitativo por toque (queda simples, dupla, etc)
  logs: { timestamp: string; count: number }[];
}

interface ProductionLog {
  id: string;
  opId: string;
  orderId: string;
  productName: string;
  client: string;
  quantity: number;
  timestamp: string;
  date: string; // YYYY-MM-DD
}

interface Reminder {
  id: string;
  title: string;
  type: 'LEMBRETE' | 'COMPROMISSO' | 'TAREFA';
  date: string;
  time: string;
  description?: string;
  status: 'Pendente' | 'Concluído';
  remindersSent?: {
    first?: boolean;
    second?: boolean;
    atTime?: boolean;
  };
  createdAt: string;
}

interface NotificationContact {
  id: string;
  name: string;
  telegramChatId: string;
  active: boolean;
}

interface ReminderSettings {
  telegramBotToken: string;
  notificationContacts: NotificationContact[];
}

// --- Components ---

const ProductionReports = ({ productionLogs }: { productionLogs: ProductionLog[] }) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Group logs by date
  const groupedLogs = useMemo(() => {
    return productionLogs.reduce((acc: any, log) => {
      if (!acc[log.date]) acc[log.date] = [];
      acc[log.date].push(log);
      return acc;
    }, {});
  }, [productionLogs]);

  const dates = useMemo(() => Object.keys(groupedLogs).sort((a, b) => b.localeCompare(a)), [groupedLogs]);
  
  // Se a data selecionada não tem logs e existem datas com logs, seleciona a mais recente
  useEffect(() => {
    if (!groupedLogs[selectedDate] && dates.length > 0) {
      setSelectedDate(dates[0]);
    }
  }, [dates, groupedLogs, selectedDate]);

  const currentLogs = groupedLogs[selectedDate] || [];
  const totalProducedToday = currentLogs.reduce((acc: number, log: any) => acc + (log.quantity || 0), 0);

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Relatório de Produção</h1>
          <p className="text-slate-500 font-medium font-sans">Acompanhamento diário de baixas dadas na expedição.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 text-center min-w-[150px] shadow-sm font-sans">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">PRODUZIDO NO DIA</p>
            <p className="text-2xl font-black text-blue-600">{totalProducedToday.toLocaleString('pt-BR')} <span className="text-[10px] text-slate-400 font-bold uppercase italic">un</span></p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Histórico de Datas</h3>
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden font-sans">
             {dates.length === 0 ? (
               <div className="p-12 text-center text-slate-300 text-[10px] font-black uppercase tracking-widest">Sem registros</div>
             ) : (
                <div className="divide-y divide-slate-50 flex flex-col">
                   {dates.map(date => (
                     <button
                       key={date}
                       onClick={() => setSelectedDate(date)}
                       className={`w-full p-5 flex items-center justify-between hover:bg-slate-50 transition-all text-left ${selectedDate === date ? 'bg-blue-50/50 border-r-4 border-blue-600' : ''}`}
                     >
                        <div className="flex flex-col items-start min-w-0">
                          <span className={`text-xs font-black uppercase tracking-tight ${selectedDate === date ? 'text-blue-600' : 'text-slate-700'}`}>
                            {new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter truncate w-full">
                            {new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}
                          </span>
                        </div>
                        <div className="shrink-0 bg-slate-100 px-2 py-1 rounded-lg">
                          <span className="text-[9px] font-black text-slate-500 uppercase">
                            {groupedLogs[date].reduce((acc: number, l: any) => acc + (l.quantity || 0), 0).toLocaleString('pt-BR')}
                          </span>
                        </div>
                     </button>
                   ))}
                </div>
             )}
          </div>
        </div>

        <div className="md:col-span-3 space-y-4">
           <div className="flex items-center justify-between px-2">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
               Registros de {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR')}
             </h3>
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0">{currentLogs.length} Movimentações</span>
           </div>

           <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden min-h-[500px] font-sans">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                         <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Horário</th>
                         <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Referência</th>
                         <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cliente</th>
                         <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Produto</th>
                         <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Qtd Baixada</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50">
                      {currentLogs.sort((a: any, b: any) => b.timestamp.localeCompare(a.timestamp)).map((log: any) => (
                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                           <td className="p-6">
                              <div className="flex flex-col">
                                <span className="text-sm font-black text-slate-700 tabular-nums">
                                  {new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">seg: {new Date(log.timestamp).toLocaleTimeString('pt-BR', { second: '2-digit' })}</span>
                              </div>
                           </td>
                           <td className="p-6">
                              <div className="flex flex-col gap-1">
                                <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[10px] font-black uppercase tracking-widest w-fit shadow-sm">
                                  OP-{log.opId.split('-').pop()}
                                </span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">PED-#{log.orderId}</span>
                              </div>
                           </td>
                           <td className="p-6 whitespace-nowrap overflow-hidden max-w-[200px]">
                              <span className="text-xs font-bold text-slate-700 block truncate" title={log.client}>{log.client}</span>
                           </td>
                           <td className="p-6">
                              <span className="text-xs font-black text-slate-900 line-clamp-1">{log.productName}</span>
                           </td>
                           <td className="p-6 text-right">
                              <div className="flex flex-col items-end">
                                <span className="text-base font-black text-slate-900 tabular-nums">+{log.quantity.toLocaleString('pt-BR')}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase italic leading-none">unidades</span>
                              </div>
                           </td>
                        </tr>
                      ))}
                      {currentLogs.length === 0 && (
                        <tr>
                           <td colSpan={5} className="p-32 text-center">
                              <div className="p-10 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200 inline-flex flex-col items-center">
                                <Activity size={48} className="text-slate-200 mb-6" />
                                <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Sem movimentação registrada</p>
                                <p className="text-[10px] text-slate-300 font-medium mt-1">As baixas da expedição aparecerão aqui em tempo real.</p>
                              </div>
                           </td>
                        </tr>
                      )}
                   </tbody>
                </table>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const Reminders = ({ 
  reminders, 
  onAdd, 
  onDelete,
  onUpdate,
  settings,
  onUpdateSettings,
  notify
}: { 
  reminders: Reminder[], 
  onAdd: (data: any) => Promise<void>,
  onDelete: (id: string) => void,
  onUpdate: (id: string, data: any) => void,
  settings: ReminderSettings,
  onUpdateSettings: (data: ReminderSettings) => Promise<void>,
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [localSettings, setLocalSettings] = useState<ReminderSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  
  const [newReminder, setNewReminder] = useState({
    title: '',
    type: 'LEMBRETE' as 'LEMBRETE' | 'COMPROMISSO' | 'TAREFA',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    description: ''
  });

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const sendTelegram = async (message: string, chatId: string) => {
    if (!settings.telegramBotToken || !chatId) return false;
    try {
      const url = `https://api.telegram.org/bot${settings.telegramBotToken}/sendMessage`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML'
        })
      });
      return response.ok;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onAdd({
        ...newReminder,
        status: 'Pendente',
        createdAt: new Date().toISOString(),
        remindersSent: { first: false, second: false, atTime: false }
      });

      // Notify via Telegram immediately
      const msg = `🆕 <b>NOVO AGENDAMENTO:</b>\n\n📌 <b>${newReminder.title}</b>\n📋 Tipo: <b>${newReminder.type}</b>\n🕒 Horário: ${newReminder.time}\n📅 Data: ${new Date(newReminder.date + 'T12:00:00').toLocaleDateString('pt-BR')}\n\n${newReminder.description || ''}\n\n<i>O sistema enviará lembretes automáticos conforme o prazo.</i>`;
      
      const activeContacts = (settings.notificationContacts || []).filter(c => c.active && c.telegramChatId);
      for (const contact of activeContacts) {
        await sendTelegram(msg, contact.telegramChatId);
      }

      setNewReminder({
        title: '',
        type: 'LEMBRETE',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        description: ''
      });
      setShowAdd(false);
      notify("Lembrete agendado e enviado ao Telegram!", 'success');
    } catch (err) {
      notify("Erro ao criar lembrete.", 'error');
    }
  };

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'COMPROMISSO': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'TAREFA': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Lembretes & Agenda</h1>
          <p className="text-slate-500 font-medium font-sans">Gestão de avisos automáticos e compromissos da fábrica.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowSettings(true)}
            className="p-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all flex items-center gap-2 font-bold"
          >
            <Send size={20} />
            Configurar Bot
          </button>
          <button 
            onClick={() => setShowAdd(true)}
            className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-2"
          >
            <Plus size={20} />
            Novo Lembrete
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-4">
        {reminders.sort((a,b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime()).map(rem => (
          <motion.div 
            key={rem.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`p-5 bg-white rounded-[32px] border shadow-sm relative group transition-all hover:border-slate-300 flex items-center gap-6 ${rem.status === 'Concluído' ? 'opacity-60 grayscale' : 'border-slate-100'}`}
          >
            <div className={`w-1.5 h-12 rounded-full shrink-0 ${rem.type === 'COMPROMISSO' ? 'bg-amber-400' : rem.type === 'TAREFA' ? 'bg-blue-400' : 'bg-slate-300'}`} />
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest border ${getTypeColor(rem.type)}`}>
                  {rem.type}
                </span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <CalendarIcon size={12} className="text-blue-500" /> {new Date(rem.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                </span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Clock size={12} className="text-emerald-500" /> {rem.time}
                </span>
              </div>
              <h3 className={`text-base font-bold text-slate-800 ${rem.status === 'Concluído' ? 'line-through decoration-slate-400' : ''}`}>{rem.title}</h3>
              {rem.description && <p className="text-xs text-slate-500 line-clamp-1">{rem.description}</p>}
            </div>

            <div className="flex items-center gap-2">
              {rem.status === 'Pendente' ? (
                <button 
                  onClick={() => onUpdate(rem.id, { status: 'Concluído' })}
                  className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                  title="Marcar como Concluído"
                >
                  <Check size={20} />
                </button>
              ) : (
                <div className="p-3 bg-slate-100 text-slate-400 rounded-2xl">
                  <Check size={20} />
                </div>
              )}
              <button 
                onClick={() => onDelete(rem.id)}
                className="p-3 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                title="Excluir"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </motion.div>
        ))}
        {reminders.length === 0 && (
          <div className="py-20 text-center bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
            <Bell size={48} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-bold">Nenhum lembrete para exibir.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-lg shadow-2xl relative"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Novo Evento</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Agende avisos automáticos</p>
                </div>
                <button onClick={() => setShowAdd(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all"><X /></button>
              </div>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-2xl">
                  {['LEMBRETE', 'COMPROMISSO', 'TAREFA'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewReminder({...newReminder, type: t as any})}
                      className={`py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${newReminder.type === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Título</label>
                  <input 
                    required 
                    placeholder="Ex: Reunião de Produção" 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    value={newReminder.title}
                    onChange={e => setNewReminder({...newReminder, title: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Data</label>
                    <input 
                      type="date"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                      value={newReminder.date}
                      onChange={e => setNewReminder({...newReminder, date: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Horário</label>
                    <input 
                      type="time"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                      value={newReminder.time}
                      onChange={e => setNewReminder({...newReminder, time: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Descrição</label>
                  <textarea 
                    placeholder="Observações adicionais..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-28 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    value={newReminder.description}
                    onChange={e => setNewReminder({...newReminder, description: e.target.value})}
                  />
                </div>
                <button className="w-full bg-blue-600 text-white p-5 rounded-3xl font-black shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all uppercase tracking-widest mt-4">
                  Confirmar Agendamento
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {showSettings && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-2xl shadow-2xl relative overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Configurações de Notificação</h2>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Integração Telegram Bot</p>
                </div>
                <button onClick={() => setShowSettings(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all"><X /></button>
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                  <div className="flex items-center gap-3 mb-2">
                    <Send className="text-blue-600" size={20} />
                    <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest block">Token do Bot (@BotFather)</label>
                  </div>
                  <input 
                    type="password"
                    placeholder="123456789:ABCDefgh..."
                    className="w-full p-4 bg-white border border-blue-200 rounded-2xl font-mono text-sm shadow-sm focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                    value={localSettings.telegramBotToken || ''}
                    onChange={e => setLocalSettings({...localSettings, telegramBotToken: e.target.value})}
                  />
                  <p className="text-blue-500 text-[9px] font-medium mt-2 ml-1">Crie um bot no Telegram para receber alertas em tempo real.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Destinatários</h3>
                    <button 
                      onClick={() => {
                        const newC = [...(localSettings.notificationContacts || [])];
                        newC.push({ id: Math.random().toString(36).substr(2, 9), name: '', telegramChatId: '', active: true });
                        setLocalSettings({...localSettings, notificationContacts: newC});
                      }}
                      className="text-blue-600 font-bold text-[10px] font-black uppercase tracking-widest hover:underline"
                    >
                      + Novo Contato
                    </button>
                  </div>
                  
                  <div className="grid gap-4">
                    {(localSettings.notificationContacts || []).map((contact, idx) => (
                      <div key={contact.id} className="p-5 bg-slate-50 rounded-3xl border border-slate-100 flex gap-4 items-center group relative">
                        <div className="flex-1 space-y-3">
                          <input 
                            placeholder="Nome (ex: Gestor)"
                            className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:ring-4 focus:ring-blue-50 outline-none transition-all shadow-sm"
                            value={contact.name}
                            onChange={e => {
                              const newC = [...localSettings.notificationContacts];
                              newC[idx].name = e.target.value;
                              setLocalSettings({...localSettings, notificationContacts: newC});
                            }}
                          />
                          <input 
                            placeholder="Chat ID (ex: -100123456)"
                            className="w-full p-3 bg-white border border-slate-200 rounded-xl text-[10px] font-mono focus:ring-4 focus:ring-blue-50 outline-none transition-all shadow-sm"
                            value={contact.telegramChatId}
                            onChange={e => {
                              const newC = [...localSettings.notificationContacts];
                              newC[idx].telegramChatId = e.target.value;
                              setLocalSettings({...localSettings, notificationContacts: newC});
                            }}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                           <button 
                            onClick={() => {
                              const newC = [...localSettings.notificationContacts];
                              newC[idx].active = !newC[idx].active;
                              setLocalSettings({...localSettings, notificationContacts: newC});
                            }}
                            className={`px-3 py-2 rounded-xl text-[8px] font-black uppercase transition-all ${contact.active ? 'bg-emerald-100 text-emerald-600 border border-emerald-200' : 'bg-slate-200 text-slate-500'}`}
                          >
                            {contact.active ? 'Ativo' : 'Inativo'}
                          </button>
                          <button 
                            onClick={() => {
                              const newC = localSettings.notificationContacts.filter((_, i) => i !== idx);
                              setLocalSettings({...localSettings, notificationContacts: newC});
                            }}
                            className="p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  disabled={savingSettings}
                  onClick={async () => {
                    setSavingSettings(true);
                    try {
                      await onUpdateSettings(localSettings);
                      setShowSettings(false);
                      notify("Configurações do Telegram salvas!", 'success');
                    } catch (e) {
                      notify("Erro ao salvar configurações.", 'error');
                    } finally {
                      setSavingSettings(false);
                    }
                  }}
                  className="w-full bg-slate-900 text-white p-6 rounded-[32px] font-black text-base flex items-center justify-center gap-3 shadow-2xl shadow-slate-200 transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50"
                >
                  {savingSettings ? <Loader2 className="animate-spin" /> : <Save />}
                  Aplicar Configurações
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Dashboard = ({ data, onNavigate }: { data: DashboardData, onNavigate: (tab: any) => void }) => {
  if (!data) return <div className="p-8">Carregando...</div>;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard SouPlastic</h1>
        <p className="text-slate-500">Visão geral da sua fábrica em tempo real.</p>
      </header>

      {/* Alertas de Lembretes do Dia */}
      {data.upcomingReminders && data.upcomingReminders.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2">
            <AlertCircle size={14} className="text-amber-500" /> Eventos para Hoje
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.upcomingReminders.map(rem => (
              <motion.div 
                key={`alert-${rem.id}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => onNavigate('reminders')}
                className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm border-l-8 border-l-amber-500 hover:scale-[1.02] transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-black uppercase tracking-widest bg-slate-900 text-white px-1.5 py-0.5 rounded-lg group-hover:bg-amber-600 transition-colors">
                        {rem.type}
                      </span>
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                        {rem.time}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-800 line-clamp-1 group-hover:text-amber-700 transition-colors">{rem.title}</h4>
                  </div>
                  <Bell size={18} className="text-slate-300 group-hover:text-amber-500 transition-colors" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => onNavigate('orders')}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 cursor-pointer hover:border-blue-200 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
              <Package className="text-blue-600" size={24} />
            </div>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">Ativos</span>
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Pedidos em Aberto</h3>
          <p className="text-2xl font-bold text-slate-900">{data.openOrdersCount} Pedidos</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onClick={() => onNavigate('stock')}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 cursor-pointer hover:border-orange-200 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-orange-50 rounded-lg group-hover:bg-orange-100 transition-colors">
              <AlertTriangle className="text-orange-600" size={24} />
            </div>
            {data.criticalStockCount > 0 && (
              <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded-full">Ação Necessária</span>
            )}
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Estoque Crítico</h3>
          <p className="text-2xl font-bold text-slate-900">{data.criticalStockCount} Materiais</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onClick={() => onNavigate('finance')}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 cursor-pointer hover:border-red-200 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-red-50 rounded-lg group-hover:bg-red-100 transition-colors">
              <Clock className="text-red-600" size={24} />
            </div>
            {data.overdueBills.length > 0 && (
              <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-full">Vencidos</span>
            )}
          </div>
          <h3 className="text-slate-500 text-sm font-medium">Contas em Atraso</h3>
          <p className="text-2xl font-bold text-slate-900">{data.overdueBills.length} Boletos</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Alertas de Compra Urgente</h3>
          <div className="space-y-4">
            {(data.criticalStock || []).length === 0 ? (
              <p className="text-slate-400 text-sm italic">Nenhum alerta no momento.</p>
            ) : (
              (data.criticalStock || []).map(item => (
                <div key={`crit-${item.id}`} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="font-semibold text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">Fornecedor: {item.supplier}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">{item.quantity}kg</p>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Mín: {item.minQuantity}kg</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <AlertCircle className="text-red-600" size={20} /> Cobrança Prioritária (Atrasados)
          </h3>
          <div className="space-y-4">
            {(data.overdueBills || []).length === 0 ? (
              <p className="text-slate-400 text-sm italic">Tudo em dia! Nenhum boleto atrasado.</p>
            ) : (
              (data.overdueBills || []).map(bill => (
                <div key={`bill-${bill.id}`} className="flex items-center justify-between p-3 border-l-4 border-red-600 bg-red-50 rounded-r-xl">
                  <div>
                    <p className="font-semibold text-slate-800">{bill.description}</p>
                    <p className="text-xs text-red-500 font-bold">VENCIDO EM {new Date(bill.dueDate).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-700">R$ {bill.value.toLocaleString('pt-BR')}</p>
                    <span className="text-[10px] px-1.5 py-0.5 bg-red-600 text-white rounded font-bold uppercase animate-pulse">Atrasado</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Employee Panel ---

const EmployeePanel = ({ 
  onEnterAdmin,
  onSelectStep 
}: { 
  onEnterAdmin: () => void,
  onSelectStep: (step: 'Extrusão' | 'Flexografia' | 'Expedição') => void
}) => {
  return (
    <div className="h-screen w-full bg-slate-50 p-4 md:p-8 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-4 right-4 md:top-6 md:right-6">
        <FullscreenButton />
      </div>
      <header className="text-center mb-6 md:mb-10 lg:mb-12">
        <div className="w-12 h-12 md:w-16 lg:w-20 lg:h-20 bg-blue-600 rounded-[20px] md:rounded-[32px] flex items-center justify-center text-white font-black text-2xl md:text-3xl lg:text-4xl mx-auto mb-3 md:mb-4 shadow-xl shadow-blue-100">S</div>
        <h1 className="text-2xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-1 lg:mb-2 tracking-tighter italic">PAINEL OPERACIONAL</h1>
        <p className="text-slate-500 font-bold tracking-[0.2em] border-y border-slate-200 py-1 inline-block uppercase text-[10px] md:text-sm">SouPlastic • Gestão de Fábrica</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6 w-full max-w-7xl px-4">
        <motion.button 
          onClick={() => onSelectStep('Extrusão')}
          whileTap={{ scale: 0.98 }}
          className="bg-white p-4 md:p-8 lg:p-10 rounded-[24px] md:rounded-[40px] shadow-lg border border-slate-100 group flex flex-col items-center text-center transition-all hover:bg-slate-50"
        >
          <div className="w-12 h-12 md:w-16 lg:w-20 lg:h-20 bg-blue-50 rounded-2xl md:rounded-3xl flex items-center justify-center text-blue-600 mb-2 md:mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-inner">
            <Zap size={28} md:size={40} className="w-7 h-7 md:w-10 md:h-10" strokeWidth={2.5} />
          </div>
          <span className="text-lg md:text-2xl font-black text-slate-800 tracking-tighter mb-1">EXTRUSÃO</span>
          <span className="text-[8px] md:text-[10px] uppercase font-bold text-slate-400 tracking-widest whitespace-nowrap">Início de Produção</span>
        </motion.button>

        <motion.button 
          onClick={() => onSelectStep('Flexografia')}
          whileTap={{ scale: 0.98 }}
          className="bg-white p-4 md:p-8 lg:p-10 rounded-[24px] md:rounded-[40px] shadow-lg border border-slate-100 group flex flex-col items-center text-center transition-all hover:bg-slate-50"
        >
          <div className="w-12 h-12 md:w-16 lg:w-20 lg:h-20 bg-indigo-50 rounded-2xl md:rounded-3xl flex items-center justify-center text-indigo-600 mb-2 md:mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
            <Layers size={28} md:size={40} className="w-7 h-7 md:w-10 md:h-10" strokeWidth={2.5} />
          </div>
          <span className="text-lg md:text-2xl font-black text-slate-800 tracking-tighter mb-1">FLEXOGRAFIA</span>
          <span className="text-[8px] md:text-[10px] uppercase font-bold text-slate-400 tracking-widest whitespace-nowrap">Impressão Técnica</span>
        </motion.button>

        <motion.button 
          onClick={() => onSelectStep('Expedição')}
          whileTap={{ scale: 0.98 }}
          className="bg-white p-4 md:p-8 lg:p-10 rounded-[24px] md:rounded-[40px] shadow-lg border border-slate-100 group flex flex-col items-center text-center transition-all hover:bg-slate-50 sm:col-span-2 lg:col-span-1"
        >
          <div className="w-12 h-12 md:w-16 lg:w-20 lg:h-20 bg-emerald-50 rounded-2xl md:rounded-3xl flex items-center justify-center text-emerald-600 mb-2 md:mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-inner">
            <Truck size={28} md:size={40} className="w-7 h-7 md:w-10 md:h-10" strokeWidth={2.5} />
          </div>
          <span className="text-lg md:text-2xl font-black text-slate-800 tracking-tighter mb-1">EXPEDIÇÃO</span>
          <span className="text-[8px] md:text-[10px] uppercase font-bold text-slate-400 tracking-widest whitespace-nowrap">Corte, Solda & Entrega</span>
        </motion.button>
      </div>

      <motion.button
        onClick={onEnterAdmin}
        whileHover={{ scale: 1.05 }}
        className="mt-8 md:mt-12 flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-xl hover:bg-slate-800 transition-all group"
      >
        <Lock size={18} className="group-hover:rotate-12 transition-transform" />
        Painel Administrativo
      </motion.button>
    </div>
  );
};

const Stock = ({ 
  stock, 
  onAddItem, 
  onUpdateItem, 
  onDeleteItem,
  notify
}: { 
  stock: StockItem[], 
  onAddItem: (data: any) => void,
  onUpdateItem: (id: string, data: any, collection?: string) => void,
  onDeleteItem: (id: string) => void,
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [showBulkEntry, setShowBulkEntry] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [itemToDeleteStock, setItemToDeleteStock] = useState<StockItem | null>(null);
  const [newItem, setNewItem] = useState({ 
    id: '',
    name: '', 
    quantity: 0, 
    minQuantity: 100, 
    supplier: '',
    category: 'Matéria Prima',
    unit: 'kg'
  });

  const [bulkEntry, setBulkEntry] = useState({
    materialId: '',
    totalQuantity: 0,
    bagWeight: 25,
    supplier: '',
    batchNumber: '',
    type: 'MateriaPrima' as 'MateriaPrima' | 'Bobina',
    width: 0,
    micra: 0,
    color: ''
  });

  const categories = [
    'Matéria Prima', 
    'Pigmento', 
    'Tinta', 
    'Solvente', 
    'Retardador', 
    'Sacolas', 
    'Bobinas', 
    'Saco de Lixo', 
    'Outros'
  ];

  const units = ['kg', 'L', 'un', 'milheiro', 'bobina'];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddStock(newItem); // Defined below or passed from App
    setShowAdd(false);
    setNewItem({ 
      id: '',
      name: '', 
      quantity: 0, 
      minQuantity: 100, 
      supplier: '',
      category: 'Matéria Prima',
      unit: 'kg'
    });
  };

  const onAddStock = async (itemData: any) => {
    const id = itemData.id || Date.now().toString();
    await setDoc(doc(db, 'stock', id), { ...itemData, id: id });
  };

  const handleBulkEntrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const material = stock.find(s => s.id === bulkEntry.materialId);
    if (!material) return;

    await onUpdateItem(bulkEntry.materialId, { quantity: material.quantity + Number(bulkEntry.totalQuantity) });
    
    setShowBulkEntry(false);
    notify("Estoque atualizado com sucesso!", 'success');
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    await onUpdateItem(editingItem.id.toString(), editingItem);
    setEditingItem(null);
  };

  const handleDeleteStock = async () => {
    if (!itemToDeleteStock) return;
    await onDeleteItem(itemToDeleteStock.id.toString());
    setItemToDeleteStock(null);
  };

  const adjustQuantity = async (id: string, amount: number) => {
    const item = stock.find(s => s.id === id);
    if (!item) return;
    const newQty = Math.max(0, item.quantity + amount);
    await onUpdateItem(id, { quantity: newQty });
  };

  const filteredStock = stock.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Gestão de Estoque</h2>
          <p className="text-slate-500 text-sm">Controle de insumos, materiais e produtos acabados.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowBulkEntry(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-indigo-200"
          >
            <FileUp size={20} /> Entrada por Lote
          </button>
          <button 
            onClick={() => setShowAdd(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-blue-200"
          >
            <Plus size={20} /> Novo Material
          </button>
        </div>
      </div>

      {/* Centralized Inventory List */}
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-[40px] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Pesquisar material ou fornecedor..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-100 transition-all font-medium text-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 px-6 py-2 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
            <AlertTriangle size={14} className="animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-widest">
              {stock.filter(i => i.quantity < i.minQuantity).length} abaixo do mínimo
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 italic">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Material / Fornecedor</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Categoria</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Quantidade</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Mínimo</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredStock.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">
                      Nenhum item encontrado.
                    </td>
                  </tr>
                ) : (
                  filteredStock.map((item, idx) => (
                    <tr key={item.id} className={`group hover:bg-slate-50/50 transition-colors ${idx % 2 === 1 ? 'bg-slate-50/30' : ''}`}>
                      <td className="px-6 py-4">
                        <p className="font-black text-slate-800 tracking-tighter uppercase text-xs">{item.name}</p>
                        <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest">{item.supplier || 'Sem Fornecedor'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-100 px-2 py-1 rounded-lg">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-3">
                          <button 
                            onClick={() => adjustQuantity(item.id, -1)}
                            className="w-6 h-6 flex items-center justify-center bg-slate-100 hover:bg-red-500 hover:text-white rounded-lg transition-all text-slate-400"
                          >
                            <Minus size={12} />
                          </button>
                          <div className="text-center">
                            <span className="text-sm font-black text-slate-900 tabular-nums">{item.quantity}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase ml-1 italic">{item.unit || 'kg'}</span>
                          </div>
                          <button 
                            onClick={() => adjustQuantity(item.id, 1)}
                            className="w-6 h-6 flex items-center justify-center bg-slate-100 hover:bg-emerald-500 hover:text-white rounded-lg transition-all text-slate-400"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center font-black text-xs text-slate-400 tabular-nums">{item.minQuantity}</td>
                      <td className="px-6 py-4">
                        {item.quantity < item.minQuantity ? (
                          <span className="inline-flex items-center gap-1.5 text-[9px] font-black text-white bg-red-500 px-2.5 py-1 rounded-lg uppercase tracking-tighter shadow-sm animate-pulse">
                            <AlertTriangle size={10} /> Reposição
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[9px] font-black text-white bg-emerald-500 px-2.5 py-1 rounded-lg uppercase tracking-tighter shadow-sm">
                            <CheckCircle2 size={10} /> Normal
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setEditingItem(item)}
                            className="p-2.5 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all shadow-sm active:scale-95"
                            title="Editar"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => setItemToDeleteStock(item)}
                            className="p-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all shadow-sm active:scale-95"
                            title="Excluir"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>


      <AnimatePresence>
        {showBulkEntry && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-[95%] max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-900">Entrada por Lote</h3>
                <button onClick={() => setShowBulkEntry(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleBulkEntrySubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Tipo de Entrada</label>
                    <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                      {['MateriaPrima', 'Bobina'].map(t => (
                        <button 
                          key={t}
                          type="button"
                          onClick={() => setBulkEntry({...bulkEntry, type: t as any})}
                          className={`flex-1 py-2 px-1 rounded-lg font-bold text-[10px] transition-all ${bulkEntry.type === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}
                        >
                          {t === 'MateriaPrima' ? 'Matéria Prima' : 'Bobina Semiacabada'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {bulkEntry.type === 'Bobina' && (
                    <div className="md:col-span-2 grid grid-cols-3 gap-2 bg-blue-50/50 p-4 rounded-2xl border border-blue-100/50">
                      <div>
                        <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1">Largura (cm)</label>
                        <input 
                          type="number"
                          className="w-full p-2 bg-white border border-blue-100 rounded-lg text-xs"
                          value={bulkEntry.width}
                          onChange={e => setBulkEntry({...bulkEntry, width: Number(e.target.value)})}
                          placeholder="Ex: 58"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1">Espessura (Micra)</label>
                        <input 
                          type="number"
                          className="w-full p-2 bg-white border border-blue-100 rounded-lg text-xs"
                          value={bulkEntry.micra}
                          onChange={e => setBulkEntry({...bulkEntry, micra: Number(e.target.value)})}
                          placeholder="Ex: 18"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1">Cor</label>
                        <input 
                          className="w-full p-2 bg-white border border-blue-100 rounded-lg text-xs"
                          value={bulkEntry.color}
                          onChange={e => setBulkEntry({...bulkEntry, color: e.target.value})}
                          placeholder="Ex: Transp"
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Material</label>
                    <select 
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={bulkEntry.materialId}
                      onChange={e => setBulkEntry({...bulkEntry, materialId: e.target.value})}
                    >
                      <option value="">Selecione o material...</option>
                      {stock.map(item => (
                        <option key={item.id} value={item.id}>{item.name} ({item.unit})</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Quantidade Total</label>
                    <input 
                      type="number"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                      value={bulkEntry.totalQuantity}
                      onChange={e => setBulkEntry({...bulkEntry, totalQuantity: Number(e.target.value)})}
                      placeholder="Ex: 1000"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Peso por Saco/Unid</label>
                    <input 
                      type="number"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                      value={bulkEntry.bagWeight}
                      onChange={e => setBulkEntry({...bulkEntry, bagWeight: Number(e.target.value)})}
                      placeholder="Ex: 25"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Fornecedor</label>
                    <input 
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={bulkEntry.supplier}
                      onChange={e => setBulkEntry({...bulkEntry, supplier: e.target.value})}
                      placeholder="Nome do fornecedor"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Número do Lote</label>
                    <input 
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={bulkEntry.batchNumber}
                      onChange={e => setBulkEntry({...bulkEntry, batchNumber: e.target.value})}
                      placeholder="Ex: LOT-2024-001"
                    />
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                  <p className="text-sm text-blue-700 font-medium">
                    Serão geradas <span className="font-bold">{bulkEntry.bagWeight > 0 ? Math.floor(bulkEntry.totalQuantity / bulkEntry.bagWeight) : 0}</span> etiquetas individuais.
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowBulkEntry(false)}
                    className="flex-1 p-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className="flex-[2] bg-indigo-600 text-white p-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                  >
                    Gerar Etiquetas
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingItem && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-[95%] max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-900">Editar Material</h3>
                <button onClick={() => setEditingItem(null)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleEdit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Código / ID</label>
                      <input 
                        className="w-full p-4 bg-slate-100 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono font-bold"
                        value={editingItem.id || ''}
                        disabled
                        placeholder="ID do item"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Nome do Material</label>
                      <input 
                        required
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={editingItem.name || ''}
                        onChange={e => setEditingItem({...editingItem, name: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Categoria</label>
                    <select 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={editingItem.category || ''}
                      onChange={e => setEditingItem({...editingItem, category: e.target.value})}
                    >
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Unidade</label>
                    <select 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={editingItem.unit || ''}
                      onChange={e => setEditingItem({...editingItem, unit: e.target.value})}
                    >
                      {units.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Quantidade Atual</label>
                    <input 
                      type="number"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                      value={editingItem.quantity || 0}
                      onChange={e => setEditingItem({...editingItem, quantity: Number(e.target.value)})}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Mínimo de Segurança</label>
                    <input 
                      type="number"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                      value={editingItem.minQuantity || 0}
                      onChange={e => setEditingItem({...editingItem, minQuantity: Number(e.target.value)})}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Fornecedor</label>
                    <input 
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={editingItem.supplier || ''}
                      onChange={e => setEditingItem({...editingItem, supplier: e.target.value})}
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="flex-1 p-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className="flex-[2] bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                  >
                    Atualizar Material
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {itemToDeleteStock && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-3xl p-8 w-[95%] max-w-sm shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-red-600">Excluir Material</h3>
                <button onClick={() => setItemToDeleteStock(null)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                <p className="text-sm text-slate-600">Tem certeza que deseja excluir <strong>{itemToDeleteStock.name}</strong> do estoque?</p>
                <div className="flex gap-3">
                  <button 
                    key="cancel-del"
                    onClick={() => setItemToDeleteStock(null)}
                    className="flex-1 p-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Não
                  </button>
                  <button 
                    key="confirm-del"
                    onClick={handleDeleteStock}
                    className="flex-1 bg-red-600 text-white p-4 rounded-2xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                  >
                    Sim, Excluir
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-[95%] max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-900">Novo Material</h3>
                <button onClick={() => setShowAdd(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAdd} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider font-black text-blue-600">Código interno</label>
                      <input 
                        required
                        className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono font-bold"
                        value={newItem.id}
                        onChange={e => setNewItem({...newItem, id: e.target.value})}
                        placeholder="Ex: PIG-001"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Nome do Material</label>
                      <input 
                        required
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={newItem.name}
                        onChange={e => setNewItem({...newItem, name: e.target.value})}
                        placeholder="Ex: Polietileno Virgem"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Categoria</label>
                    <select 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={newItem.category}
                      onChange={e => setNewItem({...newItem, category: e.target.value})}
                    >
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Unidade</label>
                    <select 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={newItem.unit}
                      onChange={e => setNewItem({...newItem, unit: e.target.value})}
                    >
                      {units.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Quantidade Atual</label>
                    <input 
                      type="number"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                      value={newItem.quantity}
                      onChange={e => setNewItem({...newItem, quantity: Number(e.target.value)})}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Mínimo de Segurança</label>
                    <input 
                      type="number"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                      value={newItem.minQuantity}
                      onChange={e => setNewItem({...newItem, minQuantity: Number(e.target.value)})}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1 tracking-wider">Empresa / Fornecedor</label>
                    <input 
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold"
                      value={newItem.supplier}
                      onChange={e => setNewItem({...newItem, supplier: e.target.value})}
                      placeholder="Nome da empresa fornecedora"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowAdd(false)}
                    className="flex-1 p-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className="flex-[2] bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                  >
                    Salvar no Estoque
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Clients = ({ clients, onAdd, onDelete, onUpdate, notify }: { 
  clients: Client[], 
  onAdd: (data: any) => void, 
  onDelete: (id: string) => void,
  onUpdate: (id: string, data: any) => void,
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newClient, setNewClient] = useState({
    name: '', fantasyName: '', cnpj: '', email: '', mobilePhone: '', phone: '', zipCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '', municipalRegistration: '', stateRegistration: ''
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAdd(newClient);
    setShowAdd(false);
    setNewClient({ 
      name: '', fantasyName: '', cnpj: '', email: '', mobilePhone: '', phone: '', zipCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '', municipalRegistration: '', stateRegistration: ''
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;
    await onUpdate(editingClient.id, editingClient);
    setShowEdit(false);
    setEditingClient(null);
    notify('Cliente atualizado com sucesso!', 'success');
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.cnpj && c.cnpj.includes(searchTerm)) ||
    (c.fantasyName && c.fantasyName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Gestão de Clientes</h2>
          <p className="text-slate-500 text-sm">Organização e consulta de parceiros comerciais.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAdd(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-blue-100 font-bold"
          >
            <Plus size={20} /> Novo Cliente
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Buscar por nome, fantasia ou CNPJ..."
            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-100 transition-all text-sm font-medium"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 italic">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identificação/CNPJ</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Localização/Endereço</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Contato</th>
                <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-slate-400 italic font-medium">Nenhum cliente encontrado.</td>
                </tr>
              ) : (
                filteredClients.map((client, idx) => (
                  <motion.tr 
                    key={`cli-row-${client.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`group hover:bg-slate-50/50 transition-colors ${idx % 2 === 1 ? 'bg-slate-50/30' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black shrink-0 border border-blue-100 shadow-sm text-xs">
                          {client.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-black text-slate-800 tracking-tighter uppercase text-xs line-clamp-1">{client.name}</p>
                          <p className="text-[9px] text-slate-400 font-black tracking-widest uppercase truncate">{client.cnpj || 'Sem CNPJ'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="text-[10px] font-bold text-slate-500 line-clamp-2 leading-tight py-0.5">
                          {client.street ? `${client.street}${client.number ? `, ${client.number}` : ''}${client.neighborhood ? ` - ${client.neighborhood}` : ''}` : client.address || 'Endereço não informado'}
                        </p>
                        {client.city && <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{client.city} / {client.state || ''}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-0.5">
                        <p className="text-xs font-black text-slate-700 tracking-tighter tabular-nums">{client.phone || client.mobilePhone || '-'}</p>
                        <p className="text-[9px] text-slate-400 font-bold lowercase truncate max-w-[150px]">{client.email || ''}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button 
                          onClick={() => {
                            setEditingClient({...client});
                            setShowEdit(true);
                          }}
                          className="p-2.5 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all shadow-sm active:scale-95"
                          title="Editar"
                        >
                          <Pencil size={16} />
                        </button>
                        <button 
                          onClick={() => onDelete(client.id)}
                          className="p-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all shadow-sm active:scale-95"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>


      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-50" onClick={() => setShowAdd(false)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] p-0 w-[95%] max-w-6xl shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-white sticky top-0 z-10">
                <div>
                  <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">Novo Cliente</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Ficha Cadastral Completa</p>
                </div>
                <button onClick={() => setShowAdd(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-all text-slate-400">
                  <X size={28} />
                </button>
              </div>
              <form onSubmit={handleAdd} className="p-10 space-y-10">
                <div className="grid grid-cols-2 gap-8">
                  {/* Informações Básicas */}
                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-4">Dados da Empresa</h4>
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nome / Razão Social</label>
                        <input required className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                          placeholder="Ex: Comercial Dalpack Ltda"
                          value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nome Fantasia</label>
                        <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                          placeholder="Como a empresa é conhecida"
                          value={newClient.fantasyName} onChange={e => setNewClient({...newClient, fantasyName: e.target.value})} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">CPF ou CNPJ</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="00.000.000/0000-00"
                            value={newClient.cnpj} onChange={e => setNewClient({...newClient, cnpj: e.target.value})} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email</label>
                          <input type="email" className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="financeiro@empresa.com"
                            value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Celular (WhatsApp)</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="(00) 00000-0000"
                            value={newClient.mobilePhone} onChange={e => setNewClient({...newClient, mobilePhone: e.target.value})} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Fixo</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="(00) 0000-0000"
                            value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Endereço e Faturamento */}
                  <div className="space-y-6 border-l border-slate-100 pl-8">
                    <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4">Localização e Registro</h4>
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-1 space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">CEP</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="00000-000"
                            value={newClient.zipCode} onChange={e => setNewClient({...newClient, zipCode: e.target.value})} />
                        </div>
                        <div className="col-span-2 space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Rua / Logradouro</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="Nome da avenida ou rua"
                            value={newClient.street} onChange={e => setNewClient({...newClient, street: e.target.value})} />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Número</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="S/N ou 123"
                            value={newClient.number} onChange={e => setNewClient({...newClient, number: e.target.value})} />
                        </div>
                        <div className="col-span-2 space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Complemento</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="Sala, Andar, Bloco etc"
                            value={newClient.complement} onChange={e => setNewClient({...newClient, complement: e.target.value})} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Bairro</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="Bairro"
                            value={newClient.neighborhood} onChange={e => setNewClient({...newClient, neighborhood: e.target.value})} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Cidade</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="Cidade"
                            value={newClient.city} onChange={e => setNewClient({...newClient, city: e.target.value})} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Inscrição Municipal</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="Opcional"
                            value={newClient.municipalRegistration} onChange={e => setNewClient({...newClient, municipalRegistration: e.target.value})} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Inscrição Estadual</label>
                          <input className="w-full h-12 p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-bold transition-all"
                            placeholder="Opcional"
                            value={newClient.stateRegistration} onChange={e => setNewClient({...newClient, stateRegistration: e.target.value})} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setShowAdd(false)} className="flex-1 h-14 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">
                    Cancelar
                  </button>
                  <button type="submit" className="flex-[2] h-14 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-[0.98]">
                    Concluir Cadastro
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showEdit && editingClient && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-50" onClick={() => setShowEdit(false)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-8 w-[95%] max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-slate-800">Editar Cliente</h3>
                <button onClick={() => setShowEdit(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Nome / Razão Social</label>
                    <input required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.name} onChange={e => setEditingClient({...editingClient, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">CPF ou CNPJ</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.cnpj} onChange={e => setEditingClient({...editingClient, cnpj: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Email</label>
                    <input type="email" className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.email} onChange={e => setEditingClient({...editingClient, email: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Empresa</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.fantasyName} onChange={e => setEditingClient({...editingClient, fantasyName: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Celular</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.mobilePhone} onChange={e => setEditingClient({...editingClient, mobilePhone: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Fone</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.phone} onChange={e => setEditingClient({...editingClient, phone: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">CEP</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.zipCode} onChange={e => setEditingClient({...editingClient, zipCode: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Rua</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.street} onChange={e => setEditingClient({...editingClient, street: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Número</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.number} onChange={e => setEditingClient({...editingClient, number: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Complemento</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.complement} onChange={e => setEditingClient({...editingClient, complement: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Bairro</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.neighborhood} onChange={e => setEditingClient({...editingClient, neighborhood: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Cidade</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.city} onChange={e => setEditingClient({...editingClient, city: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Inscrição Municipal</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.municipalRegistration} onChange={e => setEditingClient({...editingClient, municipalRegistration: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Inscrição Estadual</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingClient.stateRegistration} onChange={e => setEditingClient({...editingClient, stateRegistration: e.target.value})} />
                  </div>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white p-5 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 mt-4">
                  Salvar Alterações
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Bobina Allocation Component ---
const Orders = ({ 
  orders,
  clients,
  products,
  stock,
  production, 
  deliveryNotes,
  boletos,
  onAdvanceOP, 
  onRefreshProduction,
  onCreateOrder,
  onDeleteOrder,
  onDeliverOrder,
  onDeleteBoleto,
  onAddItem,
  viewingOP,
  setViewingOP,
  downloadOPs,
  draftOrder,
  onClearDraft,
  onGenerateBoleto,
  onGeneratePDF,
  notify
}: { 
  orders: Order[],
  clients: Client[],
  products: Product[],
  stock: StockItem[],
  production: ProductionOP[], 
  deliveryNotes: DeliveryNote[],
  boletos: AsaasBoleto[],
  onAdvanceOP: (op: ProductionOP) => void,
  onRefreshProduction: () => void,
  onCreateOrder: (data: any) => void,
  onDeleteOrder: (id: string) => void,
  onDeliverOrder: (id: string) => Promise<any>,
  onDeleteBoleto: (boleto: AsaasBoleto) => void,
  onAddItem: (collection: string, data: any) => Promise<any>,
  viewingOP: ProductionOP | null,
  setViewingOP: (op: ProductionOP | null) => void,
  downloadOPs: (id: string) => void,
  draftOrder?: any,
  onClearDraft: () => void,
  onGenerateBoleto: (info: any) => void,
  onGeneratePDF: (order: Order, items: any[], deliveryId?: string, generatedBoletos?: any[]) => void,
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [ordersTab, setOrdersTab] = useState<'ativos' | 'historico'>('ativos');
  const [showAddClient, setShowAddClient] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [clientSearch, setClientSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [showClientResults, setShowClientResults] = useState(false);
  const [showProductResults, setShowProductResults] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const [isParsingPDF, setIsParsingPDF] = useState(false);
  const [editingItemIdx, setEditingItemIdx] = useState<number | null>(null);
  const [tempEditItem, setTempEditItem] = useState<OrderItem | null>(null);
  
  // States para editar item de PEDIDO EXISTENTE
  const [editingOrderDetails, setEditingOrderDetails] = useState<{
    order: Order,
    itemIdx: number,
    item: OrderItem,
    op: ProductionOP
  } | null>(null);

  const [editForm, setEditForm] = useState({
    productId: '',
    productName: '',
    quantity: 0,
    unitPrice: 0,
    calculatedWeight: 0,
    isUrgent: false
  });

  const handleSaveExistingOrderItem = async () => {
    if (!editingOrderDetails) return;
    try {
      const { order, itemIdx, op } = editingOrderDetails;
      
      // 1. Atualizar Pedido no Firestore
      const newItems = [...order.items];
      newItems[itemIdx] = {
        ...newItems[itemIdx],
        productId: editForm.productId,
        productName: editForm.productName,
        quantity: Number(editForm.quantity),
        unitPrice: Number(editForm.unitPrice),
        calculatedWeight: Number(editForm.calculatedWeight),
        isUrgent: !!(editForm as any).isUrgent
      };
      
      const sanitizedItems = newItems.map(item => ({
        ...item,
        color: item.color || '',
        size: item.size || '',
        printName: item.printName || '',
        isUrgent: !!item.isUrgent,
        unitPrice: item.unitPrice || 0,
        calculatedWeight: item.calculatedWeight || 0,
        status: item.status || 'Pendente',
        finishedQuantity: item.finishedQuantity || 0
      }));
      
      const totalPrice = sanitizedItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
      const totalWeight = sanitizedItems.reduce((acc, item) => acc + (item.calculatedWeight || 0), 0);

      await updateDoc(doc(db, 'orders', order.id), { 
        items: sanitizedItems,
        totalValue: totalPrice,
        totalWeight: totalWeight
      });
      
      // 2. Atualizar OP de Produção correspondente
      await updateDoc(doc(db, 'production', op.id), {
        productName: editForm.productName,
        quantity: Number(editForm.quantity),
        unitPrice: Number(editForm.unitPrice),
        targetWeight: Number(editForm.calculatedWeight),
        isUrgent: !!(editForm as any).isUrgent
      });
      
      // Logan a ação (usando addDoc diretamente por estarmos no component)
      await addDoc(collection(db, 'system_logs'), {
        action: 'Item de Pedido Editado',
        details: `Item ${editForm.productName} do pedido #${order.id} foi atualizado manualmente via administrativo`,
        category: 'Pedido',
        timestamp: new Date().toISOString(),
        user: auth.currentUser?.email || 'Sistema'
      });
      
      setSelectedOrder(prev => prev ? { 
        ...prev, 
        items: newItems,
        totalValue: totalPrice,
        totalWeight: totalWeight 
      } : null);
      
      setEditingOrderDetails(null);
      notify("Item atualizado com sucesso!", 'success');
    } catch (err: any) {
      notify("Erro ao atualizar item: " + err.message, 'error');
    }
  };

  const pdfInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (draftOrder) {
      setNewOrder({
        clientId: draftOrder.clientId,
        items: draftOrder.items
      });
      setShowAdd(true);
      onClearDraft();
    }
  }, [draftOrder]);

  const handlePDFImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingPDF(true);
    const reader = new FileReader();
    const prevClientId = newOrder.clientId; // Guardar valor atual antes do async
    reader.onload = async () => {
      try {
        const typedarray = new Uint8Array(reader.result as ArrayBuffer);
        const pdf = await pdfjsLib.getDocument(typedarray).promise;
        let fullText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageLines: Record<number, {text: string, x: number}[]> = {};
          
          // Agrupar itens por linha Y com tolerância de 5 pixels para evitar quebras em tabelas
          textContent.items.forEach((item: any) => {
            const y = Math.round(item.transform[5]);
            // Encontrar uma chave Y existente dentro de uma pequena margem
            const existingY = Object.keys(pageLines).map(Number).find(key => Math.abs(key - y) <= 5);
            const targetY = existingY !== undefined ? existingY : y;
            
            if (!pageLines[targetY]) pageLines[targetY] = [];
            pageLines[targetY].push({ text: item.str, x: item.transform[4] });
          });
          
          // Ordenar linhas de cima para baixo
          const sortedY = Object.keys(pageLines).map(Number).sort((a, b) => b - a);
          sortedY.forEach(y => {
            // Ordenar itens da esquerda para a direita (X)
            const lineItems = pageLines[y].sort((a, b) => a.x - b.x);
            fullText += lineItems.map(i => i.text).join(" ") + "\n";
          });
        }

        // --- Parsing Determinístico ---
        
        // 1. Cliente (Razão Social)
        // Mais flexível para pegar qualquer coisa após Razão Social
        const clientMatch = fullText.match(/Razão\s+Social[:\s]+([^\n\r]+)/i);
        const extractedClientName = clientMatch ? clientMatch[1].trim() : "";

        // 2. Itens do Pedido
        const parsedItems: OrderItem[] = [];
        const lines = fullText.split("\n");
        let isHeaderFound = false;

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine) continue;

          // Detectar cabeçalho com regex flexível (aceita variações de pontos e espaços)
          if (/NOME\s+QTD\.?\s+VR\.?\s+UNIT\.?/i.test(cleanLine)) {
            isHeaderFound = true;
            continue;
          }

          if (isHeaderFound) {
            // Ignorar linhas totais se existirem
            if (cleanLine.toLowerCase().includes("total")) continue;

            const parts = cleanLine.split(/\s+/);
            if (parts.length >= 3) {
              const priceStr = parts.pop()?.replace('.', '').replace(',', '.') || '0';
              const qtyStr = parts.pop()?.replace('.', '').replace(',', '.') || '0';
              const name = parts.join(" ");

              const unitPrice = parseFloat(priceStr);
              const quantity = parseFloat(qtyStr);

              if (!isNaN(unitPrice) && !isNaN(quantity) && name.length > 3) {
                const foundProduct = products.find(p => p.name.toLowerCase().includes(name.toLowerCase()) || name.toLowerCase().includes(p.name.toLowerCase()));
                
                parsedItems.push({
                  productId: foundProduct?.id || 'manual',
                  productName: foundProduct?.name || name,
                  quantity: quantity,
                  unitPrice: unitPrice,
                  calculatedWeight: foundProduct ? (quantity / 1000) * (foundProduct.weightPerThousand || 0) : 0
                });
              }
            }
          }
        }

        if (parsedItems.length > 0) {
          let clientId = prevClientId;
          let clientSearchVal = clientSearch;

          if (extractedClientName) {
            const foundClient = clients.find(c => 
              c.name.toLowerCase().includes(extractedClientName.toLowerCase()) || 
              extractedClientName.toLowerCase().includes(c.name.toLowerCase())
            );
            if (foundClient) {
              clientId = foundClient.id;
              clientSearchVal = foundClient.name;
            } else {
              notify(`Pedido importado! Atenção: Cliente "${extractedClientName}" não encontrado na sua lista.`, 'error');
            }
          }

          setNewOrder(prev => ({
            ...prev,
            items: [...prev.items, ...parsedItems],
            clientId: clientId || prev.clientId
          }));
          setClientSearch(clientSearchVal);
          setShowAdd(true); // Abre o modal automaticamente ao importar
          notify(`Sucesso! ${parsedItems.length} itens importados do PDF.`, 'success');
        } else {
          notify("Não foi possível identificar itens neste PDF. Verifique se o formato está correto.", 'error');
        }

      } catch (err) {
        console.error("Erro ao ler PDF:", err);
        notify("Erro técnico ao processar o PDF. Certifique-se que o arquivo é válido.", 'error');
      } finally {
        setIsParsingPDF(false);
        if (e.target) e.target.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const [newOrder, setNewOrder] = useState<{
    clientId: string;
    items: OrderItem[];
  }>({
    clientId: '',
    items: []
  });

  const [newClient, setNewClient] = useState({
    name: '', fantasyName: '', cnpj: '', address: '', cep: '', city: '', phone: '', email: ''
  });

  const [newItem, setNewItem] = useState<{
    productId: string;
    quantity: number;
    unitPrice: number;
    size: string;
    color: string;
    printName: string;
    isUrgent: boolean;
  }>({
    productId: '',
    quantity: 0,
    unitPrice: 0,
    size: '',
    color: '',
    printName: '',
    isUrgent: false
  });

  const [newProduct, setNewProduct] = useState<Product>({
    id: '', name: '', type: 'Sacola', width: 0, height: 0, micra: 0, color: '', weightPerThousand: 0, extrusion: '', cutting: '', materialMix: [], materialType: 'HD', filmType: 'Tubular', printType: 'Liso', printDescription: ''
  });

  const calculateWeight = (product: Product, quantity: number) => {
    const weight = (quantity / 1000) * (product.weightPerThousand || 0);
    return weight;
  };

  const handleAddItem = () => {
    const product = products.find(p => p.id === newItem.productId);
    if (!product) return;

    const weight = calculateWeight(product, newItem.quantity);
    const item: OrderItem = {
      productId: product.id,
      productName: product.name,
      quantity: newItem.quantity,
      unitPrice: newItem.unitPrice,
      calculatedWeight: typeof weight === 'number' && !isNaN(weight) ? Number(weight.toFixed(2)) : 0,
      color: newItem.color,
      size: newItem.size,
      printName: newItem.printName,
      isUrgent: newItem.isUrgent
    };

    setNewOrder(prev => ({ ...prev, items: [...prev.items, item] }));
    setNewItem({ productId: '', quantity: 0, unitPrice: 0, size: '', color: '', printName: '', isUrgent: false });
    setProductSearch('');
  };

  const handleAddOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.id === newOrder.clientId);
    if (!client || newOrder.items.length === 0) return;

    await onCreateOrder({
      clientId: client.id,
      clientName: client.name,
      items: newOrder.items
    });
    setShowAdd(false);
    setNewOrder({ clientId: '', items: [] });
  };

  const handleDuplicateOrder = (order: Order) => {
    const client = clients.find(c => c.id === order.clientId);
    setNewOrder({
      clientId: order.clientId,
      items: order.items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        calculatedWeight: item.calculatedWeight,
        color: item.color,
        size: item.size,
        printName: item.printName
      }))
    });
    setClientSearch(client?.name || '');
    onClearDraft();
    setSelectedOrder(null);
    setShowAdd(true);
  };

  const handleStartEditItem = (idx: number, item: OrderItem) => {
    setEditingItemIdx(idx);
    setTempEditItem({ ...item });
  };

  const handleSaveEditItem = () => {
    if (editingItemIdx === null || !tempEditItem) return;
    
    const product = products.find(p => p.id === tempEditItem.productId);
    const weight = product ? (tempEditItem.quantity / 1000) * (product.weightPerThousand || 0) : tempEditItem.calculatedWeight;

    const updatedItem = {
      ...tempEditItem,
      calculatedWeight: typeof weight === 'number' && !isNaN(weight) ? Number(weight.toFixed(2)) : tempEditItem.calculatedWeight
    };

    setNewOrder(prev => ({
      ...prev,
      items: prev.items.map((it, i) => i === editingItemIdx ? updatedItem : it)
    }));
    setEditingItemIdx(null);
    setTempEditItem(null);
  };

  const handleDeleteOrder = async (id: string) => {
    await onDeleteOrder(id);
    if (selectedOrder?.id === id) setSelectedOrder(null);
    setOrderToDelete(null);
  };

  // handleDeliver removal comment
  /* handleDeliver was moved below setItemForBoleto */

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations requested by user
    if (!newProduct.extrusion || newProduct.extrusion.trim() === '') {
      notify("Por favor, informe o valor da Extrusão. Este campo é obrigatório.", 'error');
      return;
    }

    if (!newProduct.cutting || newProduct.cutting.trim() === '') {
      notify("Por favor, informe o Corte (Fundo ou Lateral + Medida). Este campo é obrigatório.", 'error');
      return;
    }

    if (newProduct.printType === 'Impresso' && (!newProduct.printDescription || newProduct.printDescription.trim() === '')) {
      notify("Para produtos impressos, a descrição da impressão é obrigatória.", 'error');
      return;
    }

    await onAddItem('products', { ...newProduct, density: 0.92 });
    setShowAddProduct(false);
    setNewProduct({ id: '', name: '', type: 'Sacola', width: 0, height: 0, micra: 0, color: '', weightPerThousand: 0, extrusion: '', cutting: '', materialMix: [], materialType: 'HD', filmType: 'Tubular', printType: 'Liso', printDescription: '' });
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddItem('clients', newClient);
    setShowAddClient(false);
    setNewClient({ name: '', fantasyName: '', cnpj: '', address: '', cep: '', city: '', phone: '', email: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Pedidos</h2>
          <p className="text-slate-500 text-sm">Gerencie os pedidos e o catálogo de produtos.</p>
          
          <div className="flex bg-slate-100 p-1 rounded-xl mt-4 w-fit">
            <button 
              onClick={() => setOrdersTab('ativos')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${ordersTab === 'ativos' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Em Processo
            </button>
            <button 
              onClick={() => setOrdersTab('historico')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${ordersTab === 'historico' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Histórico / Entregues
            </button>
          </div>
        </div>
        <div className="flex gap-2 self-start mt-2">
          <button 
            onClick={() => pdfInputRef.current?.click()}
            disabled={isParsingPDF}
            className="bg-amber-100 hover:bg-amber-200 text-amber-700 px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-bold text-sm border border-amber-200 shadow-sm"
          >
            {isParsingPDF ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />}
            {isParsingPDF ? 'Lendo...' : 'Importar PDF'}
          </button>
          <input 
            type="file" 
            accept="application/pdf" 
            className="hidden" 
            ref={pdfInputRef} 
            onChange={handlePDFImport} 
          />
          <button onClick={() => setShowAddProduct(true)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl flex items-center gap-2 transition-colors font-bold text-sm">
            <Plus size={18} /> Novo Produto
          </button>
          <button onClick={() => setShowAdd(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors font-bold text-sm shadow-lg shadow-blue-100">
            <Plus size={18} /> Novo Pedido
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto font-sans">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 italic">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">PEDIDO</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">CLIENTE</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">STATUS / PRODUÇÃO</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">VALOR TOTAL</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">AÇÕES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(() => {
                const filtered = (orders || []).filter(o => {
                  if (ordersTab === 'ativos') return o.status !== 'Entregue';
                  return o.status === 'Entregue';
                });
                
                if (filtered.length === 0) {
                  return (
                    <tr>
                      <td colSpan={5} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center">
                          <Box className="text-slate-200 mb-4" size={48} />
                          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">Nenhum pedido encontrado</p>
                        </div>
                      </td>
                    </tr>
                  );
                }
                
                return filtered.map((order, idx) => {
                  const orderOPs = (production || []).filter(p => String(p.orderId) === String(order.id));
                  const totalOrdered = orderOPs.reduce((acc, p) => acc + (p.quantity || 0), 0);
                  const totalFinished = orderOPs.reduce((acc, p) => acc + (p.finishedQuantity || 0), 0);
                  const percentage = totalOrdered > 0 ? Math.round((totalFinished / totalOrdered) * 100) : 0;
                  const allReady = (percentage >= 100 && totalOrdered > 0) || (orderOPs.length > 0 && orderOPs.every(p => p.status === 'Finalizado' || p.status === 'Entregue'));
                  
                  return (
                    <motion.tr 
                      key={order.id} 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      className={`group hover:bg-slate-50/50 transition-colors cursor-pointer ${idx % 2 === 1 ? 'bg-slate-50/30' : ''} ${allReady ? 'bg-emerald-50/20' : ''}`}
                      onClick={() => setSelectedOrder(order)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">#{order.id}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{new Date(order.date).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors line-clamp-1">{order.clientName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1.5 min-w-[120px]">
                          <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-tighter">
                            <span className={allReady ? 'text-emerald-600' : 'text-blue-600'}>{percentage}% CONCLUÍDO</span>
                            <span className="text-slate-400">{totalFinished}/{totalOrdered} UN</span>
                          </div>
                          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              className={`h-full ${allReady ? 'bg-emerald-500' : 'bg-blue-600'}`}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-black text-slate-900 tracking-tighter">R$ {order.totalValue.toLocaleString('pt-BR')}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase leading-none">{(order.totalWeight || 0).toFixed(1)} kg</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDuplicateOrder(order); }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-100 transition-all shadow-sm"
                            title="Duplicar"
                          >
                            <Copy size={16} />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); downloadOPs(order.id); }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-100 transition-all shadow-sm"
                            title="Download OPs"
                          >
                            <FileDown size={16} />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setOrderToDelete(order.id); }}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-100 transition-all shadow-sm"
                            title="Excluir"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detalhes do Pedido */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-50 overflow-y-auto" onClick={() => setSelectedOrder(null)}>
            <motion.div 
              initial={{ y: 20, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }} 
              exit={{ y: 20, opacity: 0 }} 
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-3xl p-6 md:p-10 w-[95%] max-w-4xl shadow-2xl my-8 relative max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-10">
                <div>
                  <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Detalhes do Pedido #{selectedOrder.id}</span>
                  <h3 className="text-3xl font-black text-slate-800">{selectedOrder.clientName}</h3>
                  <p className="text-slate-400 font-medium">{new Date(selectedOrder.date).toLocaleString('pt-BR')}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-3 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={32} className="text-slate-400" />
                </button>
              </div>

              <div className="space-y-6">
                <h5 className="font-bold text-slate-800 uppercase text-xs tracking-widest">Itens e Status de Produção</h5>
                <div className="space-y-3">
                  {(selectedOrder.items || []).map((item, idx) => {
                    const opId = `OP-${selectedOrder.id}-${idx}`;
                    const itemOP = (production || []).find(p => p.id === opId);
                    
                    return (
                      <div key={`order-item-${selectedOrder.id}-${idx}`} className={`p-6 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                        itemOP?.status === 'Finalizado' || itemOP?.status === 'Entregue'
                          ? 'bg-emerald-50/50 border-emerald-100'
                          : 'bg-slate-50 border-slate-100'
                      }`}>
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-slate-200 font-black text-slate-300">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{item.productName}</p>
                            <div className="flex items-center gap-2 text-xs font-medium">
                              <span className="text-slate-500">{item.quantity} un pedido</span>
                              {itemOP?.finishedQuantity !== undefined && (
                                <span className="text-blue-600 font-bold">• {itemOP.finishedQuantity} un finalizado</span>
                              )}
                              {itemOP?.deliveredQuantity !== undefined && itemOP.deliveredQuantity > 0 && (
                                <span className="text-emerald-600 font-bold">• {itemOP.deliveredQuantity} un entregue</span>
                              )}
                              <span className="text-slate-400">• {item.calculatedWeight}kg • R$ {item.unitPrice}/un</span>
                            </div>
                            {itemOP?.photoUrl && (
                              <div className="mt-2 flex items-center gap-2">
                                <img 
                                  src={itemOP.photoUrl} 
                                  alt="Foto do item pronto" 
                                  className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {itemOP?.status !== 'Entregue' && itemOP?.status !== 'Finalizado' ? (
                            <button 
                              onClick={() => {
                                if (itemOP) {
                                  onAdvanceOP(itemOP);
                                } else {
                                  // Criar OP emergencial se não existir
                                  const opId = `OP-${selectedOrder.id}-${idx}`;
                                  const newOP: any = {
                                    id: opId,
                                    orderId: selectedOrder.id,
                                    client: selectedOrder.clientName,
                                    productId: item.productId,
                                    productName: item.productName,
                                    productType: 'Item de Pedido',
                                    unitPrice: item.unitPrice || 0,
                                    quantity: item.quantity,
                                    targetWeight: item.calculatedWeight,
                                    isUrgent: item.isUrgent || false,
                                    status: 'Corte/Solda', // Status padrão para baixas de venda
                                    createdAt: new Date().toISOString(),
                                    finishedQuantity: 0,
                                    deliveredQuantity: 0,
                                    history: [{ step: 'Criação Emergencial', timestamp: new Date().toISOString() }]
                                  };
                                  
                                  setDoc(doc(db, 'production', opId), newOP).then(() => {
                                    onAdvanceOP(newOP);
                                  });
                                }
                              }}
                              className="flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg hover:scale-105 active:scale-95 bg-blue-600 text-white shadow-blue-200"
                            >
                              <Camera size={18} /> Dar Baixa
                            </button>
                          ) : (itemOP?.status === 'Finalizado' || itemOP?.status === 'Entregue') ? (
                            <div className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest border-2 ${
                              itemOP.status === 'Entregue' ? 'bg-emerald-100 text-emerald-600 border-emerald-200' : 'bg-green-50 text-green-600 border-green-100'
                            }`}>
                              <CheckCircle2 size={18} /> {itemOP.status === 'Entregue' ? 'Entregue' : 'Finalizado'}
                            </div>
                          ) : (
                            <div className="px-6 py-3 bg-slate-200 text-slate-500 rounded-2xl text-xs font-black uppercase">
                              Aguardando
                            </div>
                          )}

                          {itemOP && (
                            <div className="flex gap-2">
                              <button 
                                onClick={() => setViewingOP(itemOP)}
                                className="p-3 bg-white text-slate-400 hover:text-blue-600 rounded-2xl border border-slate-200 transition-all shadow-sm"
                                title="Visualizar OP"
                              >
                                <Eye size={20} />
                              </button>
                              
                              {itemOP.status !== 'Entregue' && (
                                <button 
                                  onClick={() => {
                                    setEditingOrderDetails({ order: selectedOrder, itemIdx: idx, item, op: itemOP });
                                    setEditForm({
                                      productId: item.productId || '',
                                      productName: item.productName,
                                      quantity: item.quantity,
                                      unitPrice: item.unitPrice,
                                      calculatedWeight: item.calculatedWeight,
                                      isUrgent: item.isUrgent || false
                                    });
                                  }}
                                  className="p-3 bg-white text-slate-400 hover:text-amber-600 rounded-2xl border border-slate-200 transition-all shadow-sm"
                                  title="Editar Item"
                                >
                                  <Pencil size={20} />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Histórico de Entregas */}
                <div className="mt-8 space-y-4">
                  <h5 className="font-bold text-slate-800 uppercase text-xs tracking-widest flex items-center gap-2">
                     <Truck size={16} className="text-emerald-500" /> Histórico de Notas de Entrega
                  </h5>
                  
                  {deliveryNotes.filter(dn => String(dn.orderId) === String(selectedOrder.id)).length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {deliveryNotes.filter(dn => String(dn.orderId) === String(selectedOrder.id)).map((dn, dIdx) => (
                        <div key={dn.id} className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between group hover:border-emerald-300 transition-all">
                          <div>
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter">Entrega #{dIdx + 1}</p>
                            <p className="text-sm font-bold text-slate-700">{new Date(dn.date).toLocaleDateString('pt-BR')} às {new Date(dn.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                            <p className="text-[10px] font-medium text-slate-400">{dn.items.length} itens • R$ {dn.totalValue.toLocaleString('pt-BR')}</p>
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => onGeneratePDF(selectedOrder, dn.items, dn.id)}
                              className="p-3 bg-white text-emerald-600 rounded-xl shadow-sm border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all"
                              title="Baixar Nota Novamente"
                            >
                              <FileDown size={20} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : selectedOrder.status === 'Entregue' ? (
                    <div className="p-8 bg-slate-50 border border-dashed border-slate-200 rounded-[24px] text-center">
                      <p className="text-slate-500 text-sm mb-4 italic">Não há registros de entregas parciais para este pedido antigo.</p>
                      <button 
                        onClick={() => {
                          const items = selectedOrder.items.map(item => ({
                            productId: item.productId || "N/A",
                            productName: item.productName,
                            quantity: item.quantity,
                            unitPrice: item.unitPrice
                          }));
                          onGeneratePDF(selectedOrder, items);
                        }}
                        className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-2xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                      >
                        <FileDown size={18} /> Gerar Nota de Entrega Completa
                      </button>
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-[24px] text-center">
                      <p className="text-slate-400 text-xs font-medium italic tracking-wide">As notas aparecerão aqui conforme as entregas forem sendo realizadas.</p>
                    </div>
                  )}
                </div>

                {/* Listagem de Boletos Vinculados ao Pedido */}
                {boletos.filter(b => b.orderId === selectedOrder.id).length > 0 && (
                  <div className="mt-10 overflow-hidden">
                    <div className="flex items-center justify-between mb-4">
                      <h5 className="font-bold text-slate-800 uppercase text-[10px] tracking-widest flex items-center gap-2">
                        <DollarSign size={16} className="text-blue-500" /> Cobranças Asaas
                      </h5>
                    </div>
                    
                    <div className="bg-slate-50/50 rounded-[32px] border border-slate-100 overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-100 italic">
                              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Situação</th>
                              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Descrição</th>
                              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vencimento</th>
                              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Valor</th>
                              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Ações</th>
                            </tr>
                          </thead>
                          <tbody>
                            {boletos.filter(b => b.orderId === selectedOrder.id).map((b, idx) => {
                              const isOverdue = b.status !== 'RECEIVED' && b.status !== 'CONFIRMED' && b.status !== 'CANCELLED' && new Date(b.dueDate + 'T23:59:59') < new Date();
                              const isCancelled = b.status === 'CANCELLED';
                              
                              return (
                                <tr key={b.id} className={`border-b border-slate-50 transition-colors hover:bg-white/80 ${idx % 2 === 1 ? 'bg-slate-50/30' : ''}`}>
                                  <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter shadow-sm inline-block ${
                                      b.status === 'RECEIVED' ? 'bg-emerald-500 text-white' : 
                                      b.status === 'CONFIRMED' ? 'bg-emerald-500 text-white' : 
                                      b.status === 'CANCELLED' ? 'bg-slate-400 text-white' :
                                      isOverdue ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
                                    }`}>
                                      {b.status === 'RECEIVED' ? 'Pago' : 
                                       b.status === 'CONFIRMED' ? 'Pago' : 
                                       b.status === 'CANCELLED' ? 'Cancelado' : 
                                       isOverdue ? 'Atrasado' : 'Pendente'}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <p className={`text-xs font-bold truncate max-w-[200px] ${isCancelled ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                      {b.description}
                                    </p>
                                  </td>
                                  <td className="px-6 py-4">
                                    <p className={`text-xs font-bold ${isOverdue ? 'text-red-500' : 'text-slate-500'}`}>
                                      {new Date(b.dueDate + 'T12:00:00').toLocaleDateString('pt-BR')}
                                    </p>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                    <p className="text-xs font-black text-slate-900">
                                      R$ {b.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </p>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-1.5">
                                      <button 
                                        onClick={() => window.open(b.bankSlipUrl, '_blank')}
                                        className="w-8 h-8 bg-blue-500 text-white flex items-center justify-center rounded-lg shadow-sm hover:bg-blue-600 transition-all active:scale-95"
                                        title="Ver PDF"
                                      >
                                        <FileText size={14} />
                                      </button>
                                      <button 
                                        onClick={() => onDeleteBoleto(b)}
                                        className="w-8 h-8 bg-red-500 text-white flex items-center justify-center rounded-lg shadow-sm hover:bg-red-600 transition-all active:scale-95"
                                        title={isCancelled ? "Excluir" : "Cancelar"}
                                      >
                                        {isCancelled ? <Trash2 size={14} /> : <X size={14} />}
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex gap-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Total</p>
                      <p className="text-xl font-black text-slate-900">R$ {selectedOrder.totalValue.toLocaleString('pt-BR')}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Peso</p>
                      <p className="text-xl font-black text-slate-900">{(selectedOrder.totalWeight || 0).toFixed(2)} kg</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => handleDuplicateOrder(selectedOrder)}
                      className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-all"
                    >
                      <Plus size={18} /> Duplicar
                    </button>
                    {selectedOrder.status !== 'Entregue' && (
                      <button 
                        onClick={() => onDeliverOrder(selectedOrder.id)}
                        className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                      >
                        <Truck size={18} /> Entregar
                      </button>
                    )}
                    <button 
                      onClick={() => downloadOPs(selectedOrder.id)}
                      className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all"
                    >
                      <FileDown size={18} /> OPs
                    </button>
                    <button 
                      onClick={() => setOrderToDelete(selectedOrder.id)}
                      className="flex items-center gap-2 bg-red-50 text-red-600 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-red-100 transition-all"
                    >
                      <Trash2 size={18} /> Excluir
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Edição de Item de Pedido */}
      <AnimatePresence>
        {editingOrderDetails && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-[10000]">
            <motion.div 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-lg shadow-2xl flex flex-col gap-6 border border-slate-100"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">Editar Item do Pedido</h3>
                  <p className="text-xs text-slate-500 font-medium italic">Pedido #{editingOrderDetails.order.id}</p>
                </div>
                <button 
                  onClick={() => setEditingOrderDetails(null)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Código (Unid)</label>
                    <input 
                      type="text"
                      value={editForm.productId}
                      onChange={e => setEditForm({ ...editForm, productId: e.target.value })}
                      className="w-full p-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 border border-transparent focus:border-blue-200 transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Nome do Produto</label>
                    <input 
                      type="text"
                      value={editForm.productName}
                      onChange={e => setEditForm({ ...editForm, productName: e.target.value })}
                      className="w-full p-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 border border-transparent focus:border-blue-200 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Quantidade (un)</label>
                    <input 
                      type="number"
                      value={editForm.quantity}
                      onChange={e => setEditForm({ ...editForm, quantity: Number(e.target.value) })}
                      className="w-full p-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 border border-transparent focus:border-blue-200 transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Preço Unitário (R$)</label>
                    <input 
                      type="number"
                      step="0.01"
                      value={editForm.unitPrice}
                      onChange={e => setEditForm({ ...editForm, unitPrice: Number(e.target.value) })}
                      className="w-full p-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 border border-transparent focus:border-blue-200 transition-all"
                    />
                  </div>
                </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Peso Calculado (kg)</label>
                        <input 
                          type="number"
                          step="0.01"
                          value={editForm.calculatedWeight}
                          onChange={e => setEditForm({ ...editForm, calculatedWeight: Number(e.target.value) })}
                          className="w-full p-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 border border-transparent focus:border-blue-200 transition-all"
                        />
                      </div>
                      <div className="flex flex-col justify-center gap-1 pl-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prioridade</label>
                        <div className="flex items-center gap-2 p-3 bg-red-50 rounded-2xl border border-red-100">
                          <input 
                            type="checkbox" 
                            id="edit-urgent-toggle"
                            className="w-4 h-4 text-red-600 focus:ring-red-500 border-red-300 rounded cursor-pointer"
                            checked={(editForm as any).isUrgent}
                            onChange={e => setEditForm({...editForm, isUrgent: e.target.checked} as any)}
                          />
                          <label htmlFor="edit-urgent-toggle" className="text-[10px] font-black text-red-600 uppercase cursor-pointer select-none">
                            Urgente
                          </label>
                        </div>
                      </div>
                    </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  onClick={() => setEditingOrderDetails(null)}
                  className="flex-1 p-4 rounded-2xl text-sm font-bold text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Descartar
                </button>
                <button 
                  onClick={handleSaveExistingOrderItem}
                  className="flex-2 p-4 bg-blue-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
                >
                  Salvar Alterações
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Novo Pedido */}
      <AnimatePresence>
        {orderToDelete && (
          <div key="order-delete-confirm-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl"
            >
              <h3 className="text-xl font-bold text-slate-900 mb-2">Confirmar Exclusão</h3>
              <p className="text-sm text-slate-500 mb-6">Tem certeza que deseja excluir o pedido <strong>#{orderToDelete}</strong>? Esta ação não pode ser desfeita.</p>
              
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setOrderToDelete(null)}
                  className="p-4 rounded-2xl font-bold text-slate-400 hover:bg-slate-50 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => handleDeleteOrder(orderToDelete)}
                  className="p-4 rounded-2xl font-bold bg-red-600 text-white hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                >
                  Excluir
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showAdd && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-50 overflow-y-auto" onClick={() => setShowAdd(false)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }} 
              className="bg-white rounded-3xl p-6 md:p-10 w-[95%] max-w-5xl shadow-2xl my-8 relative max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h3 className="text-3xl font-black text-slate-800">Lançar Novo Pedido</h3>
                  <p className="text-slate-400 font-medium">Preencha os dados do cliente e adicione os itens.</p>
                </div>
                <button onClick={() => setShowAdd(false)} className="p-3 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={32} className="text-slate-400" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                  <div className="relative">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Cliente</label>
                      <button 
                        onClick={() => setShowAddClient(true)}
                        className="text-[10px] bg-blue-100 text-blue-600 px-2 py-1 rounded-lg font-bold hover:bg-blue-200 transition-all"
                      >
                        + Novo Cliente
                      </button>
                    </div>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text"
                        placeholder="Pesquisar cliente..."
                        className="w-full pl-11 p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
                        value={clientSearch}
                        onChange={e => {
                          setClientSearch(e.target.value);
                          setShowClientResults(true);
                        }}
                        onFocus={() => setShowClientResults(true)}
                      />
                      {showClientResults && clientSearch && (
                        <div className="absolute z-10 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl max-h-60 overflow-y-auto">
                          {clients.filter(c => c.name.toLowerCase().includes(clientSearch.toLowerCase())).map(c => (
                            <div 
                              key={`res-cli-${c.id}`}
                              className="p-4 hover:bg-blue-50 cursor-pointer border-b border-slate-50 last:border-0"
                              onClick={() => {
                                setNewOrder({...newOrder, clientId: c.id});
                                setClientSearch(c.name);
                                setShowClientResults(false);
                              }}
                            >
                              <p className="font-bold text-slate-800">{c.name}</p>
                              <p className="text-xs text-slate-400">{c.cnpj}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 relative">
                    <div className="flex justify-between items-center mb-4">
                      <h5 className="font-bold text-blue-900">Adicionar Item</h5>
                      <button 
                        onClick={() => setShowAddProduct(true)}
                        className="text-[10px] bg-blue-600 text-white px-2 py-1 rounded-lg font-bold hover:bg-blue-700 transition-all"
                      >
                        + Novo Produto
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" size={16} />
                        <input 
                          type="text"
                          placeholder="Pesquisar produto..."
                          className="w-full pl-10 p-3 bg-white border border-blue-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          value={productSearch}
                          onChange={e => {
                            setProductSearch(e.target.value);
                            setShowProductResults(true);
                          }}
                          onFocus={() => setShowProductResults(true)}
                        />
                        {showProductResults && productSearch && (
                          <div className="absolute z-10 w-full mt-2 bg-white border border-blue-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                            {products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.id.toLowerCase().includes(productSearch.toLowerCase())).map(p => (
                              <div 
                                key={`res-prd-${p.id}`}
                                className="p-3 hover:bg-blue-50 cursor-pointer border-b border-blue-50 last:border-0"
                                onClick={() => {
                                  setNewItem({
                                    ...newItem, 
                                    productId: p.id, 
                                    unitPrice: 0,
                                    size: `${p.width}x${p.height}x${p.micra}`,
                                    color: p.color || '',
                                    printName: p.printDescription || '',
                                    isUrgent: false
                                  });
                                  setProductSearch(`${p.id} - ${p.name}`);
                                  setShowProductResults(false);
                                }}
                              >
                                <p className="font-bold text-slate-800 text-sm">{p.id} - {p.name}</p>
                                <p className="text-[10px] text-slate-400">{p.type} | {p.width}x{p.height}x{p.micra}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1 ml-1">Qtd</label>
                          <input type="number" placeholder="0" className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500" value={newItem.quantity || ''} onChange={e => setNewItem({...newItem, quantity: Number(e.target.value)})} />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1 ml-1">Preço Unit.</label>
                          <input type="number" placeholder="0.00" className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500" value={newItem.unitPrice || ''} onChange={e => setNewItem({...newItem, unitPrice: Number(e.target.value)})} />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1 ml-1">Tamanho (ex: 30x40x0,8)</label>
                        <input 
                          type="text" 
                          placeholder="Digite o tamanho..." 
                          className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500" 
                          value={newItem.size} 
                          onChange={e => setNewItem({...newItem, size: e.target.value})} 
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1 ml-1">Cor</label>
                          <input 
                            type="text" 
                            placeholder="Cor..." 
                            className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500" 
                            value={newItem.color} 
                            onChange={e => setNewItem({...newItem, color: e.target.value})} 
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1 ml-1">Estampa</label>
                          <input 
                            type="text" 
                            placeholder="Estampa..." 
                            className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500" 
                            value={newItem.printName} 
                            onChange={e => setNewItem({...newItem, printName: e.target.value})} 
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl border border-red-100">
                        <input 
                          type="checkbox" 
                          id="urgent-toggle"
                          className="w-4 h-4 text-red-600 focus:ring-red-500 border-red-300 rounded cursor-pointer"
                          checked={newItem.isUrgent}
                          onChange={e => setNewItem({...newItem, isUrgent: e.target.checked})}
                        />
                        <label htmlFor="urgent-toggle" className="text-xs font-black text-red-600 uppercase cursor-pointer select-none">
                          Pedido Urgente (Prioridade na Expedição)
                        </label>
                      </div>

                      <button 
                        onClick={handleAddItem} 
                        disabled={!newItem.productId || !newItem.quantity}
                        className="w-full bg-blue-600 text-white p-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Adicionar ao Carrinho
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-wider">Itens do Pedido</label>
                  <div className="bg-slate-50 rounded-3xl p-6 min-h-[300px] border border-slate-100">
                    {newOrder.items.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
                        <ShoppingCart size={48} strokeWidth={1} />
                        <p className="text-sm italic">Nenhum item adicionado ainda.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {newOrder.items.map((item, idx) => (
                          <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                            {editingItemIdx === idx && tempEditItem ? (
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nome do Produto</label>
                                  <input 
                                    type="text" 
                                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-blue-600"
                                    value={tempEditItem.productName}
                                    onChange={e => setTempEditItem({...tempEditItem, productName: e.target.value})}
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Quantidade</label>
                                    <input 
                                      type="number" 
                                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                                      value={tempEditItem.quantity}
                                      onChange={e => setTempEditItem({...tempEditItem, quantity: Number(e.target.value)})}
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Preço Unitário</label>
                                    <input 
                                      type="number" 
                                      step="0.01"
                                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                                      value={tempEditItem.unitPrice}
                                      onChange={e => setTempEditItem({...tempEditItem, unitPrice: Number(e.target.value)})}
                                    />
                                  </div>
                                </div>
                                <div className="flex gap-2 justify-end pt-2">
                                  <button onClick={() => { setEditingItemIdx(null); setTempEditItem(null); }} className="px-3 py-1 text-xs font-bold text-slate-400 hover:bg-slate-50 rounded-lg">Cancelar</button>
                                  <button onClick={handleSaveEditItem} className="px-3 py-1 text-xs font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700">Salvar Alteração</button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="font-bold text-slate-800">{item.productName}</p>
                                  <p className="text-xs text-slate-500">{item.quantity} un • {item.calculatedWeight}kg • R$ {item.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/un</p>
                                </div>
                                <div className="flex gap-1">
                                  <button onClick={() => handleStartEditItem(idx, item)} className="text-blue-400 hover:text-blue-600 p-2" title="Editar item">
                                    <Edit size={18} />
                                  </button>
                                  <button onClick={() => setNewOrder(prev => ({...prev, items: prev.items.filter((_, i) => i !== idx)}))} className="text-red-400 hover:text-red-600 p-2" title="Remover item">
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                          <div className="pt-6 border-t border-slate-200 mt-6 flex justify-between items-center">
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase">Total Estimado</p>
                              <p className="text-3xl font-black text-slate-900">R$ {newOrder.items.reduce((acc, i) => acc + (i.quantity * i.unitPrice), 0).toLocaleString('pt-BR')}</p>
                            </div>
                            <div className="flex gap-3">
                              <button 
                                onClick={() => setShowAdd(false)}
                                className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                              >
                                Cancelar
                              </button>
                              <button 
                                onClick={handleAddOrder} 
                                disabled={newOrder.items.length === 0 || !newOrder.clientId}
                                className="bg-green-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 disabled:opacity-50"
                              >
                                Fechar Pedido e Gerar OPs
                              </button>
                            </div>
                          </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Novo Cliente */}
      <AnimatePresence>
        {showAddClient && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-[70]" onClick={() => setShowAddClient(false)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }} 
              className="bg-white rounded-3xl p-6 md:p-8 w-[95%] max-w-md shadow-2xl max-h-[90vh] overflow-y-auto relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-slate-800">Cadastrar Cliente</h3>
                <button onClick={() => setShowAddClient(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={24} className="text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleAddClient} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Razão Social / Nome" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newClient.name || ''} onChange={e => setNewClient({...newClient, name: e.target.value})} required />
                  <input placeholder="Nome Fantasia" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newClient.fantasyName || ''} onChange={e => setNewClient({...newClient, fantasyName: e.target.value})} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="CNPJ" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newClient.cnpj || ''} onChange={e => setNewClient({...newClient, cnpj: e.target.value})} required />
                  <input placeholder="E-mail" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newClient.email || ''} onChange={e => setNewClient({...newClient, email: e.target.value})} />
                </div>
                <input placeholder="Endereço" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newClient.address || ''} onChange={e => setNewClient({...newClient, address: e.target.value})} required />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input placeholder="CEP" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newClient.cep || ''} onChange={e => setNewClient({...newClient, cep: e.target.value})} />
                  <input placeholder="Cidade/UF" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newClient.city || ''} onChange={e => setNewClient({...newClient, city: e.target.value})} />
                  <input placeholder="Telefone" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newClient.phone || ''} onChange={e => setNewClient({...newClient, phone: e.target.value})} required />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white p-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 mt-4">
                  Salvar Cliente
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Novo Produto */}
      <AnimatePresence>
        {showAddProduct && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-[60]" onClick={() => setShowAddProduct(false)}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }} 
              className="bg-white rounded-3xl p-6 md:p-8 w-[95%] max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-slate-800">Cadastrar Produto</h3>
                <button onClick={() => setShowAddProduct(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={24} className="text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleAddProduct} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <input placeholder="Nome do Produto" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" value={newProduct.name || ''} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Material</p>
                    <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                      {['HD', 'BD', 'PP', 'BOPP'].map(type => (
                        <button 
                          key={type}
                          type="button"
                          onClick={() => {
                            // Update materialType and also the corresponding fixed material in the mix
                            const oldType = newProduct.materialType || 'HD';
                            const newMix = newProduct.materialMix.map(m => {
                              if (m.materialId === `FIXED_${oldType}`) {
                                return { ...m, materialId: `FIXED_${type}` };
                              }
                              return m;
                            });
                            
                            // If FIXED_oldType wasn't in mix, ensure FIXED_type is added (if others are present)
                            if (!newMix.some(m => m.materialId === `FIXED_${type}`) && newMix.length > 0) {
                              // We don't force it here to avoid total > 100%, but usually base is there
                            }

                            setNewProduct({
                              ...newProduct, 
                              materialType: type,
                              materialMix: newMix
                            });
                          }}
                          className={`flex-1 py-2 px-1 rounded-lg font-bold text-[10px] transition-all ${newProduct.materialType === type ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase px-1">Larg (cm)</p>
                    <input type="number" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={newProduct.width || ''} onChange={e => setNewProduct({...newProduct, width: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase px-1">Alt (cm)</p>
                    <input type="number" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={newProduct.height || ''} onChange={e => setNewProduct({...newProduct, height: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase px-1">Micra</p>
                    <input type="number" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={newProduct.micra || ''} onChange={e => setNewProduct({...newProduct, micra: Number(e.target.value)})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase px-1">Cor</p>
                    <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={newProduct.color || ''} onChange={e => setNewProduct({...newProduct, color: e.target.value})}>
                      <option value="">Selecione</option>
                      {["Branco", "Preto", "Azul", "Vermelho", "Amarelo", "Verde", "Rosa", "Laranja", "Roxo", "Cinza", "Marrom", "Dourado", "Prata", "Transparente", "Tiffany"].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase px-1">Peso (kg/mil)</p>
                    <input type="number" step="0.001" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={newProduct.weightPerThousand || ''} onChange={e => setNewProduct({...newProduct, weightPerThousand: Number(e.target.value)})} />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase px-1">Extrusão *</p>
                    <input 
                      placeholder="ex: 40" 
                      required
                      className="w-full p-2.5 bg-white border-2 border-blue-100 rounded-xl focus:border-blue-500 outline-none shadow-sm" 
                      value={newProduct.extrusion} 
                      onChange={e => setNewProduct({...newProduct, extrusion: e.target.value})} 
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase px-1">Corte (Fundo/Lateral + Medida) *</p>
                    <input 
                      placeholder="ex: Fundo 20cm" 
                      required
                      className="w-full p-2.5 bg-white border-2 border-blue-100 rounded-xl focus:border-blue-500 outline-none shadow-sm" 
                      value={newProduct.cutting} 
                      onChange={e => setNewProduct({...newProduct, cutting: e.target.value})} 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Tipo de Bobina</p>
                    <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                      {['Tubular', 'Folha'].map(fType => (
                        <button 
                          key={fType}
                          type="button"
                          onClick={() => setNewProduct({...newProduct, filmType: fType as any})}
                          className={`flex-1 py-2 px-1 rounded-lg font-bold text-[10px] transition-all ${newProduct.filmType === fType ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}
                        >
                          {fType}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Tipo de Produto</p>
                    <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold" value={newProduct.type} onChange={e => setNewProduct({...newProduct, type: e.target.value as any})}>
                      <option>Sacola</option>
                      <option>Saco</option>
                      <option>Envelope</option>
                      <option>Bobina</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Impressão</p>
                    <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                      {['Liso', 'Impresso'].map(pType => (
                        <button 
                          key={pType}
                          type="button"
                          onClick={() => setNewProduct({...newProduct, printType: pType as any})}
                          className={`flex-1 py-1.5 px-1 rounded-lg font-bold text-[10px] transition-all ${newProduct.printType === pType ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}
                        >
                          {pType}
                        </button>
                      ))}
                    </div>
                  </div>
                  {newProduct.printType === 'Impresso' && (
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase px-1">O que será impresso? *</p>
                      <input 
                        placeholder="ex: Logo 1 cor" 
                        required
                        className="w-full p-2.5 bg-white border-2 border-blue-100 rounded-xl focus:border-blue-500 outline-none shadow-sm" 
                        value={newProduct.printDescription} 
                        onChange={e => setNewProduct({...newProduct, printDescription: e.target.value})} 
                      />
                    </div>
                  )}
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-xs font-black text-slate-400 uppercase mb-4 text-center tracking-widest border-b border-slate-200 pb-2">Mistura Técnica (Total 100%)</p>
                  
                  <div className="space-y-6">
                    {(() => {
                      const baseMaterials = [newProduct.materialType || 'HD', 'LINEAR', '1° LINHA', 'REC'];
                      const activePigments = stock.filter(s => s.category === 'Pigmento' || (s.category === 'Matéria Prima' && !['HD', 'LINEAR', 'REC', 'BD', 'PP', 'BOPP'].some(n => s.name.toUpperCase().includes(n))));
                      
                      const allMaterials = [
                        ...baseMaterials.map(m => ({ id: `FIXED_${m}`, name: m, type: 'base' })),
                        ...activePigments.map(s => ({ id: s.id, name: s.name, type: 'pigment' }))
                      ];

                      const handleSliderChange = (id: string, newVal: number) => {
                        let mix = [...newProduct.materialMix];
                        const existingIdx = mix.findIndex(m => m.materialId === id);
                        const oldValue = existingIdx >= 0 ? mix[existingIdx].percentage : 0;
                        const delta = newVal - oldValue;

                        if (existingIdx >= 0) {
                          mix[existingIdx].percentage = newVal;
                        } else {
                          mix.push({ materialId: id, percentage: newVal });
                        }

                        const others = mix.filter(m => m.materialId !== id && m.percentage > 0);
                        const othersSum = others.reduce((acc, m) => acc + m.percentage, 0);

                        if (delta > 0) {
                          if (othersSum > 0) {
                            others.forEach(m => {
                              const share = m.percentage / othersSum;
                              m.percentage = Math.max(0, m.percentage - (delta * share));
                            });
                          }
                        } else {
                          const remainingToDistribute = Math.abs(delta);
                          if (othersSum > 0) {
                            others.forEach(m => {
                              const share = m.percentage / othersSum;
                              m.percentage += remainingToDistribute * share;
                            });
                          } else {
                            const target = allMaterials.find(m => m.id !== id);
                            if (target) {
                              const tIdx = mix.findIndex(m => m.materialId === target.id);
                              if (tIdx >= 0) mix[tIdx].percentage += remainingToDistribute;
                              else mix.push({ materialId: target.id, percentage: remainingToDistribute });
                            }
                          }
                        }

                        mix = mix.map(m => ({ ...m, percentage: Math.round(m.percentage * 10) / 10 })).filter(m => m.percentage > 0);
                        const finalSum = mix.reduce((acc, m) => acc + m.percentage, 0);
                        if (finalSum !== 100 && mix.length > 0) {
                          const diff = 100 - finalSum;
                          const largest = [...mix].sort((a,b) => b.percentage - a.percentage)[0];
                          largest.percentage = Math.round((largest.percentage + diff) * 10) / 10;
                        }
                        setNewProduct({ ...newProduct, materialMix: mix });
                      };

                      const visibleMaterials = allMaterials.filter(m => m.id.startsWith('FIXED_') || newProduct.materialMix.some(mix => mix.materialId === m.id));
                      const baseList = visibleMaterials.filter(m => m.type === 'base');
                      const pigmentList = visibleMaterials.filter(m => m.type === 'pigment');

                      const renderSlider = (mat: any) => {
                        const val = newProduct.materialMix.find(mix => mix.materialId === mat.id)?.percentage || 0;
                        return (
                          <div key={mat.id} className="space-y-1.5 p-2 bg-white rounded-xl shadow-sm border border-slate-100">
                            <div className="flex justify-between items-center px-1">
                              <div>
                                <span className={`text-[10px] font-black uppercase ${mat.type === 'pigment' ? 'text-indigo-600' : 'text-slate-500'}`}>{mat.name}</span>
                                {mat.type === 'pigment' && <span className="text-[9px] text-slate-400 ml-2">#{mat.id}</span>}
                              </div>
                              <span className="text-xs font-black text-blue-600">{val}%</span>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="100" 
                              step="0.1"
                              value={val}
                              onChange={e => handleSliderChange(mat.id, Number(e.target.value))}
                              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                          </div>
                        );
                      };

                      return (
                        <div className="space-y-4">
                          <div className="space-y-2">
                             <p className="text-[10px] font-bold text-slate-400 uppercase px-1">Materiais Base</p>
                             <div className="grid grid-cols-1 gap-2">
                               {baseList.map(renderSlider)}
                             </div>
                          </div>
                          
                          {pigmentList.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-[10px] font-bold text-indigo-400 uppercase px-1">Pigmentos e Aditivos</p>
                              <div className="grid grid-cols-1 gap-2">
                                {pigmentList.map(renderSlider)}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="pt-3 border-t border-slate-200">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-3">Adicionar Pigmentos/Aditivos</p>
                    <div className="flex flex-wrap gap-2">
                       {stock.filter(s => s.category === 'Pigmento' || (s.category === 'Matéria Prima' && !['HD', 'LINEAR', 'REC'].some(n => s.name.toUpperCase().includes(n))))
                        .filter(s => !newProduct.materialMix.some(m => m.materialId === s.id))
                        .map(s => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              const currentSum = newProduct.materialMix.reduce((acc, m) => acc + m.percentage, 0);
                              const newVal = currentSum >= 100 ? 0 : 5; // Start with 5% if space
                              setNewProduct({
                                ...newProduct, 
                                materialMix: [...newProduct.materialMix, { materialId: s.id, percentage: newVal }]
                              });
                            }}
                            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all"
                          >
                            + {s.name}
                          </button>
                        ))
                       }
                    </div>
                  </div>

                  {/* Validação Sum 100% */}
                  {(() => {
                    const total = newProduct.materialMix.reduce((acc, m) => acc + m.percentage, 0);
                    if (total > 0) {
                        return (
                            <div className={`mt-3 p-2 rounded-lg text-center text-[10px] font-black uppercase ${total === 100 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                Total da Mistura: {total}% {total !== 100 && ' (A soma deve ser 100%)'}
                            </div>
                        );
                    }
                    return null;
                  })()}
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white p-4 rounded-xl font-bold">Salvar no Catálogo</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

const SystemLogs = () => null;


interface ActiveProductionCardProps {
  entry: DailyProduction;
  onFinish: (id: string) => void | Promise<void>;
  onTap: (entry: DailyProduction) => void | Promise<void>;
  onDelete: (id: string) => void | Promise<void>;
  alarmEnabled: boolean;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const ActiveProductionCard: React.FC<ActiveProductionCardProps> = ({ entry, onFinish, onTap, onDelete, alarmEnabled, notify }) => {
  const [now, setNow] = useState(Date.now());
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, []);

  const lastLog = entry.logs && entry.logs.length > 0 
    ? entry.logs[entry.logs.length - 1] 
    : { timestamp: entry.startTime, count: entry.currentQuantity || 0 };

  const elapsedSeconds = (now - new Date(lastLog.timestamp).getTime()) / 1000;
  const projectedQuantity = lastLog.count + (elapsedSeconds * (entry.productionRate || 0));
  const displayQuantity = Math.min(entry.goalQuantity, Math.floor(projectedQuantity));
  const remaining = Math.max(0, entry.goalQuantity - displayQuantity);
  
  // Progresso da peça atual (0 a 100%)
  const unitProgress = (projectedQuantity % 1) * 100;
  const ppm = (entry.productionRate || 0) * 60;
  const timePerPieceSeconds = entry.productionRate && entry.productionRate > 0 ? (1 / entry.productionRate) : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-[40px] border border-slate-100 shadow-xl p-8 relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-8 relative z-10">
        <div>
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-md mb-2 inline-block shadow-sm">ATIVO AGORA</span>
          <h4 className="text-2xl font-black text-slate-900 tracking-tight">{entry.title}</h4>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-slate-400 text-xs font-bold tracking-tight">Iniciado em: {new Date(entry.startTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
            {(entry.itemsPerDrop || 1) > 1 && (
              <span className="bg-amber-100 text-amber-700 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">
                Queda {entry.itemsPerDrop === 2 ? 'Dupla' : entry.itemsPerDrop === 3 ? 'Tripla' : entry.itemsPerDrop === 4 ? 'Quádrupla' : `x${entry.itemsPerDrop}`}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            type="button"
            disabled={isDeleting}
            onClick={async (e) => {
              e.stopPropagation();
              if (window.confirm("ATENÇÃO: Deseja realmente EXCLUIR esta produção?")) {
                setIsDeleting(true);
                try {
                  await onDelete(entry.id);
                } catch (err) {
                  console.error("Erro ao excluir:", err);
                  notify("Erro ao excluir produção.", 'error');
                  setIsDeleting(false);
                }
              }
            }}
            className={`p-3 rounded-2xl transition-all flex items-center justify-center ${isDeleting ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-red-50 text-red-500 hover:bg-red-600 hover:text-white shadow-sm'}`}
            title="Excluir Ordem"
          >
            {isDeleting ? <Loader2 className="animate-spin" size={20} /> : <Trash2 size={20} />}
          </button>
          <button 
            type="button"
            onClick={() => onFinish(entry.id)}
            className="p-3 bg-slate-50 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 rounded-2xl transition-all shadow-sm flex items-center justify-center"
            title="Finalizar Ordem"
          >
            <CheckCircle2 size={24} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10 relative z-10">
         <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100/50">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">PRODUZIDO</p>
           <p className="text-2xl font-black text-slate-900 tabular-nums">{displayQuantity}</p>
         </div>
         <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100/50">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">RESTANTE</p>
           <p className="text-2xl font-black text-slate-900 tabular-nums">{remaining}</p>
         </div>
         <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100/50">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">PPM</p>
           <p className="text-2xl font-black text-blue-600 text-center tabular-nums">{ppm.toFixed(1)}</p>
         </div>
         <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100/50">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">TEMPO/PEÇA</p>
           <p className="text-sm font-black text-slate-700 text-center tabular-nums mt-1">
             {timePerPieceSeconds >= 60 
               ? `${(timePerPieceSeconds / 60).toFixed(1)} min` 
               : `${timePerPieceSeconds.toFixed(1)} seg`}
           </p>
         </div>
         <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 shadow-lg col-span-2 md:col-span-1">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">PREVISÃO TÉRMINO</p>
           <p className="text-xl font-black text-white text-center tabular-nums">
              {entry.estimatedEndTime 
                ? new Date(entry.estimatedEndTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                : '--:--'}
           </p>
         </div>
      </div>

      <div className="relative pt-2 h-44 mb-8">
        <button 
          onClick={() => onTap(entry)}
          className="w-full h-full bg-slate-50 hover:bg-blue-50 border-2 border-dashed border-slate-200 rounded-[32px] flex flex-col items-center justify-center transition-all group active:scale-[0.98] active:bg-blue-100 ring-offset-4 focus:ring-4 focus:ring-blue-100 outline-none"
        >
          <div className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center mb-3 group-hover:rotate-12 transition-transform">
             <Zap size={32} className="text-blue-600" />
          </div>
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">CLIQUE NO RITMO DA MÁQUINA</span>
          
          {/* Barra de progresso da peça atual */}
          <div className="mt-4 w-48 h-2 bg-slate-200 rounded-full overflow-hidden">
             <motion.div 
               animate={{ width: `${unitProgress}%` }}
               transition={{ duration: 0.2, ease: "linear" }}
               className="h-full bg-amber-400"
             />
          </div>
          <span className="text-[9px] font-black text-slate-400 uppercase mt-2">Progresso da peça atual: {Math.floor(unitProgress)}%</span>
        </button>
      </div>

      <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, (displayQuantity / entry.goalQuantity) * 100)}%` }}
          className="h-full bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.3)]"
        />
      </div>
      <div className="flex justify-between mt-2 px-1">
         <span className="text-[10px] font-black text-slate-400 tabular-nums">{Math.round((displayQuantity / entry.goalQuantity) * 100)}% GERAL</span>
         <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">META: {entry.goalQuantity}</span>
      </div>
    </motion.div>
  );
};

const ProductionMonitoring = ({ dailyProduction, onAddProduction, onUpdateProduction, onDeleteProduction, notify }: {
  dailyProduction: DailyProduction[],
  onAddProduction: (data: any) => Promise<any>,
  onUpdateProduction: (id: string, data: any) => Promise<any>,
  onDeleteProduction: (id: string) => Promise<any>,
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
}) => {
  const [activeArea, setActiveArea] = useState<'EXTRUSÃO' | 'FLEXOGRAFIA' | 'CORTE' | 'EXPEDIÇÃO'>('FLEXOGRAFIA');
  const [showAdd, setShowAdd] = useState(false);
  const [newProd, setNewProd] = useState({ title: '', goalQuantity: 0, itemsPerDrop: 1 });
  const [tapHistory, setTapHistory] = useState<number[]>([]);
  const [alarmEnabled, setAlarmEnabled] = useState(false);

  // Resetar calibração ao mudar de área
  useEffect(() => {
    setTapHistory([]);
  }, [activeArea]);

  const activeEntries = dailyProduction.filter(p => p.area === activeArea && p.status !== 'Finalizado');
  const historyEntries = dailyProduction.filter(p => p.area === activeArea && p.status === 'Finalizado');

  const handleTap = async (entry: DailyProduction) => {
    const now = Date.now();
    const newHistory = [now, ...tapHistory].slice(0, 12); // Aumentado para 12 para maior precisão progressiva
    setTapHistory(newHistory);
    
    let calculatedRate = entry.productionRate || 0;
    const multiplier = entry.itemsPerDrop || 1;
    
    // Só começa a calcular o ritmo após o 3º clique (pelo menos 2 intervalos de tempo)
    if (newHistory.length >= 3) {
      const diffs = [];
      for (let i = 0; i < newHistory.length - 1; i++) {
        diffs.push(newHistory[i] - newHistory[i+1]);
      }
      const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      // Ritmo = (Itens por Toque) / (Média de Segundos por Toque)
      calculatedRate = (multiplier * 1000) / avgDiff;
    }

    const currentQuantity = (entry.currentQuantity || 0) + multiplier;
    const remaining = entry.goalQuantity - currentQuantity;
    const secondsLeft = calculatedRate > 0 ? remaining / calculatedRate : 0;
    const estimatedEndTime = calculatedRate > 0 
      ? new Date(Date.now() + secondsLeft * 1000).toISOString() 
      : (entry.estimatedEndTime || null);

    // Verificar alarme
    if (alarmEnabled && currentQuantity >= entry.goalQuantity) {
      if ('Notification' in window && Notification.permission === 'granted') {
          new Notification("Produção Finalizada!", { body: `${entry.title} na área ${entry.area} concluído.` });
      } else {
          notify(`FINALIZADO: ${entry.title} (${entry.area})`, 'success');
      }
    }

    await onUpdateProduction(entry.id, {
      currentQuantity,
      productionRate: calculatedRate,
      estimatedEndTime,
      logs: [...(entry.logs || []).slice(-100), { timestamp: new Date().toISOString(), count: currentQuantity }]
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddProduction({
      area: activeArea,
      title: newProd.title,
      goalQuantity: newProd.goalQuantity,
      itemsPerDrop: newProd.itemsPerDrop,
      currentQuantity: 0,
      status: 'Ativo',
      startTime: new Date().toISOString(),
      productionRate: 0,
      logs: []
    });
    setNewProd({ title: '', goalQuantity: 0, itemsPerDrop: 1 });
    setShowAdd(false);
  };

  const handleFinish = async (id: string) => {
    await onUpdateProduction(id, { 
      status: 'Finalizado',
      endTime: new Date().toISOString()
    });
  };

  const areas = ['EXTRUSÃO', 'FLEXOGRAFIA', 'CORTE', 'EXPEDIÇÃO'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Monitoramento de Produção</h2>
          <p className="text-slate-500 font-medium">Controle de ritmo e volume em tempo real.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-blue-700 transition-all shadow-xl shadow-blue-100"
        >
          <Plus size={20} strokeWidth={3} /> NOVA ORDEM DIÁRIA
        </button>
      </div>

      <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm w-fit overflow-x-auto max-w-full">
        {areas.map(area => (
          <button
            key={area}
            onClick={() => setActiveArea(area as any)}
            className={`px-6 py-3 rounded-xl text-xs font-black transition-all whitespace-nowrap ${
              activeArea === area 
                ? 'bg-slate-900 text-white shadow-lg' 
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
            }`}
          >
            {area}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
               <Zap className="text-amber-500" size={16} /> Produção Ativa
             </h3>
             <button 
              onClick={() => {
                if ('Notification' in window && Notification.permission !== 'granted') {
                  Notification.requestPermission();
                }
                setAlarmEnabled(!alarmEnabled);
              }}
              className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg transition-all ${alarmEnabled ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}
             >
               <Bell size={12} /> {alarmEnabled ? 'Alarme Ligado' : 'Ligar Alarme'}
             </button>
          </div>

          {activeEntries.length === 0 ? (
            <div className="bg-white p-12 rounded-[40px] border-2 border-dashed border-slate-100 text-center">
              <Box className="mx-auto text-slate-100 mb-4" size={48} />
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Nenhuma produção ativa em {activeArea}</p>
            </div>
          ) : (
            activeEntries.map(entry => (
              <ActiveProductionCard 
                key={entry.id}
                entry={entry}
                onFinish={handleFinish}
                onTap={handleTap}
                onDelete={onDeleteProduction}
                alarmEnabled={alarmEnabled}
              />
            ))
          )}
        </div>

        <div className="space-y-6">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2">
            <Clock size={16} /> Histórico de Produção
          </h3>

          <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden min-h-[400px]">
            <div className="divide-y divide-slate-50">
              {historyEntries.length === 0 ? (
                <div className="p-20 text-center text-slate-400">
                  <p className="text-xs font-bold uppercase tracking-widest">Nenhum histórico disponível</p>
                </div>
              ) : (
                historyEntries.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()).map(h => (
                  <div key={h.id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div>
                      <h5 className="font-bold text-slate-800">{h.title}</h5>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] font-bold text-slate-400">{new Date(h.startTime).toLocaleDateString('pt-BR')}</span>
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{h.currentQuantity} Itens</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Ritmo Médio</p>
                         <p className="font-black text-slate-600">{(h.productionRate || 0).toFixed(2)}/seg</p>
                      </div>
                      <button 
                        onClick={() => {
                          if (window.confirm("Deseja excluir este registro do histórico?")) {
                            onDeleteProduction(h.id);
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        title="Excluir Histórico"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-[100]">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-md shadow-2xl border border-slate-100"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-black text-slate-900 uppercase">Novo Registro - {activeArea}</h3>
                <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
              </div>
              <form onSubmit={handleCreate} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Título do que está sendo feito</label>
                  <input 
                    required
                    placeholder="Ex: Bobina 40x60 Impressa"
                    className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-100 transition-all font-bold"
                    value={newProd.title}
                    onChange={e => setNewProd({...newProd, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Quantidade Total (Meta)</label>
                  <input 
                    type="number"
                    required
                    placeholder="Total de itens"
                    className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-100 transition-all font-bold"
                    value={newProd.goalQuantity || ''}
                    onChange={e => setNewProd({...newProd, goalQuantity: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Itens por Toque (Queda)</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4, 6, 8, 10, 12].map(num => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setNewProd({...newProd, itemsPerDrop: num})}
                        className={`p-3 rounded-xl border font-black text-xs transition-all ${
                          newProd.itemsPerDrop === num 
                            ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100' 
                            : 'bg-white text-slate-400 border-slate-100 hover:border-blue-200'
                        }`}
                      >
                        {num === 1 ? 'Simples' : num === 2 ? 'Dupla' : num === 3 ? 'Tripla' : num === 4 ? 'Quádrupla' : `x${num}`}
                      </button>
                    ))}
                  </div>
                </div>
                <button 
                  type="submit" 
                  className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                >
                  INICIAR MONITORAMENTO
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Finance = ({ boletos, finance, payments, clients, deliveryNotes, onAdd, onAddBulk, onUpdate, onDelete, onUpdateClient, onAddPayment, onDeletePayment, onAddManualDelivery, onDeleteManualDelivery, onGenerateBoleto, onDeleteBoleto, notify }: {
  boletos: AsaasBoleto[],
  finance: FinanceItem[],
  payments: Payment[],
  clients: Client[],
  deliveryNotes: DeliveryNote[],
  onAdd: (data: any) => Promise<any> | void,
  onAddBulk: (data: any[]) => Promise<any> | void,
  onUpdate: (id: string, data: any) => Promise<any> | void,
  onDelete: (id: string) => Promise<any> | void,
  onUpdateClient: (id: string, data: any) => Promise<any> | void,
  onAddPayment: (data: any) => Promise<any> | void,
  onDeletePayment: (id: string) => Promise<any> | void,
  onAddManualDelivery: (data: any) => Promise<any> | void,
  onDeleteManualDelivery: (id: string) => Promise<any> | void,
  onGenerateBoleto: (info: any) => void,
  onDeleteBoleto: (boleto: AsaasBoleto) => void,
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
}) => {
  const [activeTab, setActiveTab] = useState<'Geral' | 'Extrato' | 'Boletos'>('Geral');
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (activeTab === 'Boletos') {
      const syncBoletosWithSheet = async () => {
        if (isSyncing) return;
        setIsSyncing(true);
        try {
          const response = await fetch('https://docs.google.com/spreadsheets/d/e/2PACX-1vRc5nYLNHtexLmDecLUVTRKxQYxTlSKqD2bLnjPQk3i3ap79KiR3cwD8c3AqWPscVKJ0gzmS7iQ8RRy/pub?output=csv');
          if (!response.ok) throw new Error('Não foi possível carregar a planilha');
          
          const csvText = await response.text();
          const workbook = XLSX.read(csvText, { type: 'string' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const data: any[] = XLSX.utils.sheet_to_json(worksheet);

          for (const row of data) {
            const asaasId = row['ID Pagamento'];
            const sheetStatus = row['Status'];
            const description = row['Descrição'] || '';
            const saleMatch = description.match(/Venda #(\d+)/);
            const saleNumber = saleMatch ? saleMatch[1] : null;

            // Tenta encontrar por asaasId (mais preciso) ou por Número da Venda (Pedido)
            const bol = boletos.find(b => b.asaasId === asaasId) || 
                        (saleNumber ? boletos.find(b => b.orderId === saleNumber) : null);

            if (bol) {
              let newStatus = bol.status;
              // Mapeamento de Status do Asaas/Sheet para o nosso sistema
              if (sheetStatus === 'RECEIVED' || sheetStatus === 'CONFIRMED') newStatus = 'RECEIVED';
              else if (sheetStatus === 'PENDING') newStatus = 'PENDING';
              else if (sheetStatus === 'OVERDUE') newStatus = 'OVERDUE';
              else if (sheetStatus === 'CANCELLED') newStatus = 'CANCELLED';

              if (newStatus !== bol.status) {
                await updateDoc(doc(db, 'boletos', bol.id), { 
                  status: newStatus,
                  updatedAt: serverTimestamp() 
                });
              }
            }
          }
        } catch (error) {
          console.error('Erro na sincronização de boletos:', error);
        } finally {
          setIsSyncing(false);
        }
      };
      syncBoletosWithSheet();
    }
  }, [activeTab]);

  const [boletoSearch, setBoletoSearch] = useState('');
  const [boletoStatusFilter, setBoletoStatusFilter] = useState<'ALL' | 'PENDING' | 'RECEIVED' | 'OVERDUE'>('ALL');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [showAdd, setShowAdd] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showAddManualDelivery, setShowAddManualDelivery] = useState(false);
  
  const [newPayment, setNewPayment] = useState({
    clientId: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    method: 'PIX' as any,
    observation: ''
  });

  const [newManualDelivery, setNewManualDelivery] = useState({
    clientId: '',
    id: '', // N° da nota
    date: new Date().toISOString().split('T')[0],
    amount: 0,
    observation: ''
  });
  const [isImporting, setIsImporting] = useState(false);
  const [newItem, setNewItem] = useState({ 
    description: '', 
    value: 0, 
    dueDate: '', 
    status: 'Pendente', 
    type: 'Pagar', 
    category: 'Outros',
    orderNumber: '',
    invoiceNumber: ''
  });
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'Todos' | 'Receber' | 'Pagar'>('Todos');
  const [filterStatus, setFilterStatus] = useState<'Todos' | 'Pago' | 'Pendente' | 'Atrasado'>('Todos');

  // Proof Modal state
  const [selectedItemForProof, setSelectedItemForProof] = useState<FinanceItem | null>(null);
  const [proofFile, setProofFile] = useState<string>('');
  const [viewingProof, setViewingProof] = useState<FinanceItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);


  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState(false);

  const categories = ['Água', 'Energia', 'Funcionário', 'Matéria Prima', 'Venda', 'Outros'];

  const getStatus = (item: FinanceItem) => {
    if (item.status === 'Pago') return 'Pago';
    if (item.boletos && item.boletos.length > 0) {
      // Se tem boletos, o status depende dos boletos (ignorando os cancelados)
      const itemBoletos = boletos.filter(b => item.boletos?.includes(b.id) && b.status !== 'CANCELLED');
      if (itemBoletos.length > 0) {
        const allPaid = itemBoletos.every(b => b.status === 'RECEIVED' || b.status === 'CONFIRMED');
        if (allPaid) return 'Pago';
        const anyOverdue = itemBoletos.some(b => {
          const dueDate = new Date(b.dueDate + 'T23:59:59');
          return b.status !== 'RECEIVED' && b.status !== 'CONFIRMED' && dueDate < new Date();
        });
        if (anyOverdue) return 'Atrasado';
      }
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(item.dueDate);
    return dueDate < today ? 'Atrasado' : 'Pendente';
  };

  const filteredFinance = finance
    .filter(item => {
      const status = getStatus(item);
      const matchesSearch = item.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           (item.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (item.invoiceNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (item.orderNumber || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'Todos' || item.type === filterType;
      const matchesStatus = filterStatus === 'Todos' || status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    })
    .sort((a, b) => {
      const statusA = getStatus(a);
      const statusB = getStatus(b);
      if (statusA === 'Atrasado' && statusB !== 'Atrasado') return -1;
      if (statusA !== 'Atrasado' && statusB === 'Atrasado') return 1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        const mappedData = data.map((row: any) => {
          let dueDate = '';
          if (row['Data']) {
            const parts = String(row['Data']).split('/');
            if (parts.length === 3) {
              dueDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
            }
          }

          let value = 0;
          if (row['Valor']) {
            const valStr = String(row['Valor']).replace(/\./g, '').replace(',', '.');
            value = parseFloat(valStr) || 0;
          }

          return {
            orderNumber: String(row['Cód. Inter'] || row['Nº'] || ''),
            invoiceNumber: String(row['Nº boleto'] || row['NF-e'] || ''),
            description: `${row['Entidade'] || ''} - ${row['Descrição'] || ''}`.trim(),
            value,
            dueDate,
            status: (row['Situação'] === 'Confirmado' || row['Situação'] === 'Concretizada') ? 'Pago' : 'Pendente',
            type: 'Receber',
            category: row['Plano de c'] || 'Venda'
          };
        });

        await onAddBulk(mappedData);
        notify(`${mappedData.length} boletos importados com sucesso!`, 'success');
      } catch (error) {
        console.error('Erro ao importar Excel:', error);
        notify('Erro ao processar o arquivo Excel. Verifique o formato.', 'error');
      } finally {
        setIsImporting(false);
        e.target.value = '';
      }
    };

    reader.readAsBinaryString(file);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = Date.now().toString();
    await onAdd({ ...newItem, id });
    setShowAdd(false);
    setNewItem({ 
      description: '', value: 0, dueDate: '', status: 'Pendente', type: 'Pagar', category: 'Outros',
      orderNumber: '', invoiceNumber: ''
    });
  };

  const handleMarkAsPaid = async () => {
    if (!selectedItemForProof || !proofFile) return;
    await onUpdate(selectedItemForProof.id.toString(), { 
      status: 'Pago',
      proofName: proofFile
    });
    setSelectedItemForProof(null);
    setProofFile('');
  };

  const confirmDelete = async () => {
    if (deletePassword !== 'SouPlastic@2024') {
      setDeleteError(true);
      return;
    }
    if (itemToDelete) {
      await onDelete(itemToDelete);
      setItemToDelete(null);
      setDeletePassword('');
      setDeleteError(false);
    }
  };

  const quickAdd = (category: string) => {
    setNewItem({
      ...newItem,
      category,
      description: `Conta de ${category} - ${new Date().toLocaleDateString('pt-BR', { month: 'long' })}`,
      type: 'Pagar'
    });
    setShowAdd(true);
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayment.clientId || newPayment.amount <= 0) {
      notify('Preencha os campos obrigatórios.', 'error');
      return;
    }
    const client = clients.find(c => c.id === newPayment.clientId);
    const id = Date.now().toString();
    await onAddPayment({ 
      ...newPayment, 
      id, 
      clientName: client?.name || 'Cliente Desconhecido'
    });
    setShowAddPayment(false);
    setNewPayment({ 
      clientId: '', amount: 0, date: new Date().toISOString().split('T')[0], method: 'PIX', observation: ''
    });
  };

  const handleAddManualDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newManualDelivery.clientId || !newManualDelivery.id || newManualDelivery.amount <= 0) {
      notify('Preencha os campos obrigatórios.', 'error');
      return;
    }
    const client = clients.find(c => c.id === newManualDelivery.clientId);
    
    await onAddManualDelivery({
      id: newManualDelivery.id,
      clientId: newManualDelivery.clientId,
      clientName: client?.name || 'Cliente Desconhecido',
      date: newManualDelivery.date,
      totalValue: newManualDelivery.amount,
      observation: newManualDelivery.observation,
      isManual: true,
      items: [],
      orderId: 'Manual'
    });
    
    setShowAddManualDelivery(false);
    setNewManualDelivery({ 
      clientId: '', id: '', date: new Date().toISOString().split('T')[0], amount: 0, observation: ''
    });
    notify('Entrega manual registrada com sucesso!', 'success');
  };

  const getClientStatement = (clientId: string) => {
    const clientDeliveries = deliveryNotes.filter(dn => {
      // Comparar por nome se o link for antigo, mas preferencialmente por ID se existir client id no DN futuramente.
      // Atualmente parece que deliveryNote usa clientName
      const client = clients.find(c => c.id === clientId);
      return dn.clientName === client?.name;
    });

    const clientPayments = payments.filter(p => p.clientId === clientId);

    const timeline = [
      ...clientDeliveries.map(dn => ({
        type: 'Débito (Entrega)',
        date: dn.date,
        amount: dn.totalValue,
        description: `Nota de Entrega #${dn.id}`,
        id: dn.id,
        original: dn
      })),
      ...clientPayments.map(p => ({
        type: 'Crédito (Pagamento)',
        date: p.date,
        amount: p.amount,
        description: `Pagamento via ${p.method} ${p.observation ? `- ${p.observation}` : ''}`,
        id: p.id,
        original: p
      }))
    ].sort((a, b) => b.date.localeCompare(a.date));

    const totalDebits = clientDeliveries.reduce((acc, dn) => acc + dn.totalValue, 0);
    const totalCredits = clientPayments.reduce((acc, p) => acc + p.amount, 0);

    return { timeline, totalDebits, totalCredits, balance: totalDebits - totalCredits };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Financeiro</h2>
          <p className="text-slate-500 text-sm font-medium">Controle de caixa, boletos e extrato de clientes.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeTab === 'Geral' && (
            <>
              <button 
                onClick={() => setShowAdd(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg active:scale-95 font-bold text-xs uppercase tracking-widest"
              >
                <Plus size={18} /> Novo Boleto/Conta
              </button>
              <label className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg active:scale-95 cursor-pointer font-bold text-xs uppercase tracking-widest">
                {isImporting ? <Loader2 className="animate-spin" size={18} /> : <FileUp size={18} />}
                {isImporting ? 'Processando...' : 'Importar Excel'}
                <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleExcelImport} disabled={isImporting} />
              </label>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white p-1.5 rounded-[24px] border border-slate-100 shadow-sm inline-flex gap-1 mb-2">
        <button 
          onClick={() => setActiveTab('Geral')}
          className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'Geral' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Contas a Pagar/Receber
        </button>
        <button 
          onClick={() => setActiveTab('Extrato')}
          className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'Extrato' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Extrato de Clientes
        </button>
        <button 
          onClick={() => setActiveTab('Boletos')}
          className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'Boletos' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Boletos
        </button>
      </div>

      {activeTab === 'Geral' && (
        <>
          {/* Atalhos de Contas Básicas */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <p className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider">Lançamentos Rápidos (Contas Básicas)</p>
        <div className="flex flex-wrap gap-2">
          {['Água', 'Energia', 'Funcionário', 'Matéria Prima'].map(cat => (
            <button 
              key={cat}
              onClick={() => quickAdd(cat)}
              className="px-4 py-2 bg-slate-50 hover:bg-blue-50 hover:text-blue-600 border border-slate-200 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
            >
              <Plus size={14} /> {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Filtros e Pesquisa */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Pesquisar por descrição, categoria, NF-e ou Nº..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <select 
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
            value={filterType}
            onChange={e => setFilterType(e.target.value as any)}
          >
            <option value="Todos">Todos Tipos</option>
            <option value="Receber">Receber</option>
            <option value="Pagar">Pagar</option>
          </select>
          <select 
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as any)}
          >
            <option value="Todos">Todos Status</option>
            <option value="Pendente">Pendente</option>
            <option value="Atrasado">Atrasado</option>
            <option value="Pago">Pago</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 italic">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nº</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cliente / Descrição</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Data</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Situação</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Valor</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredFinance.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="bg-slate-50 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 text-slate-200">
                      <Search size={32} />
                    </div>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">Nenhum registro encontrado</p>
                  </td>
                </tr>
              ) : (
                filteredFinance.map((item, idx) => {
                  const status = getStatus(item);
                  return (
                    <tr key={item.id} className={`group hover:bg-slate-50/50 transition-colors ${idx % 2 === 1 ? 'bg-slate-50/30' : ''} ${status === 'Atrasado' ? 'bg-red-50/20' : ''}`}>
                      <td className="px-6 py-4 text-[10px] font-black text-slate-400 font-mono uppercase tracking-widest">
                        {item.orderNumber || item.id.slice(0, 8)}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs font-black text-slate-800 tracking-tighter uppercase">{item.description}</p>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest italic">{item.category || 'Outros'}</p>
                        {item.boletos && item.boletos.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {boletos.filter(b => item.boletos?.includes(b.id)).map(b => (
                              <a 
                                key={b.id} 
                                href={b.bankSlipUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-tighter shadow-sm ${b.status === 'RECEIVED' || b.status === 'CONFIRMED' ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white'}`}
                              >
                                {new Date(b.dueDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                              </a>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-slate-500 tabular-nums">
                        {new Date(item.dueDate).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button 
                          onClick={() => status === 'Pago' ? setViewingProof(item) : setSelectedItemForProof(item)}
                          className="transition-all active:scale-95"
                        >
                          {status === 'Pago' ? (
                            <span className="px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter shadow-sm inline-block bg-emerald-500 text-white">Pago</span>
                          ) : status === 'Atrasado' ? (
                            <span className="px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter shadow-sm inline-block bg-red-500 text-white animate-pulse">Atrasado</span>
                          ) : (
                            <span className="px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter shadow-sm inline-block bg-amber-500 text-white">Pendente</span>
                          )}
                        </button>
                      </td>
                      <td className={`px-6 py-4 text-sm font-black text-right tabular-nums tracking-tighter ${item.type === 'Receber' ? 'text-green-600' : 'text-red-500'}`}>
                        R$ {item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                          {item.type === 'Receber' && (
                            <button 
                              onClick={() => onGenerateBoleto({
                                id: item.id,
                                description: item.description,
                                value: item.value,
                                clientId: item.clientId,
                                orderId: item.orderId,
                                type: 'finance'
                              })}
                              className="p-2 bg-blue-600 text-white rounded-xl shadow-sm hover:scale-110 active:scale-95 transition-all"
                              title="Boleto Asaas"
                            >
                              <Receipt size={14} />
                            </button>
                          )}
                          <button 
                            onClick={() => status === 'Pago' ? setViewingProof(item) : setSelectedItemForProof(item)}
                            className="p-2 bg-amber-500 text-white rounded-xl shadow-sm hover:scale-110 active:scale-95 transition-all"
                            title="Comprovante"
                          >
                            <FileDown size={14} />
                          </button>
                          <button 
                            onClick={() => setItemToDelete(item.id)}
                            className="p-2 bg-red-600 text-white rounded-xl shadow-sm hover:scale-110 active:scale-95 transition-all"
                            title="Excluir"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          </div>
        </div>
        </>
      )}

      {activeTab === 'Extrato' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1 space-y-4">
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text"
                  placeholder="Buscar cliente..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  onChange={(e) => {
                    const search = e.target.value.toLowerCase();
                    // Filtro simples local para a lista lateral
                    const list = document.getElementById('client-list');
                    if (list) {
                      Array.from(list.children).forEach((child: any) => {
                        const name = child.getAttribute('data-name')?.toLowerCase() || '';
                        child.style.display = name.includes(search) ? 'block' : 'none';
                      });
                    }
                  }}
                />
              </div>
              <div id="client-list" className="space-y-1 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                {clients.sort((a,b) => a.name.localeCompare(b.name)).map(client => (
                  <button
                    key={client.id}
                    data-name={client.name}
                    onClick={() => setSelectedClientId(client.id)}
                    className={`w-full p-3 rounded-xl text-left transition-all ${selectedClientId === client.id ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-50 text-slate-600'}`}
                  >
                    <p className="text-xs font-black truncate">{client.fantasyName || client.name}</p>
                    <p className={`text-[9px] font-bold ${selectedClientId === client.id ? 'text-blue-100' : 'text-slate-400'}`}>CNPJ: {client.cnpj}</p>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="lg:col-span-3 space-y-6">
            {!selectedClientId ? (
              <div className="bg-white p-20 rounded-[40px] border-2 border-dashed border-slate-100 text-center flex flex-col items-center justify-center min-h-[500px]">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mb-6">
                  <Users size={40} />
                </div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-2">Selecione um Cliente</h3>
                <p className="text-slate-400 font-medium max-w-sm">Escolha um cliente na lista lateral para visualizar o extrato detalhado de entregas e pagamentos.</p>
              </div>
            ) : (() => {
              const { timeline, totalDebits, totalCredits, balance } = getClientStatement(selectedClientId);
              const client = clients.find(c => c.id === selectedClientId);

              return (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Entregue</p>
                      <p className="text-2xl font-black text-slate-900 leading-none">
                        R$ {totalDebits.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Pago</p>
                      <p className="text-2xl font-black text-emerald-600 leading-none">
                        R$ {totalCredits.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Saldo Devedor</p>
                      <p className={`text-2xl font-black leading-none ${balance > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                        R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden min-h-[400px]">
                    <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Extrato: {client?.name}</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Histórico de movimentações financeiras</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setNewManualDelivery({...newManualDelivery, clientId: selectedClientId});
                            setShowAddManualDelivery(true);
                          }}
                          className="p-3 bg-amber-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-amber-600 transition-all shadow-lg active:scale-95"
                        >
                          <Truck size={16} /> Adicionar Entrega
                        </button>
                        <button 
                          onClick={() => {
                            setNewPayment({...newPayment, clientId: selectedClientId});
                            setShowAddPayment(true);
                          }}
                          className="p-3 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg active:scale-95"
                        >
                          <Plus size={16} /> Lançar Pagamento
                        </button>
                      </div>
                    </div>
                    
                    <div className="divide-y divide-slate-50">
                      {timeline.length === 0 ? (
                        <div className="p-20 text-center text-slate-300 italic text-sm">Sem histórico de movimentações para este cliente.</div>
                      ) : (
                        timeline.map((item, idx) => (
                          <div key={idx} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-all group">
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.type.includes('Crédito') ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                {item.type.includes('Crédito') ? <DollarSign size={20} /> : <Truck size={20} />}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">
                                    {new Date(item.date).toLocaleDateString('pt-BR')}
                                  </span>
                                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${item.type.includes('Crédito') ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'}`}>
                                    {item.type}
                                  </span>
                                </div>
                                <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{item.description}</h4>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <p className={`text-sm font-black tabular-nums ${item.type.includes('Crédito') ? 'text-emerald-600' : 'text-slate-700'}`}>
                                {item.type.includes('Crédito') ? '+' : '-'} R$ {item.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                              {item.type.includes('Crédito') && (
                                <button 
                                  onClick={() => {
                                    if (item.type.includes('Crédito')) {
                                      onDeletePayment(item.id);
                                    } else if ((item.original as any).isManual) {
                                      onDeleteManualDelivery(item.id);
                                    }
                                  }}
                                  className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 rounded-lg"
                                  title="Excluir Registro"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {activeTab === 'Boletos' && (
        <div className="space-y-6 max-w-7xl mx-auto pb-20">
          {/* Header de Filtros - Design Pill com Dropdowns */}
          <div className="bg-white p-4 rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/20">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="text"
                  placeholder="Pesquisar por cliente, pedido, boleto ou descrição..."
                  className="w-full pl-14 pr-6 h-14 bg-slate-50 border-none rounded-[20px] outline-none focus:ring-2 focus:ring-blue-100 text-sm font-medium text-slate-600 placeholder:text-slate-400 transition-all"
                  value={boletoSearch}
                  onChange={(e) => setBoletoSearch(e.target.value)}
                />
              </div>
              
              <div className="flex gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:min-w-[180px]">
                  <select 
                    className="w-full h-14 px-5 bg-slate-50 border-none rounded-[20px] outline-none focus:ring-2 focus:ring-blue-100 text-xs font-black uppercase tracking-widest text-slate-600 appearance-none cursor-pointer"
                    onChange={(e) => {/* Futuro: Filtro de tipo */}}
                  >
                    <option value="ALL">Todos Tipos</option>
                    <option value="BOLETO">Boleto</option>
                    <option value="CREDIT_CARD">Cartão</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                </div>

                <div className="relative flex-1 lg:min-w-[200px]">
                  <select 
                    className="w-full h-14 px-5 bg-slate-50 border-none rounded-[20px] outline-none focus:ring-2 focus:ring-blue-100 text-xs font-black uppercase tracking-widest text-slate-600 appearance-none cursor-pointer"
                    value={boletoStatusFilter}
                    onChange={(e) => setBoletoStatusFilter(e.target.value as any)}
                  >
                    <option value="ALL">Todos Status</option>
                    <option value="PENDING">Pendentes</option>
                    <option value="RECEIVED">Pagas</option>
                    <option value="OVERDUE">Em Atraso</option>
                    <option value="CANCELLED">Cancelados</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                </div>
              </div>
            </div>
          </div>

          {/* Listagem de Resultados */}
          <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Cobranças Ativas</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Sincronizado via API Asaas</p>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
                {isSyncing ? <Loader2 className="animate-spin" size={14} /> : <Clock size={14} />}
                <span className="text-[11px] font-black uppercase tracking-widest">
                  {isSyncing ? 'Sincronizando...' : `${boletos.filter(b => b.status === 'PENDING').length} pendentes`}
                </span>
              </div>
            </div>

            <div className="bg-slate-50/30 rounded-[32px] border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 italic">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest min-w-[100px]">Nº / ID</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest min-w-[200px]">Cliente</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Data / Venc.</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Situação</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Valor</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {(() => {
                      const filtered = boletos.filter(bol => {
                        const matchesSearch = 
                          bol.clientName.toLowerCase().includes(boletoSearch.toLowerCase()) ||
                          bol.description.toLowerCase().includes(boletoSearch.toLowerCase()) ||
                          (bol.orderId && bol.orderId.toLowerCase().includes(boletoSearch.toLowerCase())) ||
                          (bol.asaasId && bol.asaasId.toLowerCase().includes(boletoSearch.toLowerCase()));

                        const isOverdue = bol.status !== 'RECEIVED' && bol.status !== 'CONFIRMED' && new Date(bol.dueDate + 'T23:59:59') < new Date();
                        
                        if (boletoStatusFilter === 'PENDING') return matchesSearch && bol.status === 'PENDING' && !isOverdue;
                        if (boletoStatusFilter === 'RECEIVED') return matchesSearch && (bol.status === 'RECEIVED' || bol.status === 'CONFIRMED');
                        if (boletoStatusFilter === 'OVERDUE') return matchesSearch && isOverdue;
                        if (boletoStatusFilter === 'CANCELLED') return matchesSearch && bol.status === 'CANCELLED';
                        return matchesSearch;
                      });

                      if (filtered.length === 0) {
                        return (
                          <tr>
                            <td colSpan={6} className="p-32 text-center">
                              <div className="w-20 h-20 bg-slate-50 rounded-[32px] flex items-center justify-center text-slate-200 mx-auto mb-6">
                                <Search size={40} />
                              </div>
                              <h4 className="text-lg font-bold text-slate-400 mb-2">Sem resultados</h4>
                              <p className="text-slate-300 text-sm font-medium">Não encontramos nada com esses filtros.</p>
                            </td>
                          </tr>
                        );
                      }

                      return filtered.map((bol, idx) => {
                        const isOverdue = bol.status !== 'RECEIVED' && bol.status !== 'CONFIRMED' && bol.status !== 'CANCELLED' && new Date(bol.dueDate + 'T23:59:59') < new Date();
                        
                        return (
                          <tr key={bol.id} className={`hover:bg-slate-50/80 transition-all group ${idx % 2 === 1 ? 'bg-slate-50/20' : ''}`}>
                            <td className="px-6 py-4">
                              <p className="text-[11px] font-black text-slate-400 uppercase font-mono">
                                {bol.orderId ? `#${bol.orderId}` : bol.id.slice(0, 8)}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <div>
                                <h4 className={`text-sm font-bold tracking-tight ${bol.status === 'CANCELLED' ? 'text-slate-400 line-through font-medium' : 'text-slate-800'}`}>
                                  {bol.clientName}
                                </h4>
                                <p className="text-[10px] text-slate-400 font-medium truncate max-w-[250px] uppercase">
                                  {bol.description}
                                </p>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <p className={`text-xs font-bold ${isOverdue ? 'text-red-500' : 'text-slate-600'}`}>
                                {new Date(bol.dueDate + 'T12:00:00').toLocaleDateString('pt-BR')}
                              </p>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter shadow-sm inline-block ${
                                bol.status === 'RECEIVED' ? 'bg-emerald-500 text-white' : 
                                bol.status === 'CONFIRMED' ? 'bg-emerald-500 text-white' : 
                                bol.status === 'CANCELLED' ? 'bg-slate-300 text-white' :
                                isOverdue ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
                              }`}>
                                {bol.status === 'RECEIVED' ? 'Pago' : 
                                 bol.status === 'CONFIRMED' ? 'Pago' : 
                                 bol.status === 'CANCELLED' ? 'Cancelado' : 
                                 isOverdue ? 'Atrasado' : 'Pendente'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <p className="text-sm font-black text-slate-900 tracking-tighter">
                                R$ {bol.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-center gap-1.5">
                                <button 
                                  className="w-8 h-8 bg-blue-500 text-white flex items-center justify-center rounded-lg shadow-sm hover:bg-blue-600 transition-all active:scale-95"
                                  onClick={() => window.open(bol.bankSlipUrl, '_blank')}
                                  title="Ver PDF"
                                >
                                  <FileText size={14} />
                                </button>
                                <button 
                                  onClick={() => {
                                    navigator.clipboard.writeText(bol.bankSlipUrl);
                                    notify('Link copiado!', 'success');
                                  }}
                                  className="w-8 h-8 bg-amber-500 text-white flex items-center justify-center rounded-lg shadow-sm hover:bg-amber-600 transition-all active:scale-95"
                                  title="Copiar Link"
                                >
                                  <Copy size={14} />
                                </button>
                                <button 
                                  onClick={() => {
                                    console.log("Solicitando cancelamento (Finance):", bol);
                                    onDeleteBoleto(bol);
                                  }}
                                  className="w-8 h-8 bg-red-500 text-white flex items-center justify-center rounded-lg shadow-sm hover:bg-red-600 transition-all active:scale-95"
                                  title={bol.status === 'CANCELLED' ? "Excluir" : "Cancelar"}
                                >
                                  {bol.status === 'CANCELLED' ? <Trash2 size={14} /> : <X size={14} />}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showAddPayment && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-8 w-[95%] max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                    <DollarSign size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 leading-none">Lançar Pagamento</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Entrada de valor em caixa</p>
                  </div>
                </div>
                <button onClick={() => setShowAddPayment(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddPayment} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Cliente</label>
                  <select 
                    required
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm"
                    value={newPayment.clientId}
                    onChange={e => setNewPayment({...newPayment, clientId: e.target.value})}
                  >
                    <option value="">Selecione o Cliente</option>
                    {clients.sort((a,b) => a.name.localeCompare(b.name)).map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Valor (R$)</label>
                    <input 
                      type="number"
                      step="0.01"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-black text-slate-900"
                      value={newPayment.amount || ''}
                      onChange={e => setNewPayment({...newPayment, amount: Number(e.target.value)})}
                      placeholder="0,00"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Data</label>
                    <input 
                      type="date"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                      value={newPayment.date}
                      onChange={e => setNewPayment({...newPayment, date: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Método</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['PIX', 'Boleto', 'Dinheiro', 'Transferência', 'Cartão'].map(method => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setNewPayment({...newPayment, method: method as any})}
                        className={`p-2 rounded-xl text-[10px] font-black uppercase tracking-tight border transition-all ${newPayment.method === method ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg' : 'bg-white text-slate-400 border-slate-100 hover:border-emerald-200'}`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Observação (Opcional)</label>
                  <textarea 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-sm"
                    rows={3}
                    placeholder="Ex: Ref. Nota de Entrega #001..."
                    value={newPayment.observation}
                    onChange={e => setNewPayment({...newPayment, observation: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl mt-4"
                >
                  Confirmar Recebimento
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Lançar Entrega Manual/Antiga */}
      <AnimatePresence>
        {showAddManualDelivery && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-8 w-[95%] max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                    <Truck size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 leading-none">Adicionar Entrega</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Lançamento de débito manual</p>
                  </div>
                </div>
                <button onClick={() => setShowAddManualDelivery(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddManualDelivery} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Cliente</label>
                  <select 
                    required
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-bold text-sm"
                    value={newManualDelivery.clientId}
                    onChange={e => setNewManualDelivery({...newManualDelivery, clientId: e.target.value})}
                  >
                    <option value="">Selecione o Cliente</option>
                    {clients.sort((a,b) => a.name.localeCompare(b.name)).map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Nº da Nota / Referência</label>
                  <input 
                    type="text"
                    required
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                    placeholder="Ex: Nota #123 ou Saldo Inicial"
                    value={newManualDelivery.id}
                    onChange={e => setNewManualDelivery({...newManualDelivery, id: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Valor Total (R$)</label>
                    <input 
                      type="number"
                      step="0.01"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-black text-slate-900"
                      value={newManualDelivery.amount || ''}
                      onChange={e => setNewManualDelivery({...newManualDelivery, amount: Number(e.target.value)})}
                      placeholder="0,00"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Data</label>
                    <input 
                      type="date"
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                      value={newManualDelivery.date}
                      onChange={e => setNewManualDelivery({...newManualDelivery, date: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-1">Observação (Opcional)</label>
                  <textarea 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-medium text-sm"
                    rows={2}
                    placeholder="Detalhes adicionais..."
                    value={newManualDelivery.observation}
                    onChange={e => setNewManualDelivery({...newManualDelivery, observation: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl mt-4"
                >
                  Registrar Débito
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Comprovante */}
      <AnimatePresence>
        {selectedItemForProof && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 w-[95%] max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Anexar Comprovante</h3>
                <button onClick={() => { setSelectedItemForProof(null); setProofFile(''); }} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-xl mb-6 border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Item</p>
                <p className="font-bold text-slate-800">{selectedItemForProof.description}</p>
                <p className="text-sm font-bold text-blue-600 mt-1">R$ {selectedItemForProof.value.toLocaleString('pt-BR')}</p>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Nº Pedido:</span>
                    <span className="font-bold text-slate-800">{selectedItemForProof.orderNumber || '-'}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Descrição:</span>
                    <span className="font-bold text-slate-800">{selectedItemForProof.description}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Valor:</span>
                    <span className="font-bold text-slate-900">R$ {selectedItemForProof.value.toLocaleString('pt-BR')}</span>
                  </div>
                </div>

                <p className="text-sm text-slate-600">Para marcar este boleto como **Pago**, você precisa anexar o comprovante de pagamento.</p>
                
                <label className="block">
                  <div className={`
                    border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer
                    ${proofFile ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:border-blue-500 hover:bg-blue-50'}
                  `}>
                    {proofFile ? (
                      <div className="flex flex-col items-center gap-2 text-green-600">
                        <CheckCircle2 size={32} />
                        <p className="font-bold text-sm">{proofFile}</p>
                        <button onClick={(e) => { e.preventDefault(); setProofFile(''); }} className="text-xs text-red-500 underline">Remover</button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <FileUp size={32} />
                        <p className="font-bold text-sm">Clique para selecionar o arquivo</p>
                        <p className="text-xs">PDF, JPG ou PNG</p>
                      </div>
                    )}
                    <input 
                      type="file" 
                      className="hidden" 
                      onChange={(e) => setProofFile(e.target.files?.[0]?.name || '')} 
                    />
                  </div>
                </label>

                <div className="grid grid-cols-2 gap-3 mt-6">
                  <button 
                    onClick={() => { setSelectedItemForProof(null); setProofFile(''); }}
                    className="w-full p-4 rounded-xl font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all"
                  >
                    Fechar
                  </button>
                  <button 
                    disabled={!proofFile}
                    onClick={handleMarkAsPaid}
                    className={`
                      w-full p-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2
                      ${proofFile ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-slate-50 text-slate-300 cursor-not-allowed'}
                    `}
                  >
                    <CheckCircle2 size={20} /> Pagar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Visualização de Comprovante */}
      <AnimatePresence>
        {viewingProof && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 w-[95%] max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Detalhes do Boleto</h3>
                <button onClick={() => setViewingProof(null)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="bg-green-50 p-6 rounded-2xl border border-green-100 text-center mb-6">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Paperclip size={32} />
                </div>
                <p className="font-bold text-slate-800 mb-1">{viewingProof.proofName}</p>
                <p className="text-xs text-slate-500 italic">Arquivo anexado em: {new Date().toLocaleDateString('pt-BR')}</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Nº Pedido:</span>
                  <span className="font-bold text-slate-800">{viewingProof.orderNumber || '-'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Categoria:</span>
                  <span className="font-bold text-slate-800">{viewingProof.category || 'Outros'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Descrição:</span>
                  <span className="font-bold text-slate-800">{viewingProof.description}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Valor Pago:</span>
                  <span className="font-bold text-green-600">R$ {viewingProof.value.toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Data Vencimento:</span>
                  <span className="font-bold text-slate-800">{new Date(viewingProof.dueDate).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>

              <button 
                onClick={() => setViewingProof(null)}
                className="w-full mt-8 bg-slate-900 text-white p-4 rounded-xl font-bold hover:bg-slate-800 transition-colors"
              >
                Fechar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Confirmação de Exclusão */}
      <AnimatePresence>
        {itemToDelete && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 w-[95%] max-w-sm shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-red-600">Confirmar Exclusão</h3>
                <button onClick={() => { setItemToDelete(null); setDeletePassword(''); setDeleteError(false); }} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-slate-600">Esta ação é irreversível. Por favor, digite a senha de segurança para continuar.</p>
                
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Senha de Segurança</label>
                  <input 
                    type="password"
                    placeholder="Digite a senha..."
                    className={`w-full p-4 bg-slate-50 border rounded-xl outline-none focus:ring-2 transition-all ${deleteError ? 'border-red-500 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-200'}`}
                    value={deletePassword}
                    onChange={(e) => { setDeletePassword(e.target.value); setDeleteError(false); }}
                    onKeyDown={(e) => e.key === 'Enter' && confirmDelete()}
                    autoFocus
                  />
                  {deleteError && <p className="text-xs text-red-500 mt-1 font-bold">Senha incorreta!</p>}
                </div>

                <div className="grid grid-cols-2 gap-3 mt-6">
                  <button 
                    onClick={() => { setItemToDelete(null); setDeletePassword(''); setDeleteError(false); }}
                    className="w-full p-4 rounded-xl font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={confirmDelete}
                    className="w-full p-4 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 w-[95%] max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Novo Lançamento</h3>
                <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
              </div>
              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      type="button"
                      onClick={() => setNewItem({...newItem, type: 'Receber' as any})}
                      className={`p-2 rounded-xl font-bold border ${newItem.type === 'Receber' ? 'bg-green-50 border-green-200 text-green-600' : 'border-slate-200 text-slate-400'}`}
                    >
                      Receber
                    </button>
                    <button 
                      type="button"
                      onClick={() => setNewItem({...newItem, type: 'Pagar' as any})}
                      className={`p-2 rounded-xl font-bold border ${newItem.type === 'Pagar' ? 'bg-red-50 border-red-200 text-red-600' : 'border-slate-200 text-slate-400'}`}
                    >
                      Pagar
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                  <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    value={newItem.category}
                    onChange={e => setNewItem({...newItem, category: e.target.value})}
                  >
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
                  <input 
                    required
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    value={newItem.description}
                    onChange={e => setNewItem({...newItem, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nº Pedido</label>
                    <input 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      value={newItem.orderNumber}
                      onChange={e => setNewItem({...newItem, orderNumber: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
                    <input 
                      type="number"
                      step="0.01"
                      required
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      value={newItem.value}
                      onChange={e => setNewItem({...newItem, value: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Vencimento</label>
                    <input 
                      type="date"
                      required
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      value={newItem.dueDate}
                      onChange={e => setNewItem({...newItem, dueDate: e.target.value})}
                    />
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">
                  Salvar Lançamento
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Quotes = ({ quotes, clients, onAdd, onDelete, onApprove, notify }: { 
  quotes: Quote[], 
  clients: Client[],
  onAdd: (data: any) => Promise<any>,
  onDelete: (id: string) => Promise<any>,
  onApprove: (quote: Quote) => Promise<void>,
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [isApproving, setIsApproving] = useState<string | null>(null);
  const [newQuote, setNewQuote] = useState<Partial<Quote>>({
    clientId: '',
    clientName: '',
    clientCnpj: '',
    items: [],
    deliveryTime: '15/20 dias após aprovação do orçamento e arte.',
    paymentTerms: 'A combinar.',
    signalAmount: '(30%) R$ ******* (PIX CNPJ: 21.294.666/0001-70)',
    validity: '',
    introText: 'Segue orçamento solicitado, SACO em CRISTAL PP, com impressão, quantidade e medidas abaixo:'
  });
  const [newItem, setNewItem] = useState<QuoteItem>({
    description: '',
    model: 'SACO',
    width: '',
    height: '',
    thickness: '',
    color: '',
    quantity: 0,
    unitPrice: 0,
    total: 0
  });

  const addItemToQuote = () => {
    if (!newItem.description.trim()) {
      notify("Por favor, informe a descrição do item.", 'error');
      return;
    }
    const total = Number(newItem.quantity) * Number(newItem.unitPrice || 0);
    setNewQuote(prev => ({
      ...prev,
      items: [...(prev.items || []), { ...newItem, total }]
    }));
    setNewItem({
      description: '',
      model: newItem.model,
      width: '',
      height: '',
      thickness: '',
      color: '',
      quantity: 0,
      unitPrice: 0,
      total: 0
    });
  };

  const removeItemFromQuote = (index: number) => {
    setNewQuote(prev => ({
      ...prev,
      items: (prev.items || []).filter((_, i) => i !== index)
    }));
  };

  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuote.clientId) return notify("Selecione um cliente.", 'error');
    if (!newQuote.items || newQuote.items.length === 0) return notify("Adicione itens.", 'error');

    try {
      const lastNumber = quotes.length > 0 ? Math.max(...quotes.map(q => parseInt(q.quoteNumber) || 0)) : 2025000;
      const quoteNumber = (lastNumber + 1).toString();
      const totalValue = newQuote.items.reduce((acc, item) => acc + item.total, 0);
      const now = new Date();

      await onAdd({
        ...newQuote,
        quoteNumber,
        totalValue,
        date: now.toLocaleDateString('pt-BR'),
        time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        status: 'Pendente',
        createdAt: now.toISOString()
      });
      setShowAdd(false);
      setNewQuote({
        clientId: '',
        clientName: '',
        clientCnpj: '',
        items: [],
        deliveryTime: '15/20 dias após aprovação do orçamento e arte.',
        paymentTerms: 'A combinar.',
        signalAmount: '(30%) R$ ******* (PIX CNPJ: 21.294.666/0001-70)',
        validity: '',
        introText: 'Segue orçamento solicitado, SACO em CRISTAL PP, com impressão, quantidade e medidas abaixo:'
      });
      notify("Orçamento salvo com sucesso!", 'success');
    } catch (err) {
      notify("Erro ao salvar: " + (err as Error).message, 'error');
    }
  };

  const generatePDF = (quote: Quote) => {
    const doc = new jsPDF() as any;
    const margin = 20;
    const pageWidth = doc.internal.pageSize.width;
    const brandBlue: [number, number, number] = [0, 51, 102];
    
    // --- HEADER ---
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, pageWidth, 18, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("Orçamento", pageWidth / 2, 12, { align: "center" });

    // --- BRANDING ---
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.setFontSize(24);
    doc.text("SOUPLASTIC", margin, 32);
    doc.setFontSize(8);
    doc.setTextColor(80);
    doc.setFont("helvetica", "normal");
    doc.text("CNPJ: 21.294.666/0001-70", margin, 37);
    doc.text("Insc. Est.: 145.991.683.116", margin, 41);

    // --- DATE ---
    const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const d = new Date(quote.createdAt); // Usa a data de criação do orçamento
    const timeStr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    doc.setTextColor(0);
    doc.setFontSize(10);
    doc.text(`São Paulo, ${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()} às ${timeStr}.`, pageWidth - margin, 55, { align: "right" });

    // --- CLIENT ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(quote.clientName.toUpperCase(), margin, 65);

    // --- INTRO ---
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const intro = quote.introText || `Segue orçamento solicitado, PRODUTO em CRISTAL PP, com impressão, quantidade e medidas abaixo:`;
    const introLines = doc.splitTextToSize(intro, pageWidth - (margin * 2));
    doc.text(introLines, margin, 78);

    // --- TABLE ---
    const tableData = quote.items.map(item => [
      item.quantity.toLocaleString('pt-BR'),
      `${item.model} ${item.description}`,
      `${item.width}x${item.height}x${item.thickness}`,
      item.color,
      item.unitPrice === 'a consultar' ? 'a consultar' : `R$ ${Number(item.unitPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      `R$ ${item.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
    ]);

    autoTable(doc, {
      startY: 78 + (introLines.length * 5),
      margin: { left: margin, right: margin },
      head: [['Quant.', 'Modelo / Descrição', 'Dimensões', 'Cor', 'Preço Unit.', 'Total']],
      body: tableData,
      theme: 'plain',
      headStyles: { 
        fontStyle: 'bold', 
        textColor: [0, 0, 0], 
        fontSize: 9, 
        cellPadding: { top: 4, bottom: 4, left: 1, right: 1 } 
      },
      styles: { 
        fontSize: 9, 
        cellPadding: { top: 4, bottom: 4, left: 1, right: 1 },
        textColor: [0, 0, 0],
        halign: 'left',
        lineWidth: 0,
        overflow: 'linebreak'
      },
      columnStyles: {
        0: { cellWidth: 15, halign: 'left' }, // Quant
        1: { cellWidth: 'auto', halign: 'left' }, // Modelo / Descrição
        2: { cellWidth: 30, halign: 'center' }, // Dimensões
        3: { cellWidth: 15, halign: 'center' }, // Cor
        4: { fontStyle: 'bold', cellWidth: 22, halign: 'right' }, // Preço Unit
        5: { fontStyle: 'bold', halign: 'right', cellWidth: 25 } // Total
      }
    });

    let currentY = (doc as any).lastAutoTable.finalY + 12;

    const checkPageBreak = (needed: number) => {
      const pageHeight = doc.internal.pageSize.height;
      if (currentY + needed > pageHeight - 30) {
        doc.addPage();
        currentY = 25; // Volta pro topo com uma margem
        return true;
      }
      return false;
    };

    // --- CONDITIONS ---
    const conditions = [
      { label: "Prazo de entrega:", value: quote.deliveryTime },
      { label: "Pagamento:", value: quote.paymentTerms },
      { label: "Confirmação com sinal:", value: quote.signalAmount },
      { label: "Clichê:", value: "O clichê pertence ao cliente e possui um custo (ao cliente) separado para sua confecção." },
      { label: "Validade da proposta:", value: quote.validity || "7 dias" }
    ];

    conditions.forEach(c => {
      const labelWidth = doc.getTextWidth(c.label) + 4;
      const valueLines = doc.splitTextToSize(c.value, pageWidth - margin - margin - labelWidth);
      const neededHeight = (valueLines.length * 6) + 2;
      
      checkPageBreak(neededHeight);

      doc.setFont("helvetica", "bold");
      doc.text(c.label, margin, currentY);
      
      doc.setFont("helvetica", "normal");
      doc.text(valueLines, margin + labelWidth, currentY);
      
      currentY += neededHeight;
    });

    // --- RULES/TERMS ---
    currentY += 8;
    checkPageBreak(15);
    doc.setFont("helvetica", "bold");
    doc.text("Termos Gerais:", margin, currentY);
    currentY += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    
    const terms = [
      "1º - A quantidade solicitada poderá sofrer uma variação de até 15% para mais ou para menos.",
      "2º - Dimensão e espessura, a variação será de aproximadamente de 10%.",
      "3º - Reservamo-nos o direito de não aceitar devoluções salvo quando da ocorrência de irregularidades no nosso serviço, o que deve ocorrer em até 24 horas do recebimento.",
      "4º - Reservamo-nos o direito de reajustar os preços deste pedido. O reajuste só pode ocorrer com aprovação do comprador.",
      "5º - O prazo de entrega é contado a partir da aprovação do orçamento e layout.",
      "6º - No caso de ser utilizado transportadora, o valor do frete será por conta do cliente."
    ];

    terms.forEach(term => {
      const lines = doc.splitTextToSize(term, pageWidth - (margin * 2));
      const neededHeight = (lines.length * 5) + 2;
      
      checkPageBreak(neededHeight);

      doc.text(lines, margin, currentY);
      currentY += neededHeight;
    });

    // --- SIGNATURE ---
    // Garante que a assinatura tenha espaço, se não, pula página
    const signatureSpaceNeeded = 30;
    if (currentY + signatureSpaceNeeded > doc.internal.pageSize.height - 20) {
      doc.addPage();
      currentY = 40;
    } else {
      currentY = Math.max(currentY + 20, 265); // Tenta manter no rodapé se houver espaço, ou logo abaixo se for página nova
    }

    const signatureY = currentY > 265 ? currentY : 275; 
    doc.setDrawColor(180);
    doc.line(margin + 40, signatureY, pageWidth - margin - 40, signatureY);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("ASSINATURA DO CLIENTE", pageWidth / 2, signatureY + 6, { align: "center" });

    doc.save(`Orcamento_${quote.quoteNumber}.pdf`);
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Orçamentos</h1>
          <p className="text-slate-500">Gere e gerencie orçamentos para seus clientes.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg"
        >
          <Plus size={20} /> Novo Orçamento
        </button>
      </header>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 italic">
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nº / ID</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cliente</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Data</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Total</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {quotes.length === 0 ? (
               <tr>
                <td colSpan={6} className="px-6 py-20 text-center">
                  <div className="bg-slate-50 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 text-slate-200">
                    <FileText size={32} />
                  </div>
                  <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">Nenhum orçamento encontrado</p>
                </td>
              </tr>
            ) : (
              quotes.map((quote, idx) => (
                <tr key={quote.id} className={`group hover:bg-slate-50/50 transition-colors ${idx % 2 === 1 ? 'bg-slate-50/30' : ''}`}>
                  <td className="px-6 py-4 font-black text-[11px] text-slate-400 font-mono tracking-widest uppercase truncate max-w-[80px]">
                    #{quote.quoteNumber || quote.id.slice(0, 6)}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-black text-slate-800 text-xs tracking-tighter uppercase">{quote.clientName}</p>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{quote.items?.length || 0} Itens</p>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-500 tabular-nums">{quote.date}</td>
                  <td className="px-6 py-4 text-right">
                    <p className="text-sm font-black text-blue-600 tracking-tighter tabular-nums">
                      R$ {quote.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter shadow-sm inline-block ${
                      quote.status === 'Aprovado' ? 'bg-emerald-500 text-white' : 
                      quote.status === 'Recusado' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
                    }`}>
                      {quote.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                      {quote.status === 'Pendente' && (
                         <button 
                          onClick={() => {
                            if (window.confirm("Aprovar orçamento?")) {
                              onApprove(quote);
                            }
                          }}
                          className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-sm hover:scale-110 active:scale-95 transition-all"
                          title="Aprovar"
                        >
                          <Check size={18} />
                        </button>
                      )}
                      <button 
                        onClick={() => generatePDF(quote)}
                        className="p-2.5 bg-blue-600 text-white rounded-xl shadow-sm hover:scale-110 active:scale-95 transition-all"
                        title="PDF"
                      >
                        <FileDown size={18} />
                      </button>
                      <button 
                        onClick={() => onDelete(quote.id)}
                        className="p-2.5 bg-red-600 text-white rounded-xl shadow-sm hover:scale-110 active:scale-95 transition-all"
                        title="Excluir"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>


      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[32px] p-8 w-full max-w-4xl shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Novo Orçamento</h3>
                <button onClick={() => setShowAdd(false)} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateQuote} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Cliente</label>
                    <select 
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={newQuote.clientId}
                      onChange={e => {
                        const client = clients.find(c => c.id === e.target.value);
                        setNewQuote({...newQuote, clientId: client?.id, clientName: client?.name, clientCnpj: client?.cnpj});
                      }}
                    >
                      <option value="">Selecione...</option>
                      {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">CNPJ</label>
                    <input disabled className="w-full p-4 bg-slate-100 rounded-2xl font-bold text-slate-500" value={newQuote.clientCnpj || ''} />
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-[24px]">
                  <h4 className="font-bold mb-4">Itens</h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <input 
                      placeholder="Descrição"
                      className="p-3 bg-white border border-slate-200 rounded-xl outline-none"
                      value={newItem.description}
                      onChange={e => setNewItem({...newItem, description: e.target.value})}
                    />
                    <select 
                      className="p-3 bg-white border border-slate-200 rounded-xl outline-none"
                      value={newItem.model}
                      onChange={e => setNewItem({...newItem, model: e.target.value})}
                    >
                      <option value="SACO">SACO</option>
                      <option value="SACOLA">SACOLA</option>
                      <option value="BOBINA">BOBINA</option>
                    </select>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 col-span-2">
                      <div className="relative">
                        <span className="absolute -top-2 left-2 px-1 bg-slate-50 text-[8px] font-bold text-slate-400">LARGURA</span>
                        <input 
                          type="text"
                          placeholder="Largura (ex: 66+4)"
                          className="w-full p-4 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold"
                          value={newItem.width || ''}
                          onChange={e => setNewItem({...newItem, width: e.target.value})}
                        />
                      </div>
                      <div className="relative">
                        <span className="absolute -top-2 left-2 px-1 bg-slate-50 text-[8px] font-bold text-slate-400">ALTURA</span>
                        <input 
                          type="text"
                          placeholder="Altura"
                          className="w-full p-4 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold"
                          value={newItem.height || ''}
                          onChange={e => setNewItem({...newItem, height: e.target.value})}
                        />
                      </div>
                      <div className="relative">
                        <span className="absolute -top-2 left-2 px-1 bg-slate-50 text-[8px] font-bold text-slate-400">ESPESSURA (MICRA)</span>
                        <input 
                          type="text"
                          placeholder="Micra"
                          className="w-full p-4 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold"
                          value={newItem.thickness || ''}
                          onChange={e => setNewItem({...newItem, thickness: e.target.value})}
                        />
                      </div>
                    </div>
                    <input 
                      placeholder="Cor"
                      className="p-3 bg-white border border-slate-200 rounded-xl outline-none"
                      value={newItem.color}
                      onChange={e => setNewItem({...newItem, color: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     <input 
                      type="number"
                      placeholder="Quantidade"
                      className="p-3 bg-white border border-slate-200 rounded-xl outline-none"
                      value={newItem.quantity || ''}
                      onChange={e => setNewItem({...newItem, quantity: Number(e.target.value)})}
                    />
                    <input 
                      type="number"
                      placeholder="Preço Unit."
                      step="0.001"
                      className="p-3 bg-white border border-slate-200 rounded-xl outline-none"
                      value={newItem.unitPrice || ''}
                      onChange={e => setNewItem({...newItem, unitPrice: e.target.value})}
                    />
                    <button type="button" onClick={addItemToQuote} className="bg-blue-600 text-white rounded-xl font-bold py-2">Add Item</button>
                  </div>

                  <div className="mt-4 space-y-2">
                    {newQuote.items?.map((item, i) => (
                      <div key={i} className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between items-center text-sm">
                        <span>{item.quantity} {item.model} {item.description} ({item.width}x{item.height}x{item.thickness}) - Cor: {item.color || 'N/A'}</span>
                        <div className="flex items-center gap-4">
                          <span className="font-bold">R$ {item.total.toLocaleString('pt-BR')}</span>
                          <button type="button" onClick={() => removeItemFromQuote(i)} className="text-red-500"><Trash2 size={16} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Prazo entrega" className="p-4 bg-slate-50 rounded-2xl outline-none" value={newQuote.deliveryTime} onChange={e => setNewQuote({...newQuote, deliveryTime: e.target.value})} />
                  <input placeholder="Pagamento" className="p-4 bg-slate-50 rounded-2xl outline-none" value={newQuote.paymentTerms} onChange={e => setNewQuote({...newQuote, paymentTerms: e.target.value})} />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Texto de Introdução</label>
                  <textarea 
                    placeholder="Texto que aparecerá no início do PDF"
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    rows={3}
                    value={newQuote.introText}
                    onChange={e => setNewQuote({...newQuote, introText: e.target.value})}
                  />
                </div>

                <button type="submit" className="w-full bg-slate-900 text-white p-5 rounded-[24px] font-black uppercase tracking-widest shadow-xl">
                  Criar Orçamento
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Component Helpers ---

const AdminPasswordModal = ({ 
  onClose, 
  error, 
  value, 
  onKeyPress,
  onDelete
}: { 
  onClose: () => void, 
  error: boolean, 
  value: string, 
  onKeyPress: (key: string) => void,
  onDelete: () => void
}) => {
  const keypad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'];

  return (
    <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center p-4 z-[100]">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="bg-white rounded-[40px] p-8 w-full max-w-sm shadow-2xl text-center border border-slate-100"
      >
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
          <Lock size={32} />
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-1 tracking-tight">Área Restrita</h3>
        <p className="text-xs text-slate-500 mb-8 font-medium italic">Insira o PIN de acesso</p>
        
        <motion.div 
          animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
          className="flex justify-center gap-4 mb-10"
        >
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                value.length >= i 
                  ? 'bg-blue-600 border-blue-600 scale-125 shadow-lg shadow-blue-200' 
                  : error ? 'border-red-300' : 'border-slate-200'
              }`}
            />
          ))}
        </motion.div>

        {error && (
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-500 text-[10px] font-black mb-6 uppercase tracking-widest"
          >
             PIN Incorreto
          </motion.p>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {keypad.map((key) => (
            <motion.button
              key={key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                if (key === 'C') {
                  // Clear everything handled by parent but we can do it here if we want
                  onKeyPress('CLEAR');
                } else if (key === 'DEL') {
                  onDelete();
                } else {
                  onKeyPress(key);
                }
              }}
              className={`
                h-16 rounded-2xl flex items-center justify-center text-xl font-black transition-all shadow-sm
                ${key === 'C' ? 'bg-slate-50 text-slate-400 text-sm' : 
                  key === 'DEL' ? 'bg-slate-50 text-slate-400' : 
                  'bg-white border border-slate-100 text-slate-700 hover:border-blue-200 hover:text-blue-600'}
              `}
            >
              {key === 'DEL' ? <Delete size={20} /> : key}
            </motion.button>
          ))}
        </div>
        
        <button 
          onClick={onClose}
          className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest"
        >
          Cancelar Acesso
        </button>
      </motion.div>
    </div>
  );
};

// --- Main App ---

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function App() {
  const generateDeliveryNotePDF = (order: Order, items: any[], deliveryId?: string, generatedBoletos: any[] = []) => {
    const doc = new jsPDF() as any;
    const client = clients.find(c => c.id === order.clientId);
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;

    // Se NÃO passamos boletos gerados e temos um deliveryId, buscamos no estado global
    let boletosToShow = generatedBoletos;
    if (boletosToShow.length === 0 && deliveryId) {
      boletosToShow = boletos.filter(b => b.deliveryNoteId === deliveryId);
    }
    
    // Filtramos os cancelados para a nota de entrega
    const activeBoletos = boletosToShow.filter(b => b.status !== 'CANCELLED');

    // --- Header ---
    doc.setFillColor(0, 102, 204); 
    doc.roundedRect(margin, 10, 15, 15, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("S", margin + 7.5, 20, { align: "center" });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text("SOUPLASTIC", margin + 20, 18);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("CNPJ: 21.294.666/0001-70", margin + 20, 23);
    doc.text("RUA AMARO LEITE, 168 - SOCORRO", margin + 20, 27);
    doc.text("São Paulo/SP - CEP: 04763-060", margin + 20, 31);

    doc.setFontSize(9);
    doc.text("(11) 2615-4999", pageWidth - margin, 18, { align: "right" });
    doc.text("souza@souplastic.com.br", pageWidth - margin, 23, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.text("Vendedor: Veronica Araujo", pageWidth - margin, 28, { align: "right" });

    // --- Order Info Bar ---
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, 38, pageWidth - (margin * 2), 8, 'F');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`NOTA DE ENTREGA - PEDIDO Nº ${order.id}`, pageWidth / 2, 43.5, { align: "center" });
    doc.text(new Date().toLocaleDateString('pt-BR'), pageWidth - margin - 2, 43.5, { align: "right" });

    // --- Delivery Date Bar ---
    doc.setFillColor(240, 240, 240);
    doc.rect(margin, 48, pageWidth - (margin * 2), 8, 'F');
    doc.setFont("helvetica", "bold");
    doc.text(`PRAZO DE ENTREGA: ${new Date(order.date).toLocaleDateString('pt-BR')}`, margin + 2, 53.5);

    // --- Dados do Cliente ---
    doc.setFillColor(230, 230, 230);
    doc.rect(margin, 58, pageWidth - (margin * 2), 6, 'F');
    doc.text("DADOS DO CLIENTE", margin + 2, 62.5);

    autoTable(doc, {
      startY: 64,
      margin: { left: margin, right: margin },
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 30 },
        1: { cellWidth: 60 },
        2: { fontStyle: 'bold', cellWidth: 30 },
        3: { cellWidth: 60 },
      },
      body: [
        ["Razão social:", client?.name || "", "Nome fantasia:", client?.fantasyName || client?.name || ""],
        ["CNPJ/CPF:", client?.cnpj || "", "Endereço:", client?.address || ""],
        ["CEP:", client?.cep || "00000-000", "Cidade/UF:", client?.city || "São Paulo/SP"],
        ["Telefone:", client?.phone || "", "E-mail:", client?.email || "contato@cliente.com.br"]
      ]
    });

    const finalY = (doc as any).lastAutoTable.finalY + 5;
    doc.setFillColor(230, 230, 230);
    doc.rect(margin, finalY, pageWidth - (margin * 2), 6, 'F');
    doc.text("PRODUTOS SENDO ENTREGUES", margin + 2, finalY + 4.5);

    const tableData = items.map((item: any) => {
      const unitPrice = item.unitPrice || 0;
      const currentQty = item.currentDeliveryQuantity || item.quantity;
      const subtotal = currentQty * unitPrice;
      return [
        item.productId || "N/A",
        item.productName,
        currentQty.toLocaleString('pt-BR', { minimumFractionDigits: 0 }),
        unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
        subtotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
      ];
    });

    autoTable(doc, {
      startY: finalY + 6,
      margin: { left: margin, right: margin },
      head: [['CÓDIGO', 'DESCRIÇÃO', 'QTD', 'P. UNIT', 'TOTAL (R$)']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [0, 102, 204], textColor: 255 },
      styles: { fontSize: 8 }
    });

    const totalValue = items.reduce((acc: number, item: any) => {
      return acc + ((item.currentDeliveryQuantity || item.quantity) * (item.unitPrice || 0));
    }, 0);

    let currentY = (doc as any).lastAutoTable.finalY + 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`VALOR TOTAL DESTA ENTREGA: R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, pageWidth - margin, currentY, { align: "right" });
    
    currentY += 12;

    // --- Seção de Boletos (Condições de Pagamento) ---
    if (activeBoletos && activeBoletos.length > 0) {
      doc.setFillColor(230, 230, 230);
      doc.rect(margin, currentY, pageWidth - (margin * 2), 6, 'F');
      doc.setFont("helvetica", "bold");
      doc.text("CONDIÇÕES DE PAGAMENTO / BOLETOS GERADOS", margin + 2, currentY + 4.5);

      const boletosData = activeBoletos.map((b, idx) => [
        `${idx + 1}/${activeBoletos.length}`,
        new Date(b.dueDate + 'T12:00:00').toLocaleDateString('pt-BR'),
        `R$ ${b.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
      ]);

      autoTable(doc, {
        startY: currentY + 6,
        margin: { left: margin, right: margin },
        head: [['PARCELA', 'VENCIMENTO', 'VALOR']],
        body: boletosData,
        theme: 'grid',
        headStyles: { fillColor: [100, 100, 100], textColor: 255 },
        styles: { fontSize: 8 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 10;
    }

    doc.setFontSize(10);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Declaramos ter recebido os produtos constantes desta nota de entrega.", margin, currentY + 15);
    doc.line(margin, currentY + 30, margin + 80, currentY + 30);
    doc.text("ASSINATURA DO RECEBEDOR", margin + 40, currentY + 34, { align: "center" });

    doc.save(`Entrega_Pedido_${order.id}_${new Date().getTime()}.pdf`);
  };
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  // --- Efeito Global de Fullscreen para Tablet ---
  useEffect(() => {
    // ATIVAR LISTENERS APENAS SE FOR ANDROID
    const isAndroid = /Android/i.test(navigator.userAgent);
    if (!isAndroid) return;

    const triggerFullscreen = () => {
      if (!document.fullscreenElement) {
        const docElm = document.documentElement as any;
        try {
          if (docElm.requestFullscreen) {
            docElm.requestFullscreen().catch(() => {});
          } else if (docElm.webkitRequestFullScreen) {
            docElm.webkitRequestFullScreen();
          } else if (docElm.mozRequestFullScreen) {
            docElm.mozRequestFullScreen();
          } else if (docElm.msRequestFullscreen) {
            docElm.msRequestFullscreen();
          }
        } catch (e) {
          // Silencioso se o usuário bloqueou
        }
      }
    };

    // Adiciona o listener no window para capturar qualquer interação
    window.addEventListener('click', triggerFullscreen);
    window.addEventListener('touchstart', triggerFullscreen);

    return () => {
      window.removeEventListener('click', triggerFullscreen);
      window.removeEventListener('touchstart', triggerFullscreen);
    };
  }, []);

  const [toasts, setToasts] = useState<CustomToast[]>([]);

  const notify = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: CustomToast = { id, message, type };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Re-lock fullscreen on next interaction if intent was set but lost
  useEffect(() => {
    // ATIVAR LISTENERS APENAS SE FOR ANDROID
    const isAndroid = /Android/i.test(navigator.userAgent);
    if (!isAndroid) return;

    const reLockFullscreen = () => {
      if (localStorage.getItem('souplastic_fullscreen_intent') === 'true' && !document.fullscreenElement) {
        const docElm = document.documentElement as any;
        if (docElm.requestFullscreen) {
          docElm.requestFullscreen().catch(() => {});
        } else if (docElm.mozRequestFullScreen) {
          docElm.mozRequestFullScreen().catch(() => {});
        } else if (docElm.webkitRequestFullScreen) {
          docElm.webkitRequestFullScreen().catch(() => {});
        } else if (docElm.msRequestFullscreen) {
          docElm.msRequestFullscreen().catch(() => {});
        }
      }
    };
    window.addEventListener('click', reLockFullscreen);
    return () => window.removeEventListener('click', reLockFullscreen);
  }, []);
  const [viewMode, setViewMode] = useState<'employee' | 'admin'>(() => {
    return (localStorage.getItem('souplastic_view_mode') as 'employee' | 'admin') || 'employee';
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'stock' | 'orders' | 'finance' | 'clients' | 'products' | 'services' | 'quotes' | 'service_orders' | 'sales' | 'invoices' | 'contracts' | 'support' | 'reports' | 'settings' | 'reminders' | 'production_report'>('dashboard');
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>({ telegramBotToken: '', notificationContacts: [] });

  const [activeStep, setActiveStep] = useState<'Extrusão' | 'Flexografia' | 'Expedição' | null>(null);
  const [expedicaoFilter, setExpedicaoFilter] = useState({ search: '', color: '', size: '' });
  const [isCoilWizardOpen, setIsCoilWizardOpen] = useState(false);
  const [coilWizardStep, setCoilWizardStep] = useState<0 | 1 | 2 | 3 | 4>(0); // 0: Cor, 1: Tamanho, 2: Micra, 3: Peso, 4: Sucesso
  const [newCoil, setNewCoil] = useState({
    color: '',
    size: '',
    micra: '',
    weight: ''
  });
  const [generatedCoilId, setGeneratedCoilId] = useState<string | null>(null);
  const [showAdminPasswordModal, setShowAdminPasswordModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState(false);
  const [viewingOP, setViewingOP] = useState<ProductionOP | null>(null);

  const downloadOPs = (orderId: string) => {
    const orderOPs = production.filter(p => String(p.orderId) === String(orderId));
    if (orderOPs.length === 0) return notify('Nenhuma OP encontrada para este pedido.', 'error');

    const doc = new jsPDF() as any;

    orderOPs.forEach((op, index) => {
      if (index > 0) doc.addPage();
      
      const product = products.find(p => p.id === op.productId);
      
      // Page setup
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 10;
      const contentWidth = pageWidth - (margin * 2);
      
      // Header Box
      doc.setDrawColor(0);
      doc.setLineWidth(0.5);
      doc.rect(margin, margin, contentWidth, 20);
      doc.setFontSize(8);
      doc.text(`Data/Hora: ${new Date(op.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, margin + contentWidth - 2, margin + 5, { align: "right" });
      
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("ORDEM DE PRODUÇÃO (OP)", pageWidth / 2, margin + 8, { align: "center" });
      doc.setFontSize(10);
      doc.text(`OP: ${op.id}`, pageWidth / 2, margin + 13, { align: "center" });
      doc.text(`Pedido: #${op.orderId}`, pageWidth / 2, margin + 17, { align: "center" });
      
      // Logo Placeholder
      doc.setFontSize(14);
      doc.text("SOUPLASTIC", margin + 5, margin + 12);
      
      let y = margin + 20;
      
      // Info Grid 1: Cliente e Pedido
      doc.rect(margin, y, contentWidth, 10);
      doc.setFontSize(10);
      doc.text(`CLIENTE:`, margin + 2, y + 6.5, { fontStyle: 'bold' });
      doc.setFont("helvetica", "normal");
      doc.text(`${op.client}`, margin + 22, y + 6.5);
      
      doc.line(margin + (contentWidth * 0.65), y, margin + (contentWidth * 0.65), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`PEDIDO:`, margin + (contentWidth * 0.65) + 2, y + 6.5);
      doc.setFont("helvetica", "normal");
      doc.text(`#${op.orderId}`, margin + (contentWidth * 0.65) + 18, y + 6.5);
      
      y += 10;
      doc.rect(margin, y, contentWidth, 10);
      doc.setFont("helvetica", "bold");
      doc.text(`SOLICITANTE:`, margin + 2, y + 6.5);
      doc.setFont("helvetica", "normal");
      doc.text(`VERONICA`, margin + 28, y + 6.5);
      
      doc.line(margin + (contentWidth * 0.33), y, margin + (contentWidth * 0.33), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`ASSI:`, margin + (contentWidth * 0.33) + 2, y + 6.5);
      doc.text(`________________`, margin + (contentWidth * 0.33) + 12, y + 6.5);
      
      doc.line(margin + (contentWidth * 0.65), y, margin + (contentWidth * 0.65), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`PREVISÃO:`, margin + (contentWidth * 0.65) + 2, y + 6.5);
      doc.text(`___/___/___`, margin + (contentWidth * 0.65) + 22, y + 6.5);
      
      y += 10;
      // Layout / Impressão / Aprovado
      doc.setFillColor(240, 240, 240);
      doc.rect(margin, y, contentWidth, 8, 'F');
      doc.rect(margin, y, contentWidth, 8);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text("LAYOUT", margin + (contentWidth * 0.16), y + 5.5, { align: "center" });
      doc.text("IMPRESSÃO", margin + (contentWidth * 0.5), y + 5.5, { align: "center" });
      doc.text("APROVADO C/ RELEITURA", margin + (contentWidth * 0.83), y + 5.5, { align: "center" });
      doc.line(margin + (contentWidth * 0.33), y, margin + (contentWidth * 0.33), y + 8);
      doc.line(margin + (contentWidth * 0.66), y, margin + (contentWidth * 0.66), y + 8);
      
      y += 8;
      // Excel-like Bobinas Table
      autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [['BOBINA', 'KG', 'EXTRUSOR', 'BOBINA', 'KG', 'EXTRUSOR', 'OBSERVAÇÃO']],
        body: [
          ['BOBINA 01', '', '', 'BOBINA 05', '', '', ''],
          ['BOBINA 02', '', '', 'BOBINA 06', '', '', ''],
          ['BOBINA 03', '', '', 'BOBINA 07', '', '', ''],
          ['BOBINA 04', '', '', 'BOBINA 08', '', '', ''],
        ],
        theme: 'grid',
        styles: { fontSize: 7, cellPadding: 1 },
        headStyles: { fillColor: [200, 200, 200], textColor: 0, fontStyle: 'bold' },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 20 },
          1: { cellWidth: 15 },
          2: { cellWidth: 22 },
          3: { fontStyle: 'bold', cellWidth: 20 },
          4: { cellWidth: 15 },
          5: { cellWidth: 22 },
          6: { cellWidth: 'auto' }
        }
      });
      
      y = (doc as any).lastAutoTable.finalY;
      
      // Descrição do Pedido Header
      doc.setFillColor(220, 220, 220);
      doc.rect(margin, y, contentWidth, 8, 'F');
      doc.rect(margin, y, contentWidth, 8);
      doc.setFont("helvetica", "bold");
      doc.text("DESCRIÇÃO DO PEDIDO", pageWidth / 2, y + 6, { align: "center" });
      
      y += 8;
      // Descrição Grid Content
      const startDescY = y;
      
      // Row 1: Quantidade, Material
      doc.setFontSize(9);
      doc.text(`QUANTIDADE:`, margin + 2, y + 6, { fontStyle: 'bold' });
      doc.setFont("helvetica", "normal");
      doc.text(`${op.quantity}`, margin + 28, y + 6);
      
      doc.line(margin + (contentWidth * 0.4), y, margin + (contentWidth * 0.4), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`MATERIAL:`, margin + (contentWidth * 0.4) + 2, y + 6);
      doc.setFont("helvetica", "normal");
      const baseItems = op.materialMix?.filter(m => m.materialId.startsWith('FIXED_')) || [];
      const baseTxt = baseItems.map(m => `${m.materialId.replace('FIXED_', '')} (${m.percentage}%)`).join(', ') || product?.materialType || 'HD';
      doc.text(`${baseTxt}`, margin + (contentWidth * 0.4) + 22, y + 6);
      
      y += 10;
      doc.line(margin, y, margin + contentWidth, y);
      
      // Row 2: Pigmento
      doc.setFont("helvetica", "bold");
      doc.text(`PIGMENTO:`, margin + 2, y + 6);
      doc.setFont("helvetica", "normal");
      const pigItems = op.materialMix?.filter(m => !m.materialId.startsWith('FIXED_')) || [];
      const pigTxt = pigItems.map(m => {
        const s = stock.find(item => item.id === m.materialId);
        return `${s?.name || 'Pigmento'} [${s?.id || ''}] (${m.percentage}%)`;
      }).join(', ') || 'N/A';
      doc.text(`${pigTxt}`, margin + 22, y + 6);
      
      y += 10;
      doc.line(margin, y, margin + contentWidth, y);
      
      // Row 3: Modelo, Espessura, Cor
      doc.setFont("helvetica", "bold");
      doc.text(`MODELO:`, margin + 2, y + 6);
      doc.setFont("helvetica", "normal");
      doc.text(`${op.productType}`, margin + 20, y + 6);
      
      doc.line(margin + (contentWidth * 0.33), y, margin + (contentWidth * 0.33), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`ESPESSURA:`, margin + (contentWidth * 0.33) + 2, y + 6);
      doc.setFont("helvetica", "normal");
      doc.text(`${product?.micra || ''}`, margin + (contentWidth * 0.33) + 25, y + 6);
      
      doc.line(margin + (contentWidth * 0.66), y, margin + (contentWidth * 0.66), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`COR SACOLA:`, margin + (contentWidth * 0.66) + 2, y + 6);
      doc.setFont("helvetica", "normal");
      doc.text(`${product?.color || ''}`, margin + (contentWidth * 0.66) + 25, y + 6);
      
      y += 10;
      doc.line(margin, y, margin + contentWidth, y);
      
      // Row 4: Extrusão, Corte, Peso, Tipo
      doc.setFont("helvetica", "bold");
      doc.text(`EXTRUSÃO:`, margin + 2, y + 6);
      doc.setFont("helvetica", "normal");
      doc.text(`${op.extrusion || product?.extrusion || '---'}`, margin + 22, y + 6);
      
      doc.line(margin + (contentWidth * 0.35), y, margin + (contentWidth * 0.35), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`CORTE:`, margin + (contentWidth * 0.35) + 2, y + 6);
      doc.setFont("helvetica", "normal");
      doc.text(`${op.cutting || product?.cutting || '---'}`, margin + (contentWidth * 0.35) + 16, y + 6);
      
      doc.line(margin + (contentWidth * 0.65), y, margin + (contentWidth * 0.65), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`PESO:`, margin + (contentWidth * 0.65) + 2, y + 6);
      doc.setFont("helvetica", "normal");
      doc.text(`${op.targetWeight} KG`, margin + (contentWidth * 0.65) + 14, y + 6);

      doc.line(margin + (contentWidth * 0.82), y, margin + (contentWidth * 0.82), y + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`BOBINA:`, margin + (contentWidth * 0.82) + 2, y + 6);
      doc.setFont("helvetica", "normal");
      doc.text(`${product?.filmType || ''}`, margin + (contentWidth * 0.82) + 16, y + 6);
      
      y += 10;
      doc.rect(margin, startDescY, contentWidth, y - startDescY);
      
      doc.rect(margin, y, contentWidth, 10);
      doc.setFont("helvetica", "bold");
      const printValue = product?.printType === 'Impresso' ? (product?.printDescription || 'IMPRESSO') : 'LISO';
      doc.text(`IMPRESSÃO: ${printValue.toUpperCase()}`, margin + 2, y + 7);
      
      y += 10;

      // Production Sections
      const sections = [
        { title: "Extrusão- Informar a quantidade", fields: ["Data Inicio: / /", "Extrusor :", "Data Fim: / /", "Quantidade:"] },
        { title: "Impressor- Informar a quantidade", fields: ["Data Inicio: / /", "Impressor:", "Data Fim: / /", "Quantidade:"] },
        { title: "Corte e Solda- Informar a quantidade", fields: ["Data Inicio: / /", "Operador :", "Data Fim: / /", "Quantidade:"] },
        { title: "Empacotamento- Informar a quantidade", fields: ["Data Inicio: / /", "Operador :", "Data Fim: / /", "Quantidade:"] }
      ];
      
      sections.forEach(section => {
        y += 10;
        doc.setFillColor(230, 230, 230);
        doc.rect(margin, y, contentWidth, 6, 'F');
        doc.rect(margin, y, contentWidth, 6);
        doc.text(section.title, pageWidth / 2, y + 4.5, { align: "center" });
        
        y += 6;
        doc.rect(margin, y, contentWidth, 15);
        doc.text(section.fields[0], margin + 2, y + 6);
        doc.text(section.fields[1], margin + (contentWidth * 0.3), y + 6);
        doc.text(section.fields[2], margin + 2, y + 12);
        doc.text(section.fields[3], margin + (contentWidth * 0.3), y + 12);
        doc.text("OBS:", margin + (contentWidth * 0.7), y + 9);
        doc.line(margin + (contentWidth * 0.28), y, margin + (contentWidth * 0.28), y + 15);
        doc.line(margin + (contentWidth * 0.68), y, margin + (contentWidth * 0.68), y + 15);
      });
      
      // Footer
      y += 20;
      doc.setFontSize(8);
      doc.text("* Esse documento precisar ser devolvido ao Escritorio com os campos preenchidos conforme solicitado acima.", margin, y);
    });

    doc.save(`Pedido_${orderId}_Todas_OPs.pdf`);
  };

  const handleEnterAdmin = () => {
    setShowAdminPasswordModal(true);
    setAdminPassword('');
    setAdminPasswordError(false);
  };

  const handleAddCoil = async () => {};


  const handleAdminKeyPress = (key: string) => {
    if (key === 'CLEAR') {
      setAdminPassword('');
      setAdminPasswordError(false);
      return;
    }

    const nextPassword = adminPassword + key;
    if (nextPassword.length <= 4) {
      setAdminPassword(nextPassword);
      setAdminPasswordError(false);
      
      if (nextPassword.length === 4) {
        if (nextPassword === "1234") {
          setActiveTab('dashboard'); // Entra direto no dashboard
          setIsSidebarOpen(false); // Fecha a barra lateral
          setViewMode('admin');
          localStorage.setItem('souplastic_view_mode', 'admin');
          setShowAdminPasswordModal(false);
          setAdminPassword('');
        } else {
          setAdminPasswordError(true);
          // Auto clear error after a short delay for better UX
          setTimeout(() => {
            setAdminPassword('');
            setAdminPasswordError(false);
          }, 600);
        }
      }
    }
  };

  const handleAdminDelete = () => {
    setAdminPassword(adminPassword.slice(0, -1));
    setAdminPasswordError(false);
  };

  const handleAdminPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // This is now handled by buttons but keeping for completeness
    if (adminPassword === "1234") {
      setActiveTab('dashboard');
      setIsSidebarOpen(false);
      setViewMode('admin');
      localStorage.setItem('souplastic_view_mode', 'admin');
      setShowAdminPasswordModal(false);
    } else {
      setAdminPasswordError(true);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- Sistema de Notificações Automáticas ---
  const remindersRef = useRef(reminders);
  const settingsRef = useRef(reminderSettings);
  useEffect(() => { remindersRef.current = reminders; }, [reminders]);
  useEffect(() => { settingsRef.current = reminderSettings; }, [reminderSettings]);

  useEffect(() => {
    if (!user) return;

    const checkReminders = async () => {
      const now = new Date();
      const currentReminders = remindersRef.current;
      const settings = settingsRef.current;

      if (!settings.telegramBotToken) return;

      const activeContacts = (settings.notificationContacts || []).filter(c => c.active && c.telegramChatId);
      if (activeContacts.length === 0) return;

      for (const rem of currentReminders) {
        if (rem.status !== 'Pendente') continue;

        try {
          const createdAt = new Date(rem.createdAt);
          const targetDate = new Date(`${rem.date}T${rem.time}`);
          const totalDurationMs = targetDate.getTime() - createdAt.getTime();
          const timeToTargetMs = targetDate.getTime() - now.getTime();
          
          let updatedRemindersSent = { ...(rem.remindersSent || {}) };
          let shouldUpdate = false;
          let message = "";

          // 1º Aviso: 50% do tempo (se o total for maior que 30 min)
          if (!updatedRemindersSent.first && totalDurationMs > 30 * 60000) {
             const halfTimeElapsed = timeToTargetMs <= (totalDurationMs / 2);
             if (halfTimeElapsed && timeToTargetMs > 2 * 3600000) { // Mas só se for maior que 2h (pra não encavalar)
                message = `⏰ <b>ALERTA 1/3 (PROXIMIDADE):</b>\n\nEstá chegando a hora! ${rem.type === 'TAREFA' ? 'Sua' : 'Seu'} <b>${rem.title}</b> será em breve.\n\n🕒 Horário: <b>${rem.time}</b>\n📅 Data: ${new Date(rem.date + 'T12:00:00').toLocaleDateString('pt-BR')}`;
                updatedRemindersSent.first = true;
                shouldUpdate = true;
             }
          }

          // 2º Aviso: 2 horas antes
          if (!updatedRemindersSent.second && timeToTargetMs <= 2 * 3600000 && timeToTargetMs > 5 * 60000) {
             message = `⏰ <b>ALERTA 2/3 (CONTAGEM REGRESSIVA):</b>\n\n<b>FALTAM 2 HORAS</b> para ${rem.type === 'TAREFA' ? 'a' : 'o'} <b>${rem.title}</b>.\n\n🕒 Realização às <b>${rem.time}</b>.`;
             updatedRemindersSent.first = true; // Garante que o primeiro tb esteja marcado
             updatedRemindersSent.second = true;
             shouldUpdate = true;
          }

          // 3º Aviso: Na hora!
          if (!updatedRemindersSent.atTime && timeToTargetMs <= 1 * 60000 && timeToTargetMs >= -30 * 60000) {
             message = `🚨 <b>ALERTA FINAL - AGORA!</b>\n\n📌 <b>${rem.title} (${rem.type})</b>\n\nO horário agendado (<b>${rem.time}</b>) chegou. Por favor, realize a ação agora e dê baixa no sistema.`;
             updatedRemindersSent.first = true;
             updatedRemindersSent.second = true;
             updatedRemindersSent.atTime = true;
             shouldUpdate = true;
          }

          if (shouldUpdate && message) {
            console.log(`Enviando lembrete automático via Telegram: ${rem.title}`);
            for (const contact of activeContacts) {
              const url = `https://api.telegram.org/bot${settings.telegramBotToken}/sendMessage`;
              await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  chat_id: contact.telegramChatId,
                  text: message,
                  parse_mode: 'HTML'
                })
              });
            }
            await updateDoc(doc(db, 'reminders', rem.id), { remindersSent: updatedRemindersSent });
          }
        } catch (e) {
          console.error("Erro no check de lembrete:", rem.id, e);
        }
      }
    };

    const interval = setInterval(checkReminders, 60000); // Checa a cada 1 minuto
    checkReminders(); // Checa imediatamente ao montar
    return () => clearInterval(interval);
  }, [user]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.code === 'auth/unauthorized-domain') {
        notify(`Domínio não autorizado! Você precisa adicionar este domínio no Firebase Console.\n\nDomínio atual: ${window.location.hostname}\n\nNo Firebase: Authentication > Settings > Authorized Domains`, 'error');
      } else {
        notify("Erro ao fazer login: " + error.message, 'error');
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [production, setProduction] = useState<ProductionOP[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [finance, setFinance] = useState<FinanceItem[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [boletos, setBoletos] = useState<AsaasBoleto[]>([]);
  const [itemForBoleto, setItemForBoleto] = useState<any | null>(null);
  const [boletoToCancel, setBoletoToCancel] = useState<AsaasBoleto | null>(null);

  const [numInstallments, setNumInstallments] = useState(1);
  const [installmentDates, setInstallmentDates] = useState<string[]>([]);
  const [isGeneratingBoleto, setIsGeneratingBoleto] = useState(false);

  useEffect(() => {
    if (itemForBoleto) {
      setNumInstallments(1);
      const today = new Date();
      const defaultDate = new Date(today);
      defaultDate.setDate(today.getDate() + 5);
      setInstallmentDates([defaultDate.toISOString().split('T')[0]]);
    }
  }, [itemForBoleto]);

  const updateInstallmentDates = (count: number) => {
    setNumInstallments(count);
    const dates = [];
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + 5);
    
    for (let i = 0; i < count; i++) {
      const d = new Date(baseDate);
      d.setMonth(baseDate.getMonth() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    setInstallmentDates(dates);
  };

  const generateBoletoAction = async () => {
    if (!itemForBoleto) return;
    setIsGeneratingBoleto(true);
    try {
      let client = clients.find(c => c.id === itemForBoleto.clientId);
      if (!client) {
        const cleanDesc = itemForBoleto.description.split(' - ')[0];
        client = clients.find(c => c.name.includes(cleanDesc) || cleanDesc.includes(c.name));
      }
      
      if (!client) {
        throw new Error("Cliente não encontrado. Selecione um cliente válido.");
      }

      const cleanCnpj = client.cnpj.replace(/\D/g, '');
      const custRes = await fetch(`/api/asaas/customers?cpfCnpj=${cleanCnpj}`);
      let asaasCustomerId = '';

      if (custRes.ok) {
        const custs = await custRes.json();
        if (custs.data && custs.data.length > 0) {
          asaasCustomerId = custs.data[0].id;
        } else {
          const createCust = await fetch('/api/asaas/customers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: client.name,
              cpfCnpj: cleanCnpj,
              email: client.email,
              mobilePhone: client.phone?.replace(/\D/g, '') || '',
              postalCode: client.cep?.replace(/\D/g, '') || '',
              address: client.address
            })
          });
          const newCust = await createCust.json();
          if (createCust.ok) asaasCustomerId = newCust.id;
          else throw new Error(newCust.errors?.[0]?.description || "Erro ao criar cliente.");
        }
      }

      const valuePerBoleto = Math.round((itemForBoleto.value / numInstallments) * 100) / 100;
      const generatedBoletosData: any[] = [];

      for (let i = 0; i < numInstallments; i++) {
        const payload = {
          customer: asaasCustomerId,
          billingType: 'BOLETO',
          dueDate: installmentDates[i],
          value: i === numInstallments - 1 ? (itemForBoleto.value - (valuePerBoleto * (numInstallments - 1))) : valuePerBoleto,
          description: itemForBoleto.description + (numInstallments > 1 ? ` (${i + 1}/${numInstallments})` : ''),
          externalReference: itemForBoleto.orderId ? `${itemForBoleto.orderId}_${i}` : `${itemForBoleto.id}_${i}`
        };

        const payRes = await fetch('/api/asaas/payments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const payData = await payRes.json();
        
        if (payRes.ok) {
          const bData = {
            asaasId: payData.id,
            clientId: client.id,
            clientName: client.name,
            value: payload.value,
            dueDate: payload.dueDate,
            description: payload.description,
            bankSlipUrl: payData.bankSlipUrl,
            status: payData.status,
            createdAt: new Date().toISOString(),
            orderId: itemForBoleto.orderId || null,
            deliveryNoteId: itemForBoleto.deliveryNoteId || null,
            financeItemId: itemForBoleto.type === 'finance' ? itemForBoleto.id : null
          };
          const boletoRef = await addDoc(collection(db, 'boletos'), bData);
          generatedBoletosData.push({ ...bData, id: boletoRef.id });
        } else {
          throw new Error(payData.errors?.[0]?.description || "Erro ao gerar boleto.");
        }
      }

      if (itemForBoleto.type === 'finance') {
        const generatedIds = generatedBoletosData.map(b => b.id);
        await updateDoc(doc(db, 'finance', itemForBoleto.id), { 
          boletos: generatedIds,
          invoiceNumber: generatedIds.length > 1 ? `Parcelado (${generatedIds.length}x)` : 'Boleto Gerado'
        });
      }

      const isDeliveryFlow = itemForBoleto.deliveryFlow;
      const orderId = itemForBoleto.orderId;

      notify(`${numInstallments} boleto(s) gerado(s) com sucesso!`, 'success');
      setItemForBoleto(null);

      if (isDeliveryFlow && orderId) {
        await completeDeliveryFlow(orderId, generatedBoletosData);
      }
    } catch (error: any) {
      notify(error.message, 'error');
    } finally {
      setIsGeneratingBoleto(false);
    }
  };

  const skipBoletoAction = async () => {
    if (!itemForBoleto) return;
    const isDeliveryFlow = itemForBoleto.deliveryFlow;
    const orderId = itemForBoleto.orderId;
    
    setItemForBoleto(null);
    if (isDeliveryFlow && orderId) {
      await completeDeliveryFlow(orderId, []);
    }
  };

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [draftOrder, setDraftOrder] = useState<any>(null);
  const [dailyProduction, setDailyProduction] = useState<DailyProduction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>([]);
  const [productionLogs, setProductionLogs] = useState<ProductionLog[]>([]);
  
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [showQuantityModal, setShowQuantityModal] = useState<ProductionOP | null>(null);
  const [tempQuantity, setTempQuantity] = useState<string>('');
  const [forceFinish, setForceFinish] = useState(false);

  useEffect(() => {
    if (!user) return;

    // --- MODO ULTRA ECONÔMICO (TEMPO REAL OTIMIZADO) ---
    // Aumentamos os limites para garantir que itens de pedidos recentes sejam vistos.
    
    // Produção: Sincroniza as 1000 mais recentes (aumentado para evitar sumiço de itens em pedidos duplicados)
    const unsubProduction = onSnapshot(query(
      collection(db, 'production'), 
      orderBy('createdAt', 'desc'),
      limit(1000)
    ), (snap) => {
      setProduction(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any as ProductionOP)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'production'));

    // Estoque: Sincroniza apenas os 100 mais relevantes
    const unsubStock = onSnapshot(query(collection(db, 'stock'), limit(100)), (snap) => {
      setStock(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any as StockItem)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'stock'));

    // Pedidos: Carrega os mais recentes
    const unsubOrders = onSnapshot(query(
      collection(db, 'orders'), 
      orderBy('date', 'desc'),
      limit(500)
    ), (snap) => {
      setOrders(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any as Order)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'orders'));

    // Produção Diária
    const unsubDailyProd = onSnapshot(query(
      collection(db, 'daily_production'),
      limit(20)
    ), (snap) => {
      setDailyProduction(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any as DailyProduction)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'daily_production'));

    // Outros dados vitais
    const unsubFinance = onSnapshot(query(collection(db, 'finance'), limit(30)), (snap) => {
      setFinance(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'finance'));

    const unsubClients = onSnapshot(query(collection(db, 'clients'), limit(100)), (snap) => {
      setClients(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'clients'));

    const unsubBoletos = onSnapshot(query(collection(db, 'boletos'), orderBy('createdAt', 'desc'), limit(300)), (snap) => {
      setBoletos(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'boletos'));

    const unsubProducts = onSnapshot(query(collection(db, 'products'), limit(100)), (snap) => {
      setProducts(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'products'));

    const unsubQuotes = onSnapshot(query(collection(db, 'quotes'), limit(20)), (snap) => {
      setQuotes(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'quotes'));

    // Logs Removidos

    const unsubDeliveries = onSnapshot(query(collection(db, 'delivery_notes'), orderBy('date', 'desc'), limit(20)), (snap) => {
      setDeliveryNotes(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'delivery_notes'));

    const unsubReminders = onSnapshot(query(collection(db, 'reminders'), orderBy('date', 'asc'), limit(100)), (snap) => {
      setReminders(snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'reminders'));

    const unsubProductionLogs = onSnapshot(collection(db, 'production_logs'), (snap) => {
      const logs = snap.docs.map(doc => ({ ...doc.data(), id: doc.id } as any as ProductionLog));
      // Ordenação manual para evitar necessidade de índice complexo no Firestore por enquanto
      setProductionLogs(logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 500));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'production_logs'));

    const unsubReminderSettings = onSnapshot(doc(db, 'settings', 'reminders'), (doc) => {
      if (doc.exists()) setReminderSettings(doc.data() as ReminderSettings);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/reminders'));

    return () => {
      unsubProduction();
      unsubStock();
      unsubOrders();
      unsubDailyProd();
      unsubFinance();
      unsubClients();
      unsubBoletos();
      unsubProducts();
      unsubQuotes();
      unsubDeliveries();
      unsubReminders();
      unsubProductionLogs();
      unsubReminderSettings();
    };
  }, [user]);

  const fetchProduction = async () => {}; 

  const logAction = async (action: string, details: string, category: string) => {
    // MODO ULTRA ECONÔMICO: Logs salvos apenas localmente (console) para economizar 1 escrita por ação.
    console.log(`[LOG - ${category}] ${action}: ${details}`);
  };


  const handleAdvanceOP = (op: ProductionOP) => {
    // Sugerir a quantidade restante
    const remaining = op.quantity - (op.finishedQuantity || 0);
    setTempQuantity(remaining > 0 ? remaining.toString() : op.quantity.toString());
    setForceFinish(false);
    setShowQuantityModal(op);
  };

  const handleOpenCoilWizard = () => {};


  const confirmQuantity = async () => {
    if (!showQuantityModal) return;
    const qty = Number(tempQuantity);
    const op = showQuantityModal;
    
    // Validar quantidade
    if (isNaN(qty) || qty < 0) {
      notify('Por favor, insira uma quantidade válida.', 'error');
      return;
    }
    
    setShowQuantityModal(null);
    setIsProcessingPhoto(true);
    
    console.log(`[ConfirmQuantity] Iniciando baixa para OP ${op.id}, Qtd: ${qty}, Encerramento: ${forceFinish}`);
    
    try {
      await handleUpdateOPStep(op.id, 'Finalizar', {
        finishedQuantity: qty,
        forceFinish: forceFinish
      });
      notify('Baixa realizada com sucesso!', 'success');
      console.log(`[ConfirmQuantity] Baixa concluída com sucesso para OP ${op.id}`);
    } catch (err: any) {
      console.error("[ConfirmQuantity] Erro ao finalizar OP:", err);
      const errorMessage = err.message || 'Erro desconhecido';
      notify('Erro ao finalizar item: ' + (errorMessage.length > 50 ? 'Verifique as permissões' : errorMessage), 'error');
    } finally {
      setIsProcessingPhoto(false);
      setForceFinish(false);
    }
  };

  const dashboardData = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(now.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlySales = orders
      .filter((o: any) => {
        const d = new Date(o.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((acc: number, o: any) => acc + (o.totalValue || 0), 0);

    const criticalStock = stock.filter((s: any) => s.quantity < (s.minQuantity || 100));

    const overdueBills = finance.filter((f: any) => {
      const dueDate = new Date(f.dueDate);
      return f.status === "Pendente" && dueDate < now;
    });

    const openOrdersCount = orders.filter((o: any) => o.status !== 'Entregue').length;

    const upcomingReminders = reminders.filter(r => 
      r.status === 'Pendente' && r.date === todayStr
    );

    // Adicionar boletos atrasados
    const overdueBoletosCount = boletos.filter(b => {
      const dueDate = new Date(b.dueDate + 'T23:59:59');
      return b.status !== 'RECEIVED' && b.status !== 'CONFIRMED' && b.status !== 'CANCELLED' && dueDate < now;
    }).length;

    return {
      monthlySales,
      openOrdersCount,
      criticalStockCount: criticalStock.length,
      criticalStock,
      overdueBills: [...overdueBills, ...boletos.filter(b => {
        const dueDate = new Date(b.dueDate + 'T23:59:59');
        return b.status !== 'RECEIVED' && b.status !== 'CONFIRMED' && b.status !== 'CANCELLED' && dueDate < now;
      }).map(b => ({
        id: b.id,
        description: `BLO: ${b.clientName} - ${b.description}`,
        value: b.value,
        dueDate: b.dueDate,
        status: 'Atrasado',
        type: 'Receber'
      }))],
      upcomingReminders
    } as DashboardData;
  }, [orders, stock, finance, production, reminders, boletos]);

  // --- DB Helpers ---
  const addItem = async (collectionName: string, data: any) => {
    try {
      const docRef = await addDoc(collection(db, collectionName), data);
      await setDoc(docRef, { ...data, id: docRef.id }, { merge: true });
      await logAction('Novo Registro', `Adicionado item em ${collectionName}`, 
        collectionName === 'stock' ? 'Estoque' : 
        collectionName === 'clients' ? 'Cliente' : 'Produto'
      );
      return { ...data, id: docRef.id };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, collectionName);
    }
  };

  const updateItem = async (collectionName: string, id: string, data: any) => {
    try {
      await setDoc(doc(db, collectionName, id), data, { merge: true });
      await logAction('Atualização', `Cadastro de ${collectionName} atualizado (ID: ${id})`, 
        collectionName === 'stock' ? 'Estoque' : collectionName === 'clients' ? 'Cliente' : 'Produto'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${id}`);
    }
  };

  const deleteItem = async (collectionName: string, id: string) => {
    console.log(`Iniciando exclusão em ${collectionName} ID ${id}`);
    try {
      const docRef = doc(db, collectionName, id);
      console.log("Referência do documento criada");
      await deleteDoc(docRef);
      console.log("Documento removido do Firestore");
      
      await logAction('Exclusão', `Registro excluído em ${collectionName} (ID: ${id})`, 
        collectionName === 'stock' ? 'Estoque' : 
        collectionName === 'clients' ? 'Cliente' : 
        collectionName === 'daily_production' ? 'Produção' : 'Produto'
      );
      console.log("Log registrado com sucesso");
      notify("Registro excluído com sucesso!", 'success');
    } catch (error: any) {
      handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
    }
  };

  const deleteOrderAndOPs = async (orderId: string) => {
    try {
      // 1. Delete associated OPs first
      const orderOPs = production.filter(p => String(p.orderId) === String(orderId));
      for (const op of orderOPs) {
        await deleteDoc(doc(db, 'production', op.id));
      }
      
      // 2. Delete delivery notes
      const dns = deliveryNotes.filter(dn => String(dn.orderId) === String(orderId));
      for (const dn of dns) {
        await deleteDoc(doc(db, 'delivery_notes', dn.id));
      }

      // 2.5 Delete associated boletos
      const associatedBoletos = boletos.filter(b => String(b.orderId) === String(orderId));
      for (const b of associatedBoletos) {
        await deleteDoc(doc(db, 'boletos', b.id));
      }

      // 3. Delete the order itself
      await deleteDoc(doc(db, 'orders', orderId));
      
      await logAction('Exclusão', `Pedido #${orderId} e dados associados excluídos`, 'Pedido');
    } catch (error) {
      console.error("Error deleting order and associated data:", error);
    }
  };

  const handleCreateOrder = async (orderData: { clientId: string, clientName: string, items: OrderItem[] }) => {
    // Sequential numeric order ID mechanism with collision protection
    const allNumericIds = orders
      .map(o => parseInt(o.id))
      .filter(id => !isNaN(id));
    
    let lastId = 99;
    if (allNumericIds.length > 0) {
      lastId = Math.max(99, ...allNumericIds);
    }
    
    let orderId = (lastId + 1).toString();
    
    // Safety check: if ID already exists in local state, use timestamp to ensure a fresh ID
    // This happens if the database has more records than the local limit (500)
    if (orders.some(o => o.id === orderId)) {
      orderId = Date.now().toString();
    }

    // Safety: Delete any existing OPs, Delivery Notes AND Boletos for this orderId (prevents duplicates from stale data)
    const existingOPs = production.filter(p => String(p.orderId) === String(orderId));
    for (const oldOP of existingOPs) {
      await deleteDoc(doc(db, 'production', oldOP.id));
    }
    const existingDNs = deliveryNotes.filter(dn => String(dn.orderId) === String(orderId));
    for (const oldDN of existingDNs) {
      await deleteDoc(doc(db, 'delivery_notes', oldDN.id));
    }
    const existingBoletos = boletos.filter(b => String(b.orderId) === String(orderId));
    for (const oldB of existingBoletos) {
      await deleteDoc(doc(db, 'boletos', oldB.id));
    }

    const sanitizedItems = orderData.items.map(item => ({
      ...item,
      color: item.color || '',
      size: item.size || '',
      printName: item.printName || '',
      isUrgent: !!item.isUrgent,
      unitPrice: item.unitPrice || 0,
      calculatedWeight: item.calculatedWeight || 0,
      status: item.status || 'Pendente',
      finishedQuantity: item.finishedQuantity || 0
    }));

    const totalValue = sanitizedItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const totalWeight = sanitizedItems.reduce((acc, item) => acc + item.calculatedWeight, 0);

    const newOrder = {
      id: orderId,
      clientId: orderData.clientId,
      clientName: orderData.clientName,
      items: sanitizedItems,
      totalValue,
      totalWeight,
      status: "Pendente" as const,
      date: new Date().toISOString()
    };

    await setDoc(doc(db, 'orders', orderId), newOrder);
    await logAction('Entrada de Pedido', `Pedido #${orderId} cadastrado para ${orderData.clientName} (Total: R$ ${totalValue.toLocaleString('pt-BR')})`, 'Pedido');

    if (draftOrder?.quoteId) {
      await updateItem('quotes', draftOrder.quoteId, { status: 'Aprovado' });
    }

    // Generate OPs with a safer, more descriptive ID structure if needed, 
    // but preserving the current pattern while ensuring they are properly awaited
    const opPromises = sanitizedItems.map(async (item, i) => {
      const product = products.find(p => p.id === item.productId);
      const opId = `OP-${orderId}-${i}`;
      const newOP: ProductionOP = {
        id: opId,
        orderId: orderId,
        client: orderData.clientName,
        productId: item.productId,
        productName: item.productName,
        productType: product?.type || 'Sacola',
        color: item.color || '',
        size: item.size || '',
        printName: item.printName || '',
        isUrgent: !!item.isUrgent,
        unitPrice: item.unitPrice || 0,
        quantity: item.quantity,
        targetWeight: item.calculatedWeight,
        extrusion: product?.extrusion || '',
        cutting: product?.cutting || '',
        materialMix: product?.materialMix || [],
        materialType: product?.materialType || 'HD',
        status: 'Extrusão',
        finishedQuantity: 0,
        deliveredQuantity: 0,
        history: [{ step: 'Criação', data: { timestamp: new Date().toISOString() } }],
        createdAt: new Date().toISOString()
      };
      return setDoc(doc(db, 'production', opId), newOP);
    });

    await Promise.all(opPromises);
  };

  const handleUpdateOPStep = async (opId: string, step: string, data: any) => {
    console.log(`[handleUpdateOPStep] Iniciando passo ${step} para OP ${opId}`, data);
    
    // Busca os dados da OP diretamente do Firestore para garantir que temos o histórico mais recente
    const opRef = doc(db, 'production', opId);
    let opSnap;
    try {
      opSnap = await getDoc(opRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `production/${opId}`);
    }
    
    if (!opSnap || !opSnap.exists()) {
      throw new Error(`Ordem de Produção ${opId} não encontrada. Por favor, tente novamente.`);
    }
    const op = opSnap.data() as ProductionOP;

    const historyEntry = { step, data, timestamp: new Date().toISOString() };
    const newHistory = [...(op.history || []), historyEntry];

    let nextStatus = op.status;
    let updates = { history: newHistory } as any;

    if (step === 'Extrusão') {
      nextStatus = 'Impressão';
      // Deduct stock
      if (data.mainMaterialId) {
        const { mainMaterialId, pigmentId, totalWeight, pigmentPercent } = data;
        const mainQty = totalWeight * (1 - (pigmentPercent || 0) / 100);
        const pigmentQty = totalWeight * ((pigmentPercent || 0) / 100);
        
        try {
          const mainItem = stock.find(s => s.id.toString() === mainMaterialId.toString());
          const pigmentItem = stock.find(s => s.id.toString() === pigmentId.toString());
          
          if (mainItem) await updateDoc(doc(db, 'stock', mainItem.id.toString()), { quantity: (mainItem.quantity || 0) - mainQty });
          if (pigmentItem) await updateDoc(doc(db, 'stock', pigmentItem.id.toString()), { quantity: (pigmentItem.quantity || 0) - pigmentQty });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, 'stock');
        }
      }
    } else if (step === 'Impressão') {
      nextStatus = 'Corte/Solda';
      if (data.inkId) {
        const { inkId, solventId, inkQty, solventQty } = data;
        try {
          const inkItem = stock.find(s => s.id.toString() === inkId.toString());
          const solventItem = stock.find(s => s.id.toString() === solventId.toString());
          
          if (inkItem) await updateDoc(doc(db, 'stock', inkItem.id.toString()), { quantity: (inkItem.quantity || 0) - inkQty });
          if (solventItem) await updateDoc(doc(db, 'stock', solventItem.id.toString()), { quantity: (solventItem.quantity || 0) - solventQty });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, 'stock');
        }
      }
    } else if (step === 'Corte/Solda') {
      nextStatus = 'Expedição';
    } else if (step === 'Expedição' || step === 'Finalizar') {
      const currentFinished = op.finishedQuantity || 0;
      const incrementalFinished = data.finishedQuantity !== undefined ? data.finishedQuantity : (op.quantity - currentFinished);
      const totalFinished = currentFinished + incrementalFinished;
      
      updates.finishedQuantity = totalFinished;
      
      // Log production for daily report
      try {
        console.log(`[handleUpdateOPStep] Registrando log de produção para OP ${opId}, Qtd: ${incrementalFinished}`);
        const logId = `PLOG-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
        const now = new Date();
        const productionLog: ProductionLog = {
          id: logId,
          opId: op.id,
          orderId: op.orderId || 'N/A',
          productName: op.productName || 'Produto Desconhecido',
          client: op.client || 'Cliente Desconhecido',
          quantity: incrementalFinished,
          timestamp: now.toISOString(),
          date: now.toISOString().split('T')[0]
        };
        await setDoc(doc(db, 'production_logs', logId), productionLog);
        console.log(`[handleUpdateOPStep] Log de produção registrado com sucesso: ${logId}`);
      } catch (logErr) {
        console.error("Erro ao registrar log de produção:", logErr);
        // Não lançamos erro aqui para não bloquear o fluxo principal, mas já logamos acima
      }
      
      await logAction('Baixa em Item', `Concluído mais ${incrementalFinished} un de ${op.productName} para ${op.client}`, 'Produção');

      if (totalFinished >= op.quantity || data.forceFinish) {
        nextStatus = 'Finalizado';
        updates.finishedAt = new Date().toISOString();
      } else {
        nextStatus = 'Expedição';
      }

      // Baixa automática do estoque baseada no materialMix se houver (apenas a parte incremental)
      if (op.materialMix && op.materialMix.length > 0) {
        try {
          const unitWeight = (op.targetWeight || 0) / (op.quantity || 1);
          const incrementalWeightUsed = unitWeight * incrementalFinished;

          for (const mix of op.materialMix) {
            const qtyToDeduct = incrementalWeightUsed * ((mix.percentage || 0) / 100);
            const stockItem = stock.find(s => s.id.toString() === mix.materialId.toString());
            
            if (stockItem) {
              const newQty = (stockItem.quantity || 0) - qtyToDeduct;
              await updateDoc(doc(db, 'stock', stockItem.id.toString()), { 
                quantity: newQty 
              });
            }
          }
        } catch (stockErr) {
          console.error("Erro ao dar baixa no estoque:", stockErr);
        }
      }
    }

    if (data.photo) updates.photoUrl = data.photo;
    updates.status = nextStatus;

    // Sincronizar de volta com o Pedido Original se for um item de pedido
    if (op.orderId) {
      try {
        const orderRef = doc(db, 'orders', op.orderId);
        const orderSnap = await getDoc(orderRef);
        if (orderSnap.exists()) {
          const orderData = orderSnap.data();
          const items = [...(orderData.items || [])];
          
          const opIdParts = op.id.split('-');
          const itemIdx = parseInt(opIdParts[opIdParts.length - 1]);
          
          if (!isNaN(itemIdx) && items[itemIdx]) {
            items[itemIdx].status = nextStatus;
            if (updates.finishedQuantity !== undefined) {
              items[itemIdx].finishedQuantity = updates.finishedQuantity;
            }
            const sanitizedItems = items.map(item => ({
              ...item,
              color: item.color || '',
              size: item.size || '',
              printName: item.printName || '',
              isUrgent: !!item.isUrgent,
              unitPrice: item.unitPrice || 0,
              calculatedWeight: item.calculatedWeight || 0,
              status: item.status || 'Pendente',
              finishedQuantity: item.finishedQuantity || 0
            }));
            await updateDoc(orderRef, { items: sanitizedItems });
          }
        }
      } catch (err) {
        console.error("Erro ao sincronizar com pedido:", err);
      }
    }

    try {
      await updateDoc(opRef, updates);
      console.log(`[handleUpdateOPStep] OP ${opId} atualizada com sucesso no Firestore`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `production/${opId}`);
    }
  };

  const handleDeliverOrder = async (orderId: string) => {
    // Agora inclui OPs que estão em 'Expedição' mas têm quantidade finalizada pendente de entrega
    const readyOPs = production.filter(p => 
      String(p.orderId) === String(orderId) && 
      (p.status === 'Finalizado' || (p.status === 'Expedição' && (p.finishedQuantity || 0) > (p.deliveredQuantity || 0)))
    );

    if (readyOPs.length === 0) {
      // Fallback: Se não há nada pronto pra entregar agora, mas todas as OPs já estão 'Entregue', 
      // garante que o status do pedido seja atualizado.
      const orderOPs = production.filter(p => String(p.orderId) === String(orderId));
      if (orderOPs.length > 0 && orderOPs.every(p => p.status === 'Entregue')) {
        await updateDoc(doc(db, 'orders', orderId), { status: 'Entregue' });
        notify("Pedido finalizado com sucesso!", "success");
        return [];
      }
      throw new Error("Nenhum item pronto para entrega.");
    }

    const order = (orders || []).find(o => String(o.id) === String(orderId));
    if (!order) throw new Error("Pedido não encontrado.");

    const itemsToReturn = [];
    const deliveryNoteItems = [];
    let deliveryTotalValue = 0;

    for (const op of readyOPs) {
      const currentFinished = op.finishedQuantity || 0;
      const alreadyDelivered = op.deliveredQuantity || 0;
      const toDeliver = currentFinished - alreadyDelivered;
      
      if (toDeliver <= 0) continue;

      const newDeliveredTotal = alreadyDelivered + toDeliver;
      const isCompletelyDelivered = newDeliveredTotal >= op.quantity || op.status === 'Finalizado';
      
      await updateDoc(doc(db, 'production', op.id), { 
        deliveredQuantity: newDeliveredTotal,
        status: isCompletelyDelivered ? 'Entregue' : 'Expedição'
      });
      
      // Encontrar preço unitário do item no pedido original (Fallback para OPs legadas)
      const opIdParts = op.id.split('-');
      const itemIdx = parseInt(opIdParts[opIdParts.length - 1]);
      const orderItem = order?.items[itemIdx];
      const unitPrice = op.unitPrice !== undefined ? op.unitPrice : (orderItem?.unitPrice || 0);

      itemsToReturn.push({
        ...op,
        unitPrice,
        currentDeliveryQuantity: toDeliver
      });

      deliveryNoteItems.push({
        productId: op.productId || "N/A",
        productName: op.productName,
        quantity: toDeliver,
        unitPrice: unitPrice
      });

      deliveryTotalValue += (toDeliver * unitPrice);
    }

    if (itemsToReturn.length === 0) throw new Error("Quantidades já entregues.");

    // Salvar registro da nota de entrega no histórico
    const deliveryNoteData = {
      orderId: orderId,
      clientName: order.clientName,
      date: new Date().toISOString(),
      items: deliveryNoteItems,
      totalValue: deliveryTotalValue
    };
    await addDoc(collection(db, 'delivery_notes'), deliveryNoteData);

    const orderOPs = production.filter(p => String(p.orderId) === String(orderId));
    // Verifica se TODAS as OPs deste pedido foram totalmente entregues
    const allDelivered = orderOPs.every(p => {
      if (p.status === 'Entregue') return true;
      // Se esta OP está sendo entregue agora, verifica se completou
      const rop = itemsToReturn.find(r => r.id === p.id);
      if (rop) {
        const newDeliveredTotal = (p.deliveredQuantity || 0) + (rop.currentDeliveryQuantity || 0);
        return newDeliveredTotal >= p.quantity || p.status === 'Finalizado';
      }
      return false;
    });
    
    if (allDelivered) {
      await updateDoc(doc(db, 'orders', orderId), { status: 'Entregue' });
    }

    await logAction('Pedido Entregue', `Pedido #${orderId} entregue para o cliente`, 'Pedido');

    return itemsToReturn;
  };

  const executeDeleteBoleto = async (boleto: AsaasBoleto) => {
    if (!boleto || !boleto.id) {
      notify("Erro: Boleto inválido.", "error");
      return;
    }

    const isAlreadyCancelled = boleto.status === 'CANCELLED';

    try {
      notify(isAlreadyCancelled ? 'Processando exclusão...' : 'Processando cancelamento...', 'info');

      if (!isAlreadyCancelled && boleto.asaasId && boleto.asaasId !== 'undefined') {
        const response = await fetch(`/api/asaas/payments/${boleto.asaasId}`, { 
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          const data = await response.json();
          const errorMsg = data.errors?.[0]?.description || 'Erro desconhecido no Asaas';
          const lowerMsg = errorMsg.toLowerCase();
          
          const canIgnore = response.status === 404 || 
                            lowerMsg.includes('não encontrada') || 
                            lowerMsg.includes('not found') || 
                            lowerMsg.includes('cancelada') || 
                            lowerMsg.includes('eliminada');

          if (!canIgnore) {
            throw new Error(`Asaas: ${errorMsg}`);
          }
        }
      }

      if (isAlreadyCancelled) {
        notify('Este boleto já está cancelado!', 'info');
      } else {
        await updateDoc(doc(db, 'boletos', boleto.id), { 
          status: 'CANCELLED',
          updatedAt: serverTimestamp() 
        });
        notify('Cobrança marcada como CANCELADA!', 'success');
      }

      await logAction(
        isAlreadyCancelled ? 'Aviso de Cancelamento' : 'Cancelamento de Boleto',
        `Cliente: ${boleto.clientName} - Valor: R$ ${boleto.value}`,
        'Financeiro'
      );

      setBoletoToCancel(null); 

    } catch (err: any) {
      console.error("Erro fatal no executeDeleteBoleto:", err);
      notify('Falha no processo: ' + err.message, 'error');
    }
  };

  const handleDeleteBoleto = (boleto: AsaasBoleto) => {
    setBoletoToCancel(boleto);
  };

  const handleDeliver = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    setItemForBoleto({
      orderId: order.id,
      clientId: order.clientId,
      description: `Venda #${order.id} - ${order.clientName}`,
      value: order.totalValue,
      type: 'order',
      deliveryFlow: true
    });
  };

  const completeDeliveryFlow = async (orderId: string, generatedBoletos: any[]) => {
    try {
      notify('Processando entrega...', 'info');
      const deliveredItems = await handleDeliverOrder(orderId.toString());
      
      const order = orders.find(o => o.id === orderId);
      if (order && deliveredItems.length > 0) {
        generateDeliveryNotePDF(order, deliveredItems, undefined, generatedBoletos);
        const msg = generatedBoletos.length > 0 ? 'Entrega processada e boletos gerados!' : 'Entrega processada sem geração de boletos!';
        notify(msg, 'success');
      }
    } catch (err: any) {
      notify('Erro ao completar entrega: ' + err.message, 'error');
    }
  };

  const handleApproveQuote = async (quote: Quote) => {
    try {
      const orderDate = new Date().toISOString().split('T')[0];
      const items: OrderItem[] = quote.items.map(item => ({
        productId: 'CUSTOM',
        productName: `${item.model} ${item.description}`,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        calculatedWeight: 0
      }));

      const newOrderData = {
        quoteId: quote.id,
        clientId: quote.clientId,
        clientName: quote.clientName,
        items,
        totalValue: quote.totalValue,
        totalWeight: 0,
        status: 'Pendente',
        date: orderDate
      };

      setDraftOrder(newOrderData);
      setActiveTab('orders');
      
      // Update quote status to approved - optional if user wants to wait for final order save
      // but usually approving from quote means the intent is clear.
      // Keeping it as pending until saved as order might be better, 
      // but user said "gerando um novo pedido, em cima desse orçamento"
      // Let's just switch and pre-fill for now.
    } catch (err) {
      notify("Erro ao processar orçamento.", 'error');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'production_report', label: 'Relatórios Prod', icon: BarChart3 },
    { id: 'reminders', label: 'Lembretes', icon: Bell },
    { id: 'clients', label: 'Clientes', icon: Users },
    { id: 'quotes', label: 'Orçamentos', icon: FileText },
    { id: 'products', label: 'Produtos', icon: Tag },
    { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
    { id: 'stock', label: 'Estoque', icon: Box },
    { id: 'finance', label: 'Financeiro', icon: DollarSign },
    { id: 'invoices', label: 'Notas fiscais', icon: Receipt },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 rounded-[40px] shadow-2xl max-w-md w-full text-center border border-slate-100"
        >
          <div className="w-24 h-24 bg-blue-600 rounded-[32px] flex items-center justify-center text-white font-black text-5xl mx-auto mb-8 shadow-2xl shadow-blue-200 rotate-3 hover:rotate-0 transition-transform cursor-default">S</div>
          <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">SouPlastic</h1>
          <p className="text-slate-500 font-medium mb-10">Gestão Industrial & Logística</p>
          
          <button 
            onClick={handleLogin}
            className="w-full bg-white border-2 border-slate-100 text-slate-700 p-5 rounded-[24px] font-bold flex items-center justify-center gap-4 hover:bg-slate-50 hover:border-slate-200 transition-all shadow-sm active:scale-[0.98]"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" referrerPolicy="no-referrer" />
            Entrar com Google
          </button>
          
          <div className="mt-10 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold mb-2">Nota de Acesso</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Se o login não aparecer ou fechar sozinho, certifique-se de que o navegador não está bloqueando janelas pop-up. Se estiver usando Railway, verifique se o domínio está autorizado no Firebase Console.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (viewMode === 'employee') {
    return (
      <main className="h-screen w-full relative bg-slate-50 flex flex-col overflow-hidden">
        {activeStep ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <header className="bg-white border-b border-slate-200 p-3 md:p-4 flex items-center justify-between sticky top-0 z-10 w-full flex-shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => {
                    if (isCoilWizardOpen) {
                      setIsCoilWizardOpen(false);
                    } else {
                      setActiveStep(null);
                    }
                  }}
                  className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all active:scale-95"
                >
                  {isCoilWizardOpen ? <ChevronRight className="rotate-180" size={20} /> : <X size={20} />}
                </button>
                <div>
                  <h1 className="text-lg font-black text-slate-900 leading-tight">SISTEMA DE PRODUÇÃO</h1>
                  <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest leading-none">{isCoilWizardOpen ? 'Cadastro de Bobina' : activeStep}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FullscreenButton />
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-sm">S</div>
              </div>
            </header>

            <div className="flex-1 p-4 md:p-6 overflow-y-auto bg-slate-50 scrollbar-hide">
              <div className="max-w-6xl mx-auto space-y-6 md:space-y-8 pb-10">
                
                {activeStep === 'Extrusão' ? (
                  <div className="space-y-10">
                    <div className="space-y-12">
                      {/* Funcionalidade de Bobinas Removida */}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Ordens em Aberto ({
                        production.filter(p => {
                          if (activeStep === 'Extrusão') return p.status === 'Extrusão';
                          if (activeStep === 'Flexografia') return p.status === 'Impressão';
                          if (activeStep === 'Expedição') {
                            const hasFilter = (expedicaoFilter.search || '').trim().length > 0;
                            const searchWords = expedicaoFilter.search.toLowerCase().split(' ').filter(w => w.length > 0);
                            
                            const searchableText = `${p.productName} ${p.client} ${p.printName} ${p.color} ${p.size} ${p.productType}`.toLowerCase();

                            const matchesSearch = searchWords.every(word => searchableText.includes(word));
                            
                            // Mostrar apenas itens urgentes por padrão na Expedição, independente do status (exceto se já entregue)
                            const isVisibleByDefault = !!p.isUrgent && p.status !== 'Entregue';
                            
                            if (hasFilter) {
                              return p.status !== 'Entregue' && matchesSearch;
                            }
                            return isVisibleByDefault;
                          }
                          return false;
                        }).length
                      })</h2>
                      
                      {activeStep === 'Expedição' && (
                        <div className="flex flex-wrap gap-2 items-center flex-1 max-w-md">
                          <div className="relative w-full">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                              placeholder="Pesquisar por estampa, cor, tamanho ou cliente..."
                              className="pl-9 pr-10 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold w-full focus:ring-4 focus:ring-blue-50 outline-none transition-all shadow-sm"
                              value={expedicaoFilter.search}
                              onChange={e => setExpedicaoFilter({...expedicaoFilter, search: e.target.value})}
                            />
                            {expedicaoFilter.search && (
                              <button 
                                onClick={() => setExpedicaoFilter({ ...expedicaoFilter, search: '' })}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                          <Check size={10} /> Online
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {production
                        .filter(p => {
                          if (activeStep === 'Extrusão') return p.status === 'Extrusão';
                          if (activeStep === 'Flexografia') return p.status === 'Impressão';
                          if (activeStep === 'Expedição') {
                            const hasFilter = (expedicaoFilter.search || '').trim().length > 0;
                            const searchWords = expedicaoFilter.search.toLowerCase().split(' ').filter(w => w.length > 0);
                            
                            const searchableText = `${p.productName} ${p.client} ${p.printName} ${p.color} ${p.size} ${p.productType}`.toLowerCase();

                            const matchesSearch = searchWords.every(word => searchableText.includes(word));
                            
                            // Mostrar apenas itens urgentes por padrão na Expedição, independente do status (exceto se já entregue)
                            const isVisibleByDefault = !!p.isUrgent && p.status !== 'Entregue';
                            
                            if (hasFilter) {
                              return p.status !== 'Entregue' && matchesSearch;
                            }
                            return isVisibleByDefault;
                          }
                          return false;
                        })
                        .map(op => (
                          <motion.div 
                            key={op.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm flex flex-row items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <div className={`min-w-[64px] h-14 px-3 flex-shrink-0 rounded-2xl flex items-center justify-center font-black transition-all overflow-hidden ${
                                activeStep === 'Extrusão' ? 'bg-blue-50 text-blue-600' :
                                activeStep === 'Flexografia' ? 'bg-indigo-50 text-indigo-600' :
                                'bg-emerald-50 text-emerald-600'
                              }`}>
                                <span className={`whitespace-nowrap uppercase px-1 ${op.id.split('-').pop()!.length > 6 ? 'text-[10px]' : 'text-lg'}`}>
                                  {op.id.split('-').pop()}
                                </span>
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 mb-0.5 overflow-hidden whitespace-nowrap">
                                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest shrink-0">#{op.orderId}</span>
                                  <span className="w-1 h-1 bg-slate-200 rounded-full shrink-0"></span>
                                  <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest truncate">{op.productType}</span>
                                  {op.isUrgent && (
                                    <span className="px-2 py-0.5 bg-red-600 text-white text-[8px] font-black uppercase rounded-full animate-pulse ml-1 shrink-0">Urgente</span>
                                  )}
                                </div>
                                <h3 className="font-bold text-slate-800 text-sm md:text-base truncate">
                                  {op.productName} 
                                  {op.size && ` (${op.size})`} 
                                  {op.color && ` - ${op.color}`}
                                </h3>
                                <p className="text-[10px] text-slate-500 font-medium truncate">Cli: {op.client}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                              <div className="text-right">
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Pendência</p>
                                <p className={`text-base font-black leading-none ${((op.quantity || 0) - (op.finishedQuantity || 0)) <= 0 ? 'text-emerald-500' : 'text-slate-900'}`}>
                                  {Math.max(0, (op.quantity || 0) - (op.finishedQuantity || 0))} 
                                  <span className="text-[10px] text-slate-400 font-bold italic ml-1">un</span>
                                </p>
                              </div>
                              {op.status === 'Finalizado' ? (
                                <div className="flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-emerald-100 text-emerald-600 border border-emerald-200 shadow-sm shrink-0">
                                  <Check size={20} /> Concluído
                                </div>
                              ) : (
                                <button 
                                  onClick={() => handleAdvanceOP(op)}
                                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg hover:scale-105 active:scale-95 shrink-0 ${
                                    activeStep === 'Extrusão' ? 'bg-blue-600 text-white shadow-blue-100' :
                                    activeStep === 'Flexografia' ? 'bg-indigo-600 text-white shadow-indigo-100' :
                                    'bg-emerald-600 text-white shadow-emerald-100'
                                  }`}
                                >
                                  <Camera size={20} /> Dar Baixa
                                </button>
                              )}
                            </div>
                          </motion.div>
                        ))
                      }
                      
                      {production.filter(p => {
                        if (activeStep === 'Extrusão') return p.status === 'Extrusão';
                        if (activeStep === 'Flexografia') return p.status === 'Impressão';
                        if (activeStep === 'Expedição') {
                          const hasFilter = (expedicaoFilter.search || '').trim().length > 0;
                          const searchWords = expedicaoFilter.search.toLowerCase().split(' ').filter(w => w.length > 0);
                          
                          const searchableText = [
                            p.productName,
                            p.client,
                            p.printName,
                            p.color,
                            p.size,
                            p.productType
                          ].join(' ').toLowerCase();

                          const matchesSearch = searchWords.every(word => searchableText.includes(word));
                          
                          // Mostrar apenas itens urgentes por padrão na Expedição, independente do status (exceto se já entregue)
                          const isVisibleByDefault = !!p.isUrgent && p.status !== 'Entregue';
                          
                          if (hasFilter) {
                            return p.status !== 'Entregue' && matchesSearch;
                          }
                          return isVisibleByDefault;
                        }
                        return false;
                      }).length === 0 && (
                        <div className="py-20 text-center text-slate-400">
                          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 size={40} className="text-slate-300" />
                          </div>
                          <p className="font-bold text-lg text-slate-500">Tudo em dia!</p>
                          <p className="text-sm">Não há ordens pendentes para este setor no momento.</p>
                          <button 
                            onClick={() => setActiveStep(null)}
                            className="mt-8 px-6 py-3 bg-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-300 transition-colors"
                          >
                            Voltar ao Início
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <EmployeePanel 
            onEnterAdmin={handleEnterAdmin} 
            onSelectStep={(step) => setActiveStep(step)}
          />
        )}
        
        <AnimatePresence>
          {showAdminPasswordModal && (
            <AdminPasswordModal 
              value={adminPassword}
              onKeyPress={handleAdminKeyPress}
              onDelete={handleAdminDelete}
              onClose={() => setShowAdminPasswordModal(false)}
              error={adminPasswordError}
            />
          )}
        </AnimatePresence>

        {/* Modais de Produção Acessíveis ao Funcionário */}
        <AnimatePresence>
          {isProcessingPhoto && (
            <motion.div 
              key="loader-overlay-emp"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex flex-col items-center justify-center text-white p-6 text-center"
            >
              <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-blue-500/50">
                <Loader2 className="animate-spin" size={48} />
              </div>
              <h2 className="text-3xl font-black mb-2">Processando Baixa</h2>
              <p className="text-blue-100 max-w-xs leading-relaxed font-medium">Salvando informações da produção...</p>
            </motion.div>
          )}

          {showQuantityModal && (
            <div key="quantity-modal-emp" className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[90]">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                    <Camera size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 leading-none">Baixa de Produção</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Expedição / Fábrica</p>
                  </div>
                </div>

                <div className="text-sm text-slate-500 mb-6 flex flex-col gap-1 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <span className="flex justify-between">
                    <span className="font-bold">Total do Pedido:</span>
                    <span className="font-black text-slate-900">{showQuantityModal.quantity} un</span>
                  </span>
                  {showQuantityModal.finishedQuantity! > 0 && (
                    <span className="flex justify-between text-blue-600">
                      <span className="font-bold">Já Produzido:</span>
                      <span className="font-black">{showQuantityModal.finishedQuantity} un</span>
                    </span>
                  )}
                  <span className="flex justify-between text-slate-400 border-t border-slate-200 mt-2 pt-2">
                    <span className="font-bold uppercase text-[9px]">Saldo Pendente:</span>
                    <span className="font-black">{(showQuantityModal.quantity - (showQuantityModal.finishedQuantity || 0))} un</span>
                  </span>
                </div>
                
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Quantidade Entregue agora</p>
                <input 
                  type="number"
                  className="w-full p-6 bg-slate-100 border-2 border-slate-200 rounded-[24px] text-4xl font-black text-center outline-none focus:border-blue-500 focus:bg-white transition-all mb-4 text-blue-600"
                  value={tempQuantity}
                  onChange={e => setTempQuantity(e.target.value)}
                  placeholder="0"
                  autoFocus
                />

                <label className="flex items-center gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100 mb-6 cursor-pointer select-none group active:scale-95 transition-all">
                  <input 
                    type="checkbox" 
                    className="w-6 h-6 rounded-lg border-amber-300 text-amber-600 focus:ring-amber-500 cursor-pointer" 
                    checked={forceFinish}
                    onChange={e => setForceFinish(e.target.checked)}
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-amber-700 uppercase leading-none">Encerrar este item</span>
                    <span className="text-[9px] text-amber-600 font-bold mt-1">Marcar como concluído se não houver mais saldo</span>
                  </div>
                </label>
                
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setShowQuantityModal(null)}
                    className="p-5 rounded-2xl font-black text-slate-400 hover:bg-slate-50 transition-all uppercase text-[10px] tracking-widest"
                  >
                    Voltar
                  </button>
                  <button 
                    onClick={confirmQuantity}
                    className="p-5 rounded-2xl font-black bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 uppercase text-[10px] tracking-widest flex items-center justify-center gap-2"
                  >
                    Confirmar <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900 overflow-x-hidden">
      {/* Sidebar Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-[#f8f9fa] border-r border-slate-200 z-50 transition-transform duration-300 overflow-y-auto
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header Match */}
          <div className="px-4 py-6">
            <div className="bg-[#111c26] p-4 rounded-xl flex items-center justify-between text-white shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center overflow-hidden p-1 border-2 border-slate-700">
                  <div className="w-full h-full bg-blue-600 rounded-full flex items-center justify-center text-white font-black text-xl shadow-inner">S</div>
                </div>
                <div>
                  <h3 className="font-extrabold text-sm uppercase tracking-wider">MATRIZ</h3>
                  <p className="text-[9px] text-slate-400 font-bold">21.294.666/0001-70</p>
                </div>
              </div>
              <ChevronDown size={18} className="text-slate-400" />
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto">
            {navItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveTab(item.id as any);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-4 px-6 py-4 border-b border-slate-100 transition-all cursor-pointer group relative
                  ${activeTab === item.id 
                    ? 'bg-white text-blue-600 border-l-4 border-l-blue-600' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}
                `}
              >
                <item.icon 
                  size={22} 
                  className={`transition-colors ${activeTab === item.id ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} 
                />
                <span className={`text-[15px] font-medium ${activeTab === item.id ? 'font-bold' : ''}`}>
                  {item.label}
                </span>
                
                <div className="ml-auto flex items-center gap-2">
                  <ChevronRight 
                    size={14} 
                    className={`transition-transform ${activeTab === item.id ? 'text-blue-600' : 'text-slate-300 group-hover:translate-x-1'}`} 
                  />
                </div>
              </button>
            ))}
          </nav>

          {/* Sair do Administrativo fixed at bottom or just after nav */}
          <div className="p-4 border-t border-slate-200">
            <button 
              type="button"
              onClick={() => {
                setViewMode('employee');
                localStorage.setItem('souplastic_view_mode', 'employee');
                setActiveStep(null);
              }}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-md active:scale-95"
            >
               <ChevronRight size={18} className="rotate-180" /> 
               <span>Sair Administrativo</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isSidebarOpen ? 'opacity-60 xl:ml-72' : 'xl:ml-72'}`}>
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="xl:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black">S</div>
              <span className="font-black tracking-tight hidden xs:inline">SouPlastic</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <FullscreenButton />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 border-l border-slate-200 ml-1 sm:ml-2">Admin</span>
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
              <Users size={16} />
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'dashboard' && <Dashboard data={dashboardData} onNavigate={(tab) => setActiveTab(tab)} />}
              {activeTab === 'production_report' && (
                <ProductionReports productionLogs={productionLogs} />
              )}
              {activeTab === 'reminders' && (
                <Reminders 
                  reminders={reminders}
                  onAdd={(data) => addItem('reminders', data)}
                  onUpdate={(id, data) => updateItem('reminders', id, data)}
                  onDelete={(id) => deleteItem('reminders', id)}
                  settings={reminderSettings}
                  onUpdateSettings={async (data) => {
                    await setDoc(doc(db, 'settings', 'reminders'), data);
                    setReminderSettings(data);
                  }}
                  notify={notify}
                />
              )}
              {activeTab === 'clients' && (
                <Clients 
                  clients={clients} 
                  onAdd={(data) => addItem('clients', data)} 
                  onDelete={(id) => deleteItem('clients', id)}
                  onUpdate={(id, data) => updateItem('clients', id, data)}
                  notify={notify}
                />
              )}
              {activeTab === 'quotes' && (
                <Quotes 
                  quotes={quotes}
                  clients={clients}
                  onAdd={(data) => addItem('quotes', data)}
                  onDelete={(id) => deleteItem('quotes', id)}
                  onApprove={handleApproveQuote}
                  notify={notify}
                />
              )}
              {activeTab === 'stock' && (
                <Stock 
                  stock={stock} 
                  onAddItem={(data) => addItem('stock', data)}
                  onUpdateItem={(id, data, coll) => updateItem(coll || 'stock', id, data)}
                  onDeleteItem={(id) => deleteItem('stock', id)}
                  notify={notify}
                />
              )}
              {activeTab === 'orders' && (
                <Orders 
                  orders={orders}
                  clients={clients}
                  products={products}
                  stock={stock}
                  production={production}
                  deliveryNotes={deliveryNotes}
                  boletos={boletos}
                  onAdvanceOP={handleAdvanceOP} 
                  onRefreshProduction={() => {}} // No-op, handled by onSnapshot
                  onCreateOrder={handleCreateOrder}
                  onDeleteOrder={deleteOrderAndOPs}
                  onDeliverOrder={handleDeliver}
                  onDeleteBoleto={handleDeleteBoleto}
                  onAddItem={addItem}
                  viewingOP={viewingOP}
                  setViewingOP={setViewingOP}
                  downloadOPs={downloadOPs}
                  draftOrder={draftOrder}
                  onClearDraft={() => setDraftOrder(null)}
                  onGenerateBoleto={(info) => setItemForBoleto(info)}
                  onGeneratePDF={generateDeliveryNotePDF}
                  notify={notify}
                />
              )}

              {activeTab === 'finance' && (
                <Finance 
                  boletos={boletos}
                  finance={finance}
                  payments={payments}
                  clients={clients}
                  deliveryNotes={deliveryNotes}
                  onAdd={(data) => addItem('finance', data)}
                  onAddBulk={async (items) => {
                    for (const item of items) {
                      await addItem('finance', item);
                    }
                  }}
                  onUpdate={(id, data) => updateItem('finance', id, data)}
                  onUpdateClient={(id, data) => updateItem('clients', id, data)}
                  onDelete={(id) => deleteItem('finance', id)}
                  onAddPayment={(data) => addItem('payments', data)}
                  onDeletePayment={(id) => deleteItem('payments', id)}
                  onAddManualDelivery={(data) => addItem('delivery_notes', data)}
                  onDeleteManualDelivery={(id) => deleteItem('delivery_notes', id)}
                  onGenerateBoleto={(info) => setItemForBoleto(info)}
                  onDeleteBoleto={handleDeleteBoleto}
                  notify={notify}
                />
              )}

              {['products', 'invoices'].includes(activeTab) && (
                <div className="bg-white p-12 rounded-[40px] border-2 border-dashed border-slate-100 text-center flex flex-col items-center justify-center min-h-[400px]">
                  <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mb-6">
                    {activeTab === 'products' && <Tag size={40} />}
                    {activeTab === 'invoices' && <Receipt size={40} />}
                  </div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-2">Módulo {navItems.find(i => i.id === activeTab)?.label}</h3>
                  <p className="text-slate-400 font-medium max-w-sm">Esta funcionalidade está sendo preparada para o próximo lançamento da plataforma.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Modals e Overlays Administrativos */}
        <AnimatePresence>
          {viewingOP && (
            <div className="fixed inset-0 bg-slate-900/90 flex flex-col items-center justify-end sm:justify-center p-0 sm:p-4 z-[9999]" onClick={() => setViewingOP(null)}>
              <motion.div 
                initial={{ y: "100%", opacity: 0 }} 
                animate={{ y: 0, opacity: 1 }} 
                exit={{ y: "100%", opacity: 0 }} 
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-5xl shadow-2xl relative overflow-hidden flex flex-col max-h-[95vh] sm:max-h-[90vh]"
                onClick={e => e.stopPropagation()}
              >
                {/* Handle visual para mobile */}
                <div className="sm:hidden w-full flex justify-center pt-3 pb-1 bg-slate-100">
                  <div className="w-12 h-1.5 bg-slate-300 rounded-full"></div>
                </div>

                <div className="p-4 bg-slate-100 border-b border-slate-200 flex flex-wrap gap-3 justify-between items-center sticky top-0 z-10">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-lg text-white">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-800 uppercase tracking-tighter text-sm sm:text-base">Ordem de Produção</h3>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{viewingOP.id} • {viewingOP.client}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-auto">
                    <button 
                      onClick={() => {
                        // Tentar imprimir a área específica ou baixar o PDF
                        downloadOPs(viewingOP.orderId);
                      }}
                      className="flex items-center gap-2 bg-blue-600 text-white px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                    >
                      <Printer size={18} /> <span className="hidden xs:inline">Imprimir / Baixar</span>
                    </button>
                    <button 
                      onClick={() => setViewingOP(null)} 
                      className="flex items-center gap-2 bg-white border-2 border-slate-200 text-slate-600 px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm hover:bg-slate-50 transition-all"
                    >
                      <X size={20} /> <span className="hidden xs:inline">Fechar</span>
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-10 bg-slate-50/50">
                  {/* Alerta de Bobinas no Estoque removido para economia de dados */}

                  <div className="bg-white shadow-xl border border-slate-200 mx-auto max-w-[800px] p-4 sm:p-8 font-mono text-[9px] sm:text-[10px] text-slate-900 leading-tight print:shadow-none print:border-none">
                    {/* Header Style Excel */}
                    <div className="border-2 border-slate-900">
                      <div className="flex border-b-2 border-slate-900 h-16">
                        <div className="w-1/4 border-r-2 border-slate-900 flex items-center justify-center font-black text-lg">SOUPLASTIC</div>
                        <div className="w-1/2 border-r-2 border-slate-900 flex items-center justify-center font-black text-base sm:text-xl text-center">ORDEM DE PRODUÇÃO (OP)</div>
                        <div className="w-1/4 flex flex-col">
                          <div className="h-1/2 border-b-2 border-slate-900 flex items-center px-2 font-bold">
                            Data/Hora: {new Date(viewingOP.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <div className="h-1/2 flex items-center px-2 font-bold bg-slate-100 text-blue-600">OP: {viewingOP.id}</div>
                        </div>
                      </div>

                      <div className="flex border-b-2 border-slate-900 h-10">
                        <div className="w-2/3 border-r-2 border-slate-900 flex items-center px-2 overflow-hidden whitespace-nowrap text-ellipsis">
                          <span className="font-bold mr-2">CLIENTE:</span> {viewingOP.client}
                        </div>
                        <div className="w-1/3 flex items-center px-2">
                          <span className="font-bold mr-2">PEDIDO:</span> #{viewingOP.orderId}
                        </div>
                      </div>

                      <div className="flex border-b-2 border-slate-900 h-10">
                        <div className="w-1/3 border-r-2 border-slate-900 flex items-center px-2">
                          <span className="font-bold mr-2">SOLICITANTE:</span> VERONICA
                        </div>
                        <div className="w-1/3 border-r-2 border-slate-900 flex items-center px-2">
                          <span className="font-bold mr-2">ASSI:</span> ________________
                        </div>
                        <div className="w-1/3 flex items-center px-2">
                          <span className="font-bold mr-2">PREVISÃO:</span> ___/___/___
                        </div>
                      </div>

                      {/* Layout / Impressão Section */}
                      <div className="flex border-b-2 border-slate-900 h-8 bg-slate-100 font-bold">
                        <div className="w-1/3 border-r-2 border-slate-900 flex items-center justify-center">LAYOUT</div>
                        <div className="w-1/3 border-r-2 border-slate-900 flex items-center justify-center">IMPRESSÃO</div>
                        <div className="w-1/3 flex items-center justify-center">APROVADO C/ RELEITURA</div>
                      </div>
                      <div className="flex border-b-2 border-slate-900 h-12">
                        <div className="w-1/3 border-r-2 border-slate-900 flex items-center justify-center">
                          <div className="flex gap-4">
                            <div className="flex items-center gap-1"><div className="w-4 h-4 border border-slate-900"></div> OK</div>
                            <div className="flex items-center gap-1"><div className="w-4 h-4 border border-slate-900"></div> NÃO</div>
                          </div>
                        </div>
                        <div className="w-1/3 border-r-2 border-slate-900 flex items-center justify-center">
                          <div className="flex gap-4">
                            <div className="flex items-center gap-1"><div className="w-4 h-4 border border-slate-900"></div> OK</div>
                            <div className="flex items-center gap-1"><div className="w-4 h-4 border border-slate-900"></div> NÃO</div>
                          </div>
                        </div>
                        <div className="w-1/3 flex items-center justify-center">
                          <div className="flex gap-4">
                            <div className="flex items-center gap-1"><span className="font-bold">APROVADO</span> <div className="w-4 h-4 border border-slate-900"></div></div>
                            <div className="flex items-center gap-1"><span className="font-bold">NEGADO</span> <div className="w-4 h-4 border border-slate-900"></div></div>
                          </div>
                        </div>
                      </div>

                      {/* Bobinas Table */}
                      <div className="bg-slate-200 text-center font-bold py-1 border-b-2 border-slate-900 uppercase tracking-widest">Observações do Pedido</div>
                      <div className="grid grid-cols-7 border-b-2 border-slate-900 font-bold bg-slate-50">
                        <div className="border-r border-slate-900 px-1 py-1">BOBINA</div>
                        <div className="border-r border-slate-900 px-1 py-1">KG</div>
                        <div className="border-r border-slate-900 px-1 py-1">EXTRUSOR</div>
                        <div className="border-r border-slate-900 px-1 py-1">BOBINA</div>
                        <div className="border-r border-slate-900 px-1 py-1">KG</div>
                        <div className="border-r border-slate-900 px-1 py-1">EXTRUSOR</div>
                        <div className="px-1 py-1">OBSERVAÇÃO</div>
                      </div>
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="grid grid-cols-7 border-b border-slate-400 h-6">
                          <div className="border-r border-slate-900 px-1 flex items-center font-bold">BOBINA 0{i}:</div>
                          <div className="border-r border-slate-900"></div>
                          <div className="border-r border-slate-900"></div>
                          <div className="border-r border-slate-900 px-1 flex items-center font-bold">BOBINA 0{i+4}:</div>
                          <div className="border-r border-slate-900"></div>
                          <div className="border-r border-slate-900"></div>
                          <div></div>
                        </div>
                      ))}

                      {/* Descrição do Pedido */}
                      <div className="bg-slate-200 text-center font-bold py-1 border-y-2 border-slate-900 uppercase tracking-widest">Descrição do Pedido</div>
                      <div className="border-b-2 border-slate-900 grid grid-cols-2 h-10 divide-x-2 divide-slate-900">
                        <div className="flex items-center px-2">
                          <span className="font-bold mr-2">QUANTIDADE:</span> {viewingOP.quantity}
                        </div>
                        <div className="flex items-center px-2">
                          <span className="font-bold mr-2">MATERIAL:</span> {viewingOP.materialMix?.filter(m => m.materialId.startsWith('FIXED_')).map(m => `${m.materialId.replace('FIXED_', '')} (${m.percentage}%)`).join(', ') || products.find(p => p.id === viewingOP.productId)?.materialType || 'HD'}
                        </div>
                      </div>
                      <div className="border-b-2 border-slate-900 flex items-center px-2 h-10">
                        <span className="font-bold mr-2">PIGMENTO:</span> {(() => {
                          const pigments = viewingOP.materialMix?.filter(m => !m.materialId.startsWith('FIXED_')) || [];
                          return pigments.map(m => {
                            const s = stock.find(item => item.id === m.materialId);
                            return `${s?.name || 'Pigmento'} [${s?.id || ''}] (${m.percentage}%)`;
                          }).join(', ') || 'N/A';
                        })()}
                      </div>
                      <div className="border-b-2 border-slate-900 grid grid-cols-3 h-10 divide-x-2 divide-slate-900">
                        <div className="flex items-center px-2">
                          <span className="font-bold mr-2">MODELO:</span> {viewingOP.productType}
                        </div>
                        <div className="flex items-center px-2">
                          <span className="font-bold mr-2">ESPESSURA:</span> {products.find(p => p.id === viewingOP.productId)?.micra}
                        </div>
                        <div className="flex items-center px-2">
                          <span className="font-bold mr-2">COR SACOLA:</span> {products.find(p => p.id === viewingOP.productId)?.color}
                        </div>
                      </div>
                      <div className="border-b-2 border-slate-900 grid grid-cols-4 h-10 divide-x-2 divide-slate-900">
                        <div className="flex items-center px-2">
                          <span className="font-bold mr-2">EXTRUSÃO:</span> {viewingOP.extrusion || '---'}
                        </div>
                        <div className="flex items-center px-2 text-[8px] sm:text-[10px]">
                          <span className="font-bold mr-2">CORTE:</span> {viewingOP.cutting || '---'}
                        </div>
                        <div className="flex items-center px-2">
                          <span className="font-bold mr-2">PESO:</span> {viewingOP.targetWeight} KG
                        </div>
                        <div className="flex items-center px-2">
                          <span className="font-bold mr-2">BOBINA:</span> {products.find(p => p.id === viewingOP.productId)?.filmType}
                        </div>
                      </div>
                      <div className="border-b-2 border-slate-900 flex items-center px-2 h-10">
                        <span className="font-bold mr-2">IMPRESSÃO:</span> {(() => {
                          const product = products.find(p => p.id === viewingOP.productId);
                          return product?.printType === 'Impresso' ? (product?.printDescription || 'IMPRESSO') : 'LISO';
                        })().toUpperCase()}
                      </div>

                      {/* Production Steps */}
                      {['Extrusão', 'Impressão', 'Corte e Solda', 'Empacotamento'].map(step => (
                        <div key={step} className="border-t-2 border-slate-900">
                          <div className="bg-slate-100 font-bold px-2 py-1 border-b border-slate-900 text-center uppercase">{step} - INFORMAR QUANTIDADE</div>
                          <div className="grid grid-cols-3 h-16">
                            <div className="border-r border-slate-900 p-1 flex flex-col justify-between">
                              <div>DATA INÍCIO: ___/___/___</div>
                              <div>DATA FIM: ___/___/___</div>
                            </div>
                            <div className="border-r border-slate-900 p-1 flex flex-col justify-between">
                              <div>OPERADOR: ________________</div>
                              <div>QUANTIDADE: _______________</div>
                            </div>
                            <div className="p-1">OBS:</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 text-[8px] italic">* Este documento deve ser devolvido ao escritório com todos os campos preenchidos.</div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
          {/* Global Processing Loader (Adicionado também no Employee View acima) */}
          {isProcessingPhoto && (
            <motion.div 
              key="loader-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex flex-col items-center justify-center text-white p-6 text-center"
            >
              <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-blue-500/50">
                <Loader2 className="animate-spin" size={48} />
              </div>
              <h2 className="text-3xl font-black mb-2">Processando Baixa</h2>
              <p className="text-blue-100 max-w-xs leading-relaxed font-medium">
                Estamos salvando as informações no sistema. Por favor, não feche esta janela.
              </p>
            </motion.div>
          )}

          {showQuantityModal && (
            <div key="quantity-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl"
              >
                <h3 className="text-xl font-bold text-slate-900 mb-2">Quantidade Produzida</h3>
                <div className="text-sm text-slate-500 mb-6 flex flex-col gap-1">
                  <span className="flex justify-between">
                    <span>Pedido:</span>
                    <span className="font-bold">{showQuantityModal.quantity} un</span>
                  </span>
                  {showQuantityModal.finishedQuantity! > 0 && (
                    <span className="flex justify-between text-blue-600">
                      <span>Já produzido:</span>
                      <span className="font-bold">{showQuantityModal.finishedQuantity} un</span>
                    </span>
                  )}
                  <span className="flex justify-between text-slate-400">
                    <span>Restante:</span>
                    <span className="font-bold">{(showQuantityModal.quantity - (showQuantityModal.finishedQuantity || 0))} un</span>
                  </span>
                </div>
                
                <input 
                  type="number"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-2xl font-black text-center outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                  value={tempQuantity}
                  onChange={e => setTempQuantity(e.target.value)}
                  autoFocus
                />

                <label className="flex items-center gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100 mb-6 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    className="w-5 h-5 rounded border-amber-300 text-amber-600 focus:ring-amber-500" 
                    checked={forceFinish}
                    onChange={e => setForceFinish(e.target.checked)}
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-amber-700 uppercase">Encerrar este item</span>
                    <span className="text-[10px] text-amber-600 font-medium">Marcar como finalizado mesmo se a quantidade for menor</span>
                  </div>
                </label>
                
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setShowQuantityModal(null)}
                    className="p-4 rounded-2xl font-bold text-slate-400 hover:bg-slate-50 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={confirmQuantity}
                    className="p-4 rounded-2xl font-bold bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                  >
                    Confirmar
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>


        {/* Modal de Senha Admin */}
        <AnimatePresence>
          {showAdminPasswordModal && (
            <AdminPasswordModal 
              value={adminPassword}
              onKeyPress={handleAdminKeyPress}
              onDelete={handleAdminDelete}
              onClose={() => setShowAdminPasswordModal(false)}
              error={adminPasswordError}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {boletoToCancel && (
            <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[10001] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden text-center p-8"
              >
                <div className="w-20 h-20 bg-red-50 text-red-600 rounded-[30px] flex items-center justify-center mx-auto mb-6">
                  <AlertTriangle size={40} />
                </div>
                
                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter mb-2">
                  {boletoToCancel.status === 'CANCELLED' ? 'Confirmar Exclusão' : 'Confirmar Cancelamento'}
                </h3>
                
                <p className="text-slate-500 text-sm font-medium mb-8">
                  {boletoToCancel.status === 'CANCELLED' 
                    ? `Deseja remover definitivamente o registro de ${boletoToCancel.clientName}? Esta ação é irreversível.`
                    : `Deseja cancelar a cobrança de ${boletoToCancel.clientName} (R$ ${boletoToCancel.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) no Asaas e no sistema?`}
                </p>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => executeDeleteBoleto(boletoToCancel)}
                    className="w-full h-14 bg-red-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-200 active:scale-95"
                  >
                    Sim, {boletoToCancel.status === 'CANCELLED' ? 'Excluir Registro' : 'Cancelar Cobrança'}
                  </button>
                  <button
                    onClick={() => setBoletoToCancel(null)}
                    className="w-full h-14 bg-slate-100 text-slate-500 rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                  >
                    Não, Manter
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {itemForBoleto && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[10000] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white w-full max-w-xl rounded-[40px] shadow-2xl overflow-hidden relative"
                onClick={e => e.stopPropagation()}
              >
                <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                      <Receipt size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Gerar Boletos Asaas</h3>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Configuração de parcelamento</p>
                    </div>
                  </div>
                  <button onClick={() => setItemForBoleto(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                    <X size={24} />
                  </button>
                </div>

                <div className="p-8 space-y-6">
                  <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Cobranca Referente a</p>
                        <p className="text-lg font-black text-blue-900 line-clamp-1">{itemForBoleto.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Valor Total</p>
                        <p className="text-2xl font-black text-blue-900">R$ {itemForBoleto.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-black text-slate-700 uppercase tracking-tight">Número de Parcelas</label>
                      <div className="flex bg-slate-100 p-1 rounded-xl">
                        {[1, 2, 3, 4, 5, 6].map(num => (
                          <button
                            key={num}
                            onClick={() => updateInstallmentDates(num)}
                            className={`w-10 h-10 rounded-lg text-xs font-black transition-all ${numInstallments === num ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                          >
                            {num}x
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                      {installmentDates.map((date, idx) => {
                        const installmentValue = idx === numInstallments - 1 
                          ? (itemForBoleto.value - (Math.round((itemForBoleto.value / numInstallments) * 100) / 100 * (numInstallments - 1)))
                          : Math.round((itemForBoleto.value / numInstallments) * 100) / 100;

                        return (
                          <div key={idx} className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl group hover:border-blue-200 hover:bg-white transition-all">
                            <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover:text-blue-500 group-hover:border-blue-100">
                              {idx + 1}
                            </div>
                            <div className="flex-1">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Vencimento</p>
                              <input 
                                type="date"
                                className="w-full bg-transparent outline-none font-bold text-slate-700"
                                value={date}
                                onChange={(e) => {
                                  const newDates = [...installmentDates];
                                  newDates[idx] = e.target.value;
                                  setInstallmentDates(newDates);
                                }}
                              />
                            </div>
                            <div className="text-right">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Valor</p>
                              <p className="font-black text-slate-700">R$ {installmentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                    {itemForBoleto.deliveryFlow && (
                      <button
                        onClick={skipBoletoAction}
                        disabled={isGeneratingBoleto}
                        className="flex-1 h-16 rounded-[24px] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 border-2 border-slate-200 text-slate-500 hover:bg-slate-50 transition-all active:scale-[0.98] disabled:opacity-50"
                      >
                        Pular Boletos
                      </button>
                    )}
                    <button
                      onClick={generateBoletoAction}
                      disabled={isGeneratingBoleto}
                      className={`${itemForBoleto.deliveryFlow ? 'flex-[2]' : 'w-full'} h-16 rounded-[24px] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${isGeneratingBoleto ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-200 active:scale-[0.98]'}`}
                    >
                      {isGeneratingBoleto ? (
                        <>
                          <Loader2 size={24} className="animate-spin" />
                          Gerando...
                        </>
                      ) : (
                        <>
                          {itemForBoleto.deliveryFlow ? 'Confirmar e Gerar' : 'Confirmar e Gerar Boletos'}
                          <ArrowRight size={18} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
      <ToastContainer toasts={toasts} onRemove={removeToast} />

    </div>
  );
}
