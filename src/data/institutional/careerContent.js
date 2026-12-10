import { WHATSAPP_URLS } from './whatsapp.js';
const info = '/contacto';

export const careerContent = {
  '/comunidad-y-experiencias': {
    hero:{eyebrow:'COMUNIDAD Y EXPERIENCIAS',title:'Tu siguiente etapa también se construye con otros.',paragraph1:'Experiencias en grupo para directivos que viven una transición y quieren recorrerla acompañados de otros en la misma etapa.',paragraph2:'Una mirada integral para diseñar tu siguiente etapa, acompañado de otros líderes.',cta:{label:'Conoce las experiencias',href:'#experiencias'}},
    // Mismo modelo que los programas de Ejecutivos: etiquetas comunes en la sección y un campo por apartado en cada experiencia.
    experiencias:{eyebrow:'LAS EXPERIENCIAS',title:'Dos experiencias para salir de la inercia.',audienceLabel:'A quién va dirigido',solvesLabel:'Qué resuelve',approachLabel:'Cómo lo trabajamos',resultLabel:'Resultado',items:[
      {_id:'lifeplacement',visible:1,title:'Life Placement',intro:'Tu transición, en comunidad. Porque nadie debería reinventarse solo.',audience:'Directivos en transición que quieren recorrerla en un grupo pequeño de pares, además o en lugar de un proceso individual.',solves:'No apresurar la decisión, sino acompañar el discernimiento: diseñar el largo plazo con pasos cortos.',approach:'En grupo pequeño, con pares que construyen capital social juntos y el acompañamiento de un asesor estratégico.',result:'Claridad para decidir lo que sigue y una comunidad de pares que te acompaña, durante y después de tu transición.',ctaLabel:'Solicitar información',ctaHref:info},
      {_id:'conscious-leadership',visible:1,title:'Conscious Leadership Retreat',intro:'¿Cómo liderar en medio del cambio y la incertidumbre?',audience:'Líderes con experiencia, o nuevos en un rol, que quieren liderar distinto ante el cambio que viene.',solves:'Dar herramientas para liderar en cambio e incertidumbre, y un espacio para detenerse y diseñar su futuro.',approach:'Un retiro de inmersión co-facilitado, lejos de la operación diaria.',result:'Nuevas formas de liderazgo consciente y una red de líderes en la misma búsqueda.',ctaLabel:'Me interesa',ctaHref:info}
    ]},
    contacto:{eyebrow:'HABLEMOS DE TU SIGUIENTE ETAPA',title:'Conoce cuál experiencia corresponde a tu momento.',paragraph1:'Conversemos sobre tus objetivos y las opciones de participación.',cta:{label:'Solicitar información',href:info}},
    seo:{title:'Comunidad y Experiencias | Claudia Sánchez Urencio',description:'Life Placement y Retiro Conscious Leadership para ejecutivos, líderes y equipos directivos.'}
  },
  '/contacto': {
    'contacto-directo':{title:'¿Prefieres escribir directamente?',paragraph1:'También puedes contactarme por correo electrónico, WhatsApp o LinkedIn.',emailChannelLabel:'Correo electrónico',email:{label:'clausurencio@gmail.com',href:'mailto:clausurencio@gmail.com'},whatsapp:{label:'Escribirme por WhatsApp',href:WHATSAPP_URLS.contacto},linkedin:{label:'LinkedIn',href:'https://www.linkedin.com/in/careertransitioncoachclau/'}},
  },
  '/gracias': { neutral:{title:'Tu próxima conversación',paragraph1:'Esta página aparece después de completar una reserva. Si todavía no has agendado, puedes regresar al programa.',cta:{label:'Volver a Diseño de Carrera',href:'/diseno-de-carrera'}} }
};
