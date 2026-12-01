export type ModuleId =
  | 'recepcion'
  | 'archivo'
  | 'biblioteca'
  | 'redaccion'
  | 'socio';

export type CaseId = 'laboral' | 'contrato';

export interface AgentDeliverableItem {
  label: string;
  value: string;
}

export interface WorkflowStep {
  stepNumber: number;
  moduleId: ModuleId;
  moduleTitle: string;
  shortModuleName: string;
  agentRole: string;
  singleFunction: string;
  /** Máximo 7 palabras: acción en tiempo real sobre el puesto 3D */
  workingLabel: string;
  arrivalAction: string;
  /** Máximo 7 palabras: entrega al terminar su turno */
  deliveredLabel: string;
  /** Etiqueta corta sobre el objeto expediente 3D en esta etapa */
  dossierStageLabel: string;
  /** Minutos operativos acumulados ahorrados (ilustrativo) */
  cumulativeMinutesSaved: number;
  actionSummary: string;
  handoffTitle: string;
  deliverables: AgentDeliverableItem[];
  nextRecipient: string;
  workDurationSec: number;
}

export interface IncomingWhatsAppMessage {
  senderName: string;
  senderPhone: string;
  timestamp: string;
  messageText: string;
  attachmentName: string;
  attachmentMeta: string;
}

export interface LegalDraftDocument {
  docTitle: string;
  fileName: string;
  firmName: string;
  courtHeader: string;
  caseReference: string;
  parties: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  signatureLine: string;
}

export interface EmailNotificationData {
  from: string;
  to: string;
  subject: string;
  previewText: string;
  receivedAt: string;
}

export interface LegalCaseScenario {
  id: CaseId;
  shortLabel: string;
  title: string;
  practiceArea: string;
  clientName: string;
  whatsapp: IncomingWhatsAppMessage;
  steps: WorkflowStep[];
  draftDocument: LegalDraftDocument;
  emailNotification: EmailNotificationData;
}

export const FIRM_BRAND = {
  name: 'Estudio Jurídico Vega & Asociados',
  shortName: 'Vega & Asociados',
  lawyerTitle: 'Dr. Alejandro Vega · Abogado Titular',
  email: 'abogado.titular@vegayasociados.com',
};

export const LEGAL_CASES: Record<CaseId, LegalCaseScenario> = {
  laboral: {
    id: 'laboral',
    shortLabel: 'Caso laboral (Despido)',
    title: 'Despido laboral injustificado',
    practiceArea: 'Derecho Laboral',
    clientName: 'Lucía Mendoza Ortega',
    whatsapp: {
      senderName: 'Lucía Mendoza Ortega',
      senderPhone: '+52 55 4189 2210',
      timestamp: 'Hoy, 09:42',
      messageText:
        'Buenos días. Ayer me entregaron esta carta de despido sin motivo ni liquidación tras 6 años en la empresa. Adjunto el PDF.',
      attachmentName: 'Carta_Despido_Lucia_Mendoza.pdf',
      attachmentMeta: 'PDF · 3 páginas · 420 KB',
    },
    steps: [
      {
        stepNumber: 1,
        moduleId: 'recepcion',
        moduleTitle: 'Módulo Recepción',
        shortModuleName: 'Recepción',
        agentRole: 'Agente Recepcionista',
        singleFunction: 'Recibir el canal de entrada, clasificar el tema y registrar datos.',
        workingLabel: 'Clasificando WhatsApp y PDF como Laboral',
        arrivalAction: 'Se recibe el documento.',
        deliveredLabel: 'Entregó ficha inicial y PDF verificado',
        dossierStageLabel: 'WhatsApp + PDF',
        cumulativeMinutesSaved: 15,
        actionSummary:
          'Recibió el WhatsApp con el PDF adjunto, clasificó el asunto como Derecho Laboral y abrió el registro inicial.',
        handoffTitle: 'Ficha de ingreso y PDF verificado',
        deliverables: [
          { label: 'Expediente', value: 'LAB-2026-041' },
          { label: 'Materia', value: 'Laboral · Despido injustificado' },
          { label: 'Adjunto', value: 'Carta_Despido_Lucia_Mendoza.pdf' },
        ],
        nextRecipient: 'Agente Paralegal (Archivo)',
        workDurationSec: 2.5,
      },
      {
        stepNumber: 2,
        moduleId: 'archivo',
        moduleTitle: 'Módulo Archivo y Documentos',
        shortModuleName: 'Archivo',
        agentRole: 'Agente Paralegal',
        singleFunction: 'Leer el PDF, extraer fechas clave y resumir los hechos.',
        workingLabel: 'Extrayendo fechas clave y resumiendo hechos',
        arrivalAction: 'Se revisan los hechos.',
        deliveredLabel: 'Entregó hechos y fechas clave',
        dossierStageLabel: 'Ficha de hechos',
        cumulativeMinutesSaved: 50,
        actionSummary:
          'Leyó las 3 páginas de la carta en PDF, extrajo fechas de ingreso y despido, y sintetizó los hechos en una ficha corta.',
        handoffTitle: 'Ficha cronológica de hechos verificados',
        deliverables: [
          { label: 'Ingreso / Despido', value: '14/03/2020 → 27/11/2026' },
          { label: 'Antigüedad / Salario', value: '6 años 8 meses · $18,500/mes' },
          { label: 'Dato clave', value: 'Sin causal escrita ni finiquito' },
        ],
        nextRecipient: 'Agente Investigador (Biblioteca)',
        workDurationSec: 2.8,
      },
      {
        stepNumber: 3,
        moduleId: 'biblioteca',
        moduleTitle: 'Módulo Biblioteca Jurídica',
        shortModuleName: 'Biblioteca',
        agentRole: 'Agente Investigador',
        singleFunction: 'Buscar normas, artículos y precedentes aplicables al caso.',
        workingLabel: 'Buscando artículos de ley y precedentes',
        arrivalAction: 'Se consultan las normas.',
        deliveredLabel: 'Entregó citas legales y precedentes',
        dossierStageLabel: 'Ficha + Citas legales',
        cumulativeMinutesSaved: 105,
        actionSummary:
          'Consultó la legislación laboral y precedentes aplicables al despido sin causa, dejando listas las citas exactas.',
        handoffTitle: 'Citas legales y precedentes seleccionados',
        deliverables: [
          { label: 'Ley aplicable', value: 'Arts. 47, 48, 50 y 162 LFT' },
          { label: 'Indemnización', value: '3 meses + 20 días/año + prima' },
          { label: 'Precedente', value: 'Carga de prueba patronal' },
        ],
        nextRecipient: 'Agente Redactor (Redacción)',
        workDurationSec: 2.8,
      },
      {
        stepNumber: 4,
        moduleId: 'redaccion',
        moduleTitle: 'Módulo Redacción',
        shortModuleName: 'Redacción',
        agentRole: 'Agente Redactor',
        singleFunction: 'Armar el borrador del escrito con la plantilla del despacho.',
        workingLabel: 'Redactando borrador con plantilla del despacho',
        arrivalAction: 'Se redacta la demanda.',
        deliveredLabel: 'Entregó borrador listo para revisión',
        dossierStageLabel: 'Borrador de Demanda',
        cumulativeMinutesSaved: 155,
        actionSummary:
          'Combinó la ficha de hechos y las citas legales dentro de la plantilla oficial de demanda del estudio.',
        handoffTitle: 'Borrador de Demanda - Listo para revisión',
        deliverables: [
          { label: 'Documento', value: 'Borrador de Demanda (Google Docs)' },
          { label: 'Plantilla', value: 'Demanda Laboral Ordinaria' },
          { label: 'Estado', value: 'Pendiente de revisión titular' },
        ],
        nextRecipient: 'Abogado Titular (Oficina del Socio)',
        workDurationSec: 2.9,
      },
      {
        stepNumber: 5,
        moduleId: 'socio',
        moduleTitle: 'Oficina del Socio / Jefe',
        shortModuleName: 'Abogado Titular',
        agentRole: 'Abogado Titular',
        singleFunction: 'Revisar el criterio jurídico, aprobar el borrador y autorizar envío.',
        workingLabel: 'Revisando borrador y correo para firma',
        arrivalAction: 'Se revisa el borrador.',
        deliveredLabel: 'Borrador listo para revisión y firma',
        dossierStageLabel: 'Listo para revisión',
        cumulativeMinutesSaved: 155,
        actionSummary:
          'Recibió el expediente consolidado en formato Google Docs junto con el correo de aviso para su criterio y firma final.',
        handoffTitle: 'Decisión y firma del Abogado Titular',
        deliverables: [
          { label: 'Archivo final', value: 'Borrador de Demanda - Listo para revisión' },
          { label: 'Notificación', value: 'Correo enviado al Abogado Titular' },
          { label: 'Criterio final', value: 'Aprobación humana requerida' },
        ],
        nextRecipient: 'Firma y autorización del abogado',
        workDurationSec: 2.2,
      },
    ],
    draftDocument: {
      docTitle: 'Borrador de Demanda - Listo para revisión',
      fileName: 'Borrador_Demanda_Laboral_Lucia_Mendoza.gdoc',
      firmName: 'Estudio Jurídico Vega & Asociados',
      courtHeader: 'C. JUEZ DE LO LABORAL EN TURNO · PRESENTE',
      caseReference: 'Expediente interno: LAB-2026-041 · Acción: Despido Injustificado',
      parties: 'Actora: Lucía Mendoza Ortega  |  Demandada: Logística del Centro S.A. de C.V.',
      sections: [
        {
          heading: 'I. Prestaciones que se reclaman',
          paragraphs: [
            '1. El pago de la indemnización constitucional consistente en tres meses de salario diario integrado, de conformidad con el artículo 48 de la Ley Federal del Trabajo y la fracción XXII del apartado A del artículo 123 constitucional.',
            '2. El pago de salarios vencidos o caídos desde la fecha del despido injustificado (27 de noviembre de 2026) hasta el total cumplimiento del laudo o sentencia, en términos de ley.',
            '3. El pago de la prima de antigüedad correspondiente a 6 años y 8 meses de servicios continuos (artículo 162), así como las partes proporcionales de aguinaldo, vacaciones y prima vacacional devengadas.',
          ],
        },
        {
          heading: 'II. Hechos',
          paragraphs: [
            'PRIMERO. Con fecha 14 de marzo de 2020, la suscrita ingresó a prestar sus servicios personales subordinados para la empresa Logística del Centro S.A. de C.V., desempeñando el puesto de Coordinadora de Operaciones con un salario mensual ordinario de $18,500.00 MXN (salario diario integrado de $685.00 MXN).',
            'SEGUNDO. Durante más de seis años de relación laboral cumplió puntualmente con sus funciones sin contar con actas administrativas ni sanciones disciplinarias.',
            'TERCERO. El día 27 de noviembre de 2026, aproximadamente a las 17:15 horas, el área de Recursos Humanos le hizo entrega de una carta de terminación unilateral sin expresar causa legal justificada conforme al artículo 47 de la Ley Federal del Trabajo y sin cubrir el pago de su liquidación constitucional.',
          ],
        },
        {
          heading: 'III. Fundamento de derecho',
          paragraphs: [
            'Son aplicables en cuanto al fondo los artículos 47, 48, 50, 79, 80, 87 y 162 de la Ley Federal del Trabajo, así como los criterios jurisprudenciales vigentes respecto a la obligación patronal de acreditar por escrito la causa de rescisión laboral.',
          ],
        },
        {
          heading: 'IV. Puntos petitorios',
          paragraphs: [
            'ÚNICO. Tener por presentada la demanda en tiempo y forma, admitir las pruebas documentales acompañadas (incluyendo la carta de despido fechada el 27 de noviembre de 2026) y condenar oportunamente a la parte demandada al pago íntegro de las prestaciones reclamadas.',
          ],
        },
      ],
      signatureLine: 'Vo. Bo. y Firma: Dr. Alejandro Vega · Abogado Titular (Pendiente de revisión)',
    },
    emailNotification: {
      from: 'Sistema del Bufete Digital <flujo@vegayasociados.com>',
      to: 'abogado.titular@vegayasociados.com',
      subject: 'Borrador de Demanda - Listo para revisión (Caso Lucía Mendoza)',
      previewText:
        'Los 4 especialistas completaron hechos, citas legales y redacción del expediente LAB-2026-041. Listo para tu revisión y firma.',
      receivedAt: 'Hace un instante',
    },
  },
  contrato: {
    id: 'contrato',
    shortLabel: 'Caso comercial (Contrato)',
    title: 'Incumplimiento de contrato comercial',
    practiceArea: 'Derecho Mercantil',
    clientName: 'Distribuidora Norte S.A.',
    whatsapp: {
      senderName: 'Carlos Herrera (Distribuidora Norte)',
      senderPhone: '+52 55 8920 3341',
      timestamp: 'Hoy, 10:15',
      messageText:
        'Buen día. El proveedor incumplió la entrega pactada y ya pagamos el 50% de anticipo. Adjunto el contrato firmado en PDF.',
      attachmentName: 'Contrato_Suministro_2026.pdf',
      attachmentMeta: 'PDF · 8 páginas · 890 KB',
    },
    steps: [
      {
        stepNumber: 1,
        moduleId: 'recepcion',
        moduleTitle: 'Módulo Recepción',
        shortModuleName: 'Recepción',
        agentRole: 'Agente Recepcionista',
        singleFunction: 'Recibir el canal de entrada, clasificar el tema y registrar datos.',
        workingLabel: 'Clasificando WhatsApp y contrato comercial',
        arrivalAction: 'Se recibe el documento.',
        deliveredLabel: 'Entregó ficha inicial y contrato PDF',
        dossierStageLabel: 'WhatsApp + PDF',
        cumulativeMinutesSaved: 15,
        actionSummary:
          'Recibió el mensaje de Distribuidora Norte S.A., clasificó el caso en Derecho Mercantil y registró el contrato PDF.',
        handoffTitle: 'Ficha de ingreso y contrato PDF',
        deliverables: [
          { label: 'Expediente', value: 'MERC-2026-118' },
          { label: 'Materia', value: 'Mercantil · Incumplimiento' },
          { label: 'Adjunto', value: 'Contrato_Suministro_2026.pdf' },
        ],
        nextRecipient: 'Agente Paralegal (Archivo)',
        workDurationSec: 2.5,
      },
      {
        stepNumber: 2,
        moduleId: 'archivo',
        moduleTitle: 'Módulo Archivo y Documentos',
        shortModuleName: 'Archivo',
        agentRole: 'Agente Paralegal',
        singleFunction: 'Leer el PDF, extraer fechas clave y resumir los hechos.',
        workingLabel: 'Extrayendo cláusulas, plazos y anticipo',
        arrivalAction: 'Se extraen las cláusulas.',
        deliveredLabel: 'Entregó fechas vencidas y cláusulas',
        dossierStageLabel: 'Ficha de cláusulas',
        cumulativeMinutesSaved: 55,
        actionSummary:
          'Analizó las 8 páginas del contrato, extrajo la fecha límite vencida, la pena convencional y el monto del anticipo.',
        handoffTitle: 'Ficha de cláusulas y vencimientos',
        deliverables: [
          { label: 'Firma / Límite', value: '12/08/2026 → 30/10/2026' },
          { label: 'Anticipo pagado', value: '$420,000.00 MXN (50%)' },
          { label: 'Pena pactada', value: '10% sobre monto total' },
        ],
        nextRecipient: 'Agente Investigador (Biblioteca)',
        workDurationSec: 2.8,
      },
      {
        stepNumber: 3,
        moduleId: 'biblioteca',
        moduleTitle: 'Módulo Biblioteca Jurídica',
        shortModuleName: 'Biblioteca',
        agentRole: 'Agente Investigador',
        singleFunction: 'Buscar normas, artículos y precedentes aplicables al caso.',
        workingLabel: 'Buscando artículos mercantiles y precedentes',
        arrivalAction: 'Se consultan las normas.',
        deliveredLabel: 'Entregó base legal y precedentes',
        dossierStageLabel: 'Ficha + Citas legales',
        cumulativeMinutesSaved: 115,
        actionSummary:
          'Recopiló artículos del Código de Comercio y criterios sobre rescisión contractual, mora automática y devolución.',
        handoffTitle: 'Citas mercantiles y precedentes',
        deliverables: [
          { label: 'Código Comercio', value: 'Arts. 78, 85 y 376' },
          { label: 'Supletorio Civil', value: 'Arts. 1949 y 2104 CCF' },
          { label: 'Precedente', value: 'Mora automática a plazo fijo' },
        ],
        nextRecipient: 'Agente Redactor (Redacción)',
        workDurationSec: 2.8,
      },
      {
        stepNumber: 4,
        moduleId: 'redaccion',
        moduleTitle: 'Módulo Redacción',
        shortModuleName: 'Redacción',
        agentRole: 'Agente Redactor',
        singleFunction: 'Armar el borrador del escrito con la plantilla del despacho.',
        workingLabel: 'Redactando demanda con plantilla mercantil',
        arrivalAction: 'Se redacta la demanda.',
        deliveredLabel: 'Entregó borrador listo para revisión',
        dossierStageLabel: 'Borrador de Demanda',
        cumulativeMinutesSaved: 170,
        actionSummary:
          'Estructuró la demanda ordinaria mercantil de rescisión usando la plantilla del despacho y las citas recopiladas.',
        handoffTitle: 'Borrador de Demanda - Listo para revisión',
        deliverables: [
          { label: 'Documento', value: 'Borrador de Demanda (Google Docs)' },
          { label: 'Plantilla', value: 'Demanda Ordinaria Mercantil' },
          { label: 'Estado', value: 'Pendiente de revisión titular' },
        ],
        nextRecipient: 'Abogado Titular (Oficina del Socio)',
        workDurationSec: 2.9,
      },
      {
        stepNumber: 5,
        moduleId: 'socio',
        moduleTitle: 'Oficina del Socio / Jefe',
        shortModuleName: 'Abogado Titular',
        agentRole: 'Abogado Titular',
        singleFunction: 'Revisar el criterio jurídico, aprobar el borrador y autorizar envío.',
        workingLabel: 'Revisando borrador y correo para firma',
        arrivalAction: 'Se revisa el borrador.',
        deliveredLabel: 'Borrador listo para revisión y firma',
        dossierStageLabel: 'Listo para revisión',
        cumulativeMinutesSaved: 170,
        actionSummary:
          'Recibió el reporte consolidado, el borrador estilo Google Docs y el correo de aviso para validar estrategia y firmar.',
        handoffTitle: 'Decisión y firma del Abogado Titular',
        deliverables: [
          { label: 'Archivo final', value: 'Borrador de Demanda - Listo para revisión' },
          { label: 'Notificación', value: 'Correo enviado al Abogado Titular' },
          { label: 'Criterio final', value: 'Aprobación humana requerida' },
        ],
        nextRecipient: 'Firma y autorización del abogado',
        workDurationSec: 2.2,
      },
    ],
    draftDocument: {
      docTitle: 'Borrador de Demanda - Listo para revisión',
      fileName: 'Borrador_Demanda_Mercantil_Distribuidora_Norte.gdoc',
      firmName: 'Estudio Jurídico Vega & Asociados',
      courtHeader: 'C. JUEZ DE DISTRITO EN MATERIA MERCANTIL EN TURNO · PRESENTE',
      caseReference: 'Expediente interno: MERC-2026-118 · Acción: Rescisión Contractual',
      parties: 'Actora: Distribuidora Norte S.A.  |  Demandada: Proveedora Industrial del Bajío S.A.',
      sections: [
        {
          heading: 'I. Prestaciones que se reclaman',
          paragraphs: [
            '1. La declaración judicial de rescisión del Contrato de Suministro celebrado el 12 de agosto de 2026 por incumplimiento imputable a la demandada.',
            '2. La devolución inmediata de la cantidad de $420,000.00 MXN entregada por concepto de anticipo del 50%, más los intereses legales causados desde el vencimiento.',
            '3. El pago de la pena convencional pactada en la cláusula décima del contrato equivalente al 10% del valor total de la operación.',
          ],
        },
        {
          heading: 'II. Hechos',
          paragraphs: [
            'PRIMERO. El 12 de agosto de 2026, Distribuidora Norte S.A. celebró contrato mercantil de suministro con la hoy demandada, pactándose como fecha improrrogable de entrega el 30 de octubre de 2026.',
            'SEGUNDO. La parte actora cumplió oportunamente con el pago del anticipo acordado por $420,000.00 MXN mediante transferencia bancaria comprobable.',
            'TERCERO. Al vencer el plazo establecido en la cláusula sexta, el proveedor omitió realizar la entrega de los bienes sin justificación contractual válida.',
          ],
        },
        {
          heading: 'III. Fundamento de derecho',
          paragraphs: [
            'Resultan aplicables los artículos 78, 85 y 376 del Código de Comercio, en relación con los artículos 1949 y 2104 del Código Civil Federal de aplicación supletoria, respecto a la mora automática en plazos fijos y la facultad de optar por la rescisión con resarcimiento.',
          ],
        },
        {
          heading: 'IV. Puntos petitorios',
          paragraphs: [
            'ÚNICO. Admitir la presente demanda ordinaria mercantil, ordenar el emplazamiento de la parte demandada y dictar sentencia condenando a la rescisión, devolución del anticipo y pago de la pena convencional.',
          ],
        },
      ],
      signatureLine: 'Vo. Bo. y Firma: Dr. Alejandro Vega · Abogado Titular (Pendiente de revisión)',
    },
    emailNotification: {
      from: 'Sistema del Bufete Digital <flujo@vegayasociados.com>',
      to: 'abogado.titular@vegayasociados.com',
      subject: 'Borrador de Demanda - Listo para revisión (Distribuidora Norte S.A.)',
      previewText:
        'El equipo completó cláusulas, citas mercantiles y borrador del expediente MERC-2026-118. Listo para tu revisión y firma.',
      receivedAt: 'Hace un instante',
    },
  },
};

export function formatMinutesSaved(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} h`;
  return `${hrs} h ${mins} min`;
}
