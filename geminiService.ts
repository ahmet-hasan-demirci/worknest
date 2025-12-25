
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Function declarations for AI to interact with the app state
export const tools: { functionDeclarations: FunctionDeclaration[] }[] = [{
  functionDeclarations: [
    {
      name: 'create_note',
      description: 'Yeni bir not oluşturur.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Notun başlığı' },
          content: { type: Type.STRING, description: 'Notun içeriği' },
          tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Etiketler' }
        },
        required: ['title', 'content']
      }
    },
    {
      name: 'delete_note',
      description: 'Belirtilen başlığa sahip bir notu siler.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Silinecek notun başlığı' }
        },
        required: ['title']
      }
    },
    {
      name: 'create_task',
      description: 'Yeni bir görev oluşturur.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Görev başlığı' },
          description: { type: Type.STRING, description: 'Görev açıklaması' },
          priority: { type: Type.STRING, enum: ['Acil', 'Yüksek', 'Orta', 'Düşük'], description: 'Öncelik seviyesi' }
        },
        required: ['title']
      }
    },
    {
      name: 'update_task',
      description: 'Mevcut bir görevin projesini, durumunu veya önceliğini günceller.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Güncellenecek görevin tam başlığı' },
          projectId: { type: Type.STRING, description: 'Atanacak proje ID\'si veya adı' },
          status: { type: Type.STRING, enum: ['Bekliyor', 'Devam Ediyor', 'Tamamlandı'], description: 'Yeni durum' },
          priority: { type: Type.STRING, enum: ['Acil', 'Yüksek', 'Orta', 'Düşük'], description: 'Yeni öncelik' }
        },
        required: ['title']
      }
    },
    {
      name: 'delete_task',
      description: 'Belirtilen başlığa sahip bir görevi siler.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'Silinecek görevin başlığı' }
        },
        required: ['title']
      }
    },
    {
      name: 'create_project',
      description: 'Yeni bir stratejik proje veya hedef oluşturur.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Proje adı' },
          description: { type: Type.STRING, description: 'Proje açıklaması' }
        },
        required: ['name']
      }
    },
    {
      name: 'delete_project',
      description: 'Belirtilen isme sahip bir projeyi siler.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Silinecek projenin adı' }
        },
        required: ['name']
      }
    }
  ]
}];

export const summarizeNote = async (content: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Lütfen bu notu kısa bir şekilde özetle: "${content}"`,
    config: {
      systemInstruction: "Sen WorkNest asistanısın. Notları öz ve anlaşılır bir şekilde özetlersin."
    }
  });
  return response.text;
};

export const getAIAdviceWithTools = async (query: string, history: any[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: [...history, { role: 'user', parts: [{ text: query }] }],
    config: {
      tools,
      systemInstruction: `Sen profesyonel bir üretkenlik asistanısın (WorkNest AI). 
      
      YETENEKLERİN:
      1. Not, görev ve proje EKLEYEBİLİRSİN.
      2. Mevcut kayıtları SİLEBİLİRSİN.
      3. Görevleri güncelleyebilir veya projelere ATAYABİLİRSİN (update_task).
      
      KURALLAR:
      - Kullanıcı "not al", "görev ekle" derse create fonksiyonlarını çağır.
      - Kullanıcı "sil", "kaldır", "çıkar" derse delete fonksiyonlarını çağır.
      - Kullanıcı "şu görevi şu projeye ata" veya "durumunu değiştir" derse update_task çağır.
      - Her zaman ne yapacağını nazikçe açıkla. Eylemler mesajın altında buton olarak belirecek.`
    }
  });
  return response;
};
