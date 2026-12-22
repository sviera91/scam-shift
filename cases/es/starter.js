// cases/es/starter.js — Versiones en español de los casos de nivel 1 y 2 de Maple Hollow.
(() => {
  const AREAS = ["207", "413", "603", "802"];
  const DAYS_OF_WEEK = ["lunes", "martes", "miércoles", "jueves", "viernes"];

  // Números ficticios distintos: "555-01xx", o "802-555-01xx" si full es true.
  function phones(r, count, full = false) {
    const set = new Set();
    while (set.size < count) set.add(full ? `${r.pick(AREAS)}-${r.phone()}` : r.phone());
    return [...set];
  }

  // Intercambia los últimos dos dígitos o modifica uno de los dígitos.
  // Solo cambia el código de área o los dos últimos dígitos para conservar el formato ficticio.
  function nearPhone(r, num) {
    const d = num.split("");
    const end = d.length - 1;
    if (r.chance(0.4) && d[end] !== d[end - 1]) {
      [d[end], d[end - 1]] = [d[end - 1], d[end]];
      return d.join("");
    }
    const spots = (d.length > 8 ? [1, 2, end - 1, end] : [end - 1, end]).filter((i) => /\d/.test(d[i]));
    const i = r.pick(spots);
    d[i] = String((Number(d[i]) + r.pick([1, 9])) % 10);
    return d.join("");
  }

  // Código corto cuya imitación también contiene solo dígitos.
  function safeShortCode(r) {
    let code = r.shortCode();
    while (/[015]/.test(code)) code = r.shortCode();
    return code;
  }

  const cents = (r, min, max) => `$${r.int(min, max)}.${String(r.int(0, 99)).padStart(2, "0")}`;
  const owner = (url) => url.split("/")[2].split(".").slice(-2).join(".");
  const steps = (r, prompt, options) => ({ prompt, options: r.shuffle(options) });

  addTemplates([
    // ---------------------------------------------------------------- NIVEL 1
    {
      id: "pharmacy-refill-text",
      tier: 1,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.okafor, NEIGHBORS_ES.ines, NEIGHBORS_ES.dev]);
        const scam = r.chance(0.5);
        const [real] = phones(r, 1, true);
        const shown = scam ? nearPhone(r, real) : real;
        const day = r.pick(DAYS_OF_WEEK);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Devolví la llamada a este número y les di mi número de afiliación al seguro médico y mi fecha de nacimiento. ¿Hice bien?»`,
          channel: "text",
          from: shown,
          body: "Maple Hollow Pharmacy: Su medicamento está listo para recoger. Su plan de seguro cambió este año. Llámenos a este número para confirmar primero su número de afiliación.",
          inMessageCall: scam
            ? "Una voz amable da las gracias y pide el número de Seguro Social «para verificar el expediente del seguro»."
            : undefined,
          history: [
            `${n.name} llamó el ${day} para renovar el suministro de su medicamento.`,
            "El plan de seguro médico sí cambió en enero.",
          ],
          directory: [
            {
              name: "Maple Hollow Pharmacy (contacto guardado)",
              contact: real,
              result: scam
                ? `«El medicamento de ${n.name} está listo, pero no enviamos ningún mensaje sobre el seguro. Ya tenemos la nueva tarjeta registrada».`
                : "«¡Sí, el mensaje era nuestro! Ya tenemos el número de afiliación. El medicamento está en el mostrador de Elm St».",
            },
          ],
          puzzle: {
            kind: "spot",
            tool: "COMPARAR NÚMEROS",
            prompt: `Compara el número del remitente con el de la farmacia que ${n.name} tiene guardado.`,
            recordLabel: "Número guardado",
            record: real,
            shownLabel: "Este mensaje",
            shown,
            reward: scam
              ? `El mensaje llegó de ${shown}, pero el número guardado de la farmacia es ${real}. Se parecen mucho, pero no son iguales.`
              : `Los números coinciden exactamente. Al devolver la llamada, ${n.name} se comunicó con la farmacia real.`,
          },
          scam,
          loss: scam ? r.money(500, 1100) : undefined,
          missedCost: scam ? undefined : `${n.name} no fue a recoger el medicamento a tiempo y pasó tres días sin él.`,
          nextStep: scam
            ? steps(r, `${n.name} ya le dio a una persona desconocida su número de afiliación y su fecha de nacimiento. ¿Qué debe hacer ahora?`, [
              { text: "Llamar a la aseguradora al número que figura en su tarjeta y seguir el plan de IdentityTheft.gov", correct: true, why: "Con un número de afiliación robado pueden facturar servicios médicos a tu nombre. La aseguradora puede marcar la cuenta e IdentityTheft.gov explica cómo recuperarte del robo de identidad." },
              { text: "Llamar al número del mensaje y pedir que borren los datos", correct: false, why: "Ese número es de quien te estafó. Volver a llamar solo le da otra oportunidad." },
              { text: "No hacer nada: el número no sirve sin la tarjeta", correct: false, why: "El número de afiliación y la fecha de nacimiento bastan para facturar servicios médicos o medicamentos a tu nombre." },
            ])
            : steps(r, `${n.name} ya compartió su número de afiliación. ¿Qué debe hacer ahora?`, [
              { text: "Llamar a la aseguradora y reportar el robo del número de afiliación" },
              { text: "Reenviar el mensaje al 7726 (SPAM) y borrarlo" },
              { text: "Esperar a que la farmacia vuelva a llamar antes de recoger el medicamento" },
            ]),
          tells: scam
            ? [
              `El número no es el que está guardado para la farmacia (${real}). Solo se parece.`,
              "La farmacia ya tenía la nueva tarjeta del seguro. No era necesario «confirmar» nada.",
              "Quienes estafan envían mensajes masivos sobre medicamentos listos porque algunas personas sí están esperando uno.",
            ]
            : [
              "El número del remitente coincide exactamente con el de la farmacia.",
              "El mensaje encaja con lo que sabemos: se solicitó el medicamento y el seguro sí cambió.",
              "La farmacia lo confirmó cuando la llamaron a su número de confianza.",
            ],
          tip: scam
            ? "Un mensaje que encaja con tus planes también puede ser falso. Devuelve la llamada a un número que guardaste tú, no al que indica el mensaje."
            : "Antes de llamar a un número que recibiste por mensaje, compáralo con uno que ya conoces y en el que confías. Si coinciden, puedes llamar al negocio real.",
          source: scam ? SOURCES.scammed : SOURCES.phishing,
        };
      },
    },

    {
      id: "library-hold-email",
      tier: 1,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.priya, NEIGHBORS_ES.okafor, NEIGHBORS_ES.ines]);
        const greet = { priya: "Priya", okafor: "Sr. Okafor", ines: "Inés" }[n.id];
        const scam = r.chance(0.55);
        const book = r.pick(["Introducción al diseño de videojuegos", "Un año haciendo pan", "Aves del noreste", "Cómo reparar relojes antiguos", "Breve historia de los mapas"]);
        const placed = `${r.int(20, 30)} de octubre`;
        const real = "maplehollowlibrary.example";
        const url = scam
          ? r.pick([
            `https://${real}.holds-signin.example/account`,
            `https://catalog.${r.lookalike("maplehollowlibrary")}.example/holds`,
            `https://maplehollowlibrary-holds.example/account`,
          ])
          : r.pick([`https://${real}/account/holds`, `https://catalog.${real}/holds`]);
        const site = owner(url);
        const [libNum] = phones(r, 1);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Ya abrí el enlace e inicié sesión con el número de mi tarjeta de la biblioteca y mi PIN. ¿Era seguro?»`,
          channel: "email",
          from: "holds@maplehollowlibrary.example",
          body: `¡Hola, ${greet}! El libro que reservaste, «${book}», está listo. Inicia sesión en un plazo de 7 días para confirmar que pasarás a recogerlo: ${url}`,
          history: [
            `${n.name} reservó «${book}» el ${placed}.`,
            "El sitio de la biblioteca es maplehollowlibrary.example.",
          ],
          directory: [
            {
              name: "Maple Hollow Library",
              contact: `${libNum} · maplehollowlibrary.example`,
              result: scam
                ? "«La reserva todavía está en tercer lugar en la lista de espera y nunca pedimos que inicien sesión desde un correo. Esa página no es nuestra»."
                : `«¡Sí! Tenemos “${book}” en el estante de reservas para ${n.name}».`,
            },
          ],
          puzzle: {
            kind: "link",
            tool: "EXAMINAR ENLACE",
            prompt: "Selecciona la parte de la dirección que indica a quién pertenece realmente la página.",
            url,
            reward: scam
              ? `La página pertenece a ${site}, no a ${real}, que es el sitio de la biblioteca.`
              : `Es ${real}, el sitio real de la biblioteca. Lo que va después indica dónde está la página dentro del sitio.`,
          },
          scam,
          loss: scam ? r.money(400, 800) : undefined,
          missedCost: scam ? undefined : `La reserva de ${n.name} venció y el libro pasó a la siguiente persona en la lista de espera.`,
          nextStep: scam
            ? steps(r, `${n.name} ingresó el número de su tarjeta y su PIN en esa página. ¿Qué debe hacer ahora?`, [
              { text: "Cambiar el PIN en el sitio real de la biblioteca y en cualquier otro lugar donde lo use", correct: true, why: "Si ingresaste una clave en una página falsa, cámbiala de inmediato, empezando por las cuentas donde la reutilizas." },
              { text: "Responder al correo y preguntar si es real", correct: false, why: "La respuesta llegará a quien envió el correo falso y no dudará en decir que sí." },
              { text: "No hacer nada: una tarjeta de la biblioteca no tiene nada que valga la pena robar", correct: false, why: "La cuenta contiene tu dirección y tu teléfono. Si reutilizas el PIN, también podrían entrar a otras cuentas." },
            ])
            : steps(r, `${n.name} ya inició sesión desde el enlace. ¿Qué debe hacer ahora?`, [
              { text: "Cambiar de inmediato el PIN de la biblioteca" },
              { text: "Reportar el correo a la biblioteca como un intento de suplantación" },
              { text: "Llamar al banco para bloquear sus tarjetas" },
            ]),
          tells: scam
            ? [
              `El enlace abre ${site}. El nombre de la biblioteca solo sirve de disfraz.`,
              "La biblioteca dice que el libro reservado aún no está listo.",
              "Las bibliotecas no necesitan que inicies sesión desde un correo para recoger un libro.",
            ]
            : [
              `${n.name} esperaba este aviso porque había reservado el libro.`,
              `El enlace abre ${real}, el sitio de la biblioteca.`,
              "No hay cobros ni amenazas, y la biblioteca confirmó la reserva.",
            ],
          tip: "Para leer un enlace, busca la primera barra simple después de «https://». Los dos últimos componentes del nombre que está antes de esa barra identifican el sitio real.",
          source: SOURCES.phishing,
        };
      },
    },

    {
      id: "water-shutoff-email",
      tier: 1,
      build(r) {
        const n = NEIGHBORS_ES.rosa;
        const scam = r.chance(0.5);
        const real = "water.maplehollow.example";
        const shown = scam ? `water.${r.lookalike("maplehollow")}.example` : real;
        const when = r.pick(["mañana", "el jueves", "el viernes"]);
        const hours = r.pick(["7 a 9 a. m.", "8 a 10 a. m.", "6 a 11 a. m."]);
        const [office] = phones(r, 1);
        return {
          neighbor: n,
          resident: `Rosa dice: «Ya puse un aviso de que la panadería estará cerrada ${when} por la mañana e inicié sesión con mi cuenta del servicio de agua para ver el mapa de cortes. ¿Era un engaño?»`,
          channel: "email",
          from: `notices@${shown}`,
          body: `El servicio de agua en Pine Street se interrumpirá ${when} de ${hours} por una reparación en la tubería principal. Inicie sesión para ver su calle en el mapa de cortes: https://${shown}/outages`,
          history: [
            "La panadería está en Pine Street.",
            "Rosa paga el agua en línea con una tarjeta guardada.",
          ],
          directory: [
            {
              name: "Oficina del servicio de agua de Maple Hollow",
              contact: office,
              result: scam
                ? "«No hay ninguna reparación programada en Pine Street. Ese correo no es nuestro»."
                : `«Sí, es cierto: la reparación en Pine Street se hará ${when} de ${hours}. ¡Disculpe las molestias!».`,
            },
          ],
          puzzle: {
            kind: "spot",
            tool: "COMPARAR REMITENTES",
            prompt: "Compara la dirección web del correo con la que aparece en el recibo de agua impreso de Rosa.",
            recordLabel: "Recibo impreso",
            record: real,
            shownLabel: "Este correo",
            shown,
            reward: scam
              ? `El correo usa ${shown}. En el recibo figura ${real}. Hay un carácter distinto que pasa desapercibido.`
              : "Las direcciones coinciden exactamente. Es la dirección real de la oficina municipal del agua.",
          },
          scam,
          loss: scam ? r.money(400, 900) : undefined,
          missedCost: scam ? undefined : "La panadería se quedó sin agua en plena preparación de la masa.",
          nextStep: scam
            ? steps(r, "Rosa ingresó los datos de acceso a su cuenta del servicio de agua en esa página. ¿Qué debe hacer primero?", [
              { text: "Cambiar la contraseña de su cuenta en el sitio real y revisar si hay cargos en la tarjeta guardada", correct: true, why: "Cambia de inmediato cualquier contraseña que hayas ingresado en una página falsa y vigila los movimientos de la tarjeta asociada." },
              { text: "Responder al correo para preguntar cuándo será realmente la reparación", correct: false, why: "La respuesta le llega a quien envió el correo falso, no a la oficina del agua." },
              { text: "Volver a iniciar sesión en la misma página para ver si todavía funciona", correct: false, why: "Cada visita a una página falsa es otra oportunidad para que te roben algo." },
            ])
            : steps(r, "Rosa ya cambió sus planes. ¿Qué debe hacer ahora?", [
              { text: "Quitar el aviso y reportar el correo al municipio" },
              { text: "Cambiar la contraseña de su cuenta del servicio de agua y llamar a su banco" },
              { text: "Responder al remitente para pedirle pruebas" },
            ]),
          tells: scam
            ? [
              `La dirección es ${shown}, una imitación de ${real}.`,
              "La oficina del agua no tiene programada ninguna reparación en Pine Street.",
              "Un aviso tranquilo que parece útil también puede ser un señuelo para robar tus datos de acceso.",
            ]
            : [
              "La dirección coincide exactamente con la del recibo impreso.",
              "La oficina del agua confirmó la reparación por un canal de confianza.",
              "El aviso puede sonar alarmante, pero no pide dinero ni datos personales.",
            ],
          tip: "Un mensaje urgente no siempre es una estafa, y uno tranquilo no siempre es seguro. Comprueba el remitente con algo que ya tengas, como un recibo impreso.",
          source: SOURCES.phishing,
        };
      },
    },
    {
      id: "package-redelivery-text",
      tier: 1,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.dev, NEIGHBORS_ES.rosa, NEIGHBORS_ES.okafor]);
        const item = { dev: "soportes para repisas", rosa: "una base nueva para pasteles", okafor: "una caja de libros usados" }[n.id];
        const scam = r.chance(0.55);
        const trk = `PW${r.int(4000000, 9999999)}`;
        const shownTrk = scam ? nearPhone(r, trk) : trk;
        const newDay = r.pick(DAYS_OF_WEEK);
        const url = scam
          ? r.pick([
            `https://parcelway.example-redeliver.example/${shownTrk}`,
            `https://track.${r.lookalike("parcelway")}.example/${shownTrk}`,
            `https://parcelway-redelivery.example/${shownTrk}`,
          ])
          : r.pick([`https://parcelway.example/redeliver/${trk}`, `https://track.parcelway.example/${trk}`]);
        const site = owner(url);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Abrí el enlace y elegí el ${newDay} para que vuelvan a entregar el paquete. Me pidió el nombre, la dirección y el teléfono, así que los ingresé».`,
          channel: "text",
          from: "Parcelway",
          body: `Parcelway: Hoy no pudimos entregarle su paquete. El envío ${shownTrk} regresó a nuestro centro de distribución. Elija una nueva fecha de entrega: ${url}`,
          history: [
            `${n.name} pidió por internet ${item}. El correo de la tienda indica que el envío es por Parcelway y que el número de rastreo es ${trk}.`,
            "Al hacer la compra, se activaron los avisos por mensaje de texto de Parcelway.",
          ],
          directory: [
            {
              name: "Rastreo de Parcelway (dirección escrita manualmente)",
              contact: "parcelway.example",
              result: scam
                ? `${trk}: «En reparto hoy». No hubo intentos fallidos.`
                : `${trk}: «No se pudo entregar. Nueva entrega programada para el ${newDay}».`,
            },
          ],
          puzzle: {
            kind: "link",
            tool: "EXAMINAR ENLACE",
            prompt: "Selecciona la parte de la dirección que indica a quién pertenece realmente la página.",
            url,
            reward: scam
              ? `La página pertenece a ${site}. El sitio real de Parcelway es parcelway.example.`
              : "Es parcelway.example, el sitio real de la empresa de entregas.",
          },
          scam,
          loss: scam ? r.money(400, 700) : undefined,
          missedCost: scam ? undefined : `El paquete de ${n.name} se quedó una semana en el centro de distribución y lo devolvieron al vendedor.`,
          nextStep: scam
            ? steps(r, `${n.name} ingresó su nombre, dirección y teléfono en la página. ¿Qué debe hacer ahora?`, [
              { text: "Reenviar el mensaje al 7726 (SPAM), borrarlo y escribir parcelway.example manualmente para consultar el envío", correct: true, why: "Reenviar el mensaje al 7726 ayuda a las compañías telefónicas a bloquear al remitente. Consulta tus envíos solo en el sitio real y ten en cuenta que podrías recibir más mensajes fraudulentos." },
              { text: "Responder STOP para que dejen de enviar mensajes", correct: false, why: "Responder, incluso con STOP, confirma que el número está activo. Eso puede provocar más mensajes fraudulentos." },
              { text: "Volver a la página y completar los pasos que pida", correct: false, why: "El siguiente paso suele ser un pequeño «cargo» para robar todos los datos de tu tarjeta." },
            ])
            : steps(r, `${n.name} ya eligió una nueva fecha. ¿Qué debe hacer ahora?`, [
              { text: "Reenviar el mensaje al 7726 (SPAM) y borrarlo" },
              { text: "Responder STOP para que dejen de enviar mensajes" },
              { text: "Llamar a la tienda y cancelar el pedido" },
            ]),
          tells: scam
            ? [
              `El mensaje muestra el número de rastreo ${shownTrk}, pero el de ${n.name} es ${trk}.`,
              `El enlace abre ${site}, no parcelway.example.`,
              "El rastreo oficial indica que el paquete sigue en camino.",
            ]
            : [
              "El número de rastreo coincide exactamente con el del correo de la tienda.",
              "El enlace sí abre parcelway.example.",
              `${n.name} se inscribió para recibir estos avisos, y el rastreo confirma que no se pudo hacer la entrega.`,
            ],
          tip: "No confíes en un aviso de entrega solo por cómo se ve. Compara el número de rastreo con el de tu pedido y consulta el envío directamente en el sitio real de la empresa.",
          source: SOURCES.spamText,
        };
      },
    },

    {
      id: "ssa-callback-voicemail",
      tier: 1,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.ines, NEIGHBORS_ES.okafor]);
        const scam = r.chance(0.55);
        const [real] = phones(r, 1, true);
        const shown = scam ? nearPhone(r, real) : real;
        const changes = ["la dirección postal", "el banco para los depósitos directos"];
        const asked = r.pick(changes);
        const mentioned = scam && r.chance(0.5) ? changes.find((c) => c !== asked) : asked;
        const agent = r.pick(["Sra. Dunn", "Sr. Ortiz", "Sra. Bell", "Sr. Shah"]);
        const day = r.pick(DAYS_OF_WEEK);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Devolví la llamada y confirmé mi número de Seguro Social y los datos de mi cuenta bancaria para que hicieran el cambio. ¿Hice bien?»`,
          channel: "voicemail",
          from: shown,
          body: `«Hola, le habla ${agent} de la oficina del Seguro Social por su solicitud para cambiar ${mentioned}. Necesitamos verificar algunos datos antes de hacer el cambio. Por favor, devuélvame la llamada al ${shown}».`,
          inMessageCall: scam
            ? `La persona que se presenta como ${agent} dice que falta un paso: pagar un «cargo de trámite» con una tarjeta de regalo.`
            : undefined,
          history: [
            `${n.name} pidió a la oficina del Seguro Social que actualizara ${asked} el ${day}.`,
          ],
          directory: [
            {
              name: "Oficina del Seguro Social (contacto guardado)",
              contact: real,
              result: scam
                ? "«Nadie de esta oficina dejó ese mensaje. No llamamos para pedir datos bancarios. Por favor, no comparta nada más»."
                : `«Sí, la llamada fue de ${agent}. Ya quedó listo el cambio que solicitó para actualizar ${asked}».`,
            },
          ],
          puzzle: {
            kind: "spot",
            tool: "COMPARAR NÚMEROS",
            prompt: `Compara el número que dejaron en el buzón con el de la oficina que ${n.name} tiene guardado.`,
            recordLabel: "Número de la oficina",
            record: real,
            shownLabel: "Mensaje de voz",
            shown,
            reward: scam
              ? `El mensaje menciona el ${shown}. El número real de la oficina es ${real}. ${n.name} llamó a una persona desconocida.`
              : `Los números coinciden exactamente. ${n.name} devolvió la llamada a la oficina real.`,
          },
          scam,
          loss: scam ? r.money(1000, 1800) : undefined,
          missedCost: scam ? undefined : `El trámite de ${n.name} para actualizar ${asked} quedó pendiente y el siguiente pago se retrasó.`,
          nextStep: scam
            ? steps(r, `${n.name} le dio a una persona desconocida su número de Seguro Social y los datos de su cuenta bancaria. ¿Qué debe hacer ahora?`, [
              { text: "Llamar al banco al número que figura en su tarjeta y seguir el plan de IdentityTheft.gov", correct: true, why: "El banco puede vigilar o cerrar la cuenta. IdentityTheft.gov explica paso a paso qué hacer si te robaron el número de Seguro Social." },
              { text: `Volver a llamar a ${agent} y pedir que cancele todo`, correct: false, why: "En ese número te atiende quien te estafó. Solo inventará otro pretexto para pedirte más." },
              { text: "Esperar a ver si llega el próximo pago de los beneficios", correct: false, why: "Esperar le da tiempo a quien te estafó para desviar pagos o abrir cuentas." },
            ])
            : steps(r, `${n.name} ya confirmó sus datos. ¿Qué debe hacer ahora?`, [
              { text: "Ir a IdentityTheft.gov y reportar el robo de su número de Seguro Social" },
              { text: "Llamar al banco y cerrar la cuenta", },
              { text: "Reportar el mensaje de voz en ReportFraud.ftc.gov" },
            ]),
          tells: scam
            ? [
              `El número del mensaje se parece al de la oficina real (${real}).`,
              mentioned === asked
                ? "Quienes estafan saben que la gente actualiza sus datos. Que el motivo parezca real no demuestra nada."
                : `${n.name} pidió actualizar ${asked}, pero en el mensaje se menciona ${mentioned}.`,
              "La oficina dice que nadie de allí llamó.",
            ]
            : [
              `${n.name} sí solicitó actualizar ${asked}.`,
              "El número del mensaje coincide exactamente con el de la oficina.",
              "La oficina confirmó la llamada a través de su número de confianza.",
            ],
          tip: "Quienes se hacen pasar por el gobierno suelen hablar con calma y sonar convincentes. Devuelve la llamada solo a un número en el que ya confíes, nunca al que indique el mensaje.",
          source: SOURCES.government,
        };
      },
    },

    {
      id: "grandkid-bail-voicemail",
      tier: 1,
      build(r) {
        const n = NEIGHBORS_ES.ines;
        const kid = r.pick([
          { name: "Mateo", he: "él", him: "él" },
          { name: "Lucía", he: "ella", him: "ella" },
        ]);
        const lawyer = r.pick(["Sr. Grant", "Sr. Fields", "Sra. Lane"]);
        const lawyerHe = lawyer.startsWith("Sra.") ? "abogada" : "abogado";
        const bail = r.money(2000, 4000, 500);
        const paid = r.money(300, 800, 100);
        const [kidNum, momNum, unknown] = phones(r, 3);
        const twist = r.pick(["grandma", "drive", "trip"]);
        const facts = {
          grandma: `${kid.name} siempre le dice «Abu», nunca «Abuela».`,
          drive: `${kid.name} todavía no sabe manejar. Va a todas partes en autobús.`,
          trip: `${kid.name} está en un viaje escolar a Lakeport hasta el domingo.`,
        };
        const lines = [
          `¿${twist === "grandma" ? "Abuela" : "Abu"}? Soy yo, ${kid.name}. Tengo un problema.`,
          twist === "trip"
            ? "Choqué el auto en el centro comercial de aquí, en Maple Hollow, y estoy en la estación de policía."
            : "Choqué el auto de camino a casa y estoy en la estación de policía.",
          `Por favor, no le digas nada a mamá. Mi ${lawyerHe}, ${lawyer}, te va a llamar.`,
          "Dice que lo más rápido es pagar la fianza con tarjetas de regalo. ¡Por favor, apúrate!",
        ];
        const answer = { grandma: 0, drive: 1, trip: 1 }[twist];
        return {
          neighbor: n,
          resident: `La abuela Inés dice: «La persona que dice representar a ${kid.name} me dijo que la fianza es de ${usd(bail)}. Ya compré ${usd(paid)} en tarjetas de regalo y le leí los números. ¿Qué hago ahora?»`,
          channel: "voicemail",
          from: `Número desconocido (${unknown})`,
          body: `«${lines.join(" ")}»`,
          inMessageCall: `La persona que se presenta como ${lawyer} contesta enseguida: «Todavía faltan ${usd(bail - paid)} en tarjetas de regalo. Y recuerde: no se lo diga a nadie».`,
          history: [
            `${kid.name} suele llamar desde el ${kidNum}.`,
            facts[twist],
          ],
          directory: [
            { name: `${kid.name} (${kid.he === "él" ? "nieto" : "nieta"})`, contact: kidNum, result: "No contesta. La llamada pasa al buzón. (Quizás no pueda atender…)" },
            { name: `Mamá de ${kid.name}`, contact: momNum, result: `«Acabo de hablar con ${kid.name}. ¡Está bien! ¡Es una estafa, mamá!».` },
          ],
          puzzle: {
            kind: "story",
            tool: "VERIFICAR LA HISTORIA",
            prompt: `¿Qué frase del mensaje de voz no coincide con lo que sabemos de ${kid.name}?`,
            lines,
            answer,
            reward: `Esa frase no encaja: ${facts[twist]} No es ${kid.name} quien llama.`,
          },
          scam: true,
          loss: r.money(900, 1600),
          nextStep: steps(r, `Inés ya compartió los números de tarjetas de regalo por ${usd(paid)}. ¿Qué es lo mejor que puede hacer ahora?`, [
            { text: "Llamar ahora a la empresa que emitió las tarjetas, explicar que fue una estafa y pedir un reembolso", correct: true, why: "Contacta de inmediato a la empresa emisora. A veces puede bloquear las tarjetas cuyo saldo aún no se ha usado." },
            { text: `Volver a llamar a ${lawyer} y exigir un reembolso`, correct: false, why: `La persona que se presenta como ${lawyer} está detrás de la estafa e inventará otro pretexto para pedir más.` },
            { text: `Comprar los ${usd(bail - paid)} que faltan para que ${kid.name} vuelva a casa`, correct: false, why: `${kid.name} está bien. Cualquier cantidad adicional irá a parar a quien organizó la estafa.` },
          ]),
          tells: [
            "Una emergencia y un «no se lo digas a nadie» son típicos de las estafas que simulan una urgencia familiar.",
            "Piden pagar con tarjetas de regalo. Ningún abogado, tribunal ni estación de policía real te pediría eso.",
            `El relato contradice lo que Inés sabe: ${facts[twist]}`,
            `El número es desconocido, no el que usa ${kid.name}. Las voces se pueden imitar.`,
          ],
          tip: "Si le pagaste a alguien que te estafó con una tarjeta de regalo, contacta de inmediato a la empresa emisora, explica lo ocurrido y pide un reembolso.",
          source: SOURCES.familyEmergency,
        };
      },
    },

    {
      id: "tech-support-popup",
      tier: 1,
      build(r) {
        const n = NEIGHBORS_ES.dev;
        const paid = r.pick([299, 399, 499]);
        const extra = r.pick([49.99, 89.99, 149.99, 199.99]);
        const [popNum, repairNum] = phones(r, 2);
        const brand = r.pick([["SECUREPC SUPPORT", "SPC*PROTECT RENEW"], ["TECHSHIELD HELP", "TSH*LIFETIME PLAN"], ["PC RESCUE DESK", "PCR*CARE MONTHLY"]]);
        const base = r.int(3, 20);
        const rows = r.shuffle([
          { date: `${base} nov.`, desc: "LUMBER & BOLT SUPPLY", amount: cents(r, 120, 480) },
          { date: `${base} nov.`, desc: "MAPLE HOLLOW COFFEE", amount: cents(r, 3, 9) },
          { date: `${base + 1} nov.`, desc: "HOLLOW ELECTRIC CO", amount: cents(r, 90, 210) },
          { date: `${base + 1} nov.`, desc: brand[0], amount: `$${paid}.00` },
          { date: `${base + 2} nov.`, desc: brand[1], amount: `$${extra}`, bad: true },
        ]);
        const answer = rows.findIndex((row) => row.bad);
        return {
          neighbor: n,
          resident: `Dev dice: «Mi computadora mostró un aviso de que tenía un virus. Llamé, dejé que se conectaran para arreglarla y pagué $${paid} con tarjeta. ¿Qué hago ahora?»`,
          channel: "popup",
          from: "Un sitio web abierto en la computadora del negocio",
          body: `Alerta de seguridad: detectamos actividad sospechosa en este dispositivo. Sus archivos podrían estar en riesgo. Llame a soporte técnico al ${popNum} antes de cerrar esta ventana.`,
          inMessageCall: "La persona que dice ser de soporte técnico afirma que volvió el virus y ofrece «protección de por vida».",
          history: [
            "El aviso apareció mientras Dev navegaba por el sitio de un proveedor.",
            `El pago de $${paid} es el único cargo que Dev autorizó.`,
          ],
          directory: [
            { name: "Bluebird Computer Repair (contacto guardado)", contact: repairNum, result: "«Es una alerta falsa. Las alertas de seguridad reales nunca piden que llames a un número»." },
          ],
          puzzle: {
            kind: "audit",
            tool: "REVISAR ESTADO DE CUENTA",
            prompt: "Estos son los movimientos de la tarjeta de Dev desde la llamada. ¿Qué cargo NO autorizó?",
            rows: rows.map(({ date, desc, amount }) => ({ date, desc, amount })),
            answer,
            reward: `${brand[1]} por $${extra}: el mismo supuesto servicio técnico le volvió a cobrar a Dev sin autorización.`,
          },
          scam: true,
          loss: r.money(700, 1400),
          nextStep: steps(r, "Quien estafó a Dev tuvo acceso remoto a la computadora y obtuvo los datos de la tarjeta. ¿Qué es lo mejor que puede hacer ahora?", [
            { text: "Analizar la computadora, eliminar las amenazas que detecte y pedir al emisor de la tarjeta que revierta ambos cargos", correct: true, why: "Después de permitir el acceso remoto, actualiza el programa de seguridad, analiza la computadora y elimina las amenazas. A menudo puedes impugnar los cargos de una tarjeta." },
            { text: `Llamar al ${popNum} para que desinstalen su programa`, correct: false, why: "Eso volvería a poner a Dev en contacto con quienes hicieron la estafa. Probablemente le pedirían más dinero." },
            { text: "Solo reiniciar la computadora: eso elimina el acceso remoto", correct: false, why: "Reiniciar la computadora no elimina los programas instalados por quienes hicieron la estafa." },
          ]),
          tells: [
            "Una página web mostró un aviso alarmante para presionar a Dev a llamar al número que aparecía allí.",
            "Las alertas de seguridad reales no te piden que llames por teléfono.",
            "El segundo cargo, que Dev nunca autorizó, muestra que quienes hicieron la estafa conservaron los datos de su tarjeta.",
          ],
          tip: "Si le diste acceso remoto a alguien que se hizo pasar por soporte técnico, analiza la computadora, elimina las amenazas e impugna de inmediato los cargos con el emisor de la tarjeta.",
          source: SOURCES.techSupport,
        };
      },
    },

    {
      id: "grandkid-code-dm",
      tier: 1,
      build(r) {
        const n = NEIGHBORS_ES.ines;
        const kid = r.pick(["Mateo", "Lucía"]);
        const app = r.pick(["ChatNest", "Pingly", "Hollowgram"]);
        const contest = r.pick(["un concurso de fotografía", "un concurso de talentos", "una feria de ciencias"]);
        const code = String(r.int(100000, 999999));
        const [kidNum] = phones(r, 1);
        const options = r.shuffle([
          { text: `Votar por ${kid} en ${contest}`, right: false },
          { text: `Iniciar sesión en la cuenta de ${app} de Inés`, right: true },
          { text: `Confirmar el nuevo número de teléfono de ${kid}`, right: false },
        ]);
        return {
          neighbor: n,
          resident: `La abuela Inés pregunta: «${kid} necesita un código para ${contest}. Aún no se lo mando. ¿Debería hacerlo?»`,
          channel: "dm",
          from: `Cuenta habitual de ${kid} en ${app}`,
          body: `«Abuela, ¿me ayudas a ganar un premio en ${contest}? Te va a llegar un código de 6 dígitos por mensaje de texto. ¡Mándamelo por aquí para que cuente tu voto!».`,
          history: [
            `El mensaje llegó al chat de ${app} en el que Inés suele hablar con ${kid}.`,
            `Acaba de llegar un mensaje de texto con un código de 6 dígitos: ${code}.`,
          ],
          directory: [
            { name: `${kid} (número guardado)`, contact: kidNum, result: "«¡Yo no mandé eso! Alguien entró en mi cuenta. Por favor, no mandes el código»." },
          ],
          puzzle: {
            kind: "choice",
            tool: "LEER EL MENSAJE DEL CÓDIGO",
            prompt: `El mensaje dice: «Tu código para iniciar sesión en ${app} es ${code}. No lo compartas con nadie». ¿Para qué sirve realmente el código?`,
            options: options.map((o) => o.text),
            answer: options.findIndex((o) => o.right),
            reward: `El código sirve para entrar en la PROPIA cuenta de Inés en ${app}. Quien lo reciba también podrá quedarse con su cuenta.`,
          },
          scam: true,
          loss: r.money(400, 900),
          nextStep: steps(r, "Inés no ha enviado el código. ¿Qué debe hacer?", [
            { text: `No compartir el código y llamar a ${kid} al número guardado para avisarle`, correct: true, why: `Nunca compartas un código de verificación. Si llamas a ${kid} por otro medio, podrás avisarle que alguien tomó el control de su cuenta.` },
            { text: `Responder con una pregunta que solo ${kid} sabría contestar`, correct: false, why: "Quien tenga acceso a la cuenta puede buscar la respuesta en conversaciones anteriores. Responder solo prolonga la conversación." },
            { text: `Enviar el código, porque el mensaje viene de la cuenta real de ${kid}`, correct: false, why: "El código da acceso a la cuenta de Inés. Si lo comparte, les entregaría esa cuenta también." },
          ]),
          tells: [
            "Alguien puede tomar el control de una cuenta conocida y hacerse pasar por su titular.",
            "El mensaje con el código dice que es para iniciar sesión, no para votar.",
            `Por otro número de confianza, ${kid} confirmó que no había enviado el mensaje.`,
          ],
          tip: "No compartas tus códigos de verificación. Si alguien que conoces te pide uno, comunícate con esa persona por otro medio.",
          source: SOURCES.verificationCode,
        };
      },
    },
    // ---------------------------------------------------------------- NIVEL 2
    {
      id: "pinecrest-card-alert",
      tier: 2,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.rosa, NEIGHBORS_ES.dev, NEIGHBORS_ES.okafor]);
        const scam = r.chance(0.5);
        const code = safeShortCode(r);
        const shown = scam ? r.lookalike(code) : code;
        const [cardNum] = phones(r, 1, true);
        const follow = scam ? nearPhone(r, cardNum) : cardNum;
        const amount = cents(r, 80, 900);
        const merchant = r.pick(["en Lakeside Electronics", "en Northgate Fuel", "en una zapatería en línea", "en Riverbend Furniture"]);
        const reached = r.chance(0.6);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Respondí NO y me mandaron un número para hablar con el equipo de fraudes. Todavía no llamé. ¿Debería hacerlo?»`,
          channel: "text",
          from: shown,
          body: `Pinecrest Bank: Bloqueamos temporalmente su tarjeta de débito tras una compra de ${amount} ${merchant}. ¿Hizo usted esta compra? Responda SÍ o NO.`,
          inMessageCall: scam
            ? "Una persona que dice trabajar en el equipo de fraudes responde con calma y pide el código que acaba de enviar «para desbloquear su tarjeta»."
            : undefined,
          history: [
            `${n.name} tiene activados los avisos por mensaje de texto de Pinecrest.`,
            `El mensaje de seguimiento dice: «Gracias. Llame a nuestro equipo de fraudes al ${follow}».`,
          ],
          directory: [
            {
              name: "Pinecrest Bank (número al reverso de la tarjeta)",
              contact: cardNum,
              result: !reached
                ? "Música de espera… La llamada se corta después de 20 minutos. (No se logró contactar al banco.)"
                : scam
                  ? "«Su tarjeta no tiene ningún aviso ni está bloqueada. Ese mensaje no lo enviamos nosotros»."
                  : `«Sí, bloqueamos la tarjeta por un cargo de ${amount} ${merchant}. Nuestro equipo de fraudes puede ayudarle a resolverlo».`,
            },
          ],
          puzzle: {
            kind: "spot",
            tool: "COMPARAR REMITENTES",
            prompt: `Compara el remitente con el código corto de Pinecrest que ${n.name} tiene guardado en su teléfono.`,
            recordLabel: "Código guardado de Pinecrest",
            record: code,
            shownLabel: "Este mensaje",
            shown,
            reward: scam
              ? `El remitente es ${shown}, pero el código corto real de Pinecrest es ${code}.`
              : `Los códigos coinciden: ${code} es el código corto real de Pinecrest.`,
          },
          scam,
          loss: scam ? r.money(800, 1600) : undefined,
          missedCost: scam ? undefined : `La tarjeta de ${n.name} quedó bloqueada durante varios días y no se reportó el cargo fraudulento que sí era real.`,
          nextStep: scam
            ? steps(r, `${n.name} respondió NO, pero aún no ha llamado. ¿Qué debe hacer?`, [
              { text: "Ignorar el número del mensaje, llamar a Pinecrest al número de la tarjeta y reenviar los mensajes al 7726", correct: true, why: "Llama al banco a un número en el que confíes. Reenviar los mensajes al 7726 ayuda a las compañías telefónicas a bloquear al remitente." },
              { text: "Llamar al número del mensaje sin compartir ningún código", correct: false, why: "Esa línea es de quien te quiere estafar y sabe cómo convencerte de compartir «un solo» código." },
              { text: "Responder STOP a los dos mensajes y olvidarse del asunto", correct: false, why: "Responder confirma que el número está activo, y el banco sigue sin saber nada." },
            ])
            : steps(r, `${n.name} respondió NO. ¿Qué debe hacer ahora?`, [
              { text: "Reenviar los dos mensajes al 7726 (SPAM) y borrarlos" },
              { text: "Ignorar el aviso: la tarjeta se desbloqueará sola" },
              { text: "Responder STOP para desactivar los avisos" },
            ]),
          tells: scam
            ? [
              `El remitente es ${shown}, una imitación del código real de Pinecrest (${code}).`,
              `El número del supuesto equipo de fraudes (${follow}) no es el que aparece al reverso de la tarjeta (${cardNum}).`,
              "Un aviso de SÍ o NO parece auténtico. La trampa está en el número al que te piden llamar después.",
            ]
            : [
              "El código del remitente coincide con el código corto guardado de Pinecrest.",
              "El número del equipo de fraudes es el mismo que aparece al reverso de la tarjeta.",
              "Solo pidió responder SÍ o NO. No había ningún enlace ni pidió contraseñas o códigos.",
            ],
          tip: "Los avisos de fraude pueden ser reales. Antes de llamar, verifica que el número coincida con uno en el que ya confíes, como el que aparece en tu tarjeta.",
          source: scam ? SOURCES.spamText : SOURCES.phishing,
        };
      },
    },

    {
      id: "library-volunteer-voicemail",
      tier: 2,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.okafor, NEIGHBORS_ES.ines]);
        const greet = { okafor: "Sr. Okafor", ines: "Inés" }[n.id];
        const scam = r.chance(0.5);
        const [coord, otherCoord] = r.shuffle(["Sra. Park", "Sr. Reyes", "Sra. Adeyemi", "Sr. Lind"]);
        const [program, otherProgram] = r.shuffle(["el club de lectura", "el apoyo con las tareas", "la hora del cuento", "la venta de libros"]);
        const meetDay = r.pick(["martes", "miércoles", "jueves"]);
        const formDay = r.pick(["el lunes", "el viernes pasado", "la semana pasada"]);
        const [libNum, callback] = phones(r, 2, true);
        const wrong = scam ? r.pick(["coord", "program"]) : null;
        const lines = [
          `Hola, ${greet}. Le habla ${wrong === "coord" ? otherCoord : coord} de Maple Hollow Library.`,
          `Gracias por ofrecerse para ayudar con ${wrong === "program" ? otherProgram : program}.`,
          `¿Puede venir el ${meetDay} a las 10? Traiga una identificación con foto.`,
          `Para verificar sus antecedentes, llámeme al ${callback} y dígame su número de Seguro Social.`,
        ];
        const reached = r.chance(0.6);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Devolví la llamada, confirmé que puedo ir el ${meetDay} y di mi número de Seguro Social para la verificación de antecedentes. ¿Fue un error?»`,
          channel: "voicemail",
          from: `Maple Hollow Library (${libNum})`,
          body: `«${lines.join(" ")}»`,
          history: [
            `${n.name} se ofreció para ayudar con ${program} ${formDay}.`,
            `${coord} coordina el programa de voluntariado de la biblioteca.`,
          ],
          directory: [
            {
              name: "Maple Hollow Library (línea principal)",
              contact: libNum,
              result: !reached
                ? "Mensaje grabado: «Hoy la biblioteca abre al mediodía». (Por ahora no hay nadie a quien consultar.)"
                : scam
                  ? `«Todavía no hemos llamado a nadie del programa de voluntariado. ${coord} verifica los antecedentes en persona, en el mostrador».`
                  : `«Sí, la llamada fue de ${coord}. ¡Nos vemos el ${meetDay}!».`,
            },
          ],
          puzzle: {
            kind: "story",
            tool: "VERIFICAR LA HISTORIA",
            prompt: "¿Coinciden todas las frases del mensaje de voz con lo que figura en la pestaña Historial?",
            lines,
            answer: scam ? (wrong === "coord" ? 0 : 1) : -1,
            reward: scam
              ? wrong === "coord"
                ? `Quien llama se presenta como ${otherCoord}, pero ${coord} es quien coordina el voluntariado.`
                : `En la llamada se menciona ${otherProgram}, pero ${n.name} se ofreció para ayudar con ${program}.`
              : `Todo coincide: ${coord}, ${program} y la cita del ${meetDay}. La historia encaja.`,
          },
          scam,
          loss: scam ? r.money(900, 1600) : undefined,
          missedCost: scam ? undefined : `${n.name} faltó a la orientación y se quedó sin poder ayudar con ${program}.`,
          nextStep: scam
            ? steps(r, `${n.name} le dio su número de Seguro Social a una persona desconocida. ¿Qué debe hacer ahora?`, [
              { text: "Ir a IdentityTheft.gov y seguir el plan para casos de robo del número de Seguro Social", correct: true, why: "IdentityTheft.gov ofrece un plan de recuperación paso a paso. Puedes, por ejemplo, activar una alerta de fraude o congelar tu crédito." },
              { text: "Devolver la llamada y pedir que borren el número", correct: false, why: "Esa línea es de quien te estafó. No va a borrar nada." },
              { text: "Esperar a ver si sucede algo extraño", correct: false, why: "Quienes roban datos pueden abrir cuentas rápidamente. Cuanto antes actúes, más fácil será resolverlo." },
            ])
            : steps(r, `${n.name} ya confirmó que irá. ¿Qué debe hacer ahora?`, [
              { text: `Devolver la llamada y cancelar la cita del ${meetDay}` },
              { text: "Reportar la llamada en ReportFraud.ftc.gov" },
              { text: "Congelar su crédito y presentar un reporte en IdentityTheft.gov" },
            ]),
          tells: scam
            ? [
              wrong === "coord"
                ? `El nombre no coincide: ${coord} coordina el voluntariado, no ${otherCoord}.`
                : `La actividad no coincide: ${n.name} se ofreció para ayudar con ${program}, no con ${otherProgram}.`,
              "El identificador de llamadas mostraba a la biblioteca, pero ese dato se puede falsificar.",
              "Pidieron el número de Seguro Social por teléfono. La biblioteca real verifica los antecedentes en persona.",
            ]
            : [
              `Los detalles coincidían: ${coord}, ${program} y una llamada que ya se esperaba.`,
              `${n.name} se había ofrecido para ayudar, así que la llamada tenía sentido.`,
              "Los programas de voluntariado reales suelen requerir una verificación de antecedentes.",
            ],
          tip: "Quienes estafan imitan situaciones reales. Compara los detalles, como los nombres, las fechas y la actividad para la que te inscribiste, con lo que ya sabes.",
          source: SOURCES.impostor,
        };
      },
    },

    {
      id: "college-portal-email",
      tier: 2,
      build(r) {
        const n = NEIGHBORS_ES.priya;
        const scam = r.chance(0.55);
        const realHost = "portal.maplehollowcollege.example";
        const fakeHost = r.pick([
          `portal.${r.lookalike("maplehollowcollege")}.example`,
          "maplehollowcollege.example.portal-upload.example",
          "portal-maplehollowcollege.example",
        ]);
        const host = scam ? fakeHost : realHost;
        const [itNum, fakeNum] = phones(r, 2);
        const page = (h, help) => ({
          url: `https://${h}/upload`,
          title: "Maple Hollow College · Portal estudiantil",
          lines: ["Inicia sesión con tu correo y contraseña de la universidad.", "Luego sube tu archivo a la sección de entregas del curso.", `Soporte técnico: ${help}`],
        });
        const linkFirst = r.chance(0.5);
        const linked = page(host, scam ? fakeNum : itNum);
        const bookmark = page(realHost, itNum);
        const sites = linkFirst ? [linked, bookmark] : [bookmark, linked];
        const reached = r.chance(0.6);
        return {
          neighbor: n,
          resident: "Priya dice: «Ya inicié sesión en la página del correo y entregué mi ensayo ahí. ¿Era un correo auténtico?»",
          channel: "email",
          from: "helpdesk@maplehollowcollege.example",
          body: `El portal estudiantil dejará de funcionar por mantenimiento hoy a las 8 p. m. Completa cualquier entrega pendiente antes de esa hora: https://${host}/upload`,
          history: [
            "Priya debe entregar un ensayo hoy a más tardar a las 11:59 p. m.",
            `El portal que tiene guardado en favoritos es https://${realHost}.`,
          ],
          directory: [
            {
              name: "Soporte técnico de la universidad (contacto guardado)",
              contact: itNum,
              result: !reached
                ? "Buzón de voz: «Estamos atendiendo a otros estudiantes. Por favor, deje un mensaje». (No contestan.)"
                : scam
                  ? "«Esta noche no hay mantenimiento. Nunca enviamos enlaces de entrega por correo y tampoco aparece el ensayo de Priya»."
                  : "«Sí, el mantenimiento empieza a las 8. El ensayo de Priya se recibió sin problemas».",
            },
          ],
          puzzle: {
            kind: "site",
            tool: "COMPARAR SITIOS",
            prompt: `El sitio ${linkFirst ? "A" : "B"} es la página que usó Priya. El sitio ${linkFirst ? "B" : "A"} es el que tiene en favoritos. ¿Alguno es falso?`,
            sites,
            answer: scam ? (linkFirst ? 0 : 1) : -1,
            reward: scam
              ? `La página que usó está en ${owner(linked.url)} y tiene un número de soporte incorrecto. Es una copia.`
              : "La dirección y el número de soporte coinciden. Las dos páginas son del portal real.",
          },
          scam,
          loss: scam ? r.money(600, 1200) : undefined,
          missedCost: scam ? undefined : "Cuando el portal dejó de estar disponible, Priya perdió la oportunidad de subir el ensayo a tiempo y le descontaron puntos por entregarlo tarde.",
          nextStep: scam
            ? steps(r, "Priya ingresó la contraseña de su cuenta universitaria en esa página. ¿Qué debe hacer primero?", [
              { text: "Cambiar la contraseña en el portal real, entregar el ensayo allí y avisar a soporte técnico", correct: true, why: "Cambia de inmediato cualquier contraseña que hayas ingresado en una página falsa. Luego entrega el trabajo en el sitio real." },
              { text: "Responder al correo para preguntar si recibieron el ensayo", correct: false, why: "La respuesta llegará a quien envió el correo falso, que dirá que sí." },
              { text: "Esperar hasta después de las 8 p. m. para ver si el portal realmente deja de funcionar", correct: false, why: "Esperar le da a quien envió el correo horas de acceso a la cuenta universitaria de Priya." },
            ])
            : steps(r, "Priya ya entregó el ensayo por medio del enlace. ¿Qué debe hacer ahora?", [
              { text: "Hacer un análisis antivirus y cambiar la contraseña del portal" },
              { text: "Reportar el correo a la universidad como un intento de suplantación" },
              { text: "Volver a subir el ensayo después de las 8 p. m., por si acaso" },
            ]),
          tells: scam
            ? [
              `El enlace abre ${owner(linked.url)}, no maplehollowcollege.example.`,
              "La copia incluso muestra un número de soporte técnico diferente.",
              "El correo parecía tranquilo y normal. Justo por eso es convincente.",
            ]
            : [
              "El enlace abre el mismo portal que Priya tiene en favoritos.",
              "El número de soporte coincide con el contacto guardado.",
              "El correo no pedía nada nuevo. Solo avisaba del horario de mantenimiento.",
            ],
          tip: "Un sitio falso puede copiar el texto palabra por palabra. Antes de iniciar sesión, compara la dirección con la que tienes guardada en favoritos.",
          source: SOURCES.phishing,
        };
      },
    },

    {
      id: "job-fake-check",
      tier: 2,
      build(r) {
        const n = NEIGHBORS_ES.priya;
        const company = r.pick([["MapleTech", "mapletech"], ["Birchline Media", "birchline"], ["Northfield Data", "northfielddata"]]);
        const realAddr = `jobs@${company[1]}.example`;
        const fakeAddr = `jobs@${r.lookalike(company[1])}.example`;
        const vendor = r.money(900, 1800, 50);
        const check = vendor + r.money(400, 1200, 100);
        const [careerNum] = phones(r, 1);
        const reached = r.chance(0.7);
        return {
          neighbor: n,
          resident: `Priya dice: «¡Conseguí el trabajo! Deposité el cheque que me enviaron por ${usd(check)} y el monto ya aparece en mi cuenta. Quieren que hoy le pague ${usd(vendor)} al proveedor del equipo».`,
          channel: "email",
          from: fakeAddr,
          body: `¡Te damos la bienvenida a ${company[0]}! Adjuntamos el cheque para tu equipo. Deposítalo y paga hoy la computadora portátil a nuestro proveedor autorizado para que la envíe antes de que empieces. El resto es para cubrir tu primera semana.`,
          history: [
            `Priya solicitó empleo en ${company[0]} por medio de un sitio de ofertas de trabajo.`,
            "Su única «entrevista» fue por mensajes de texto y duró 10 minutos.",
          ],
          directory: [
            {
              name: "Centro de orientación laboral de la universidad (contacto guardado)",
              contact: careerNum,
              result: reached
                ? `«El verdadero equipo de contratación de ${company[0]} usa ${realAddr}. Pedirte que deposites un cheque y uses ese dinero para pagarle a alguien es típico de las estafas con cheques falsos».`
                : "«Hoy todos están en la feria de empleo. Llame mañana». (Aún no se pudo consultar.)",
            },
          ],
          puzzle: {
            kind: "spot",
            tool: "COMPARAR REMITENTES",
            prompt: `En la página oficial de empleos de ${company[0]} figura ${realAddr}. Compara esa dirección con la del remitente.`,
            recordLabel: "Página de empleos",
            record: realAddr,
            shownLabel: "Correo con la oferta",
            shown: fakeAddr,
            reward: `La oferta llegó de ${fakeAddr}, una imitación de la dirección real de ${company[0]}.`,
          },
          scam: true,
          loss: vendor,
          nextStep: steps(r, "El monto del cheque ya aparece en su cuenta. ¿Qué debe hacer Priya?", [
            { text: "No pagar nada y pedirle al banco que verifique si el cheque es auténtico", correct: true, why: "Los bancos liberan los fondos pronto, pero pueden rechazar un cheque falso semanas después. Si eso pasa, tendrás que devolver el dinero." },
            { text: "Pagar ahora al proveedor, porque los fondos ya están disponibles", correct: false, why: "Que el dinero esté «disponible» no significa que el cheque sea válido. Si el banco lo rechaza, Priya le deberá el importe completo." },
            { text: "Pagar la mitad ahora y el resto cuando reciba su primer sueldo", correct: false, why: "Todo el dinero que se envíe al supuesto proveedor terminará en manos de quien organizó la estafa, y el cheque se rechazará de todos modos." },
          ]),
          tells: [
            "Recibió una oferta de trabajo después de una conversación breve por mensajes de texto.",
            "La dirección del remitente es una imitación de la dirección real de la empresa.",
            "Pedir que deposites un cheque y luego le pagues a otra persona con esos fondos es típico de una estafa con cheques falsos.",
          ],
          tip: "Nunca le pagues a nadie con los fondos de un cheque que te mandó alguien que no conoces. Que los fondos estén «disponibles» no significa que el cheque sea válido.",
          source: SOURCES.fakeChecks,
        };
      },
    },

    {
      id: "crypto-release-fee",
      tier: 2,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.ines, NEIGHBORS_ES.okafor]);
        const platform = r.pick(["CoinPort", "VaultRise", "BlockHarbor"]);
        const invested = r.money(500, 1200, 100);
        const balance = invested * r.int(5, 9);
        const fee = r.money(900, 1800, 100);
        const weeks = r.int(3, 8);
        const [helpNum] = phones(r, 1);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Alguien que conocí por internet me ayudó a invertir ${usd(invested)} en criptomonedas en ${platform}. Ahora me piden que pague una comisión para retirar mis ganancias. ¿La pago?»`,
          channel: "dm",
          from: "Una nueva amistad por internet",
          body: `«¡Buenas noticias! Tu saldo subió a ${usd(balance)}. ${platform} solo necesita que envíes una comisión de ${usd(fee)} en criptomonedas a la misma dirección para liberar los fondos. ¡Después las ganancias son tuyas!».`,
          history: [
            `${n.name} conoció a esta persona por internet hace ${weeks} semanas. Nunca se han visto en persona.`,
            "Ayer, un supuesto servicio de recuperación de criptomonedas ofreció por mensaje recuperar el dinero a cambio de un pago.",
          ],
          directory: [
            { name: "Oficina de atención al consumidor de Maple Hollow (contacto guardado)", contact: helpNum, result: "«Cobrar para liberar las ganancias es típico de las estafas de inversión. No envíe más dinero»." },
          ],
          scam: true,
          loss: fee,
          nextStep: steps(r, `${n.name} ya envió ${usd(invested)} en criptomonedas. ¿Qué es lo mejor que puede hacer ahora?`, [
            { text: "No enviar nada más y reportar la estafa a la empresa que usó para enviar las criptomonedas", correct: true, why: "Es difícil revertir una transferencia de criptomonedas, pero reporta la estafa a la empresa que usaste y pregunta si puede detenerla." },
            { text: `Pagar la comisión de ${usd(fee)} para recibir las ganancias`, correct: false, why: "Las supuestas «ganancias» son cifras falsas en una pantalla. Si pagas una comisión, te pedirán otra." },
            { text: "Contratar al servicio de recuperación que envió el mensaje", correct: false, why: "Muchas veces, el servicio que te contacta y te pide un pago para recuperar tu dinero es de las mismas personas que te estafaron." },
          ]),
          tells: [
            "Una amistad por internet lleva la conversación al tema de las inversiones.",
            "Muestran grandes ganancias que no se pueden retirar sin pagar una comisión.",
            "Un supuesto servicio de recuperación aparece sin que lo hayas buscado, justo después de una pérdida.",
          ],
          tip: "Si le enviaste criptomonedas a quien te estafó, comunícate de inmediato con la empresa que usaste y repórtalo. Ignora a cualquiera que ofrezca recuperarlas a cambio de un pago.",
          source: SOURCES.romance,
        };
      },
    },

    {
      id: "safe-account-call",
      tier: 2,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.rosa, NEIGHBORS_ES.dev, NEIGHBORS_ES.okafor]);
        const [cardNum] = phones(r, 1, true);
        const moved = r.money(500, 1500, 100);
        const agent = r.pick(["Daniel", "Karen", "Sr. Price", "Sra. Holt"]);
        const reached = r.chance(0.6);
        return {
          neighbor: n,
          resident: `${n.name} dice: «¡El identificador de llamadas dice que es mi banco! Ya transferí ${usd(moved)} a su cuenta segura. Siguen en la otra línea pidiéndome el resto».`,
          channel: "call",
          from: `Pinecrest Bank (${cardNum})`,
          body: `«Le habla ${agent} del departamento de fraudes de Pinecrest. Alguien está intentando vaciar su cuenta. Transfiera el saldo a la cuenta protegida que le enviaré por mensaje de texto. Por favor, no hable de esto en la sucursal mientras investigamos».`,
          inMessageCall: `La persona que se presenta como ${agent} envía un nuevo número de cuenta y dice que hay que transferir el resto «en los próximos diez minutos».`,
          history: [
            `Esta mañana, la aplicación bancaria de ${n.name} no mostraba cargos extraños.`,
          ],
          directory: [
            {
              name: "Pinecrest Bank (número al reverso de la tarjeta)",
              contact: cardNum,
              result: reached
                ? "«Nunca le pediríamos a nadie que transfiera dinero para protegerlo. Cuelgue esa llamada»."
                : "Tono de ocupado. (La llamada en espera del supuesto banco mantiene la línea ocupada.)",
            },
          ],
          puzzle: {
            kind: "spot",
            tool: "COMPARAR NÚMEROS",
            prompt: `Compara el número que muestra el identificador de llamadas con el que aparece al reverso de la tarjeta de ${n.name}.`,
            recordLabel: "Reverso de la tarjeta",
            record: cardNum,
            shownLabel: "Identificador de llamadas",
            shown: cardNum,
            reward: "Los números coinciden exactamente, pero el identificador de llamadas se puede falsificar. Que coincidan no demuestra nada. Fíjate en lo que pide la persona que llama.",
          },
          scam: true,
          loss: r.money(1000, 2000, 100),
          nextStep: steps(r, `El supuesto banco sigue en la línea. ¿Qué debe hacer ${n.name}?`, [
            { text: "Colgar, llamar a Pinecrest al número de la tarjeta y reportar la transferencia", correct: true, why: "Si tú marcas el número oficial, sabes con quién hablas. Reporta la transferencia enseguida: quizás el banco pueda detenerla." },
            { text: "Seguir en la llamada y pedirle a la persona su número de empleado", correct: false, why: "Quien quiere estafarte no dudará en inventar un nombre, un número de empleado o una credencial." },
            { text: "Transferir el resto para proteger todo el dinero en un solo lugar", correct: false, why: "Cada dólar que envíes a la supuesta cuenta segura acabará en manos de quien organizó la estafa." },
          ]),
          tells: [
            "El identificador de llamadas se puede falsificar, incluso si muestra el número real de tu banco.",
            "Un banco real nunca te pide transferir dinero a una cuenta «segura» o «protegida».",
            "Pedirte que no hables de esto en la sucursal es una forma de impedir que verifiques la historia.",
          ],
          tip: "Si alguien te llama y te pide que transfieras dinero para protegerlo, cuelga. Llama a tu banco al número que aparece en tu tarjeta.",
          source: SOURCES.impostor,
        };
      },
    },
  ], 'es');
})();
