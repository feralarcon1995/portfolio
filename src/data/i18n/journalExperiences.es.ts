import type { JournalExperience } from '@/data/journalExperiences';

/**
 * Spanish text overrides for `journalExperiences`, keyed by slug.
 * Company names, stack, links, colors and testimonial authors stay in the base data.
 * Missing fields fall back to English.
 */
export type JournalOverride = Partial<
  Pick<JournalExperience, 'title' | 'date' | 'description' | 'bodyParagraphs' | 'location'>
> & {
  testimonials?: Record<string, { position?: string; quote?: string }>;
};

export const journalEs: Record<string, JournalOverride> = {
  'banco-comafi': {
    title: 'Desarrollador Fullstack',
    date: 'Jun 2024 - Actualidad',
    description:
      'En mi rol dentro del equipo, contribuyo a la creación de componentes frontend con Next.js y TypeScript, además del desarrollo backend con AWS Serverless. Trabajo en una arquitectura de microfrontends, gestionando perfiles de seguridad y permisos, y colaborando de cerca con las áreas de negocio para traducir requerimientos en soluciones escalables. Mi trabajo incluye diseñar e implementar interfaces de usuario y administrar servicios en la nube para asegurar el correcto funcionamiento de la plataforma.',
    bodyParagraphs: [
      'Opero en la intersección entre rendimiento e interfaces editoriales dentro de un contexto bancario regulado. Construyo interfaces con Next.js y TypeScript que deben mantenerse rápidas, accesibles y consistentes entre equipos, dentro de una arquitectura de microfrontends.',
      'Del lado del backend trabajo con patrones de AWS Serverless: APIs, integraciones y el pegamento operativo que mantiene los lanzamientos predecibles mientras la superficie del producto sigue evolucionando. También gestiono perfiles de seguridad y control de acceso para garantizar el cumplimiento y la integridad de los datos.',
      'Trabajando bajo metodología Scrum, colaboro de cerca con las áreas de negocio para entender reglas, traducir requerimientos en soluciones técnicas y asegurar que cada funcionalidad esté alineada tanto con las necesidades de los usuarios como con los objetivos del negocio.',
    ],
  },
  'crack-the-code': {
    title: 'Consultor Frontend',
    date: 'Ene 2024 - Abr 2024',
    description:
      'Desarrollé material educativo para cursos de frontend dentro de una institución educativa y capacité a los instructores que dictaban el programa. El plan de estudios incluía tecnologías como Git, HTML, CSS, JavaScript, ReactJS, Tailwind y Bootstrap.',
    bodyParagraphs: [
      'Elaboré material de frontend listo para el currículo de cursos institucionales y acompañé a los instructores que dictaron el programa en el aula.',
      'El alcance tecnológico fue deliberadamente amplio: flujos de trabajo con Git, HTML semántico, arquitectura CSS, fundamentos de JavaScript, React para la composición de interfaces, además de Tailwind y Bootstrap donde la velocidad de maquetación importaba.',
      'Más allá de las diapositivas y las demos, el foco estuvo en patrones de enseñanza repetibles: ejercicios que escalan, criterios de evaluación claros y una guía que ayuda a los tutores a mantenerse alineados entre cohortes.',
    ],
  },
  'proactive-talent-hub': {
    title: 'Desarrollador Frontend',
    date: 'Feb 2023 - Abr 2024',
    description:
      'En mi rol como desarrollador frontend, creo e implemento plataformas web con ReactJS, enfocándome en entregar layouts fluidos y buenas experiencias de usuario.',
    bodyParagraphs: [
      'Lancé interfaces de producción con React, convirtiendo ideas de producto difusas en layouts responsivos que se mantuvieron mantenibles a medida que los requerimientos cambiaban.',
      'El énfasis estuvo en el oficio a nivel de layout: componentes predecibles, espaciado cohesivo y estados de interacción que se sentían intencionales en dispositivos reales.',
      'Trabajé de cerca con los stakeholders en un entorno de etapa temprana, equilibrando velocidad y estructura para que el frontend pudiera seguir absorbiendo nuevas funcionalidades sin derrumbarse en parches improvisados.',
    ],
    testimonials: {
      caplan: {
        position: 'Fundador de ID for Ideas',
        quote:
          'Tuve el placer de trabajar con Fernando en la startup donde desarrolló el frontend de nuestra aplicación. Desde el primer día mostró gran compromiso y entusiasmo por aprender, aportando soluciones creativas y efectivas a los desafíos del proyecto.\n\nA pesar de estar dando sus primeros pasos en el mundo del desarrollo, su adaptabilidad, su mentalidad proactiva y su foco en la calidad marcaron una gran diferencia en el equipo. Siempre estuvo dispuesto a colaborar, recibir feedback y mejorar continuamente, lo que lo convirtió en un pilar clave en el desarrollo del producto.\n\nFernando no solo aportó habilidades técnicas de frontend, sino que también dejó su huella con su excelente actitud y su capacidad de trabajo en equipo. No tengo dudas de que seguirá creciendo y generando un impacto positivo en cualquier equipo del que forme parte. ¡Muy recomendable!',
      },
    },
  },
  coderhouse: {
    title: 'Profesor de Desarrollo Web',
    date: 'Oct 2021 - Dic 2024',
    description:
      'Comencé como tutor en 2021, fui promovido a coordinador en 2022 y a profesor ese mismo año: diseñando planes de clase, guiando a los estudiantes y al equipo de tutores, y enseñando HTML, CSS, SASS, Bootstrap, JavaScript y Git.',
    bodyParagraphs: [
      'Me uní a Coderhouse en 2021 como tutor, trabajando mano a mano con los estudiantes en ciclos semanales de acompañamiento; en 2022 pasé a coordinador para alinear tutores, ritmos y calidad entre cohortes, y más tarde ese año asumí el rol de profesor a cargo de todo el recorrido del curso.',
      'Como profesor diseño los programas y la cursada semana a semana: conceptos, prácticas y checkpoints que mantienen el avance de los principiantes sin perder el «por qué».',
      'El conjunto de herramientas abarca HTML, CSS, SASS, Bootstrap, JavaScript y Git: lo suficientemente amplio como para que los estudiantes publiquen pequeños sitios reales y vean cómo dependen entre sí esas capas.',
      'Sigo invirtiendo mucho en la mentoría de tutores: destrabar la pedagogía, estandarizar el feedback y mantener resultados consistentes entre aulas paralelas.',
    ],
    testimonials: {
      lema: {
        position: 'Cofundador de Coderhouse',
        quote:
          'Fernando es un maestro de JavaScript. Su capacidad para enseñar de forma clara y motivadora es excepcional. Fernando se destaca en desarrollo web, JavaScript y métodos de enseñanza efectivos, ¡y lo recomiendo muchísimo como profesor para quienes quieren dominar JavaScript!',
      },
      massonnat: {
        position: "Facilitador Técnico de 'Yo Puedo Programar' en Junior Achievement Santa Fe",
        quote:
          'Excelente tutor y gran desarrollador. Demuestra mucho conocimiento y además es una persona muy responsable y predispuesta para su trabajo.',
      },
      martin: {
        position: 'Ingeniero de Software en BlackLine',
        quote:
          'Fernando ha sido un colaborador increíble en los proyectos en los que participa: siempre activo ante cualquier duda o sugerencia y aportando nuevos temas a las discusiones y reuniones.',
      },
    },
  },
};
