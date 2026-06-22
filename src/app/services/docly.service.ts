import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export interface Usuario {
  nombre: string;
  email: string;
  password?: string;
  fechaRegistro: number;
}

export interface Documento {
  id: number;
  nombre: string;
  categoria: string;
  fechaAlmacenamiento: number;
  fechaVencimiento: number | null;
  nota: string;
  tipoArchivo: string;
  importante: boolean;
  etiqueta: string;
  fechaCreacion: number;
  uriLocal: string | null;
}

export type EstadoDoc = 'VIGENTE' | 'PROXIMO' | 'VENCIDO' | 'SIN_VENCIMIENTO';

@Injectable({
  providedIn: 'root'
})
export class DoclyService {
  private readonly K_USER = 'user';
  private readonly K_DOCS = 'docs';
  private readonly K_NEXTID = 'next_id';
  private readonly K_LOGUEADO = 'logueado';
  private readonly K_PIN = 'pin';
  private readonly K_HUELLA = 'huella';
  private readonly K_OPENAI_KEY = 'openai_api_key';

  constructor() {}

  // --- AUTENTICACIÓN & CONFIGURACIONES ---
  async setLogueado(val: boolean): Promise<void> {
    await Preferences.set({ key: this.K_LOGUEADO, value: JSON.stringify(val) });
  }

  async isLogueado(): Promise<boolean> {
    const res = await Preferences.get({ key: this.K_LOGUEADO });
    return res.value ? JSON.parse(res.value) : false;
  }

  async setPinActivo(val: boolean): Promise<void> {
    await Preferences.set({ key: this.K_PIN, value: JSON.stringify(val) });
  }

  async isPinActivo(): Promise<boolean> {
    const res = await Preferences.get({ key: this.K_PIN });
    return res.value ? JSON.parse(res.value) : false;
  }

  async setHuellaActiva(val: boolean): Promise<void> {
    await Preferences.set({ key: this.K_HUELLA, value: JSON.stringify(val) });
  }

  async isHuellaActiva(): Promise<boolean> {
    const res = await Preferences.get({ key: this.K_HUELLA });
    return res.value ? JSON.parse(res.value) : false;
  }

  async saveOpenAIKey(key: string): Promise<void> {
    await Preferences.set({ key: this.K_OPENAI_KEY, value: key });
  }

  async getOpenAIKey(): Promise<string> {
    const res = await Preferences.get({ key: this.K_OPENAI_KEY });
    return res.value || 'sk-proj-mockkeyforpresentationdoclytestingonly123456';
  }

  // --- USUARIO ---
  async guardarUsuario(u: Usuario): Promise<void> {
    await Preferences.set({ key: this.K_USER, value: JSON.stringify(u) });
  }

  async cargarUsuario(): Promise<Usuario | null> {
    const res = await Preferences.get({ key: this.K_USER });
    return res.value ? JSON.parse(res.value) : null;
  }

  // --- DOCUMENTOS ---
  async guardarDocs(docs: Documento[]): Promise<void> {
    await Preferences.set({ key: this.K_DOCS, value: JSON.stringify(docs) });
  }

  async cargarDocs(): Promise<Documento[]> {
    const res = await Preferences.get({ key: this.K_DOCS });
    return res.value ? JSON.parse(res.value) : [];
  }

  async getNextId(): Promise<number> {
    const res = await Preferences.get({ key: this.K_NEXTID });
    if (res.value) {
      return parseInt(res.value, 10);
    }
    return 1;
  }

  async incrementNextId(): Promise<number> {
    const current = await this.getNextId();
    const next = current + 1;
    await Preferences.set({ key: this.K_NEXTID, value: next.toString() });
    return current;
  }

  // --- RESET TODO ---
  async limpiarTodo(): Promise<void> {
    await Preferences.clear();
  }

  // --- LÓGICA DE ESTADO ---
  getEstadoDocumento(doc: Documento): EstadoDoc {
    if (!doc.fechaVencimiento) return 'SIN_VENCIMIENTO';
    const ahora = Date.now();
    const diffMs = doc.fechaVencimiento - ahora;
    const diffDias = diffMs / (1000 * 60 * 60 * 24);
    if (diffDias < 0) return 'VENCIDO';
    if (diffDias <= 30) return 'PROXIMO';
    return 'VIGENTE';
  }

  // --- INTELIGENCIA ARTIFICIAL & SUGERENCIAS ---
  async analizarDocumentoConIA(nombre: string, base64Data?: string): Promise<{
    nombre: string;
    categoria: string;
    tipoArchivo: string;
    etiqueta: string;
    nota: string;
  }> {
    const apiKey = await this.getOpenAIKey();
    const isMockKey = apiKey.startsWith('sk-proj-mockkey');

    // Si tiene una API key real, hacemos la petición a OpenAI
    if (!isMockKey && base64Data) {
      try {
        const mimeType = base64Data.split(';')[0].split(':')[1] || 'image/jpeg';
        const rawBase64 = base64Data.split(',')[1] || base64Data;
        const promptText = "Analiza este documento y extrae los siguientes datos en formato JSON estricto sin markdown (solo llaves {}). Claves exactas y obligatorias:\n- 'nombre': (nombre representativo)\n- 'categoria': (elige SOLO UNA exactamente como está escrita: Documentos personales, Certificados, Contratos, Recibos, Diplomas, Académicos, Laborales, Médicos, Otros)\n- 'tipoArchivo': (elige SOLO UNA: PDF, Imagen, Word, Excel, Otro)\n- 'etiqueta': (elige SOLO UNA: Trabajo, Estudios, Legal, Finanzas, Salud, Personal)\n- 'nota': (resumen breve del documento).";

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: promptText },
                  {
                    type: 'image_url',
                    image_url: {
                      url: `data:${mimeType};base64,${rawBase64}`
                    }
                  }
                ]
              }
            ],
            max_tokens: 350
          })
        });

        if (response.ok) {
          const resJson = await response.json();
          const content = resJson.choices[0].message.content;
          const cleanJsonStr = content.replace(/```json/i, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanJsonStr);

          return {
            nombre: parsed.nombre || nombre,
            categoria: parsed.categoria || 'Otros',
            tipoArchivo: parsed.tipoArchivo || 'Imagen',
            etiqueta: parsed.etiqueta || 'Personal',
            nota: parsed.nota || 'Procesado automáticamente con IA OpenAI.'
          };
        }
      } catch (e) {
        console.error('Error llamando a la API de OpenAI', e);
      }
    }

    // Heurísticas locales de respaldo (exactamente iguales a la app nativa)
    const nameL = nombre.toLowerCase();
    let categoria = 'Otros';
    let etiqueta = 'Personal';
    let nota = 'Clasificado automáticamente por el motor heurístico local de Docly.';
    let tipoArchivo = nombre.endsWith('.pdf') ? 'PDF' : nombre.endsWith('.docx') || nombre.endsWith('.doc') ? 'Word' : nombre.endsWith('.xlsx') || nombre.endsWith('.xls') ? 'Excel' : 'Imagen';

    if (nameL.includes('cedula') || nameL.includes('dni') || nameL.includes('identidad') || nameL.includes('pasaporte')) {
      categoria = 'Documentos personales';
      etiqueta = 'Personal';
      nota = 'Identificación personal clasificada de forma segura en local.';
    } else if (nameL.includes('acta') || nameL.includes('certificado')) {
      categoria = 'Certificados';
      etiqueta = 'Estudios';
      nota = 'Certificado oficial o académico registrado.';
    } else if (nameL.includes('contrato') || nameL.includes('arriendo')) {
      categoria = 'Contratos';
      etiqueta = 'Legal';
      nota = 'Contrato legal o de arrendamiento digitalizado.';
    } else if (nameL.includes('recibo') || nameL.includes('pago') || nameL.includes('factura') || nameL.includes('cuenta')) {
      categoria = 'Recibos';
      etiqueta = 'Finanzas';
      nota = 'Comprobante financiero o recibo de pago.';
    } else if (nameL.includes('diploma') || nameL.includes('titulo') || nameL.includes('grado')) {
      categoria = 'Diplomas';
      etiqueta = 'Estudios';
      nota = 'Diploma o reconocimiento académico.';
    } else if (nameL.includes('tarea') || nameL.includes('universidad') || nameL.includes('colegio')) {
      categoria = 'Académicos';
      etiqueta = 'Estudios';
      nota = 'Material de estudio o trabajo académico.';
    } else if (nameL.includes('medico') || nameL.includes('formula') || nameL.includes('examen') || nameL.includes('clinico') || nameL.includes('eps')) {
      categoria = 'Médicos';
      etiqueta = 'Salud';
      nota = 'Orden médica, fórmula de medicamentos o historia clínica.';
    }

    return {
      nombre: nombre.split('.')[0] || nombre,
      categoria,
      tipoArchivo,
      etiqueta,
      nota
    };
  }
}
