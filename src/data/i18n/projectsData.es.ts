import type { Project } from '@/data/projectsData';

/**
 * Spanish text overrides for `projectData`, keyed by project id.
 * Only translatable text lives here; ids, titles, urls, images, colors and
 * technology names stay in `projectsData.tsx`. Missing fields fall back to English.
 */
export type ProjectOverride = Partial<
  Pick<
    Project,
    | 'category'
    | 'summary'
    | 'description'
    | 'text'
    | 'solutionParagraphs'
    | 'solutionAccentPhrase'
    | 'highlights'
    | 'challenges'
    | 'role'
    | 'duration'
    | 'heroKicker'
    | 'visualQuote'
    | 'overviewBody'
  >
> & {
  features?: Array<{ title: string; description: string }>;
  /** Alt text per image, same order as `Project.images`. */
  imageAlts?: string[];
};

export const projectsEs: Record<string, ProjectOverride> = {
  gastando: {
    category: 'Desarrollo Full Stack',
    summary: 'Una plataforma de finanzas personales potenciada por IA',
    description:
      'Gastando es una aplicación web full stack pensada para la gestión financiera personal y del hogar. Centraliza el seguimiento de gastos, el registro de ingresos, las metas de ahorro, las cuentas recurrentes, las compras en cuotas y los presupuestos de servicios bajo una única API REST, sumando un agente de IA multimodal (texto, voz e imágenes de comprobantes) e integración con Mercado Pago para la facturación de suscripciones.',
    text: [
      'Gastando es una plataforma full stack de finanzas personales construida con Node.js, Express, TypeScript y Next.js. El backend expone una API REST completa respaldada por PostgreSQL mediante Prisma ORM, y resuelve desde el seguimiento mensual de gastos por categoría y subcategoría hasta cargos recurrentes en cuotas, servicios recurrentes dinámicos con montos variables, alcancías de ahorro con recordatorios programados y presupuestos de servicios profesionales. El frontend, construido con Next.js 16 App Router y React 19, ofrece una experiencia PWA cuidada con navegación lateral, layouts mobile-first y analíticas de dashboard con Recharts.',
      'En el centro del producto hay un agente de IA multimodal —accesible por chat, voz y carga de imágenes— que permite registrar gastos, ingresos, transacciones recurrentes y aportes de ahorro mediante lenguaje natural. El agente soporta flujos de confirmación guiada, mantiene el historial de conversación por usuario y aplica límites diarios y mensuales de uso según el plan de suscripción (FREE, GASTO_PLUS, GASTO_BLACK, CUSTOM). Mercado Pago gestiona el ciclo de vida de las suscripciones mediante webhooks, y la plataforma también integra un bot de Telegram para extender los flujos financieros fuera de la web.',
      'El sistema está diseñado para el mercado argentino, con ARS como moneda por defecto y America/Argentina/Buenos_Aires como zona horaria de los cron jobs, pero su arquitectura permite extenderlo a otras regiones. La seguridad se compone de varias capas: cookies httpOnly con JWT, OAuth (Google + X/Twitter), autorización basada en roles, rate limiting por ruta, headers de Helmet, validación de entradas con Zod y un registro de auditoría completo. Los reportes se exportan en Excel (ExcelJS) o PDF (PDFKit + renderizado con Playwright), y las cargas masivas se aceptan por Excel/CSV o a través del agente de IA.',
    ],
    solutionAccentPhrase: 'un solo libro contable, cada capa',
    solutionParagraphs: [
      'En lugar de repartir el manejo del dinero entre planillas y apps, Gastando reúne todo el circuito financiero —registro, reglas recurrentes, metas de ahorro, analíticas y coaching con IA— en una única superficie de API coherente y un solo dashboard que se adapta al plan del usuario.',
      'El agente de IA elimina la mayor barrera para llevar un seguimiento constante: la fricción de cargar todo a mano. Alcanza con hablar o fotografiar un comprobante; el agente extrae la intención, propone la transacción y espera una confirmación con un toque antes de escribir en el libro contable.',
      'Los planes de suscripción se aplican a nivel de middleware con contadores en vivo (PlanUsage), de modo que funciones premium como analíticas avanzadas, mensajes de voz ilimitados e importaciones masivas se habilitan de forma natural sin interruptores de interfaz a medida: el producto amplía su propia superficie a medida que los usuarios mejoran de plan.',
    ],
    features: [
      {
        title: 'Seguimiento mensual de gastos',
        description:
          'Los gastos se organizan por mes, año, categoría y subcategoría con totales automáticos. Soporta importación masiva desde Excel/CSV y exportación a Excel o PDF.',
      },
      {
        title: 'Gestión de ingresos',
        description:
          'Registro de ingresos con fuente, tipo (diario / semanal / mensual), fecha y moneda. CRUD completo con paginación y filtrado por rango de fechas.',
      },
      {
        title: 'Gastos en cuotas y recurrentes',
        description:
          'Cargos fijos recurrentes (diarios / semanales / mensuales) con un tope opcional de N cuotas vinculado a una tarjeta de crédito. Un cron nocturno avanza los contadores y crea automáticamente el movimiento del período.',
      },
      {
        title: 'Servicios recurrentes dinámicos',
        description:
          'Los servicios de monto variable (servicios públicos, streaming) disparan avisos anticipados configurables; el usuario confirma el monto exacto del mes antes de que el sistema registre el cargo.',
      },
      {
        title: 'Alcancías de ahorro',
        description:
          'Cajas de ahorro por objetivo con monto meta, aportes acumulados, fecha límite opcional y recordatorios diarios programados para mantener al usuario encaminado.',
      },
      {
        title: 'Agente de IA multimodal',
        description:
          'Endpoints de chat, voz e imagen de comprobantes respaldados por OpenAI y Google Gemini. El agente interpreta la intención, propone transacciones y espera la confirmación del usuario antes de escribir en el libro contable. El uso se mide por plan.',
      },
      {
        title: 'Analíticas y reportes avanzados',
        description:
          'Dashboard, estadísticas rápidas, gráficos (Recharts), comparaciones entre períodos, desgloses por categoría, proyecciones e insights generados por IA. Exportables a Excel o a PDF renderizado con Playwright.',
      },
      {
        title: 'Planes de suscripción y Mercado Pago',
        description:
          'Planes FREE / GASTO_PLUS / GASTO_BLACK / CUSTOM con límites por función aplicados mediante contadores PlanUsage. Ciclo de vida completo de suscripciones con Mercado Pago: alta, cancelación, historial de pagos y sincronización por webhooks.',
      },
      {
        title: 'Presupuestos de servicios',
        description:
          'Módulo CRUD para presupuestos de servicios profesionales con datos del cliente, estimaciones de tiempo, desglose de materiales y totales calculados, acotado por usuario.',
      },
      {
        title: 'Integración con Telegram',
        description:
          'Vinculación opcional de un bot para que los usuarios interactúen con sus datos financieros y reciban notificaciones directamente en Telegram mediante webhook.',
      },
      {
        title: 'Notificaciones y correo',
        description:
          'Bandeja de notificaciones dentro de la app con contadores de no leídas, más correos transaccionales por SMTP (Nodemailer) o Resend: resúmenes mensuales, recordatorios por inactividad, avisos de renovación, recordatorios de alcancías y más.',
      },
      {
        title: 'Panel de administración',
        description:
          'Dashboard de administración con control por roles: gestión completa de usuarios, manejo manual de suscripciones, configuración de planes, registros de auditoría y de errores, revisión de feedback y analíticas operativas con resúmenes de ingresos y rankings de mayor uso.',
      },
    ],
    challenges: [
      'Diseñar una capa de aplicación de planes que mida más de 10 dimensiones de funciones (chat, voz, comprobantes, importaciones, exportaciones, alcancías, reportes PDF, etc.) en tiempo real sin sumar latencia a las rutas críticas',
      'Construir un protocolo de flujo de confirmación para el agente de IA que maneje seis tipos de transacción (gasto, ingreso, recurrente, recurrente dinámico, crear alcancía, aportar a alcancía) en una API HTTP sin estado, preservando el contexto de la conversación',
      'Renderizar en el servidor reportes PDF multipágina con precisión de píxel, usando PDFKit para resúmenes livianos y Playwright/Chromium para las páginas de analíticas con gráficos',
      'Mantener correcta la lógica de gastos recurrentes en los casos límite de cada mes (meses de distinta duración, fin de las N cuotas, plazos de confirmación de servicios dinámicos) dentro de una única ejecución nocturna de cron',
      'Integrar tres proveedores de IA (OpenAI, Gemini, Deepgram) detrás de una interfaz de agente unificada, manteniendo manejables las claves de API, los límites de uso y la lógica de fallback entre entornos',
      'Implementar webhooks de suscripción de Mercado Pago de forma confiable: verificar firmas, manejar reintentos, sincronizar el estado del plan y conciliar ajustes manuales del admin sin condiciones de carrera',
    ],
    highlights: [
      'Arquitectura full stack de punta a punta —API REST, base relacional con migraciones, SPA en React, cron jobs, webhooks e integración con IA— construida y mantenida como proyecto individual',
      'Agente de IA multimodal con transcripción de voz, OCR de comprobantes, confirmaciones guiadas, historial persistente y límites de uso por plan',
      'Frontend en Next.js 16 listo para PWA, con App Router, layout lateral mobile-first, dashboards con Recharts y temas según el plan (tema oscuro GASTO_BLACK)',
      'Ocho cron jobs programados que cubren generación de gastos recurrentes, insights de IA, resúmenes por correo, recordatorios por inactividad, avisos de alcancías y limpieza del historial del agente',
      'Seguridad en capas: cookies httpOnly con JWT, OAuth (Google + X), Helmet, rate limiting por ruta, validación con Zod, middleware de propiedad y trazabilidad de auditoría completa',
      'Sistema de planes flexible, con límites FREE/PLUS/BLACK definidos en código y planes CUSTOM totalmente dinámicos almacenados en la base de datos y sincronizados con Mercado Pago',
    ],
    role: 'Desarrollador Full Stack',
    duration: '6 meses',
    imageAlts: [
      'Dashboard de Gastando: resumen financiero con gráficos y desglose de gastos',
      'Agente de IA de Gastando: interfaz de chat multimodal con voz y carga de comprobantes',
      'Analíticas de Gastando: comparación de períodos, tendencias por categoría e insights',
      'Alcancías de ahorro y gestión de gastos recurrentes de Gastando',
    ],
  },

  linkinpark: {
    category: 'Desarrollo Web',
    summary: 'Un tributo a Linkin Park',
    description: 'Un tributo a Linkin Park',
    text: [
      'Proyecto Final CoderHouse es el trabajo final del curso de Desarrollo Web en Coderhouse. Se trata de una fan page dedicada a la banda Linkin Park, con contenido real extraído de su página oficial: información detallada de los integrantes, su discografía y una galería multimedia con fotos y videos. El proyecto busca ofrecer una experiencia completa y atractiva para los fans de Linkin Park.',
      'El proyecto utiliza intensamente HTML para la estructura, CSS para los estilos y SCSS para funcionalidades de estilo avanzadas, garantizando un diseño responsivo y visualmente atractivo en distintos dispositivos.',
    ],
    solutionAccentPhrase: 'columna vertebral viva de contenido',
    solutionParagraphs: [
      'En lugar de un muro de tributos plano, el sitio está construido como una columna vertebral viva de contenido: discografía, historias de los integrantes y recursos visuales comparten un mismo ritmo para que los fans recorran las distintas eras sin perderse entre el ruido.',
      'El material aprobado del canal oficial ancla la confianza: las fechas se mantienen exactas, las galerías ordenadas y la historia se lee como una línea de tiempo y no como un volcado aleatorio de recursos.',
      'HTML aporta la estructura, SCSS el sistema y Bootstrap aparece solo donde la velocidad importa, manteniendo la interfaz serena mientras el contenido se lleva el protagonismo.',
    ],
    features: [
      {
        title: 'Creación de fan page',
        description:
          'Desarrollo de una fan page de la banda Linkin Park con contenido real extraído de su sitio oficial.',
      },
      { title: 'Información de los integrantes', description: 'Ofrece información detallada de los integrantes de la banda.' },
      { title: 'Discografía', description: 'Incluye una extensa discografía de la banda.' },
      { title: 'Galería multimedia', description: 'Presenta una galería de fotos y videos de la banda.' },
    ],
    challenges: [
      'Integrar contenido real del sitio oficial',
      'Asegurar un diseño responsivo en distintos dispositivos',
      'Organizar una gran cantidad de contenido multimedia',
      'Mantener la información actualizada',
    ],
    highlights: [
      'Desarrollo exitoso de una fan page completa de Linkin Park',
      'Diseño responsivo que funciona en múltiples dispositivos',
      'Organización y presentación de una gran colección de contenido multimedia',
      'Información detallada y precisa sobre la banda y sus integrantes',
    ],
    role: 'Desarrollador',
    duration: '2 meses',
    imageAlts: ['Imagen 1 del proyecto Linkin Park', 'Imagen 2 del proyecto Linkin Park'],
  },

  handcode: {
    category: 'Desarrollo Web',
    summary: 'Una empresa de desarrollo web',
    description: 'Una empresa de desarrollo web',
    text: [
      'Hand Code es un proyecto integral de desarrollo web pensado para ofrecer una amplia variedad de componentes y recursos reutilizables para crear aplicaciones web modernas y responsivas. Incluye una colección de archivos SCSS, JavaScript y CSS, además de recursos organizados como imágenes y fuentes.',
    ],
    solutionAccentPhrase: 'kit de producción listo para usar',
    solutionParagraphs: [
      'El objetivo no era otra carpeta de temas sino un kit de producción listo para usar: tokens, utilidades y helpers de JS que los equipos pueden incorporar en un sprint sin reescribir las mismas primitivas.',
      'Las capas de SCSS definen espaciado, tipografía y superficies una sola vez; los módulos de JavaScript manejan las pequeñas interacciones que suelen dispersarse en scripts anónimos.',
      'Los recursos se mantienen con espacios de nombres y documentados, de modo que la librería escala desde una landing hasta un producto de varias secciones sin convertirse en un cajón de sastre inmanejable.',
    ],
    features: [
      {
        title: 'SCSS a medida',
        description: 'Una colección de archivos SCSS para construir estilos personalizados para tus proyectos web.',
      },
      {
        title: 'Utilidades de JavaScript',
        description: 'Un conjunto de utilidades de JavaScript para mejorar la interactividad y la funcionalidad de las páginas web.',
      },
      {
        title: 'CSS predefinido',
        description: 'Archivos CSS listos para usar que dan a tus páginas un aspecto profesional de forma rápida.',
      },
      {
        title: 'Gestión de recursos',
        description: 'Carpetas de recursos organizadas para imágenes y fuentes que mantienen tu proyecto prolijo y escalable.',
      },
    ],
    highlights: [
      'Implementación exitosa de una arquitectura SCSS modular',
      'Desarrollo de componentes de JavaScript reutilizables',
      'Lenguaje de diseño consistente en todo el proyecto',
      'Recursos organizados para una mejor gestión y escalabilidad del proyecto',
    ],
    challenges: [
      'Asegurar la compatibilidad entre navegadores',
      'Gestionar dependencias y control de versiones',
      'Mantener una estructura de proyecto escalable y ordenada',
      'Optimizar el rendimiento en proyectos de gran escala',
    ],
    role: 'Desarrollador',
    duration: '3 meses',
    imageAlts: ['Imagen 1 del proyecto Handcode', 'Imagen 2 del proyecto Handcode'],
  },

  tiendablu: {
    category: 'Ecommerce',
    summary: 'Un ecommerce de indumentaria deportiva',
    description: 'Un ecommerce de indumentaria deportiva',
    text: [
      'Tienda Blu es una plataforma de comercio electrónico de indumentaria deportiva desarrollada con React Js. La aplicación permite explorar distintas categorías de ropa deportiva, ver descripciones detalladas de los productos y realizar compras. El proyecto utiliza Firebase para los servicios de backend, incluyendo autenticación de usuarios, almacenamiento de datos y gestión de pedidos.',
    ],
    solutionAccentPhrase: 'claridad en el checkout',
    solutionParagraphs: [
      'La UX de retail depende de la claridad en el checkout: las categorías se mantienen poco profundas, las tarjetas de producto fáciles de escanear y el camino desde elegir el talle hasta confirmar la compra nunca se esconde detrás de pasos misteriosos.',
      'Firebase se encarga de la autenticación, la persistencia del catálogo y los pedidos, así la capa de React puede mantenerse declarativa: los componentes reflejan el estado en lugar de pelear con fetches improvisados.',
      'Las reglas responsivas se incorporaron desde el primer diseño para que las imágenes de producto y las tablas de talles se lean bien en el celular, que es donde realmente empiezan la mayoría de las sesiones.',
    ],
    features: [
      {
        title: 'Plataforma de ecommerce',
        description:
          'Una plataforma de comercio electrónico de indumentaria deportiva desarrollada en React Js, donde los usuarios pueden explorar y comprar artículos de distintas categorías.',
      },
      {
        title: 'Integración con Firebase',
        description:
          'Utiliza Firebase para los servicios de backend, incluyendo autenticación de usuarios, almacenamiento de datos y gestión de pedidos.',
      },
      {
        title: 'Diseño responsivo',
        description:
          'Implementado con CSS para que la aplicación sea responsiva y accesible en distintos dispositivos.',
      },
      {
        title: 'Arquitectura basada en componentes',
        description:
          'Construido con una arquitectura basada en componentes en React Js, que permite un código modular y reutilizable.',
      },
    ],
    challenges: [
      'Lograr una integración fluida con los servicios de Firebase',
      'Mantener un diseño responsivo en distintos dispositivos',
      'Gestionar el estado y el flujo de datos dentro de una arquitectura basada en componentes',
      'Desplegar la aplicación en Vercel para una experiencia de usuario fluida',
    ],
    highlights: [
      'Integración exitosa de Firebase para los servicios de backend',
      'Diseño completamente responsivo',
      'Arquitectura modular y reutilizable basada en componentes',
      'Despliegue en Vercel que asegura alta disponibilidad y rendimiento',
    ],
    role: 'Desarrollador',
    duration: '4 meses',
    imageAlts: ['Imagen 1 del proyecto Tienda Blu', 'Imagen 2 del proyecto Tienda Blu'],
  },

  pinder: {
    category: 'Blog de mascotas',
    summary: 'Un blog de mascotas hecho en Django',
    description: 'Un blog de mascotas hecho en Django',
    text: [
      'Pinder es una aplicación web innovadora desarrollada con Python y el framework Django. El proyecto está pensado para ayudar a los usuarios a encontrar y adoptar mascotas, facilitando el encuentro con su próximo compañero de cuatro patas. La aplicación ofrece una plataforma completa donde los usuarios pueden registrarse, crear perfiles y explorar las mascotas disponibles.',
    ],
    solutionAccentPhrase: 'narrativa que prioriza la adopción',
    solutionParagraphs: [
      'Los listados solo funcionan cuando la empatía va primero, por eso la interfaz sigue una narrativa que prioriza la adopción: los animales tienen contexto y no solo nombres de archivo, y las personas ven caminos en lugar de formularios vacíos.',
      'Django mantiene honestos los modelos, los permisos y los flujos de administración: la moderación, los perfiles y las publicaciones quedan atados a relaciones reales de la base de datos y no a atajos frágiles.',
      'Bootstrap aporta el esqueleto responsivo mientras que las plantillas a medida ajustan espaciado y jerarquía, de modo que leer el perfil de una mascota se parece más a una página de revista que a una fila de planilla.',
    ],
    features: [
      {
        title: 'Encontrá mascotas',
        description:
          'Una app hecha con Python y su framework web Django, pensada para ayudarte a encontrar una mascota y conectar con tu próximo compañero de cuatro patas. Te registrás, tenés un perfil y explorás mascotas.',
      },
      {
        title: 'Diseño responsivo',
        description:
          'La app está diseñada para ser responsiva y funcionar sin problemas en celulares, tablets y computadoras.',
      },
      {
        title: 'Perfiles de usuario',
        description: 'Los usuarios pueden crear perfiles, ver publicaciones e interactuar con otros usuarios.',
      },
      {
        title: 'Publicar y comentar',
        description:
          'Los usuarios pueden crear publicaciones sobre mascotas, comentar en ellas y gestionar sus publicaciones y comentarios.',
      },
    ],
    challenges: [
      'Implementar un diseño responsivo para distintos dispositivos',
      'Gestionar la autenticación de usuarios y los perfiles',
      'Manejar operaciones CRUD para publicaciones y comentarios',
      'Asegurar la persistencia de datos con SQLite',
    ],
    highlights: [
      'Implementación exitosa de autenticación de usuarios y gestión de perfiles',
      'Diseño responsivo que funciona en múltiples dispositivos',
      'Sistema CRUD funcional para publicaciones y comentarios',
      'App desplegada y accesible online',
    ],
    role: 'Desarrollador',
    duration: '3 meses',
    imageAlts: ['Imagen del proyecto Pinder'],
  },

  viajaya: {
    category: 'Simulador de gastos',
    summary: 'Un simulador de gastos con temática de viajes',
    description: 'Un simulador de gastos con temática de viajes',
    text: [
      'ViajaYa es el proyecto final del curso de JavaScript en Coderhouse. Es un sitio ficticio que funciona como estimador de costos de viaje. Utiliza los datos ingresados por el usuario y se actualiza dinámicamente con la cotización diaria del peso argentino frente al dólar estadounidense. Incluye varias funcionalidades que hacen al sitio dinámico e interactivo.',
    ],
    solutionAccentPhrase: 'estimaciones atentas al peso',
    solutionParagraphs: [
      'La matemática de los viajes se rompe cuando la moneda miente, así que toda la herramienta gira en torno a estimaciones atentas al peso: cada slider e input se recalcula con la cotización ARS→USD en vivo en cuanto el usuario respira.',
      'jQuery conecta las actualizaciones del DOM sin ceremonias: totales, desgloses y advertencias se mantienen sincronizados y el script sigue siendo legible para los compañeros que revisan el trabajo del curso.',
      'La consigna ficticia se convirtió en un campo de pruebas para la validación de formularios, el ritmo de los fetch y el feedback optimista de la interfaz, validando el concepto antes de tocar una API de pagos real.',
    ],
    features: [
      {
        title: 'Calculadora de presupuesto de viaje',
        description:
          'Una aplicación web dinámica e intuitiva que funciona como calculadora de presupuestos de viaje, usando la cotización actual del peso argentino y los datos ingresados por el usuario.',
      },
    ],
    highlights: ['Actualización de la cotización en tiempo real', 'Interfaz amigable para el usuario'],
    challenges: ['Conversión dinámica de moneda', 'Validación de los datos ingresados por el usuario'],
    role: 'Desarrollador',
    duration: '3 meses',
    imageAlts: ['Imagen 1 del proyecto Viajaya', 'Imagen 2 del proyecto Viajaya'],
  },

  lachinafutbol: {
    category: 'Torneos de fútbol',
    summary: 'Sedes dinámicas de cada torneo',
    description: 'Sedes dinámicas de cada torneo',
    text: [
      'Este proyecto es una aplicación integral de fútbol pensada para mejorar la experiencia de los apasionados del deporte. Incluye un calendario de partidos que permite ver los próximos encuentros, estadísticas detalladas de los equipos y perfiles de jugadores. La aplicación también ofrece resultados en vivo de los partidos en curso, para que los hinchas estén al tanto en tiempo real.',
      'El proyecto enfrentó varios desafíos, entre ellos integrar las actualizaciones de partidos en vivo, asegurar la precisión de los datos, manejar el alto tráfico durante los grandes eventos y ofrecer notificaciones en tiempo real.',
    ],
    solutionAccentPhrase: 'ritmo de día de partido',
    solutionParagraphs: [
      'A los hinchas no les interesan las bases de datos: sienten el ritmo de día de partido, así que el calendario, los marcadores en vivo y las fichas de jugadores comparten un mismo pulso en lugar de ser tres widgets desconectados.',
      'WordPress y PHP unen los flujos editoriales con las capas de JS a medida que actualizan resultados y estadísticas sin obligar a los editores a tocar scripts de despliegue.',
      'Los fines de semana de alto tráfico exigen caché, agrupación de consultas y fallbacks honestos; el diseño mantiene visibles los partidos críticos incluso cuando los feeds auxiliares fallan.',
    ],
    features: [
      { title: 'Calendario de partidos', description: 'Consultá el calendario de los próximos partidos' },
      { title: 'Estadísticas de equipos', description: 'Revisá las estadísticas de tus equipos favoritos' },
      { title: 'Perfiles de jugadores', description: 'Perfiles detallados de los jugadores' },
      { title: 'Resultados en vivo', description: 'Recibí los resultados en vivo de los partidos en curso' },
    ],
    challenges: [
      'Integrar las actualizaciones de partidos en vivo',
      'Asegurar la precisión de los datos',
      'Manejar el alto tráfico durante los grandes eventos',
      'Ofrecer notificaciones en tiempo real',
    ],
    highlights: [
      'Lanzamiento de la función de partidos en vivo',
      'Se alcanzaron los 10.000 usuarios activos',
      'Alianzas con las principales ligas de fútbol',
      'Implementación de notificaciones en tiempo real',
    ],
    role: 'Desarrollador',
    duration: '3 meses',
    imageAlts: ['Imagen 1 del proyecto LA CHINA FUTBOL', 'Imagen 2 del proyecto LA CHINA FUTBOL'],
  },

  'guia-git': {
    category: 'Guía de Git',
    summary: 'Una guía centralizada de Git para principiantes',
    description: 'Una guía centralizada de Git para principiantes',
    text: [
      'Mi sitio es una guía centralizada de Git pensada para principiantes, que va desde la instalación de Git hasta el dominio de los comandos básicos y avanzados. Explica cómo instalar y configurar Git, crear repositorios y usar comandos esenciales como commits, ramas y merges. Además, presenta GitHub como herramienta clave de colaboración, enseñando a conectar proyectos locales con repositorios remotos, gestionar pull requests y optimizar los flujos de trabajo. Esta guía busca ser un recurso práctico y accesible para que los usuarios se muevan con confianza en el control de versiones y mejoren sus habilidades de desarrollo de software.',
    ],
    solutionAccentPhrase: 'mapa progresivo de comandos',
    solutionParagraphs: [
      'La documentación fracasa cuando se lee como un diccionario, por eso la guía es un mapa progresivo de comandos: instalar, ramificar, fusionar y trabajar con remotos se apoyan unos en otros con fragmentos listos para copiar y pegar.',
      'Next.js mantiene la navegación instantánea y Tailwind mantiene tranquila la experiencia de lectura: los bloques de código son los protagonistas y el resto de la interfaz queda en segundo plano.',
      'El resaltado de sintaxis convierte flags opacos en recetas legibles, y la generación estática permite desplegar toda la referencia en cualquier lugar donde los estudiantes ya alojan sus proyectos de clase.',
    ],
    features: [
      {
        title: 'Framework Next.js',
        description:
          'Este proyecto está construido con el framework Next.js, que aporta renderizado del lado del servidor y generación de sitios estáticos para mejorar el rendimiento y el SEO.',
      },
      {
        title: 'Integración con React',
        description:
          'Utiliza React para construir interfaces de usuario interactivas con una arquitectura basada en componentes.',
      },
      {
        title: 'Resaltado de código',
        description:
          "Integra 'react-code-blocks' para el resaltado de sintaxis en los fragmentos de código, mejorando la legibilidad.",
      },
      {
        title: 'Tailwind CSS',
        description:
          'Usa Tailwind CSS para un estilizado eficiente, permitiendo un desarrollo de interfaces rápido con clases utilitarias.',
      },
      {
        title: 'Vercel Analytics',
        description:
          'Incorpora Vercel Analytics para monitorear y analizar el rendimiento de la aplicación y las interacciones de los usuarios.',
      },
    ],
    challenges: [
      'Lograr una integración fluida entre Next.js y React',
      'Gestionar el estado y el flujo de datos en una arquitectura basada en componentes',
      'Implementar un estilizado eficiente con Tailwind CSS',
      'Optimizar el rendimiento del renderizado del lado del servidor y la generación de sitios estáticos',
      'Desplegar y mantener la aplicación en Vercel',
    ],
    highlights: [
      'Implementación exitosa de renderizado del lado del servidor y generación de sitios estáticos con Next.js',
      'Integración de React para interfaces de usuario interactivas y dinámicas',
      "Mejor legibilidad del código gracias al resaltado de sintaxis con 'react-code-blocks'",
      'Estilizado eficiente y escalable con Tailwind CSS',
      'Monitoreo del rendimiento y de las interacciones de los usuarios con Vercel Analytics',
    ],
    role: 'Desarrollador Frontend',
    duration: '1 mes',
    imageAlts: ['Imagen 1 del proyecto Guia Git', 'Imagen 2 del proyecto Guia Git'],
  },

  moron: {
    category: 'Desarrollo Full Stack',
    summary:
      'Una plataforma integral de democracia digital que permite a los ciudadanos participar en la asignación del presupuesto municipal mediante votaciones transparentes y seguimiento de proyectos.',
    description:
      'Una plataforma integral de democracia digital que permite a los ciudadanos participar en la asignación del presupuesto municipal mediante votaciones transparentes y seguimiento de proyectos.',
    text: [
      'La Plataforma de Presupuesto Participativo revoluciona la forma en que los ciudadanos se involucran en las decisiones del presupuesto municipal. Construida con tecnologías web modernas, ofrece una interfaz intuitiva para explorar, votar y hacer el seguimiento de los proyectos comunitarios.',
      'La plataforma cuenta con seguimiento de proyectos en tiempo real, mecanismos de votación seguros y visualizaciones de datos interactivas que ayudan a los ciudadanos a comprender el impacto de su participación.',
      'El sistema se integra con las bases de datos municipales para brindar información precisa y actualizada sobre el avance de los proyectos, la asignación presupuestaria y las métricas de impacto comunitario.',
    ],
    solutionAccentPhrase: 'libro contable cívico y transparente',
    solutionParagraphs: [
      'Los presupuestos municipales necesitan legitimidad y no solo formularios, por eso el producto se comporta como un libro contable cívico y transparente: propuestas, votos y resultados se pueden rastrear desde la pantalla del ciudadano hasta la auditoría del administrador.',
      'Next.js y TypeScript sostienen la experiencia pública mientras que Django REST y PostgreSQL resguardan los permisos, las exportaciones y el grafo relacional entre sedes, usuarios y proyectos.',
      'Los patrones de interfaz basados en Shadcn mantienen accesibles los datos operativos densos: filtros, roles y exportaciones CSV quedan a un clic para el personal sin abrumar a los vecinos con dashboards.',
    ],
    features: [
      {
        title: 'Gestión de sedes y proyectos',
        description:
          'Administración de sedes con conteo de propuestas, proyectos y votos. Visualización y filtrado de proyectos por estado y sede.',
      },
      {
        title: 'Participación comunitaria',
        description:
          'Fomenta el involucramiento de la comunidad mediante reuniones y asambleas para fortalecer el vínculo con el Estado.',
      },
      {
        title: 'Transparencia presupuestaria',
        description: 'Garantiza la transparencia en la asignación y el uso del presupuesto participativo.',
      },
      {
        title: 'Gestión de usuarios y permisos',
        description: 'Gestiona usuarios con roles y los asigna a sedes específicas.',
      },
      {
        title: 'Exportación de datos',
        description: 'Exporta los datos de propuestas y votos en formato CSV.',
      },
    ],
    highlights: [
      'Integración con Django Admin para una gestión eficiente',
      'Uso de import-export para la exportación de datos',
      'Personalización de la interfaz de administración',
      'Implementación de inlines para gestionar las imágenes de los proyectos',
      'Reuniones comunitarias exitosas y asignación transparente del presupuesto',
    ],
    role: 'Desarrollador Full Stack',
    duration: '4 meses',
    challenges: [
      'Implementar la exportación de datos en distintos formatos',
      'Optimizar las consultas para el conteo de votos y propuestas',
      'Gestionar los permisos y roles de los usuarios',
      'Manejar relaciones complejas entre modelos',
      'Involucrar a miembros diversos de la comunidad',
      'Asegurar una distribución equitativa de los recursos',
    ],
    imageAlts: [
      'Imagen del proyecto Presupuesto Participativo Moron',
      'Imagen 1 del proyecto Presupuesto Participativo Moron',
      'Imagen 2 del proyecto Presupuesto Participativo Moron',
    ],
  },
};
