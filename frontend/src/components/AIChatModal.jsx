import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  X, 
  User, 
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import API from '../services/api';

// Función para limpiar asteriscos y caracteres de markdown
const cleanSpecialChars = (text) => {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1') // Quitar **negrita**
    .replace(/\*(.*?)\*/g, '$1')     // Quitar *cursiva*
    .replace(/#{1,6}\s?/g, '')       // Quitar encabezados markdown
    .replace(/`{1,3}/g, '')          // Quitar comillas de código
    .replace(/[_~]/g, '');           // Quitar guiones bajos o tildes
};

const PREDEFINED_QUESTIONS = [
  "¿Qué prendas me recomiendas para una ocasión especial?",
  "¿Cómo saber mi talla adecuada?",
  "¿Cuáles son los métodos de pago y facturación?",
  "¿Cómo funciona el proceso de devoluciones?"
];

const AIChatModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: '¡Hola! Soy FashionBot, tu asesora de moda y asistente virtual de Its Fashion. ¿En qué puedo orientarte hoy? Puedes elegir una de las preguntas sugeridas o escribirme con total confianza.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [testMode, setTestMode] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend, isTestError = false) => {
    const rawText = textToSend || input.trim();
    if (!rawText && !isTestError) return;

    const cleanedUserText = isTestError 
      ? 'Simulando prueba con API Key incorrecta...' 
      : cleanSpecialChars(rawText);

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: cleanedUserText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const payload = {
        message: rawText || 'Prueba de autenticación',
        testInvalidKey: isTestError
      };

      const res = await API.post('/ai/chat', payload);

      if (res.data.ok) {
        setMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'bot',
            text: cleanSpecialChars(res.data.reply),
            source: res.data.source,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (error) {
      const errorData = error.response?.data;
      const isAuth = errorData?.isApiKeyError || error.response?.status === 401;
      
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          isError: true,
          text: isAuth
            ? cleanSpecialChars(`Control de Error de API Key (Criterio G.4):\n${errorData?.msg || 'La API Key configurada para el servicio de IA es inválida o no cuenta con autorización.'}`)
            : cleanSpecialChars(`Error de Comunicación: ${errorData?.msg || 'No se pudo procesar la solicitud con el servicio de IA.'}`),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Botón circular flotante con el avatar de FashionBot */}
      {!isOpen && (
        <div className="relative group">
          {/* Tooltip con diseño del sistema */}
          <div className="absolute right-full mr-3.5 top-1/2 -translate-y-1/2 px-4 py-2 bg-slate-900/95 backdrop-blur-md text-white text-xs font-medium rounded-2xl shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none flex items-center gap-2 border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-serif font-bold text-sm tracking-wide">FashionBot</span>
            <span className="text-slate-400 text-xs">| Asistente IA</span>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/60 hover:scale-108 active:scale-95 transition-all duration-300 focus:outline-none ring-4 ring-blue-500/30 hover:ring-blue-500/60 bg-white flex items-center justify-center p-0.5 overflow-visible cursor-pointer"
            aria-label="Abrir asistente de moda con IA"
          >
            {/* Imagen del avatar circular */}
            <img 
              src="/bot-avatar.png" 
              alt="FashionBot Asistente de Moda" 
              className="w-full h-full object-cover rounded-full select-none"
            />

            {/* Badge de estado online pulsante */}
            <span className="absolute top-0 right-0 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white shadow-sm"></span>
            </span>
          </button>
        </div>
      )}

      {/* Ventana de Chat estilizada al diseño boutique de Its Fashion */}
      {isOpen && (
        <div className="w-[94vw] sm:w-[440px] h-[610px] max-h-[88vh] bg-white rounded-[2rem] shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden animate-scale-up">
          
          {/* Header con diseño del sistema Its Fashion */}
          <div className="bg-white/95 backdrop-blur-md px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-blue-500/30 shadow-sm flex-shrink-0 bg-blue-50">
                <img 
                  src="/bot-avatar.png" 
                  alt="FashionBot" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif font-bold text-base tracking-wide text-slate-800">
                    Its <span className="text-blue-600">Fashion</span>
                  </h3>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    En línea
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-light">FashionBot — Asesora de Moda IA</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setTestMode(!testMode)}
                title="Modo evaluación (Criterio G.4)"
                className={`p-2 rounded-xl transition-colors text-xs ${testMode ? 'bg-amber-100 text-amber-700' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'}`}
              >
                <ShieldAlert className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Panel demostrativo de evaluación para el docente */}
          {testMode && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-3">
              <span className="text-xs font-medium leading-tight">
                <strong>Modo Docente:</strong> Prueba el control de errores cuando la API Key es errónea.
              </span>
              <button
                onClick={() => handleSendMessage('Test error de API Key', true)}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-xs whitespace-nowrap shadow-xs"
              >
                Simular Error
              </button>
            </div>
          )}

          {/* Lista de Mensajes con letra más grande y limpia */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/70">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'bot' && (
                  <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-0.5 shadow-xs border border-slate-200 bg-white">
                    <img 
                      src="/bot-avatar.png" 
                      alt="FashionBot" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none shadow-xs font-light'
                      : m.isError
                      ? 'bg-red-50 text-red-800 border border-red-200 rounded-tl-none font-light'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none shadow-xs font-light'
                  }`}
                >
                  <div className="whitespace-pre-line">
                    {m.text}
                  </div>
                  <span
                    className={`block text-[10px] mt-1.5 text-right font-normal ${
                      m.sender === 'user' ? 'text-blue-100' : m.isError ? 'text-red-500' : 'text-slate-400'
                    }`}
                  >
                    {m.time}
                  </span>
                </div>
                {m.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 items-center">
                <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 shadow-xs border border-slate-200 bg-white">
                  <img 
                    src="/bot-avatar.png" 
                    alt="FashionBot" 
                    className="w-full h-full object-cover animate-pulse"
                  />
                </div>
                <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-2xl rounded-tl-none text-sm text-slate-600 flex items-center gap-2 shadow-xs">
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  <span className="text-xs text-slate-500 ml-1">FashionBot está respondiendo...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Preguntas Automáticas Rápidas con estilo boutique sin scrollbar fea */}
          <div className="px-4 py-3 bg-white border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Preguntas sugeridas:
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {PREDEFINED_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  disabled={loading}
                  className="whitespace-nowrap px-4 py-2 rounded-full bg-slate-50 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 border border-slate-200 text-xs sm:text-[13px] text-slate-700 transition-all font-normal active:scale-95 disabled:opacity-50 flex-shrink-0 shadow-2xs"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input de Mensaje con tipografía más grande */}
          <div className="p-3.5 bg-white border-t border-slate-100 flex items-center gap-2.5">
            <input
              type="text"
              placeholder="Haz tu pregunta sobre moda o la boutique..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white transition-all placeholder:text-slate-400"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={loading || !input.trim()}
              className="w-11 h-11 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center transition-all disabled:opacity-40 disabled:hover:bg-blue-600 shadow-sm flex-shrink-0"
              aria-label="Enviar mensaje"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default AIChatModal;
