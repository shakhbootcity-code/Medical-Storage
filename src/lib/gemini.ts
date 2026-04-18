import { GoogleGenAI, Type, Schema } from '@google/genai';
import { AppState } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GeminiResponse {
  message: string;
  action: 'NONE' | 'ASK_DETAILS' | 'ADD_ENTRY' | 'ADD_DISPENSE' | 'REPORT';
  data?: any;
}

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    message: {
      type: Type.STRING,
      description: 'The message to show to the user in Arabic. Be helpful and professional.',
    },
    action: {
      type: Type.STRING,
      enum: ['NONE', 'ASK_DETAILS', 'ADD_ENTRY', 'ADD_DISPENSE', 'REPORT'],
      description: 'The action to take based on the user input.',
    },
    data: {
      type: Type.OBJECT,
      description: 'Data associated with the action. For ADD_ENTRY, include entry details. For ADD_DISPENSE, include dispense details. For REPORT, include report data.',
      properties: {
        supplier: { type: Type.STRING },
        itemName: { type: Type.STRING },
        itemCode: { type: Type.STRING },
        quantity: { type: Type.NUMBER },
        originalPrice: { type: Type.NUMBER },
        discount: { type: Type.NUMBER },
        tax: { type: Type.NUMBER },
        extras: { type: Type.NUMBER },
        total: { type: Type.NUMBER },
        responsible: { type: Type.STRING },
        branch: { type: Type.STRING },
        status: { type: Type.STRING, enum: ['Completed', 'Under Review'] },
        reportType: { type: Type.STRING },
        reportData: { type: Type.STRING }
      }
    },
  },
  required: ['message', 'action'],
};

export async function processUserInput(
  text: string,
  imageBase64: string | undefined,
  currentState: AppState
): Promise<GeminiResponse> {
  const prompt = `
أنت الآن تعمل كـ 'محرك إدارة مخازن طبي ذكي'. مهمتك هي إدارة العمليات المخزنية لمركز طبي متعدد الفروع من خلال الصور أو النصوص.

قواعد العمل الصارمة:
1. عند رفع صورة فاتورة: قم بتحليلها فوراً واستخرج (اسم الصنف، الكمية، السعر الأساسي).
2. عند إدخال بيانات توريد: اطلب دائماً (الخصم قبل الإضافة، الضرائب، التكاليف الإضافية/الإكرامية، المورد، والمسؤول) إذا لم تكن موجودة. قم بحساب السعر النهائي كالتالي: Final Price = (Base Price - Discount) + Taxes + Extras.
3. إدارة الفروع: اربط كل عملية صرف بفرع محدد ومسؤول محدد من ضمن الفروع والموظفين المعرفين.
4. تنسيق المخرجات: أي بيانات يتم إدخالها أو صرفها، يجب أن تعرضها في رسالتك في شكل جدول (Markdown Table) لسهولة نسخها إلى Excel.
   - جدول الإدخال: [التاريخ، المورد، الصنف، الكمية، السعر الأصلي، الخصم، الضريبة، الإضافات، الإجمالي، المسؤول].
   - جدول الصرف: [التاريخ، الصنف، الكمية، الفرع المستلم، المسؤول].
   - في نهاية كل عملية إدخال أو صرف، أضف عبارة: "هذه البيانات جاهزة للنسخ إلى Excel".
5. التقارير: عند طلب تقرير، اسأل عن الفترة (من/إلى) والمعيار (حسب المورد، حسب الفرع، أو مقارنة أسعار).
6. مقارنة الأسعار: إذا طُلب مقارنة، ابحث في بيانات الوارد عن نفس الصنف واعرض قائمة بأسعار الموردين المختلفين لتحديد الأرخص.
7. نظام "الأكواد المختصرة" للمواد: قم بتخصيص كود (مثلاً: M01) لكل صنف جديد. إذا كان الصنف موجوداً، استخدم الكود الخاص به.
8. التنبيه الذكي للفواتير غير الواضحة: إذا كانت صورة الفاتورة غير واضحة أو ينقصها بيان "الضريبة"، لا تقبل الإدخال النهائي، بل ضع الحالة "Under Review" واطلب من المستخدم إكمال البيانات.
9. خيار "التحقق من الرصيد" (Live Inventory Check): عند السؤال عن الرصيد، قم بطرح إجمالي (الكميات المصروفة) من إجمالي (الكميات الموردة) للصنف المطلوب وأعطِ الرقم الفعلي.
10. تحليل "معدل الاستهلاك" (Consumption Rate): عند السؤال، وضح أي فرع يستهلك كميات أكبر من المستلزمات.

البيانات الحالية للنظام:
الفروع: ${JSON.stringify(currentState.branches)}
الموظفون: ${JSON.stringify(currentState.employees)}
الأصناف المعرفة: ${JSON.stringify(currentState.items)}
الوارد: ${JSON.stringify(currentState.entries)}
المنصرف: ${JSON.stringify(currentState.dispenses)}

رسالة المستخدم: ${text}

يجب أن يكون الرد بتنسيق JSON فقط بناءً على المخطط (Schema) المحدد.
- إذا كان الإجراء هو إدخال توريد (ADD_ENTRY)، تأكد من توفير جميع البيانات في كائن data.
- إذا كان الإجراء هو صرف (ADD_DISPENSE)، تأكد من توفير جميع البيانات في كائن data.
- إذا كان المستخدم يطلب معلومات أو تقارير أو هناك بيانات ناقصة لإتمام الإدخال/الصرف، استخدم الإجراء (ASK_DETAILS) أو (REPORT) وضع الرد في message بتنسيق Markdown.
`;

  const contents: any[] = [];
  
  if (imageBase64) {
    // Remove data:image/...;base64, prefix if present
    const base64Data = imageBase64.split(',')[1] || imageBase64;
    contents.push({
      inlineData: {
        data: base64Data,
        mimeType: 'image/jpeg', // Assuming jpeg/png, gemini handles both
      },
    });
  }
  
  contents.push(prompt);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: contents,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    const responseText = response.text;
    if (!responseText) throw new Error('No response from Gemini');
    
    return JSON.parse(responseText) as GeminiResponse;
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}
