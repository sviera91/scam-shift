// Casos en español de los niveles 1 y 2.

addTemplates([
  {
    id: "toll-notice-text",
    tier: 2,
    build(r) {
      const n = r.pick([NEIGHBORS_ES.dev, NEIGHBORS_ES.rosa, NEIGHBORS_ES.okafor, NEIGHBORS_ES.priya]);
      const scam = r.chance(0.55);
      const agency = r.pick([
        { name: "Lakeshore Express Pass", slug: "lakeshorepass" },
        { name: "Maple Valley Tollway", slug: "maplevalleytoll" },
        { name: "Ridgeline Bridge Authority", slug: "ridgelinebridge" },
      ]);
      const realDomain = `${agency.slug}.example`;
      const amount = `$${r.int(3, 14)}.${r.pick(["25", "50", "75"])}`;
      const fee = usd(r.pick([10, 15, 25]));
      const day = r.int(18, 27);
      const code = r.shortCode();
      const ref = r.int(10000, 99999);
      let url, owner, from;
      if (scam) {
        if (r.chance()) {
          owner = `${r.pick(["toll-balance", "pay-notice", "ezpay-center"])}.example`;
          url = `https://${realDomain}.${owner}/n/${ref}`;
        } else {
          owner = `${r.lookalike(agency.slug)}.example`;
          url = `https://${owner}/pay/${ref}`;
        }
        from = r.chance() ? `+1 (${r.int(201, 989)}) ${r.phone()}` : r.lookalike(code);
      } else {
        owner = realDomain;
        url = `https://${realDomain}/account/notices/${ref}`;
        from = code;
      }
      return {
        neighbor: n,
        resident: `${n.name} dice: «Pagué por el enlace para evitar el recargo. ¿Habrá estado bien?»`,
        channel: "text",
        from,
        body: `${agency.name}: No pudimos cobrar en tu cuenta el peaje de ${amount} del ${day} de octubre. Paga a más tardar el viernes para evitar un recargo de ${fee}: ${url}`,
        history: [
          `${n.name} tiene una cuenta con ${agency.name} y pasó por esa vía el ${day} de octubre.`,
          scam
            ? `En primavera actualizó la tarjeta de la cuenta de peajes. Desde entonces, los pagos automáticos han funcionado sin problemas.`
            : `El banco le envió una tarjeta nueva el mes pasado. Todavía no ha actualizado los datos en todos los servicios.`,
          `Los avisos oficiales de ${agency.name} llegan desde el número corto ${code}.`,
        ],
        directory: [
          {
            name: `Atención al cliente de ${agency.name}`,
            contact: r.phone(),
            result: "Mensaje grabado: «El tiempo de espera supera los 45 minutos. También puedes consultar tu saldo iniciando sesión en nuestro sitio web».",
          },
        ],
        puzzle: {
          kind: "link",
          tool: "ANALIZA EL ENLACE",
          prompt: "Selecciona la parte de la dirección que indica a quién pertenece realmente esta página de pago.",
          url,
          reward: scam
            ? `La página pertenece a ${owner}, no a ${realDomain}. No es de ${agency.name}.`
            : `La página está en ${realDomain}, el sitio oficial de ${agency.name}. El resto de la dirección solo indica qué página del sitio se abre.`,
        },
        scam,
        loss: r.money(400, 900, 50),
        missedCost: `${n.name} ignoró el aviso. El peaje de ${amount} generó un recargo de ${fee} y llegó un segundo aviso.`,
        nextStep: scam
          ? {
            prompt: `${n.name} ya ingresó los datos de su tarjeta en esa página. ¿Qué debe hacer primero?`,
            options: [
              { text: "Llamar al emisor al número que figura al reverso de la tarjeta, reportar el incidente y pedir una tarjeta nueva", correct: true, why: "Quien organizó la estafa ya tiene el número de la tarjeta. El emisor puede bloquearla e iniciar un reclamo por cualquier cargo." },
              { text: "Volver al enlace y cancelar el pago", why: "Ese sitio es parte de la estafa. Volver solo les da otra oportunidad de obtener información." },
              { text: "Responder STOP para que dejen de enviar mensajes", why: "Responder les confirma que el número está activo y no protege la tarjeta comprometida." },
            ],
          }
          : {
            prompt: `${n.name} ya pagó por el enlace. ¿Qué debe hacer ahora?`,
            options: [
              { text: "Llamar al emisor de la tarjeta y cancelarla" },
              { text: "Reenviar el mensaje al 7726 (SPAM) y borrarlo" },
              { text: "Disputar el pago del peaje con el banco" },
            ],
          },
        tells: scam
          ? [
            `El enlace abre ${owner}, no ${realDomain}.`,
            `El aviso llegó desde ${from}, no desde el número corto ${code} de ${agency.name}.`,
            "La tarjeta de los pagos automáticos estaba al día, así que no había motivo para que fallara el cobro del peaje.",
            "Un monto pequeño y un plazo para evitar el recargo buscan que pagues antes de verificar.",
          ]
          : [
            `El enlace sí abre ${realDomain}, el sitio oficial de la agencia.`,
            `El aviso llegó desde ${code}, el número corto oficial de ${agency.name}.`,
            "La tarjeta registrada se había reemplazado hacía poco, lo que explica por qué falló el cobro.",
          ],
        tip: "No pagues un peaje desde un enlace que te llegue por mensaje de texto. Entra por tu cuenta al sitio o a la aplicación de la agencia de peajes, o llama a un número que ya conozcas, y consulta tu saldo.",
        source: SOURCES.medToll,
      };
    },
  },

  {
    id: "marketplace-overpay",
    tier: 2,
    build(r) {
      const n = NEIGHBORS_ES.rosa;
      const price = r.money(250, 600, 25);
      const extra = r.money(300, 900, 50);
      const method = r.pick(["cheque de caja", "cheque empresarial"]);
      const buyer = r.pick(["Kyle M.", "Dana R.", "Marcus T.", "Jen P."]);
      const contradiction = r.pick([
        { fact: "La persona interesada dijo que vivía al otro lado de la ciudad y que iría a buscar el horno en persona.", line: "Estoy de viaje por trabajo, así que irá alguien de la empresa de mudanzas a buscarlo." },
        { fact: "La persona interesada aceptó pagar en efectivo al recoger el horno.", line: "Ya envié el cheque por correo, como acordamos." },
        { fact: `La persona interesada ofreció desde el principio los ${usd(price)} del anuncio, sin regatear.`, line: `¡Gracias de nuevo por bajarme el precio a ${usd(price - 50)}!` },
      ]);
      const lines = [
        "¡Hola! ¿Todavía tienes el horno? Es justo lo que necesito para mi negocio de comida para eventos.",
        "Genial, me lo quedo. ¿Podrías guardármelo?",
        "¡Avísame cuando hayas depositado el cheque!",
      ];
      const answer = r.int(1, 3);
      lines.splice(answer, 0, contradiction.line);
      return {
        neighbor: n,
        resident: `Rosa dice: «Deposité el ${method} que me dieron por mi horno viejo y la aplicación del banco dice que el dinero está disponible. Quieren que les devuelva los ${usd(extra)} de más. Justo iba a enviarlos».`,
        channel: "dm",
        from: `${buyer} (compra en Marketplace)`,
        body: `¡Lo siento mucho! Mi asistente hizo el ${method} por ${usd(price + extra)} en lugar de ${usd(price)}. ¿Podrías devolverme hoy los ${usd(extra)} de más por una aplicación de pagos? Esta semana coordino la recogida.`,
        history: [
          `Rosa anunció su antiguo horno de panadería por ${usd(price)} en una plataforma local de compraventa.`,
          contradiction.fact,
        ],
        directory: [
          {
            name: "Banco de Rosa (número en su tarjeta)",
            contact: r.phone(),
            result: "«El depósito figura como disponible, pero eso solo quiere decir que te adelantamos los fondos. Si el cheque resulta falso, podrían rechazarlo dentro de varias semanas y tendrías que devolver el dinero».",
          },
        ],
        puzzle: {
          kind: "story",
          tool: "COMPRUEBA LA HISTORIA",
          prompt: "Esta es la conversación con Rosa. Encuentra el mensaje que contradice lo que dice la pestaña Historial.",
          lines,
          answer,
          reward: `La versión cambió: «${contradiction.line}» no coincide con lo que le dijeron antes a Rosa. Una historia que cambia y un pago de más son señales de una estafa con un cheque falso.`,
        },
        scam: true,
        loss: Math.min(2000, price + extra),
        nextStep: {
          prompt: "Rosa todavía no ha enviado el dinero. ¿Qué debe hacer?",
          options: [
            { text: "No enviar nada, avisar al banco que el cheque podría ser falso y reportar a la persona en la plataforma", correct: true, why: "Que el dinero esté «disponible» no prueba que el cheque sea válido. Si lo rechazan, cualquier dinero que Rosa haya enviado saldrá de su bolsillo." },
            { text: `Devolver los ${usd(extra)}, ya que el banco indica que los fondos están disponibles`, why: "Los bancos liberan los fondos rápido, pero un cheque falso puede rechazarse semanas después. Rosa tendría que devolverle el dinero al banco, y la otra persona se quedaría con lo que Rosa le envió." },
            { text: "Pedir que envíen otro cheque por el monto correcto", why: "La persona que quiere comprar el horno está detrás de la estafa. Un segundo cheque sería igual de falso." },
          ],
        },
        tells: [
          "La persona pagó de más «por error» y pide que le devuelvan la diferencia por una aplicación de pagos.",
          `La versión cambió: «${contradiction.line}»`,
          "Que el dinero figure como «disponible» en la aplicación del banco no significa que el cheque sea válido. Un cheque falso puede rechazarse semanas después.",
        ],
        tip: "Si alguien te paga más de lo que pides y quiere que le devuelvas la diferencia, es una estafa. No envíes nada.",
        source: SOURCES.medOverpay,
      };
    },
  },

  {
    id: "rental-deposit-first",
    tier: 2,
    build(r) {
      const n = NEIGHBORS_ES.priya;
      const scam = r.chance(0.55);
      const address = `${r.int(12, 98)} ${r.pick(["Birch Ln", "Willow Ct", "Alder St", "Cedar Row"])}`;
      const rent = r.money(650, 900, 25);
      const realRent = scam ? rent + r.money(350, 600, 25) : rent;
      const manager = r.pick([
        { name: "Maple Realty", domain: "maplerealty.example" },
        { name: "Hollow Homes Co.", domain: "hollowhomes.example" },
        { name: "Stonebridge Rentals", domain: "stonebridgerentals.example" },
      ]);
      const agent = r.pick(["Jess", "Tom", "Aisha", "Luis"]);
      const poster = r.pick(["Mark", "Ellen", "Greg", "Nina"]);
      const feature = r.pick(["puerta de entrada azul", "ventanal saliente", "bañera con patas", "chimenea de ladrillo"]);
      const time = r.pick(["a las 10", "a las 11", "a la 1"]);
      const appFee = r.pick([25, 35, 40]);
      const listingId = r.int(10000, 99999);
      const board = {
        url: `https://rentboard.example/listing/${listingId}`,
        title: `${address} · ${usd(rent)} al mes`,
        lines: scam
          ? [`Contacto: ${poster} (titular de la propiedad)`, "Reserva con depósito; visita después", `Fotos: ${feature}`]
          : [`Contacto: ${agent}, ${manager.name}`, `Visitas el sábado ${time}`, `Fotos: ${feature}`],
      };
      const real = {
        url: `https://${manager.domain}/rentals`,
        title: `${address} · ${usd(realRent)} al mes`,
        lines: [`Administrado por ${manager.name} (agente: ${agent})`, "Primero visita en persona, luego solicitud en línea", `Fotos: ${feature}`],
      };
      const boardFirst = r.chance();
      return {
        neighbor: n,
        resident: `Priya dice: «¡Este lugar cuesta mucho menos de lo que pensaba gastar! Ya les di mi nombre completo, teléfono y dirección actual para que me lo guardaran. Todavía no pagué nada. ¿El anuncio es real?»`,
        channel: "dm",
        from: scam ? `${poster} (publicó el anuncio)` : `${agent} · ${manager.name} (publicó el anuncio)`,
        body: scam
          ? `¡Sí, ${address} todavía está disponible! Hay mucha gente interesada, así que se lo reservo a quien envíe primero el depósito de ${usd(rent)}. En cuanto lo reciba, coordinamos la visita.`
          : `¡Sí, ${address} todavía está disponible! Hay mucha gente interesada, así que las visitas son el sábado ${time}. Si te gusta, presenta tu solicitud en nuestro sitio. El trámite cuesta $${appFee}.`,
        history: [
          `Priya encontró el anuncio por ${usd(rent)} al mes, muy por debajo de lo que cuestan otros lugares parecidos en la zona.`,
          scam
            ? `En un mensaje anterior, ${poster} dijo que se fue a trabajar al extranjero y que dejó las llaves con una amistad.`
            : `El anuncio dice que ${manager.name} administra el departamento y tiene una oficina en Main St.`,
        ],
        directory: [
          {
            name: `Oficina de ${manager.name}`,
            contact: r.phone(),
            result: "Buzón de voz: «Te comunicaste con la oficina de alquileres. Salimos a mostrar departamentos. Deja un mensaje y te devolveremos la llamada en un máximo de dos días».",
          },
        ],
        puzzle: {
          kind: "site",
          tool: "COMPARA LOS SITIOS",
          prompt: `Compara el anuncio que encontró Priya con el del sitio de ${manager.name}. ¿Alguno es falso?`,
          sites: boardFirst ? [board, real] : [real, board],
          answer: scam ? (boardFirst ? 0 : 1) : -1,
          reward: scam
            ? `El anuncio auténtico es el de ${manager.name}, que ofrece visitas en persona y cobra ${usd(realRent)} al mes. El anuncio más barato usa las mismas fotos, pero tiene otro contacto.`
            : `Los dos anuncios coinciden: alquiler de ${usd(rent)}, el mismo contacto de ${manager.name} y una visita en persona antes de pagar.`,
        },
        scam,
        loss: r.money(600, 1200, 50),
        missedCost: `Priya no fue a la visita y el departamento se lo alquilaron a otra persona. Su nuevo lugar cuesta ${usd(r.money(150, 300, 25))} más al mes.`,
        nextStep: scam
          ? {
            prompt: "Priya no ha pagado. ¿Qué debe hacer?",
            options: [
              { text: "No enviar el depósito, reportar el anuncio falso al sitio de alquileres y a ReportFraud.ftc.gov, y estar atenta a posibles usos indebidos de sus datos", correct: true, why: "Quien alquila un lugar de verdad te deja verlo antes de pagar. Reportar el anuncio ayuda a que lo retiren." },
              { text: "Enviar la mitad del depósito para demostrar que le interesa", why: "Cualquier monto que envíe irá directo a quien está detrás de la estafa. No hay ningún departamento que le puedan alquilar." },
              { text: "Pedir una visita por video y luego pagar", why: "Quien comete la estafa puede enviar fotos o videos de la propiedad real. El anuncio es una copia: trata solo con la inmobiliaria auténtica." },
            ],
          }
          : {
            prompt: "Priya está esperando una respuesta. ¿Qué debe hacer?",
            options: [
              { text: "Reportar el anuncio como estafa al sitio de alquileres" },
              { text: "Dejar de responder y buscar otro lugar" },
              { text: "Pedir que le envíen las llaves por correo para no tener que ir a la visita" },
            ],
          },
        tells: scam
          ? [
            "Le pidieron a Priya un depósito antes de poder ver el lugar.",
            "Quien dice ser titular de la propiedad está en el extranjero, una historia típica en las estafas de alquiler.",
            `${manager.name} anuncia el mismo lugar con las mismas fotos y cobra ${usd(realRent)}. La copia más barata es la falsa.`,
          ]
          : [
            "La persona de contacto ofreció una visita presencial antes de pedir dinero.",
            `El anuncio coincide con el sitio de ${manager.name}: mismo precio y mismo contacto.`,
            "Cobrar una tarifa baja por tramitar la solicitud en el sitio de la inmobiliaria es normal en un alquiler legítimo.",
          ],
        tip: "Nunca pagues un depósito ni el alquiler de un lugar que no has visto. Busca la dirección para comprobar si el mismo anuncio aparece en otro sitio con un contacto distinto.",
        source: SOURCES.rental,
      };
    },
  },

  {
    id: "mystery-shopper-check",
    tier: 1,
    build(r) {
      const n = r.pick([NEIGHBORS_ES.priya, NEIGHBORS_ES.dev, NEIGHBORS_ES.okafor]);
      const checkAmt = r.money(1800, 2900, 50);
      const cards = r.pick([2, 3, 4]);
      const cardVal = r.pick([300, 400, 500]);
      const pay = r.pick([250, 300, 350]);
      const store = r.pick(["Maple Mart", "Corner Pharmacy", "Hollow Market"]);
      const company = r.pick(["ShopEval Partners", "Secret Guest Services", "TrueVisit Insights"]);
      const payer = r.pick(["un consultorio dental", "una empresa de techado", "una iglesia"]);
      return {
        neighbor: n,
        resident: `${n.name} dice: «Deposité el cheque de ${usd(checkAmt)} y compré ${cards} tarjetas de regalo, como decía la hoja. Todavía no envié los códigos. ¿No es el trabajo más fácil del mundo?»`,
        channel: "email",
        from: `${company} <onboarding@${company.toLowerCase().replace(/[^a-z]/g, "")}.example>`,
        body: `¡Te damos la bienvenida a ${company}! Tu primera evaluación es en ${store}. Deposita el cheque adjunto, sigue las instrucciones de la hoja de tareas y quédate con ${usd(pay)} como pago. ¡Gracias por ayudar a las tiendas a mejorar!`,
        history: [
          `La semana pasada, ${n.name} se registró en un sitio que prometía «pagarte por hacer compras».`,
          `El cheque llegó por correo de parte de ${payer} de otro estado, no de ${company}.`,
        ],
        directory: [
          {
            name: "Banco (número en la tarjeta)",
            contact: r.phone(),
            result: "«Los fondos del cheque figuran como disponibles, pero el cobro sigue en trámite. Si rechazan el cheque, tendrás que devolvernos el monto completo».",
          },
        ],
        puzzle: {
          kind: "shred",
          tool: "REARMA LA CARTA",
          prompt: `${n.name} rompió sin querer la hoja de tareas. Vuelve a armarla.`,
          lines: [
            `${company} · Tarea de evaluación n.º 1`,
            `Ve a ${store} y compra ${cards} tarjetas de regalo de ${usd(cardVal)} cada una.`,
            "Califica del 1 al 5 la amabilidad de quien te atienda en caja.",
            "Raspa cada tarjeta para revelar el código y envía fotos de los códigos por mensaje a tu contacto.",
            `Quédate con ${usd(pay)} como pago. Envía los códigos dentro de 24 horas.`,
          ],
          reward: "El verdadero «encargo» es enviar los códigos de las tarjetas de regalo. Un trabajo legítimo de cliente incógnito no te pide eso. Van a rechazar el cheque y el dinero de esas tarjetas en realidad salió de tu bolsillo.",
        },
        scam: true,
        loss: cards * cardVal,
        nextStep: {
          prompt: `${n.name} tiene las tarjetas, pero no ha enviado los códigos. ¿Qué debe hacer ahora?`,
          options: [
            { text: "No enviar los códigos y avisar al banco que el cheque probablemente sea falso", correct: true, why: "Una vez que envías los códigos, pierdes el dinero. El banco necesita saberlo antes de que rechacen el cheque." },
            { text: `Enviar los códigos y quedarse con los ${usd(pay)}, ya que el cheque supuestamente ya se cobró`, why: "Que los fondos estén «disponibles» no significa que el cheque sea válido. Pueden rechazar un cheque falso semanas después, y el banco retirará el monto completo." },
            { text: "Esperar unos días a que se cobre el cheque y luego enviar los códigos", why: "Detectar un cheque falso puede llevar semanas. Esperar unos días no demuestra nada." },
          ],
        },
        tells: [
          "Si en un trabajo te envían un cheque y te piden que compres tarjetas de regalo, siempre es una estafa con un cheque falso.",
          `El cheque vino de parte de ${payer}, no de la empresa que supuestamente hizo la contratación.`,
          "La hoja de tareas pide fotos de los códigos de las tarjetas de regalo.",
        ],
        tip: "Nunca deposites un cheque de un supuesto trabajo para luego enviar dinero o códigos de tarjetas de regalo. Los trabajos legítimos de cliente incógnito no funcionan así.",
        source: SOURCES.medMystery,
      };
    },
  },

  {
    id: "raffle-prize-fee",
    tier: 1,
    build(r) {
      const n = r.pick([NEIGHBORS_ES.okafor, NEIGHBORS_ES.ines]);
      const scam = r.chance(0.55);
      const org = r.pick([
        { name: "Biblioteca de Maple Hollow", event: "la rifa de la feria de otoño", desk: "la recepción", slug: "mh-library" },
        { name: "Departamento de Bomberos de Maple Hollow", event: "la rifa del desayuno de panqueques", desk: "la oficina de la estación", slug: "mh-firedept" },
        { name: "Club Rotario de Maple Hollow", event: "la rifa de la cena de la cosecha", desk: "la oficina del club en Elm St", slug: "mh-rotary" },
      ]);
      const prize = r.pick(["una tarjeta de regalo de $500 para el supermercado", "una tableta nueva", "un fin de semana en el Lakeview Inn"]);
      const stub = r.int(1000, 4999);
      const ticket = scam ? stub + r.int(100, 4000) : stub;
      let winner = scam ? (ticket + r.int(100, 900)) % 9000 + 1000 : ticket;
      if (scam && winner === stub) winner += 1;
      const fee = r.money(49, 149, 10);
      const slug = org.slug;
      const k = r.shuffle(["1", "2", "3"]);
      const k2 = r.shuffle(["1", "2", "3"]);
      return {
        neighbor: n,
        resident: `${n.name} dice: «¡Sí compré un boleto para la rifa! Ya respondí con mi nombre completo para que me guardaran el premio. ¿Qué hago ahora?»`,
        channel: "text",
        from: r.phone(),
        body: scam
          ? `${org.name}: ¡Felicidades! El boleto n.º ${ticket} ganó ${prize} en ${org.event}. Paga ${usd(fee)} por impuestos y envío para recibir tu premio: https://${slug}-prizes.example/claim`
          : `${org.name}: ¡Felicidades! El boleto n.º ${ticket} ganó ${prize} en ${org.event}. Lleva el talón de tu boleto a ${org.desk} a más tardar el viernes para recoger tu premio.`,
        history: [
          `${n.name} compró un boleto para ${org.event}. En el talón pegado al refrigerador figura el n.º ${stub}.`,
        ],
        directory: [
          {
            name: `Línea principal: ${org.name}`,
            contact: "555-0160",
            result: "Responde una persona voluntaria: «Hoy solo estoy atendiendo el teléfono y no sé nada de la rifa. Busca la opción de eventos en el menú».",
          },
        ],
        puzzle: {
          kind: "phonetree",
          tool: "LLAMA AL NÚMERO OFICIAL",
          prompt: "Llama a la línea principal y comunícate con el equipo que organiza la rifa.",
          number: "555-0160",
          menu: {
            say: `Gracias por llamar. Has contactado con: ${org.name}. Para consultar el horario y cómo llegar, marca ${k[0]}. Para eventos y rifas, marca ${k[1]}. Para donaciones, marca ${k[2]}.`,
            options: [
              { key: k[0], dead: "Una grabación indica el horario y luego se corta la llamada. Vuelve al inicio." },
              {
                key: k[1],
                next: {
                  say: `Eventos. Para conocer los próximos eventos, marca ${k2[0]}. Para consultar quién ganó la rifa y cuáles son los premios, marca ${k2[1]}. Para participar en el voluntariado, marca ${k2[2]}.`,
                  options: [
                    { key: k2[0], dead: "Se reproduce una larga lista de próximos eventos. Vuelve al inicio." },
                    { key: k2[1], goal: true },
                    { key: k2[2], dead: "Te atiende el buzón de voz para inscribirte en el voluntariado. Vuelve al inicio." },
                  ],
                },
              },
              { key: k[2], dead: "Te atiende el buzón de voz de donaciones. Vuelve al inicio." },
            ].sort((a, b) => a.key.localeCompare(b.key)),
          },
          reward: scam
            ? `Equipo de la rifa: «El boleto ganador fue el n.º ${winner}. Quien gana solo tiene que pasar a recoger su premio. Nunca cobramos tarifas ni enviamos enlaces por mensaje».`
            : `Equipo de la rifa: «¡Sí! El boleto n.º ${ticket} ganó ${prize}. Solo trae el talón a más tardar el viernes. No tienes que pagar nada».`,
        },
        scam,
        loss: r.money(400, 800, 50),
        missedCost: `${n.name} no fue a recoger el premio (${prize}), así que se lo dieron a la persona ganadora suplente.`,
        nextStep: scam
          ? {
            prompt: `${n.name} dio su nombre, pero no ha pagado. ¿Qué debe hacer ahora?`,
            options: [
              { text: "No pagar: los premios legítimos son gratis. Reenviar el mensaje al 7726 (SPAM) y reportarlo en ReportFraud.ftc.gov", correct: true, why: "Que te cobren por recibir un premio es señal de estafa. Reportar el mensaje ayuda a que no les llegue a más personas del vecindario." },
              { text: "Pagar la tarifa con una tarjeta de regalo para proteger su tarjeta bancaria", why: "Las tarjetas de regalo son uno de los medios de pago favoritos de quienes cometen estafas. Perderá el dinero y no hay ningún premio." },
              { text: "Responder con una foto del talón para demostrar que el boleto le pertenece", why: "Los números de los boletos ni siquiera coinciden. Responder prolonga la conversación y abre la puerta a más supuestos cargos." },
            ],
          }
          : {
            prompt: `${n.name} está esperando una respuesta. ¿Qué debe hacer?`,
            options: [
              { text: "Reenviar el mensaje al 7726 (SPAM) y borrarlo" },
              { text: "Bloquear el número para que no vuelvan a enviar mensajes" },
              { text: "Ignorarlo: nadie gana esas rifas de verdad" },
            ],
          },
        tells: scam
          ? [
            "El mensaje pide un pago para entregar el premio. Los premios legítimos son gratis.",
            `El número del mensaje (${ticket}) no coincide con el del talón (${stub}).`,
            "El equipo de la rifa dice que el premio se recoge en persona y no hay que pagar nada.",
          ]
          : [
            `El número del boleto coincide con el del talón: ${stub}.`,
            "El premio se recoge en persona con el talón y no hay que pagar nada.",
            "El equipo de la rifa lo confirmó por la línea principal.",
          ],
        tip: "Si tienes que pagar para recibir un premio, no es un premio. Los concursos legítimos nunca cobran tarifas, impuestos ni gastos de envío por adelantado.",
        source: SOURCES.medPrize,
      };
    },
  },

  {
    id: "utility-disconnect-call",
    tier: 2,
    build(r) {
      const n = r.pick([NEIGHBORS_ES.rosa, NEIGHBORS_ES.dev]);
      const biz = n === NEIGHBORS_ES.rosa ? { name: "la panadería", goods: "producción de pan" } : { name: "la ferretería", goods: "ventas" };
      const scam = r.chance(0.55);
      const utility = r.pick(["Maple Hollow Power", "Valley Gas & Electric"]);
      const last4 = r.int(1000, 9999);
      const bill = r.money(180, 420, 1);
      const billNum = r.phone();
      const scamNum = r.phone();
      const months = [["Aug", 3], ["Sep", 3], ["Oct", 3]];
      const monthNames = { Aug: "agosto", Sep: "septiembre", Oct: "octubre" };
      const failIdx = r.int(0, 2);
      const switchMonth = monthNames[months[failIdx][0]];
      const rows = months.map(([m, d], i) => {
        const amt = bill + r.int(-40, 40);
        return !scam && i === failIdx
          ? { date: `${m} ${d}`, desc: `Pago automático a ${utility}: RECHAZADO, no se encontró la cuenta`, amount: "$0.00" }
          : { date: `${m} ${d}`, desc: `Pago automático a ${utility}`, amount: `-${usd(amt)}` };
      });
      rows.push(
        { date: `${r.pick(["Aug", "Sep"])} ${r.int(10, 28)}`, desc: r.pick(["Insumos de Flour & Co.", "Compra al por mayor en Hollow Lumber"]), amount: `-${usd(r.money(300, 900, 10))}` },
        { date: `Oct ${r.int(10, 28)}`, desc: "Depósito de ventas con tarjeta", amount: `+${usd(r.money(1200, 3000, 10))}` },
      );
      const monthOrder = { Aug: 0, Sep: 1, Oct: 2 };
      const key = (row) => monthOrder[row.date.slice(0, 3)] * 100 + Number(row.date.slice(4));
      const failed = rows[failIdx];
      rows.sort((a, b) => key(a) - key(b));
      for (const row of rows) {
        const [month, day] = row.date.split(" ");
        row.date = `${day} de ${monthNames[month]}`;
      }
      const failMonth = monthNames[months[failIdx][0]];
      const due = scam ? r.money(220, 640, 1) : bill;
      const cutDay = `${r.int(12, 20)} de noviembre`;
      return {
        neighbor: n,
        resident: `${n.name} dice: «Si se va la luz, pierdo un día entero de ${biz.goods}. Todavía no pagué nada. ¿La llamada es de verdad?»`,
        channel: "voicemail",
        from: scam ? `${utility} (${r.chance() ? billNum : scamNum})` : `${utility} (${billNum})`,
        body: scam
          ? `«Te llamamos de ${utility} por la cuenta que termina en ${last4}. Tienes un saldo vencido de ${usd(due)} y enviaremos a un equipo a cortarte el servicio hoy a las ${r.pick(["2", "3", "4"])} p. m. Llama de inmediato al departamento de facturación al ${scamNum} para evitar el corte».`
          : `«Te llamamos de ${utility} por la cuenta que termina en ${last4}. Tienes un saldo vencido de ${usd(due)} y es posible que suspendamos el servicio el ${cutDay}. Paga en línea o en nuestra oficina, o llama al número de tu factura para acordar un plan de pagos».`,
        inMessageCall: scam
          ? `Una persona que dice trabajar en facturación explica con toda calma que la única forma de evitar el corte de hoy es hacer una transferencia por una aplicación de pagos o usar tarjetas prepagadas. Le pide a ${n.name} que no cuelgue mientras compra las tarjetas.`
          : undefined,
        history: [
          `${n.name} paga automáticamente el servicio de ${utility} para ${biz.name}. El número de cuenta del servicio termina en ${last4}.`,
          `En ${switchMonth}, ${n.name} cambió la cuenta bancaria de ${biz.name}.`,
          `El número de atención al cliente que figura en la factura es ${billNum}.`,
        ],
        directory: [
          {
            name: `${utility} (número en la factura)`,
            contact: billNum,
            result: "Música de espera… «Debido a las reparaciones por la tormenta, el tiempo de espera supera los 30 minutos». (Todavía no han contestado).",
          },
        ],
        puzzle: {
          kind: "audit",
          tool: "REVISA EL ESTADO DE CUENTA",
          prompt: `Revisa el estado de cuenta bancario de ${biz.name}. ¿Falló algún pago a ${utility}?`,
          rows,
          answer: scam ? -1 : rows.indexOf(failed),
          noneLabel: "TODO PAGADO",
          reward: scam
            ? `Se hicieron todos los pagos automáticos a ${utility}, incluido el de este mes. No hay saldo vencido.`
            : `El banco rechazó el pago automático de ${failMonth} tras el cambio de cuenta, así que sí hay un saldo vencido de ${usd(due)}.`,
        },
        scam,
        loss: r.money(500, 1200, 50),
        missedCost: `${n.name} ignoró el aviso. Cortaron la luz el ${cutDay} y ${biz.name} perdió un día de ${biz.goods}. Además, tuvo que pagar un cargo de reconexión.`,
        nextStep: scam
          ? {
            prompt: `${n.name} no ha pagado. ¿Qué debe hacer?`,
            options: [
              { text: `Ignorar el número del mensaje y llamar a ${utility} al número que figura en la factura`, correct: true, why: "Consulta el saldo directamente con la empresa, usando un número que sepas que es legítimo." },
              { text: `Devolver la llamada al ${scamNum} y pagar la mitad para ganar tiempo`, why: "Ese número es de quien está detrás de la estafa. Perderás cualquier monto que envíes por una aplicación de pagos o con una tarjeta de regalo." },
              { text: "Pagar por una aplicación de pagos, porque es la forma más rápida de evitar el corte", why: "Las empresas de servicios legítimas no exigen que pagues por aplicaciones, transferencias bancarias ni tarjetas de regalo. Eso solo lo hacen quienes intentan estafarte." },
            ],
          }
          : {
            prompt: `A ${n.name} le preocupa el aviso. ¿Qué debe hacer?`,
            options: [
              { text: "Ignorarlo: las empresas de servicios legítimas nunca llaman" },
              { text: "Reportar la llamada en ReportFraud.ftc.gov y bloquear el número" },
              { text: "Esperar una factura impresa antes de hacer nada" },
            ],
          },
        tells: scam
          ? [
            "Amenazar con un corte el mismo día y dar otro número de «facturación» es una táctica de presión, no un aviso real.",
            "La persona que atendió quería una transferencia por una aplicación de pagos o tarjetas prepagadas.",
            "El estado de cuenta muestra que se hicieron todos los pagos automáticos.",
            "El identificador de llamadas se puede falsificar y los últimos cuatro dígitos de la cuenta se pueden robar. No son una prueba.",
          ]
          : [
            "El aviso dio una fecha de corte con varios días de margen e indicó formas habituales de pago.",
            `El pago automático de ${failMonth} fue rechazado tras el cambio de cuenta bancaria.`,
            "No pidió tarjetas de regalo ni pagos por aplicaciones, ni dio un número especial para llamar.",
          ],
        tip: "Las empresas de servicios legítimas no exigen pagos el mismo día con tarjetas de regalo ni por aplicaciones de pagos. Llama al número de tu factura para verificar.",
        source: SOURCES.medUtility,
      };
    },
  },

  {
    id: "storm-relief-drive",
    tier: 2,
    build(r) {
      const n = r.pick([NEIGHBORS_ES.okafor, NEIGHBORS_ES.ines, NEIGHBORS_ES.rosa]);
      const scam = r.chance(0.55);
      const storm = r.pick(["la tormenta de hielo del sábado", "la inundación de la semana pasada", "la tormenta de viento del martes"]);
      const fund = r.pick([
        { name: "Fondo de Ayuda por Tormentas de Maple Hollow", slug: "mh-stormrelief" },
        { name: "Fondo de Recuperación Vecinal de Hollow", slug: "hollowrecovery" },
        { name: "Ayuda Primero a las Familias de Maple", slug: "maplefamiliesfirst" },
      ]);
      const bank = { name: "Banco de Alimentos de Maple Hollow", domain: "maplehollowfoodbank.example" };
      const gift = r.pick([50, 100, 150, 200]);
      const per = r.pick([25, 30, 40]);
      const days = r.int(2, 5);
      const sender = scam ? fund.name : bank.name;
      const page = scam
        ? {
          url: `https://${fund.slug}.example/give`,
          title: `${fund.name}: dona ahora`,
          lines: [`Creado hace ${days} días`, "Paga con tarjeta, aplicación de pagos o tarjeta de regalo", "No se indica la dirección ni se identifica al personal"],
        }
        : {
          url: `https://${bank.domain}/storm`,
          title: `${bank.name}: campaña de ayuda`,
          lines: ["Al servicio de Maple Hollow desde 1987", "Entregamos cajas de alimentos en 22 Mill St", "Maple Grocers igualará las donaciones hasta el viernes"],
        };
      const home = {
        url: `https://${bank.domain}`,
        title: `${bank.name}: inicio`,
        lines: ["Al servicio de Maple Hollow desde 1987", "Campaña de ayuda: cajas de alimentos en 22 Mill St", "Incluye el informe anual y los nombres de la junta directiva"],
      };
      const pageFirst = r.chance();
      return {
        neighbor: n,
        resident: `${n.name} dice: «Doné ${usd(gift)} por el enlace enseguida. ¡Qué pena por esas familias! ¿Habrá llegado el dinero a quien correspondía?»`,
        channel: r.pick(["email", "dm"]),
        from: sender,
        body: `Después de ${storm}, decenas de familias se quedaron sin electricidad y perdieron todo lo que tenían en el refrigerador. Con $${per}, una familia puede reponer sus alimentos. ${scam ? "Solo hoy se igualarán las donaciones" : "Se igualarán las donaciones hasta el viernes"}: ${page.url}`,
        history: scam
          ? [`${n.name} suele donar al ${bank.name}.`, `Antes de este mensaje no conocía la organización «${fund.name}».`]
          : [`${n.name} dona desde hace años a la campaña de invierno del ${bank.name}.`, "Antes de este mensaje no había visto que organizaran una campaña por la tormenta."],
        directory: [
          {
            name: "Autoridad estatal de organizaciones benéficas (consulta del registro)",
            contact: "Sitio web del registro estatal de organizaciones benéficas",
            result: scam
              ? `No figura la organización «${fund.name}». (Las organizaciones recién creadas pueden tardar en registrarse, así que esto por sí solo no es una prueba).`
              : `${bank.name}: cuenta con registro vigente y cumple los requisitos.`,
          },
        ],
        puzzle: {
          kind: "site",
          tool: "COMPARA LOS SITIOS",
          prompt: `Compara la página de donaciones del mensaje con el sitio del ${bank.name} que buscó ${n.name}. ¿Alguno es falso?`,
          sites: pageFirst ? [page, home] : [home, page],
          answer: scam ? (pageFirst ? 0 : 1) : -1,
          reward: scam
            ? `La organización «${fund.name}» se creó hace ${days} días, no indica su dirección ni quién trabaja allí y acepta tarjetas de regalo. El verdadero banco de alimentos tiene su propia campaña de ayuda en 22 Mill St.`
            : `Ambas páginas pertenecen al sitio del ${bank.name}: misma dirección, misma campaña de ayuda.`,
        },
        scam,
        loss: r.money(400, 900, 50),
        missedCost: `${n.name} disputó la donación de ${usd(gift)}. En plena campaña, el banco de alimentos perdió esa donación y el aporte que la igualaba.`,
        nextStep: scam
          ? {
            prompt: `${n.name} ya donó ${usd(gift)} con tarjeta. ¿Qué debe hacer ahora?`,
            options: [
              { text: "Llamar al emisor de la tarjeta para reportar el cargo y luego reportar el fondo en ReportFraud.ftc.gov y ante la autoridad estatal de organizaciones benéficas", correct: true, why: "El emisor quizá pueda revertir el cargo. Los reportes ayudan a cerrar el fondo falso antes de que llegue a más personas del vecindario." },
              { text: "Enviar un correo al fondo para pedir un comprobante fiscal", why: "Una organización falsa puede enviarte un recibo falso sin problema. Además, ahora sabrá que tu correo está activo." },
              { text: "Esperar una nota de agradecimiento para ver si era real", why: "Cuanto más esperes, más difícil será disputar el cargo. Actúa ahora que es reciente." },
            ],
          }
          : {
            prompt: `A ${n.name} le preocupa la donación. ¿Qué debe hacer?`,
            options: [
              { text: "Llamar al emisor de la tarjeta y disputar el cargo de la donación" },
              { text: "Reportar el mensaje a la autoridad estatal de organizaciones benéficas" },
              { text: "Pedirle al banco de alimentos que devuelva el dinero" },
            ],
          },
        tells: scam
          ? [
            `La organización «${fund.name}» apareció hace ${days} días y no figura en el registro estatal.`,
            "Acepta tarjetas de regalo y aplicaciones de pagos. La supuesta oferta de igualar las donaciones solo dura hoy.",
            "No indica su dirección, quién trabaja allí ni cómo utiliza el dinero.",
          ]
          : [
            `El enlace lleva al sitio auténtico del ${bank.name}.`,
            "La organización figura en el registro estatal, tiene una dirección real y está realizando una campaña de ayuda.",
            "Acepta pagos con tarjeta en su propio sitio y la oferta de igualar los aportes dura varios días, no unas horas.",
          ],
        tip: "Después de un desastre, dona a organizaciones benéficas que ya conozcas o investiga primero las que no conozcas. Nunca dones con tarjetas de regalo, por transferencia bancaria ni en efectivo.",
        source: SOURCES.medCharity,
      };
    },
  },

  {
    id: "grandma-new-number",
    tier: 2,
    build(r) {
      const n = NEIGHBORS_ES.ines;
      const scam = r.chance(0.55);
      const oldNum = r.phone();
      let newNum = r.phone();
      if (newNum === oldNum) newNum = oldNum.replace(/\d$/, (d) => String((Number(d) + 1) % 10));
      const cities = ["Denver", "Austin", "Boston", "Tucson"];
      const city = r.pick(cities);
      const pets = ["Pepa", "Churro", "Luna", "Bizcocho"];
      const pet = r.pick(pets);
      const lines = [
        `Las clases en ${city} están de locos estos días 😅`,
        `${pet} mordió mi celular viejo, por eso lo cambié jaja`,
        "¡Mamá te manda saludos! Guárdame un poco de flan para el Día de Acción de Gracias 💛",
      ];
      let answer = -1;
      let lie = "";
      if (scam) {
        answer = r.int(0, 1);
        lines[answer] = answer === 0
          ? `Las clases en ${r.pick(cities.filter((c) => c !== city))} están de locos estos días 😅`
          : "Mi gato tiró mi celular viejo al fregadero, por eso lo cambié jaja";
        lie = lines[answer];
      }
      return {
        neighbor: n,
        resident: "La abuela Inés dice: «Ya guardé el número nuevo de Lucía y borré el anterior. Quiere preguntarme algo. ¿Le puedo responder?»",
        channel: "text",
        from: newNum,
        body: "¡Hola, abuela! Soy Lucía 💛 Tengo un celular nuevo y este es mi número ahora. Puedes borrar el anterior. ¡Escríbeme cuando tengas tiempo! Quiero preguntarte algo.",
        history: [
          `El número que Inés tenía guardado para Lucía es ${oldNum}.`,
          `Lucía estudia en la universidad en ${city}, lejos de casa. Su perro se llama ${pet}.`,
        ],
        directory: [
          { name: "Lucía (número anterior guardado)", contact: oldNum, result: "Va directo al buzón de voz: «¡Hola, soy Lucía! ¡Deja un mensaje!»" },
          {
            name: "Ana (mamá de Lucía, contacto guardado)",
            contact: r.phone(),
            result: scam
              ? "Buzón de voz: «Hola, soy Ana. Estoy en el trabajo hasta las seis. ¡Deja un mensaje!»"
              : `«¡Sí, mamá! Lucía cambió de celular el martes. Su nuevo número es ${newNum}».`,
          },
        ],
        puzzle: {
          kind: "story",
          tool: "COMPRUEBA LA HISTORIA",
          prompt: "Inés le preguntó cómo le iba. Esto respondió «Lucía». ¿Hay algo que contradiga lo que dice la pestaña Historial?",
          lines,
          answer,
          reward: scam
            ? `«${lie}» no cuadra. Lucía estudia en ${city} y tiene un perro que se llama ${pet}. No es Lucía.`
            : `Todo cuadra: la universidad en ${city}, su perro ${pet} y su regreso a casa para el Día de Acción de Gracias.`,
        },
        scam,
        loss: r.money(500, 1500, 100),
        missedCost: "Inés bloqueó el número nuevo y Lucía no pudo comunicarse con ella durante una semana. Quería invitar a su abuela a su recital de graduación.",
        nextStep: scam
          ? {
            prompt: "Inés todavía no ha respondido. ¿Qué debe hacer?",
            options: [
              { text: "No responder, volver a guardar el número anterior de Lucía y llamar a Lucía o a Ana a los números que ya tenía", correct: true, why: "Confirma con tu familia usando números que sepas que son legítimos. Quienes estafan usan mensajes de «número nuevo» para luego pedir dinero." },
              { text: "Responder y preguntar de qué favor se trata", why: "Eso abre la puerta a la estafa. El siguiente mensaje será una petición urgente de dinero o tarjetas de regalo." },
              { text: "Seguir conversando en el número nuevo, pero no enviar dinero", why: "Mantener el contacto le permite a quien estafa ganarse tu confianza y obtener información sobre la familia para pedir más después." },
            ],
          }
          : {
            prompt: "Inés está esperando. ¿Qué debe hacer?",
            options: [
              { text: "Bloquear el número nuevo y reportarlo como spam" },
              { text: "Ignorar el mensaje hasta que Lucía llame desde el número anterior" },
              { text: "Reenviar el mensaje al 7726 (SPAM)" },
            ],
          },
        tells: scam
          ? [
            "Un supuesto mensaje de un familiar que cambió de número es una forma común de preparar una petición de dinero.",
            `«${lie}» contradice lo que Inés sabe de Lucía.`,
            "Nadie pudo confirmar el cambio desde un número de confianza.",
          ]
          : [
            "Ana confirmó el número nuevo desde un contacto que Inés ya tenía guardado.",
            "Todos los detalles coincidían: la universidad, su perro y el Día de Acción de Gracias.",
            "No pidió dinero, códigos ni que guardara el secreto.",
          ],
        tip: "Si un familiar te escribe desde un número nuevo, antes de responder, confirma con esa persona o con otro familiar usando un número que ya tengas guardado.",
        source: SOURCES.familyEmergency,
      };
    },
  },

  {
    id: "parking-meter-qr",
    tier: 2,
    build(r) {
      const n = r.pick([NEIGHBORS_ES.dev, NEIGHBORS_ES.rosa, NEIGHBORS_ES.priya, NEIGHBORS_ES.okafor]);
      const scam = r.chance(0.55);
      const real = "parkmaple.example";
      const meter = r.int(100, 999);
      const street = r.pick(["Main St", "Mill St", "Elm St"]);
      const rate = r.pick(["1.50", "2.00", "2.50"]);
      const paid = `$${r.int(3, 6)}.${r.pick(["00", "50"])}`;
      let url, owner;
      if (scam) {
        if (r.chance()) {
          owner = `${r.pick(["pay-meter", "citypark-pay", "meterpass"])}.example`;
          url = `https://${real}.${owner}/m/${meter}`;
        } else {
          owner = `${r.lookalike("parkmaple")}.example`;
          url = `https://${owner}/m/${meter}`;
        }
      } else {
        owner = real;
        url = r.chance() ? `https://pay.${real}/m/${meter}` : `https://${real}/m/${meter}`;
      }
      return {
        neighbor: n,
        resident: `${n.name} dice: «Escaneé el código del parquímetro y pagué ${paid} con mi tarjeta. Ahora me entró la duda. ¿Era el sitio oficial de la ciudad?»`,
        channel: "popup",
        from: `Página que abrió el código QR del parquímetro n.º ${meter}`,
        body: `Estacionamiento de Maple Hollow · ${street}, parquímetro n.º ${meter}. Ingresa la placa de tu vehículo y los datos de tu tarjeta para iniciar el estacionamiento. $${rate} por hora más $0.35 de cargo por servicio.`,
        history: [
          `Los parquímetros de ${street} tienen una etiqueta con un código QR que dice «Escanea para pagar».`,
          "Los letreros de estacionamiento de Maple Hollow indican que se paga con la aplicación ParkMaple o en la máquina de pago.",
        ],
        directory: [
          {
            name: "Oficina municipal de estacionamiento",
            contact: r.phone(),
            result: scam
              ? `«Todos nuestros parquímetros usan ParkMaple, en ${real}. Este mes recibimos varios reportes de parquímetros manipulados en el centro».`
              : `«Todos nuestros parquímetros usan ParkMaple, en ${real}. Las etiquetas con códigos QR en ${street} son nuestras».`,
          },
        ],
        puzzle: {
          kind: "link",
          tool: "ANALIZA EL ENLACE",
          prompt: "Esta es la dirección que abrió el código QR. Selecciona la parte que indica a quién pertenece realmente el sitio.",
          url,
          reward: scam
            ? `La página pertenece a ${owner}, no a ${real}. Alguien pegó un código falso encima del código de la ciudad.`
            : `Es ${real}, el sitio oficial de ParkMaple de la ciudad. Lo que aparece antes en la dirección también forma parte de ese sitio.`,
        },
        scam,
        loss: r.money(400, 900, 50),
        missedCost: `${n.name} canceló su tarjeta por un pago legítimo de ${paid} por estacionamiento y pasó una semana sin ella.`,
        nextStep: scam
          ? {
            prompt: `${n.name} ya ingresó los datos de su tarjeta en esa página. ¿Qué debe hacer primero?`,
            options: [
              { text: "Llamar al emisor al número que figura al reverso de la tarjeta, reportar el incidente y revisar los movimientos", correct: true, why: "Quien organizó la estafa tiene el número de la tarjeta. El emisor puede bloquearla y revertir los cargos." },
              { text: "Volver a la página y pedir un reembolso", why: "Ese sitio es parte de la estafa. Todo lo que escribas ahí llega directo a quien está detrás." },
              { text: "Quitar la etiqueta y olvidarse del asunto", why: "Avisar al municipio ayuda a proteger al vecindario, pero el número de la tarjeta sigue comprometido. Llama primero al emisor." },
            ],
          }
          : {
            prompt: `A ${n.name} le preocupa el pago. ¿Qué debe hacer?`,
            options: [
              { text: "Cancelar la tarjeta de inmediato" },
              { text: "Quitar la etiqueta y reportar el parquímetro a la policía" },
              { text: "Volver a pagar en la máquina de pago por si acaso" },
            ],
          },
        tells: scam
          ? [
            `El código QR abrió ${owner}, no ${real}, que es el sitio oficial de la ciudad.`,
            "La ciudad recibió reportes de parquímetros manipulados en el centro.",
            "Cualquiera puede cubrir fácilmente la etiqueta de un parquímetro con otra.",
          ]
          : [
            `El código QR abrió ${real}, el sitio oficial de ParkMaple de la ciudad.`,
            `La oficina de estacionamiento confirmó que las etiquetas de ${street} son suyas.`,
          ],
        tip: "Antes de pagar con un código QR, lee la dirección que abre. Si tienes dudas, usa la aplicación oficial de estacionamiento o la máquina de pago.",
        source: SOURCES.medQr,
      };
    },
  },

  {
    id: "antivirus-refund",
    tier: 2,
    build(r) {
      const n = r.pick([NEIGHBORS_ES.okafor, NEIGHBORS_ES.ines, NEIGHBORS_ES.dev]);
      const brand = r.pick(["SafeHarbor Antivirus", "GuardPoint Security", "TotalShield PC"]);
      const slug = brand.toLowerCase().replace(/[^a-z]/g, "");
      const charge = r.pick([349, 399, 449]);
      const over = charge * 10;
      const num = r.phone();
      const savings = r.int(1000, 9999);
      const today = r.int(3, 9);
      const rows = [
        { date: `${r.int(20, 24)} de octubre`, desc: "Maple Grocers", amount: `-${usd(r.money(40, 140, 1))}` },
        { date: `${r.int(25, 29)} de octubre`, desc: "Corner Pharmacy", amount: `-${usd(r.money(12, 60, 1))}` },
        { date: "1 de noviembre", desc: r.pick(["Depósito de pensión", "Depósito de nómina", "Depósito del Seguro Social"]), amount: `+${usd(r.money(1200, 2400, 10))}` },
        { date: `${today} de noviembre`, desc: `Transferencia en línea desde AHORROS ••${savings}`, amount: `+${usd(over)}` },
      ];
      if (r.chance()) rows.splice(2, 0, { date: "30 de octubre", desc: "Hollow Water Utility", amount: `-${usd(r.money(40, 90, 1))}` });
      const answer = rows.length - 1;
      return {
        neighbor: n,
        resident: `${n.name} dice: «Llamé para cancelar y dejé que el técnico se conectara a mi computadora para hacer el reembolso. Por error me mandó ${usd(over)} en lugar de ${usd(charge)}. ¡El dinero sí está en mi cuenta! Estoy comprando tarjetas de regalo para devolverle la diferencia».`,
        channel: "email",
        from: `Facturación de ${brand} <invoice@${slug}-billing.example>`,
        body: `¡Gracias por renovar el plan de protección total de ${brand}! Hoy se cobrarán ${usd(charge)} a tu tarjeta registrada. ¿No autorizaste el cargo? Llama al ${num} en las próximas 24 horas para cancelar.`,
        inMessageCall: "Un agente amable ofrece un reembolso inmediato. Solo te pide que instales una aplicación de acceso remoto e inicies sesión en la banca en línea.",
        history: [
          `${n.name} no sabe qué programa de seguridad tiene instalado en la computadora. Lo configuró un familiar hace años.`,
          `Mientras tenía acceso remoto, el supuesto técnico le pidió a ${n.name} que iniciara sesión en la banca en línea «para que podamos ver cuándo llega el reembolso».`,
        ],
        directory: [
          {
            name: "Emisor de la tarjeta (número en la tarjeta)",
            contact: r.phone(),
            result: `«No veo cargos de ${brand}, ni pendientes ni procesados. Si tienes dudas sobre tu cuenta corriente o de ahorros, llama a tu banco».`,
          },
        ],
        puzzle: {
          kind: "audit",
          tool: "REVISA EL ESTADO DE CUENTA",
          prompt: `El supuesto técnico dice que el reembolso figura en el estado de la cuenta corriente de ${n.name}. Encuentra el movimiento que no corresponde a lo que afirma.`,
          rows,
          answer,
          reward: `El supuesto reembolso de ${usd(over)} es una transferencia desde la propia cuenta de ahorros de ${n.name}. Quien organizó la estafa movió ese dinero mientras tenía acceso a la computadora. Nunca hubo un reembolso.`,
        },
        scam: true,
        loss: r.money(1200, 2000, 100),
        nextStep: {
          prompt: `${n.name} está frente al exhibidor de tarjetas de regalo. ¿Qué debe hacer?`,
          options: [
            { text: "No comprar nada. Llamar al banco al número de la tarjeta y luego desinstalar la aplicación de acceso remoto y cambiar las contraseñas", correct: true, why: `El «reembolso» era dinero de ${n.name}. El banco puede bloquear las cuentas; desinstalar la aplicación y cambiar las contraseñas impide que quien organizó la estafa siga teniendo acceso.` },
            { text: "Comprar las tarjetas, pero solo por el monto de la diferencia", why: "No hay ninguna diferencia que devolver. Si envías el código de una tarjeta de regalo, perderás ese dinero para siempre." },
            { text: "Dejar que el técnico vuelva a conectarse para corregir el error", why: "Si le permites conectarse otra vez, le devuelves el acceso. Así puede desaparecer más dinero." },
          ],
        },
        tells: [
          `No hay ningún cargo de ${brand} en la tarjeta.`,
          "El supuesto reembolso salió de su propia cuenta de ahorros.",
          "El acceso remoto seguido de «te reembolsamos de más, devuélvenos la diferencia con tarjetas de regalo» es una clásica estafa de reembolso.",
        ],
        tip: "Si alguien se comunica contigo sin que lo hayas solicitado, nunca le des acceso remoto a tu computadora. Si te hacen un supuesto reembolso por un monto mayor y te piden que devuelvas la diferencia, es una estafa.",
        source: SOURCES.medRefund,
      };
    },
  },

  {
    id: "missed-delivery-fee",
    tier: 2,
    build(r) {
      const n = r.pick([NEIGHBORS_ES.dev, NEIGHBORS_ES.priya, NEIGHBORS_ES.rosa, NEIGHBORS_ES.okafor]);
      const scam = r.chance(0.55);
      const carrier = r.pick([
        { name: "ParcelPoint", slug: "parcelpoint", prefix: "PP" },
        { name: "SwiftShip Courier", slug: "swiftship", prefix: "SS" },
      ]);
      const real = `${carrier.slug}.example`;
      const item = r.pick(["una computadora portátil nueva", "un celular de reemplazo", "una caja con un resurtido de medicamentos recetados", "una sierra para cortar baldosas"]);
      const realTracking = `${carrier.prefix}${r.int(100000000, 999999999)}`;
      const tracking = scam ? `${carrier.prefix}${r.int(100000000, 999999999)}` : realTracking;
      const fee = r.pick(["$0.99", "$1.49", "$2.99"]);
      const channel = r.pick(["email", "dm"]);
      const fakeHost = r.chance() ? "redeliver-now.example" : `${r.lookalike(carrier.slug)}.example`;
      const fakeUrl = fakeHost === "redeliver-now.example"
        ? `https://${carrier.slug}.${fakeHost}/${tracking}`
        : `https://${fakeHost}/reschedule/${tracking}`;
      const page = scam
        ? { url: fakeUrl, title: "Reprogramar entrega", lines: [`Paquete ${tracking}: retenido en el centro de distribución`, `Cargo por nuevo intento de entrega: ${fee} (se requiere tarjeta)`, "Ingresa tu nombre, dirección, número de tarjeta y fecha de vencimiento"] }
        : { url: `https://${real}/reschedule/${tracking}`, title: "Reprogramar entrega", lines: [`Paquete ${tracking}: se intentó entregar hoy`, "Elige otro día sin costo", "O firma una autorización para que podamos dejar el paquete"] };
      const typed = {
        url: `https://${real}/track`,
        title: `${carrier.name}: rastrea un paquete`,
        lines: [`Paquete ${realTracking}: se intentó entregar hoy`, "Volveremos mañana o puedes elegir otro día sin costo", "Se requiere firma"],
      };
      const pageFirst = r.chance();
      return {
        neighbor: n,
        resident: `${n.name} dice: «Presioné el botón e ingresé mi nombre y dirección para elegir otro día. ¿Sigo con el trámite?»`,
        channel,
        from: channel === "email" ? `Equipo de entregas de ${carrier.name}` : `Atención al cliente de ${carrier.name} (con una insignia que parece oficial)`,
        body: `Hoy intentamos entregar tu paquete (${tracking}), pero necesitábamos una firma y no había nadie en casa. Elige otro día de entrega con el botón «Reprogramar» de abajo.`,
        history: [
          `${n.name} espera un envío que contiene ${item} y requiere una firma. Hoy no estaba en casa.`,
          `El correo de confirmación de envío de la tienda indicaba el número de rastreo ${realTracking}.`,
        ],
        directory: [
          {
            name: `Atención al cliente de ${carrier.name}`,
            contact: r.phone(),
            result: "Mensaje automático: «Para rastrear un paquete o reprogramar una entrega, visita nuestro sitio web. Hasta luego».",
          },
        ],
        puzzle: {
          kind: "site",
          tool: "COMPARA LOS SITIOS",
          prompt: `Compara la página que abrió el botón con ${real}, la dirección que ${n.name} escribió a mano. ¿Alguna es falsa?`,
          sites: pageFirst ? [page, typed] : [typed, page],
          answer: scam ? (pageFirst ? 0 : 1) : -1,
          reward: scam
            ? `El botón abrió una copia que cobra un supuesto cargo de ${fee} por un nuevo intento de entrega. En el sitio auténtico de ${carrier.name}, reprogramar la entrega es gratis.`
            : `Ambas páginas están en ${real} y ambas indican que reprogramar la entrega es gratis.`,
        },
        scam,
        loss: r.money(400, 900, 50),
        missedCost: `${n.name} ignoró el mensaje. El paquete (${item}) volvió a su remitente tras tres intentos de entrega y ${n.name} pagó para que lo enviaran de nuevo.`,
        nextStep: scam
          ? {
            prompt: `${n.name} compartió su nombre y dirección, pero no los datos de su tarjeta. ¿Qué debe hacer ahora?`,
            options: [
              { text: `Cerrar la página, escribir ${real} en el navegador para reprogramar la entrega y reportar el mensaje como phishing`, correct: true, why: "Usa el sitio oficial de la empresa de mensajería para gestionar la entrega. Reportar el mensaje ayuda a bloquear la página falsa." },
              { text: `Pagar el cargo de ${fee}: es un monto mínimo y así el paquete sigue su camino`, why: "El cargo es un señuelo. Lo que quieren es el número de la tarjeta y el paquete ni siquiera está retenido." },
              { text: "Responder al mensaje y pedir que cancelen el cargo", why: "Si respondes, confirmas que hay alguien al otro lado. Es probable que te envíen más mensajes." },
            ],
          }
          : {
            prompt: `${n.name} está esperando. ¿Qué debe hacer?`,
            options: [
              { text: "Reportar el mensaje como phishing y borrarlo" },
              { text: "Llamar al banco para bloquear la tarjeta" },
              { text: "Cerrar la página y no reprogramar la entrega" },
            ],
          },
        tells: scam
          ? [
            `El número de rastreo (${tracking}) no coincide con el de la tienda (${realTracking}).`,
            `El botón abrió ${fakeHost}, no ${real}.`,
            `La página cobraba ${fee} por un nuevo intento de entrega. El sitio auténtico permite reprogramarla gratis.`,
          ]
          : [
            "El número de rastreo coincide con el del correo de envío de la tienda.",
            `El botón abrió ${real}, el auténtico sitio de la empresa de mensajería.`,
            "Reprogramar la entrega era gratis y no hacía falta una tarjeta.",
          ],
        tip: "¿Hubo un problema con una entrega? Escribe tú la dirección del sitio de la empresa de mensajería e ingresa el número de rastreo que te dio la tienda. Las empresas legítimas no cobran pequeños cargos por medio de un enlace.",
        source: SOURCES.phishing,
      };
    },
  },
], 'es');
