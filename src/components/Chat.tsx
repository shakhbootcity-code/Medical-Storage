import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Loader2, Trash2, MessageSquare } from 'lucide-react';
import { useAppContext } from '../store';
import { processUserInput } from '../lib/gemini';
import { v4 as uuidv4 } from 'uuid';
import Markdown from 'react-markdown';

export const Chat: React.FC = () => {
  const { chatHistory, addChatMessage, clearChat, ...state } = useAppContext();
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && !image) return;

    const userMessage = {
      id: uuidv4(),
      role: 'user' as const,
      content: input,
      timestamp: new Date().toISOString(),
      image: image || undefined,
    };

    addChatMessage(userMessage);
    setInput('');
    setImage(null);
    setIsLoading(true);

    try {
      const response = await processUserInput(input, image || undefined, state);
      
      const assistantMessage = {
        id: uuidv4(),
        role: 'assistant' as const,
        content: response.message,
        timestamp: new Date().toISOString(),
      };
      
      addChatMessage(assistantMessage);

      // Handle actions
      if (response.action === 'ADD_ENTRY' && response.data) {
        state.addEntry({
          id: uuidv4(),
          date: new Date().toISOString().split('T')[0],
          supplier: response.data.supplier || 'غير محدد',
          itemCode: response.data.itemCode || 'NEW',
          itemName: response.data.itemName || 'غير محدد',
          quantity: response.data.quantity || 0,
          originalPrice: response.data.originalPrice || 0,
          discount: response.data.discount || 0,
          tax: response.data.tax || 0,
          extras: response.data.extras || 0,
          total: response.data.total || 0,
          responsible: response.data.responsible || 'غير محدد',
          status: response.data.status || 'Completed',
        });
        
        // Add item if new
        if (response.data.itemCode && !state.items.find(i => i.code === response.data.itemCode)) {
           state.addItem({ code: response.data.itemCode, name: response.data.itemName });
        }
      } else if (response.action === 'ADD_DISPENSE' && response.data) {
        state.addDispense({
          id: uuidv4(),
          date: new Date().toISOString().split('T')[0],
          itemCode: response.data.itemCode || 'UNKNOWN',
          itemName: response.data.itemName || 'غير محدد',
          quantity: response.data.quantity || 0,
          branch: response.data.branch || 'غير محدد',
          responsible: response.data.responsible || 'غير محدد',
        });
      }

    } catch (error) {
      console.error(error);
      addChatMessage({
        id: uuidv4(),
        role: 'assistant',
        content: 'عذراً، حدث خطأ أثناء معالجة طلبك. يرجى المحاولة مرة أخرى.',
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white rounded-t-xl">
        <h2 className="text-lg font-semibold text-slate-800">المساعد الذكي</h2>
        <button
          onClick={clearChat}
          className="text-slate-500 hover:text-red-500 transition-colors"
          title="مسح المحادثة"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
            <MessageSquare className="w-12 h-12 opacity-50" />
            <p>مرحباً! أنا مساعدك الذكي لإدارة المخزون. كيف يمكنني مساعدتك اليوم؟</p>
          </div>
        ) : (
          chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.role === 'user'
                    ? 'bg-blue-500 text-white rounded-tr-none'
                    : 'bg-slate-100 text-slate-800 rounded-tl-none'
                }`}
              >
                {msg.image && (
                  <img
                    src={msg.image}
                    alt="Uploaded"
                    className="max-w-full h-auto rounded-lg mb-3 max-h-64 object-contain"
                  />
                )}
                <div className="prose prose-sm max-w-none dark:prose-invert">
                   <Markdown>{msg.content}</Markdown>
                </div>
                <span className="text-xs opacity-70 mt-2 block">
                  {new Date(msg.timestamp).toLocaleTimeString('ar-SA')}
                </span>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-end">
            <div className="bg-slate-100 text-slate-800 rounded-2xl rounded-tl-none p-4 flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              <span>جاري المعالجة...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-5 border-t border-slate-200 bg-white rounded-b-xl">
        {image && (
          <div className="mb-3 relative inline-block">
            <img src={image} alt="Preview" className="h-20 rounded-lg border border-slate-300" />
            <button
              onClick={() => setImage(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageUpload}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-slate-500 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-colors"
            title="إرفاق صورة فاتورة"
          >
            <ImageIcon className="w-6 h-6" />
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="اكتب رسالتك هنا أو ارفع صورة فاتورة..."
            className="flex-1 resize-none overflow-hidden rounded-xl border border-slate-300 p-3 focus:outline-none focus:border-blue-500 min-h-[50px] max-h-[150px]"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={(!input.trim() && !image) || isLoading}
            className="p-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_12px_rgba(59,130,246,0.2)]"
          >
            <Send className="w-6 h-6 rtl:-scale-x-100" />
          </button>
        </div>
      </div>
    </div>
  );
};
