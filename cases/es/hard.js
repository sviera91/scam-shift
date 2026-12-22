// Casos de nivel 3 (miércoles a viernes).
(() => {
  const MONTHS = ["oct.", "nov."];
  const date = (r, min = 2, max = 26) => {
    const month = r.pick(MONTHS);
    return `${r.int(min, max)} de ${month}`;
  };
  const nearPhone = (r, p) => {
    const i = p.length - r.int(1, 2);
    const d = (Number(p[i]) + r.int(1, 9)) % 10;
    return p.slice(0, i) + d + p.slice(i + 1);
  };
  const twoPhones = (r) => {
    const a = r.phone();
    let b = r.phone();
    while (b === a) b = r.phone();
    return [a, b];
  };
  const lookDomain = (r, slug) => `${r.lookalike(slug)}.example`;
  const cents = (r, min, max) => "$" + (r.int(min * 100, max * 100) / 100).toFixed(2);
  const menu = (r, intro, items) => {
    const order = r.shuffle(items);
    return {
      say: `${intro} ${order.map((it, i) => `${it.label}, marque ${i + 1}.`).join(" ")}`,
      options: order.map((it, i) => {
        const key = String(i + 1);
        if (it.next) return { key, next: it.next };
        if (it.goal) return { key, goal: true };
        return { key, dead: it.dead };
      }),
    };
  };

  addTemplates([
    {
      id: "hard-vendor-bank-change",
      tier: 3,
      build(r) {
        const n = NEIGHBORS_ES.dev;
        const scam = r.chance(0.55);
        const vendor = r.pick([
          { name: "Birchline Supply", slug: "birchline-supply" },
          { name: "Copperfield Tools", slug: "copperfield-tools" },
          { name: "Larkspur Lumber", slug: "larkspur-lumber" },
        ]);
        const realDom = `${vendor.slug}.example`;
        const fromDom = scam ? lookDomain(r, vendor.slug) : realDom;
        const amount = r.money(3200, 8800, 10);
        const inv = r.int(10400, 10999);
        const oldEnd = String(r.int(1000, 4999));
        const newEnd = String(r.int(5000, 9999));
        const newBank = r.pick(["Larch Valley Credit Union", "Riverbend Savings", "Northgate Bank"]);
        const [vendorPhone, bankPhone] = twoPhones(r);
        const effective = date(r, 1, 12);
        const header = `${vendor.name} · 22 Foundry Rd · Maple Hollow`;
        const lines = scam
          ? [
            header,
            `Estado de cuenta mensual: factura n.º ${inv} por ${usd(amount)}, con vencimiento el viernes.`,
            `Envíe el pago a la cuenta que termina en ${oldEnd}. Nuestros datos bancarios no han cambiado.`,
            `Nunca cambiaremos los datos de pago por correo electrónico. Llame al ${vendorPhone} para confirmar cualquier solicitud.`,
            "¡Gracias por su preferencia!",
          ]
          : [
            header,
            `Estimado cliente: a partir del ${effective}, nuestras operaciones bancarias pasarán a ${newBank}.`,
            `Nuestra nueva cuenta para recibir pagos termina en ${newEnd}. También aparecerá en las nuevas facturas.`,
            `El área de contabilidad también le enviará un correo electrónico. ¿Tiene preguntas? Llámenos al ${vendorPhone}.`,
            "¡Gracias por su preferencia!",
          ];
        return {
          neighbor: n,
          resident: `Dev dice: «${vendor.name} me mandó nuevos datos bancarios por correo electrónico. Actualicé el beneficiario y programé el pago de ${usd(amount)} para el viernes. ¿Dejo que se haga el pago?»`,
          channel: "email",
          from: `Marta, Contabilidad <billing@${fromDom}>`,
          body: `Hola, Dev. Te aviso que cambiamos el banco de la empresa a ${newBank}. Por favor, paga la factura n.º ${inv} (${usd(amount)}) en nuestra nueva cuenta, que termina en ${newEnd}. Adjunto los datos actualizados. ¡Muchas gracias! Marta`,
          history: [
            `Dev le ha pagado a ${vendor.name} todos los meses durante seis años, siempre a la cuenta que termina en ${oldEnd}.`,
            `Las facturas de ${vendor.name} llegan de billing@${realDom}.`,
            `La semana pasada, un empleado de Dev trituró por error varios sobres, entre ellos uno de ${vendor.name}.`,
          ],
          directory: [
            { name: `${vendor.name} (número de las facturas anteriores)`, contact: vendorPhone, result: "Buzón de voz: «La oficina estará cerrada por inventario hasta el jueves inclusive. Por favor, deje un mensaje»." },
            { name: "Atención a empresas de Pinecrest Bank", contact: bankPhone, result: "«Podemos ver el nuevo beneficiario que agregó, pero no podemos decirle quién es titular de una cuenta en otro banco»." },
          ],
          puzzle: {
            kind: "shred",
            tool: "RECONSTRUIR CARTA",
            required: true,
            prompt: `Vuelve a armar la carta triturada de ${vendor.name}, tira por tira.`,
            lines,
            reward: scam
              ? `Es el estado de cuenta auténtico de ${vendor.name}: hay que pagar a la cuenta que termina en ${oldEnd} y «nunca cambiaremos los datos de pago por correo electrónico». Alguien suplantó al proveedor.`
              : `Es una carta del propio proveedor, ${vendor.name}, que anuncia el cambio a ${newBank} y a la cuenta que termina en ${newEnd}. Coincide con el correo electrónico. El cambio es real.`,
          },
          scam,
          loss: r.money(1200, 2000, 50),
          missedCost: `Dev siguió pagando a la cuenta anterior, que ya estaba cerrada. Los pagos se devolvieron semanas después y ${vendor.name} le suspendió el crédito a la tienda.`,
          nextStep: scam
            ? {
              prompt: "El pago está programado para el viernes. ¿Qué debería hacer Dev?",
              options: [
                { text: `Cancelar el pago programado y confirmar el cambio con ${vendor.name} llamando al número de las facturas anteriores`, correct: true, why: "Confirma los cambios bancarios con un número en el que ya confíes, nunca con el del correo. Si el dinero ya salió, llama de inmediato a tu banco y repórtalo en IC3.gov." },
                { text: "Responder al correo y pedirle a Marta que confirme el cambio", why: "La respuesta le llega directamente a quien se hace pasar por Marta, que no dudará en «confirmar» el cambio." },
                { text: "Pagar esta factura y pedir pruebas antes de la siguiente", why: "Una vez que el dinero llega a la cuenta de quien comete la estafa, es muy difícil recuperarlo." },
              ],
            }
            : {
              prompt: "El pago está programado para el viernes. ¿Qué debería hacer Dev?",
              options: [
                { text: "Cancelar el pago y seguir pagando a la cuenta anterior" },
                { text: "Responder al correo y pedirle a Marta que demuestre que trabaja allí" },
                { text: "Reportar el correo como fraude en IC3.gov" },
              ],
            },
          tells: scam
            ? [
              `El correo vino de ${fromDom}, que solo difiere en un carácter de ${realDom}.`,
              `El estado de cuenta auténtico de ${vendor.name} indica que se debe pagar a la cuenta que termina en ${oldEnd} y que nunca cambian los datos de pago por correo electrónico.`,
              "En este tipo de fraude por correo empresarial se usa un proveedor real, un número de factura real y una cuenta nueva.",
            ]
            : [
              `La carta que envió ${vendor.name} por correo postal anunció el mismo banco y la misma terminación de cuenta.`,
              `El correo vino del dominio habitual del proveedor, ${realDom}.`,
              "Primero anunciaron el cambio por correo postal, sin presiones ni pedidos de mantenerlo en secreto.",
            ],
          tip: "Antes de cambiar la cuenta a la que envías dinero, confirma el cambio con la empresa usando un número que ya tengas, no uno que venga en el correo.",
          source: SOURCES.hardBec,
        };
      },
    },

    {
      id: "hard-safe-account-call",
      tier: 3,
      build(r) {
        const n = NEIGHBORS_ES.rosa;
        const bank = r.pick(["Pinecrest Bank", "Hollow Valley Credit Union"]);
        const [bankPhone, agentPhone] = twoPhones(r);
        const moved = r.money(900, 2500, 100);
        const rest = r.money(4000, 9000, 500);
        const agent = r.pick(["Daniel", "Kyle", "Monica", "Grace"]);
        const tree = menu(r, `Gracias por llamar a ${bank}.`, [
          {
            label: "Para consultas de saldos y transferencias",
            next: menu(r, "Saldos y transferencias.", [
              { label: "Para escuchar su saldo", dead: "Una voz automática lee el saldo de Rosa, descontando el dinero que ya transfirió, y se despide." },
              {
                label: "Para recibir ayuda con una transferencia que hizo",
                next: menu(r, "Ayuda con transferencias.", [
                  { label: "Para cambiar una transferencia programada", dead: "«No tiene transferencias programadas». Clic. Regresas al inicio." },
                  { label: "Para transferencias a otro banco", dead: "«Aquí no atendemos fraudes. En el menú principal, seleccione tarjetas y luego fraude». Regresas al inicio." },
                ]),
              },
            ]),
          },
          { label: "Para préstamos e hipotecas", dead: "«Nuestro personal de préstamos está atendiendo a otros clientes. Vuelva a llamar en horario de atención»." },
          {
            label: "Para tarjetas de débito y crédito",
            next: menu(r, "Tarjetas.", [
              { label: "Para activar una tarjeta", dead: "«Su tarjeta ya está activa». Regresas al inicio." },
              { label: "Para consultar la fecha de vencimiento de un pago", dead: "«Su pago vence el día 14». Regresas al inicio." },
              {
                label: "Para casos de pérdida, robo o fraude",
                next: menu(r, "Pérdida, robo o fraude.", [
                  { label: "Para bloquear una tarjeta extraviada", dead: "«Su tarjeta ya está bloqueada». Eso no detiene una transferencia. Regresas al inicio." },
                  { label: "Para reportar un fraude o una llamada sospechosa", goal: true },
                ]),
              },
            ]),
          },
          {
            label: "Para otros servicios",
            next: menu(r, "Otros servicios.", [
              { label: "Para atención a empresas", dead: "«La atención a empresas ya terminó por hoy». Regresas al inicio." },
              { label: "Para consultar horarios de sucursales", dead: "Una grabación enumera los horarios de todas las sucursales. De todas. Regresas al inicio." },
              { label: "Para hablar con un operador", dead: "«Todos los operadores están ocupados. Tiempo de espera estimado: 52 minutos». Rosa no tiene 52 minutos." },
            ]),
          },
        ]);
        return {
          neighbor: n,
          resident: `Rosa dice: «Me llamó el equipo de fraudes de ${bank} desde su número de verdad. Pasé ${usd(moved)} a una cuenta segura, como me dijeron. Me vuelven a llamar en diez minutos para mover los otros ${usd(rest)}. ¿Lo hago?»`,
          channel: "call",
          from: `${bank} (${bankPhone})`,
          body: `«Habla ${agent}, del área de fraudes de ${bank}. Alguien en otro estado está vaciando su cuenta. Abrimos una cuenta segura a su nombre para resguardar su dinero; vamos a transferirlo ahí. Por ahora no se lo cuente a nadie, por favor. Creemos que alguien de su sucursal está involucrado».`,
          inMessageCall: `Llamas a la «línea directa» de ${agent} (${agentPhone}). Con voz tranquila y amable: «Terminemos la segunda transferencia antes de que el ladrón se adelante. ¿Ya abrió la aplicación?»`,
          history: [
            `El identificador de llamadas mostró ${bankPhone}, el mismo número que figura al reverso de la tarjeta de Rosa.`,
            `La aplicación bancaria de Rosa muestra que la transferencia de ${usd(moved)} se completó esta mañana.`,
          ],
          directory: [
            { name: `${bank}, sucursal de Main St`, contact: r.phone(), result: "Grabación: «Nuestra sucursal ya cerró por hoy. Si necesita ayuda urgente, llame al número que figura al reverso de su tarjeta»." },
          ],
          puzzle: {
            kind: "phonetree",
            tool: "LLAMAR AL NÚMERO REAL",
            required: true,
            prompt: "Cuelga, llama al número que figura al reverso de la tarjeta de Rosa y busca la opción que te comunique con el departamento de fraudes.",
            number: bankPhone,
            menu: tree,
            reward: `Departamento de fraudes de ${bank}: «Nosotros no llamamos a Rosa. Nunca le pedimos a nadie que mueva dinero a una “cuenta segura”. Esos ${usd(moved)} fueron a parar a manos de estafadores y estamos intentando revertir la transferencia. No mueva más dinero».`,
          },
          scam: true,
          loss: r.money(1400, 2000, 50),
          nextStep: {
            prompt: `${agent} vuelve a llamar en diez minutos. ¿Qué debería hacer Rosa?`,
            options: [
              { text: "No contestar, seguir en contacto con el verdadero departamento de fraudes para revertir la transferencia y luego reportarla en ReportFraud.ftc.gov", correct: true, why: "Los bancos nunca te piden mover tu dinero para «protegerlo». Llamar enseguida al banco de verdad te da la mejor oportunidad de recuperarlo." },
              { text: "Transferir el resto para tener todo el dinero protegido en un solo lugar", why: "No hay ninguna cuenta segura. También perdería el resto." },
              { text: `Llamar a la línea directa de ${agent} y pedir un número de identificación de empleado`, why: "Cualquier identificación que den será inventada, y esa línea conecta directamente con quienes hacen la estafa." },
            ],
          },
          tells: [
            "El identificador de llamadas puede falsificarse para mostrar el número real de un banco.",
            "Ningún banco de verdad te pide que transfieras dinero a una «cuenta segura» ni que se lo ocultes al personal de la sucursal.",
            "El verdadero departamento de fraudes, al que se llamó usando el número de la tarjeta, confirmó que no había llamado.",
          ],
          tip: "Cuelga y llama tú al número de tu tarjeta. Si alguien te dice que muevas tu dinero para protegerlo, está intentando estafarte.",
          source: SOURCES.hardBankFraud,
        };
      },
    },

    {
      id: "hard-fraud-alert-text",
      tier: 3,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.okafor, NEIGHBORS_ES.rosa, NEIGHBORS_ES.priya]);
        const scam = r.chance(0.5);
        const bank = r.pick([{ name: "Pinecrest Bank", slug: "pinecrestbank" }, { name: "Hollow Valley CU", slug: "hollowvalleycu" }]);
        const code = r.shortCode();
        const sender = scam ? r.lookalike(code) : code;
        const merchant = r.pick(["ElectroMart Online", "Skyline Air", "GameVault Store", "LuxeLane Boutique", "PrimeGadget Outlet"]);
        const amt = cents(r, 180, 980);
        const day = r.int(10, 20);
        const when = `${day} de oct.`;
        const normal = r.shuffle([
          { desc: "Supermercado Maple Hollow Grocery", amount: cents(r, 30, 140) },
          { desc: "Gasolinera QuickFuel", amount: cents(r, 25, 60) },
          { desc: "Farmacia Elm St", amount: cents(r, 8, 45) },
          { desc: "Cafetería Hollow Bean Coffee", amount: cents(r, 4, 9) },
          { desc: "Servicio de agua Town Water (pago automático)", amount: cents(r, 40, 80) },
        ]).slice(0, 4).map((row, i) => ({ date: `${day - 3 + i} de oct.`, ...row }));
        const rows = (scam ? normal : [...normal, { date: when, desc: `${merchant} · RECHAZADA, retenida para revisión por posible fraude`, amount: amt }])
          .sort((x, y) => parseInt(x.date, 10) - parseInt(y.date, 10));
        const answer = scam ? -1 : rows.findIndex((row) => row.desc.startsWith(merchant));
        const link = `secure.${lookDomain(r, bank.slug)}/alert`;
        return {
          neighbor: n,
          resident: `${n.name} dice: «Me llegó esta alerta de fraude y no he respondido. ${n.id === "priya" ? "La persona con la que comparto vivienda" : "Mi nieto"} dice que siempre son estafas. ¿Mejor la ignoro?»`,
          channel: "text",
          from: sender,
          body: scam
            ? `Alerta de fraude de ${bank.name}: ¿Intentó hacer una compra de ${amt} en ${merchant} el ${when}? Responda SÍ o NO, o revise el cargo en ${link}`
            : `Alerta de fraude de ${bank.name}: ¿Intentó hacer una compra de ${amt} en ${merchant} el ${when}? Responda SÍ o NO. Nunca le pediremos su PIN ni ningún código.`,
          history: [
            `Las alertas anteriores de ${bank.name} que recibió ${n.name} vinieron del código corto ${code}.`,
            `${n.name} usa esa tarjeta para compras de supermercado, gasolina y farmacia.`,
          ],
          directory: [
            { name: `${bank.name} (número de la tarjeta)`, contact: r.phone(), result: "«Debido al alto volumen de llamadas, el tiempo de espera supera los 45 minutos». (No hay tiempo para eso)." },
          ],
          puzzle: {
            kind: "audit",
            tool: "REVISAR MOVIMIENTOS",
            required: true,
            prompt: `Abre los movimientos de la tarjeta de ${n.name} en la aplicación oficial del banco. Selecciona un cargo que no reconozca o confirma que hizo todas las compras.`,
            noneLabel: "RECONOCE TODOS LOS CARGOS",
            rows,
            answer,
            reward: scam
              ? `${n.name} hizo todas las compras. No aparece ningún intento de compra de ${amt} en ${merchant}: el banco no registró nada de eso. El mensaje es falso.`
              : `Ahí está: el mismo intento de compra de ${amt} en ${merchant}, ya rechazado y retenido para revisión. El mensaje es una alerta auténtica de ${bank.name}.`,
          },
          scam,
          loss: r.money(600, 1400, 50),
          missedCost: `${n.name} ignoró una alerta de fraude auténtica. El banco no pudo confirmar el cargo, así que la tarjeta quedó bloqueada durante una semana, hasta que pudo resolverlo en la sucursal.`,
          nextStep: scam
            ? {
              prompt: `¿Qué debería hacer ${n.name} con el mensaje?`,
              options: [
                { text: "No responder ni abrir el enlace. Llamar al número de la tarjeta y luego reenviar el mensaje al 7726 (SPAM)", correct: true, why: "Verifica las alertas mediante un número o una aplicación de confianza. Reportar al 7726 ayuda a la compañía telefónica a bloquear el mensaje." },
                { text: "Responder NO para que el banco bloquee el cargo", why: "Al responder, confirmas a los estafadores que el número está activo. Normalmente luego llama un falso «equipo de fraudes»." },
                { text: "Abrir el enlace para comprobar si la tarjeta está protegida", why: "El enlace lleva a una página que imita a la del banco para robar números de tarjetas y códigos." },
              ],
            }
            : {
              prompt: `¿Qué debería hacer ${n.name} con el mensaje?`,
              options: [
                { text: "Reenviarlo al 7726 (SPAM) e ignorar cualquier mensaje posterior" },
                { text: "Responder STOP para dejar de recibir mensajes" },
                { text: "Ignorarlo: los bancos nunca mandan mensajes de texto sobre cargos" },
              ],
            },
          tells: scam
            ? [
              `La aplicación oficial del banco no muestra ningún intento de compra de ${amt}.`,
              `El mensaje vino de ${sender}, no del código corto habitual de ${bank.name}, ${code}.`,
              "El mensaje insistía en que abrieras un enlace. Las alertas auténticas piden responder SÍ o NO, o llamar al número de la tarjeta.",
            ]
            : [
              `La aplicación oficial del banco muestra el mismo intento de compra rechazado por ${amt} en ${merchant}.`,
              `El mensaje vino del código corto habitual de ${bank.name}, ${code}.`,
              "Solo pedía responder SÍ o NO: no incluía ningún enlace ni pedía un PIN o código.",
            ],
          tip: "Sí hay alertas de fraude auténticas. Verifícalas en la aplicación oficial de tu banco o llamando al número de tu tarjeta, nunca mediante un enlace del mensaje.",
          source: SOURCES.hardFraudText,
        };
      },
    },

    {
      id: "hard-tax-letter",
      tier: 3,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.okafor, NEIGHBORS_ES.rosa, NEIGHBORS_ES.dev]);
        const scam = r.chance(0.5);
        const amount = r.money(600, 4800, 1);
        const irsPhone = r.phone();
        const fakePhone = nearPhone(r, irsPhone);
        const due = date(r, 20, 28);
        const method = r.pick([
          { long: "tarjetas de regalo (fotos del reverso)", short: "tarjetas de regalo" },
          { long: "una transferencia bancaria", short: "transferencias bancarias" },
          { long: "criptomonedas en un cajero de Bitcoin", short: "criptomonedas" },
        ]);
        const lines = scam
          ? [
            "Servicio de Impuestos Internos · Aviso final · Año fiscal 2025",
            `Debe ${usd(amount)}. Los saldos impagos pueden remitirse a la policía local.`,
            `Pague a más tardar el ${due} únicamente mediante ${method.long}. No se aceptan cheques.`,
            `Llame al agente a cargo de su caso al ${fakePhone} para hacer el pago.`,
            "No se comunique con otras oficinas del IRS: no tienen acceso a este caso.",
          ]
          : [
            "Servicio de Impuestos Internos · Aviso CP14 · Año fiscal 2025",
            `Debe ${usd(amount)} debido a una corrección en su declaración de impuestos.`,
            `Pague a más tardar el ${due} en el sitio web oficial del IRS o envíe por correo un cheque a nombre de «United States Treasury».`,
            `¿Tiene preguntas? Llámenos al ${irsPhone}. Tenga este aviso a la mano.`,
            "Si ya pagó, puede ignorar este aviso.",
          ];
        return {
          neighbor: n,
          resident: `${n.name} dice: «Hoy me llegó esta carta del IRS. Entré en pánico y la trituré, pero después me pregunté si era de verdad. No he llamado a nadie ni he pagado. Aquí están las tiras».`,
          channel: "letter",
          from: "Departamento del Tesoro, Servicio de Impuestos Internos",
          body: `Aviso de saldo pendiente del año fiscal 2025: ${usd(amount)}. Responda a más tardar el ${due} para evitar más multas e intereses.`,
          history: [
            `${n.name} presentó en abril la declaración de 2025 y pagó el monto que indicaba el programa de impuestos.`,
            "Todavía no tiene una cuenta en línea del IRS.",
          ],
          directory: [
            { name: "IRS (número publicado en IRS.gov)", contact: irsPhone, result: "Grabación: «Debido al alto volumen de llamadas, no podemos atenderle. Vuelva a intentarlo más tarde»." },
            { name: `Preparación de impuestos de ${n.name}`, contact: r.phone(), result: "Respuesta automática: «Fuera de la oficina hasta el próximo lunes»." },
          ],
          puzzle: {
            kind: "shred",
            tool: "RECONSTRUIR CARTA",
            required: true,
            prompt: "Vuelve a armar el aviso triturado, de arriba abajo.",
            lines,
            reward: scam
              ? `Al rearmarlo, se ve que exige el pago mediante ${method.long} e indica el ${fakePhone}, no el número del IRS, ${irsPhone}. El IRS nunca exige pagar con ${method.short} ni envía a la policía. Es falso.`
              : `Al rearmarlo, se ve que es un aviso CP14. Indica que se debe pagar en el sitio oficial del IRS o por cheque a nombre de «United States Treasury». El número, ${irsPhone}, coincide con el de IRS.gov. Es auténtico.`,
          },
          scam,
          loss: r.money(800, 1600, 50),
          missedCost: `${n.name} ignoró un aviso auténtico del IRS, así que las multas y los intereses sobre los ${usd(amount)} siguieron acumulándose.`,
          nextStep: scam
            ? {
              prompt: `¿Qué debería hacer ${n.name} con la carta?`,
              options: [
                { text: "No pagar ni llamar al número de la carta. Verificarla con el IRS a través de IRS.gov y reportarla al IRS y a la FTC", correct: true, why: "El IRS recomienda verificar los avisos en IRS.gov o en el número que publica allí. Nunca exige pagar con tarjetas de regalo, transferencias bancarias ni criptomonedas." },
                { text: "Llamar al agente del caso para negociar pagos más bajos", why: "Ese número es de quien hace la estafa, que igual pedirá tarjetas de regalo, una transferencia bancaria o criptomonedas." },
                { text: "Pagar de inmediato para que no avisen a la policía y después aclarar el asunto", why: "El IRS no manda a la policía por un saldo impago. El dinero enviado de esa manera es casi imposible de recuperar." },
              ],
            }
            : {
              prompt: `¿Qué debería hacer ${n.name} con la carta?`,
              options: [
                { text: "Triturar lo que queda y reportar la carta a la FTC" },
                { text: "Ignorarla: el IRS solo se comunica por teléfono" },
                { text: "Publicar una foto en internet para avisar al vecindario" },
              ],
            },
          tells: scam
            ? [
              `La carta exige pagar mediante ${method.long}, un método que el IRS nunca exige.`,
              `El número de la carta, ${fakePhone}, no es el del IRS, ${irsPhone}.`,
              "La carta amenazaba con llamar a la policía y decía que no se debía contactar a otras oficinas del IRS.",
            ]
            : [
              "Indica que se puede pagar en el sitio web oficial del IRS o con un cheque a nombre del Tesoro de Estados Unidos.",
              `Indica el ${irsPhone}, el mismo número que publica el IRS en su sitio oficial.`,
              "Normalmente, el IRS se comunica por primera vez por correo postal, como en este caso, y no hace amenazas.",
            ],
          tip: "El IRS primero se comunica por carta, pero nunca exige tarjetas de regalo, transferencias bancarias ni criptomonedas. Verifica cualquier aviso en IRS.gov, no en el número de una carta sospechosa.",
          source: SOURCES.hardIrs,
        };
      },
    },
    {
      id: "hard-jury-duty",
      tier: 3,
      build(r) {
        const n = NEIGHBORS_ES.okafor;
        const [deputyPhone, clerkPhone] = twoPhones(r);
        const deputy = r.pick(["Agente Harlan", "Sargento Price", "Agente Moreno", "Teniente Shaw"]);
        const county = r.pick(["Alder", "Wexford", "Maple"]);
        const fine = r.money(450, 1500, 50);
        const house = r.int(12, 89);
        let wrongHouse = Number(String(house).split("").reverse().join(""));
        if (wrongHouse === house || wrongHouse < 10) wrongHouse = house + 10;
        const a = r.int(3, 10);
        const served = r.pick([2023, 2024]);
        const wrong = r.int(0, 2);
        const facts = [
          {
            ok: `«Enviamos la citación por correo al ${house} de Alder Lane. ¿Esa es su dirección?»`,
            bad: `«Enviamos la citación por correo al ${wrongHouse} de Alder Lane. ¿Esa es su dirección?»`,
            reward: `El supuesto agente dice que enviaron la citación al ${wrongHouse} de Alder Lane, pero el Sr. Okafor vive en el ${house}.`,
          },
          {
            ok: `«Según nuestros registros, se la entregaron el ${a + 15} de octubre y usted no se presentó».`,
            bad: `«Según nuestros registros, usted firmó el acuse de recibo en persona el ${a + 5} de octubre».`,
            reward: `El supuesto agente dice que el Sr. Okafor firmó el acuse de recibo en persona el ${a + 5} de octubre, pero estaba en Lagos y la oficina de correos guardaba su correspondencia.`,
          },
          {
            ok: `«Veo que ya fue miembro de un jurado en ${served}. Esta vez no se presentó».`,
            bad: "«Veo que esta habría sido su primera vez como miembro de un jurado».",
            reward: `El supuesto agente dice que habría sido su primera vez, pero el Sr. Okafor ya fue miembro de un jurado en ${served}.`,
          },
        ];
        const lines = [
          `«Habla ${deputy}, de la oficina del sheriff del condado de ${county}».`,
          ...facts.map((f, i) => (i === wrong ? f.bad : f.ok)),
          `«Un juez firmó una orden de arresto. Puede anularla hoy pagando con tarjeta una multa de ${usd(fine)}».`,
        ];
        return {
          neighbor: n,
          resident: `El Sr. Okafor dice: «Un agente me dejó un mensaje porque supuestamente no me presenté a una citación para ser jurado. Le devolví la llamada y me dijo que puedo anular una orden de arresto pagando una multa de ${usd(fine)}. Le di el número de la tarjeta, pero colgué antes de darle el código de seguridad. ¿Era un agente de verdad?»`,
          channel: "voicemail",
          from: `${deputy}, oficina del sheriff del condado de ${county} (${deputyPhone})`,
          body: `«Sr. Okafor, habla ${deputy}, de la oficina del sheriff del condado de ${county}. No se presentó a una citación para ser jurado. Devuélvame la llamada hoy al ${deputyPhone} para resolverlo antes de que el asunto vuelva al juez».`,
          inMessageCall: `${deputy} contesta al primer timbrazo: «Qué bueno que llamó, señor. Paguemos esa multa para que nadie vaya a su casa esta noche. No cuelgue».`,
          history: [
            `El Sr. Okafor vive en el ${house} de Alder Lane.`,
            `Estuvo de visita con su hermana en Lagos del ${a} al ${a + 12} de octubre. La oficina de correos guardó su correspondencia.`,
            `Fue miembro de un jurado del condado en ${served}.`,
          ],
          directory: [
            { name: "Oficina de jurados de la secretaría del tribunal (sitio web del tribunal)", contact: clerkPhone, result: "Buzón de voz: «La oficina de jurados está cerrada hoy por capacitación. Deje su número de jurado y le devolveremos la llamada»." },
            { name: "Línea para asuntos no urgentes de la oficina del sheriff", contact: r.phone(), result: "«No podemos consultar órdenes de arresto por teléfono. Tendría que venir en persona»." },
          ],
          puzzle: {
            kind: "story",
            tool: "VERIFICAR LA HISTORIA",
            required: true,
            prompt: "Esto es lo que el supuesto agente le dijo al Sr. Okafor. Selecciona la frase que contradice lo que dice la pestaña Historial.",
            lines,
            answer: wrong + 1,
            reward: `${facts[wrong].reward} Está leyendo un guion con datos inventados. Los tribunales de verdad envían las citaciones por correo postal y nunca cobran multas por teléfono.`,
          },
          scam: true,
          loss: r.money(500, 1200, 50),
          nextStep: {
            prompt: "El Sr. Okafor ya dio el número de su tarjeta. ¿Qué debería hacer ahora?",
            options: [
              { text: "Llamar a la entidad emisora para cancelar la tarjeta, consultar al tribunal usando un número de su sitio web y reportar la llamada a la FTC", correct: true, why: "Los tribunales no cobran multas por teléfono. Cancelar la tarjeta impide nuevos cargos y el tribunal puede confirmar que no hay ninguna orden de arresto." },
              { text: "Volver a llamar al agente y darle el código de seguridad para resolver el asunto", why: "Eso completaría la estafa. La «multa» acabaría en manos de un delincuente." },
              { text: "Darle al agente la fecha de nacimiento para que busque la citación", why: "Dar más datos personales solo ayuda a quien hace la estafa. La citación no existe." },
            ],
          },
          tells: [
            "Un detalle de la historia no coincidía con lo que sabemos del Sr. Okafor.",
            "Los tribunales se comunican con los miembros del jurado por correo postal y nunca exigen pagos por teléfono para anular una orden de arresto.",
            "Quien llamó presionó al Sr. Okafor para que no colgara y pagara de inmediato.",
          ],
          tip: "Ningún tribunal ni oficina del sheriff cobra por teléfono multas relacionadas con el deber de ser jurado. Cuelga y llama a la secretaría al número que figura en el sitio oficial del tribunal.",
          source: SOURCES.hardJury,
        };
      },
    },

    {
      id: "hard-medicare-card",
      tier: 3,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.ines, NEIGHBORS_ES.okafor]);
        const scam = r.chance(0.5);
        const plan = r.pick(["Juniper Health Plan", "Evergreen Senior Health", "Bluestem Medicare Plan"]);
        const cardPhone = r.phone();
        const mailerPhone = scam ? nearPhone(r, cardPhone) : cardPhone;
        const by = date(r, 15, 30);
        const tree = menu(r, `Gracias por llamar a atención a afiliados de ${plan}.`, [
          {
            label: "Para buscar un médico o una farmacia",
            next: menu(r, "Búsqueda de proveedores.", [
              { label: "Para buscar médicos", dead: "Una larga lista de médicos de Maple Hollow. Servirá otro día. Regresas al inicio." },
              { label: "Para buscar farmacias", dead: "«La farmacia Elm St está en nuestra red». Regresas al inicio." },
            ]),
          },
          {
            label: "Para reclamos y facturas",
            next: menu(r, "Reclamos y facturas.", [
              { label: "Para consultar un reclamo", dead: "«No tiene reclamos pendientes». Regresas al inicio." },
              { label: "Si no reconoce una factura", dead: "«Si tiene dudas sobre una carta o llamada, seleccione tarjetas de afiliación en el menú principal». Regresas al inicio." },
            ]),
          },
          {
            label: "Para tarjetas de afiliación y consultas de cuenta",
            next: menu(r, "Tarjetas de afiliación.", [
              { label: "Para solicitar una tarjeta de reemplazo", dead: "«La tarjeta de reemplazo llegará en 7 a 10 días». Eso no responde a la pregunta. Regresas al inicio." },
              {
                label: "Para preguntas sobre una tarjeta nueva",
                next: menu(r, "Tarjetas nuevas.", [
                  { label: "Para activar una tarjeta que ya recibió", dead: `«Ingrese los 11 dígitos de su tarjeta nueva». ${n.name} todavía no la tiene. Regresas al inicio.` },
                  { label: "Para preguntar por una carta o llamada nuestra", goal: true },
                ]),
              },
            ]),
          },
          { label: "Para hablar con personal de enfermería", dead: "«Alguien del equipo de enfermería le devolverá la llamada en el transcurso de una hora». Muy amable, pero eso no ayuda con la carta. Regresas al inicio." },
        ]);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Mi plan de salud me mandó una carta para que active mi tarjeta nueva. Llamé al número y les di mi nombre y mi fecha de nacimiento. Ahora me piden mi número de afiliación. Les dije que volvería a llamar».`,
          channel: "letter",
          from: `${plan}, Atención a afiliados`,
          body: `Su nueva tarjeta de afiliación para 2027 está en camino. Para activarla, llame al ${mailerPhone} y confirme sus datos de afiliación. Actívela a más tardar el ${by} para evitar una interrupción de su cobertura.`,
          history: [
            `${plan} envía tarjetas nuevas cada otoño.`,
            `${n.name} todavía no ha recibido la tarjeta nueva por correo.`,
          ],
          directory: [
            { name: "Voluntariado de la Patrulla de Medicare para Adultos Mayores", contact: r.phone(), result: "Buzón de voz: «Devolvemos las llamadas en un plazo de dos días hábiles»." },
            { name: `Farmacia de ${n.name}`, contact: r.phone(), result: "«No podemos consultar la tarjeta nueva hasta que esté activa. Tendría que preguntarle a su plan de salud»." },
          ],
          puzzle: {
            kind: "phonetree",
            tool: "LLAMAR AL NÚMERO REAL",
            required: true,
            prompt: `Llama a atención a afiliados al número que figura al reverso de la tarjeta actual de ${n.name} y pregunta por la carta.`,
            number: cardPhone,
            menu: tree,
            reward: scam
              ? `Atención a afiliados: «No enviamos esa carta y el ${mailerPhone} no es nuestro. El nuestro es el que figura en su tarjeta. No les dé ningún dato; vamos a dejar una alerta en su cuenta».`
              : `Atención a afiliados: «Sí, la carta es nuestra y el ${mailerPhone} es nuestra línea de activación. Enviaremos su tarjeta nueva esta semana. Es seguro activarla con nosotros».`,
          },
          scam,
          loss: r.money(400, 900, 50),
          missedCost: `${n.name} nunca activó la tarjeta nueva y en enero la farmacia no la aceptó.`,
          nextStep: scam
            ? {
              prompt: `¿Qué debería hacer ${n.name} ahora?`,
              options: [
                { text: `No volver a llamar a ese número. Avisar a ${plan} (al número de la tarjeta) qué datos compartió y revisar sus estados de cuenta para detectar servicios que no recibió`, correct: true, why: "Los estafadores usan los números de Medicare y de afiliación para facturar servicios falsos. Revisar los estados de cuenta permite detectarlos a tiempo." },
                { text: "Devolver la llamada y darles los números para que la tarjeta no se demore", why: "Eso le daría a quien hace la estafa los datos que necesita para facturar a tu nombre." },
                { text: "Devolver la llamada y pedirles que primero envíen una prueba por correo postal", why: "También pueden enviar pruebas falsas por correo postal. Esa línea es de quienes hacen la estafa." },
              ],
            }
            : {
              prompt: `¿Qué debería hacer ${n.name} ahora?`,
              options: [
                { text: "Reportar la carta a Medicare como fraude" },
                { text: "Ignorarla y seguir usando la tarjeta anterior" },
                { text: "Triturar la carta y esperar a que llegue la tarjeta" },
              ],
            },
          tells: scam
            ? [
              `El número de la carta, ${mailerPhone}, difiere en un dígito del que aparece en la tarjeta, ${cardPhone}.`,
              "Al llamar al número de la tarjeta, atención a afiliados confirmó que nunca envió la carta.",
              "Las cartas y llamadas falsas sobre «tarjetas nuevas» buscan conseguir números de Medicare y de afiliación.",
            ]
            : [
              "Atención a afiliados confirmó la carta en una llamada al número de la tarjeta.",
              `El número de la carta, ${mailerPhone}, coincide exactamente con el de la tarjeta.`,
              `${n.name} llamó al plan, no al revés, y solo le pidieron datos que ya tenían registrados.`,
            ],
          tip: "Comparte tu número de Medicare solo si tú llamaste a un número de confianza, como el de tu tarjeta. Revisa tus estados de cuenta para detectar servicios que no recibiste.",
          source: SOURCES.hardMedicare,
        };
      },
    },

    {
      id: "hard-voice-clone",
      tier: 3,
      build(r) {
        const n = NEIGHBORS_ES.ines;
        const bail = r.money(2000, 6000, 500);
        const nick = r.pick(["Abuelita", "Abue", "Lita"]);
        const town = r.pick(["Fairview", "Cedar Falls", "Lake Orin"]);
        const otherTown = r.pick(["Riverton", "Bellport", "Ashby"]);
        const camp = r.pick(["fútbol", "ciencias", "banda musical"]);
        const [lawyerPhone, momPhone, mateoPhone] = r.shuffle(Array.from({ length: 100 }, (_, i) => `555-01${String(i).padStart(2, "0")}`)).slice(0, 3);
        const wrong = r.int(0, 2);
        const facts = [
          {
            ok: `«${nick}, soy yo. Por favor, no te enojes».`,
            bad: "«Abuela, soy yo. Por favor, no te enojes».",
            reward: `Mateo nunca le dice «Abuela»; siempre le dice «${nick}».`,
          },
          {
            ok: `«Nos escapamos del campamento en ${town} para comprar pizza».`,
            bad: `«Estoy en ${otherTown} con unos amigos de la escuela».`,
            reward: `Mateo está toda la semana en un campamento de ${camp} en ${town}, no en ${otherTown}.`,
          },
          {
            ok: "«Mi amigo iba manejando y chocamos contra una camioneta estacionada».",
            bad: "«Yo iba manejando y choqué contra una camioneta estacionada».",
            reward: "Mateo tiene 15 años y no maneja, pero quien llamó dice que iba al volante.",
          },
        ];
        return {
          neighbor: n,
          resident: `La abuela Inés dice: «Mateo me llamó llorando. Está detenido por un choque y necesita ${usd(bail)} para la fianza. ¡Era su voz! Del susto se me olvidó preguntarle nuestra palabra clave. Estoy en el banco a punto de hacer la transferencia. ¿La hago?»`,
          channel: "call",
          from: `Número desconocido (${lawyerPhone})`,
          body: `Una voz entre llantos, idéntica a la de Mateo: «Estoy en un problema grave. Ayúdame, por favor, y no le digas a mamá». Luego, un supuesto abogado toma el teléfono con toda calma y pide que envíen hoy ${usd(bail)} por transferencia bancaria para pagar la fianza.`,
          inMessageCall: "Le devuelves la llamada al supuesto abogado. Habla con mucha seguridad: «Su nieto está muy asustado. El tribunal cierra a las cinco. ¿Tiene listo el número de cuenta?»",
          history: [
            `Mateo está toda la semana en un campamento de ${camp} en ${town}. Durante el día, en el campamento les guardan los teléfonos a los chicos.`,
            `Mateo siempre le dice «${nick}», nunca «Abuela».`,
            "Mateo tiene 15 años y todavía no tiene licencia de conducir.",
          ],
          directory: [
            { name: "Mateo (su celular)", contact: mateoPhone, result: "La llamada se va directamente al buzón de voz. En el campamento le guardan el celular hasta la cena." },
            { name: "Carla, mamá de Mateo", contact: momPhone, result: "Buzón de voz: «Tengo reuniones toda la tarde. ¡Deja un mensaje!»" },
          ],
          puzzle: {
            kind: "story",
            tool: "VERIFICAR LA HISTORIA",
            required: true,
            prompt: "Esto es lo que «Mateo» dijo en la llamada. Selecciona la frase que contradice lo que dice la pestaña Historial.",
            lines: [
              wrong === 0 ? facts[0].bad : facts[0].ok,
              wrong === 1 ? facts[1].bad : facts[1].ok,
              wrong === 2 ? facts[2].bad : facts[2].ok,
              "«La policía me quitó el teléfono, así que llamo desde el del abogado».",
              "«Por favor, no le digas a mamá. Tengo mucho miedo».",
            ],
            answer: wrong,
            reward: `${facts[wrong].reward} Una voz clonada puede sonar idéntica a la de Mateo, pero quien la usa no conoce los detalles de la familia. No era Mateo.`,
          },
          scam: true,
          loss: r.money(1200, 2000, 50),
          nextStep: {
            prompt: "Inés ya está en la ventanilla del banco. ¿Qué debería hacer?",
            options: [
              { text: "No enviar el dinero, seguir intentando comunicarse con Mateo, su mamá y el campamento a números conocidos, y reportar la llamada a la FTC", correct: true, why: "No te fíes de la voz. Incluso en una emergencia real puedes tomarte diez minutos para llamar a un número que ya conozcas." },
              { text: "Transferir la mitad ahora y el resto cuando Mateo vuelva a llamar", why: "Es casi imposible recuperar el dinero enviado por transferencia bancaria, y solo van a pedir más." },
              { text: "Volver a llamar al supuesto abogado y pedirle que le pase a Mateo", why: "Quien hace la estafa ganará tiempo o volverá a usar la voz clonada. Ese número es suyo." },
            ],
          },
          tells: [
            "Un detalle de la llamada no coincidía con lo que la familia sabe de Mateo.",
            "Quien llamó pidió que no se lo contaran a nadie («no le digas a mamá») y que hicieran una transferencia bancaria ese mismo día.",
            "Se puede clonar una voz a partir de un audio breve en internet. Una palabra clave familiar o una llamada a un número conocido son más fiables que cualquier voz.",
          ],
          tip: "Acuerda una palabra clave con tu familia. Si un ser querido te llama en medio del pánico, cuelga y vuelve a llamarlo a un número que conozcas.",
          source: SOURCES.hardVoiceClone,
        };
      },
    },
    {
      id: "hard-task-job",
      tier: 3,
      build(r) {
        const n = NEIGHBORS_ES.priya;
        const brand = r.pick([
          { name: "Brightcart", slug: "brightcart" },
          { name: "Shopwell", slug: "shopwell" },
          { name: "Nimbus Market", slug: "nimbusmarket" },
        ]);
        const realDom = `${brand.slug}.example`;
        const fakeDom = lookDomain(r, brand.slug);
        const earned = r.money(1400, 3200, 10);
        const first = r.money(150, 400, 10);
        const deposit = r.money(600, 1500, 50);
        const small = r.int(8, 20);
        const sites = [
          {
            url: `https://${realDom}/careers`,
            title: `Empleos en ${brand.name}`,
            lines: [
              "Postúlate solo en esta página. Todas las contrataciones requieren una entrevista por video.",
              "Nunca reclutamos por mensaje de texto, WhatsApp ni Telegram.",
              "Nunca te pediremos pagar, depositar dinero ni comprar criptomonedas para trabajar con nosotros.",
            ],
          },
          {
            url: `https://${fakeDom}/careers`,
            title: `Empleos en ${brand.name}`,
            lines: [
              "Únete a nuestro equipo remoto de evaluación de productos. ¡No necesitas entrevista!",
              "Nuestro equipo de selección se comunica por WhatsApp para agilizar la contratación.",
              "Recarga tu cuenta de trabajo con USDT para desbloquear grupos de tareas mejor pagados.",
            ],
          },
        ];
        const shown = r.shuffle(sites);
        return {
          neighbor: n,
          resident: `Priya dice: «Conseguí un trabajo extra calificando productos para ${brand.name}. ¡El panel dice que gané ${usd(earned)}! Para retirar el dinero tengo que completar una “tarea combinada” depositando ${usd(deposit)} en criptomonedas. La semana pasada ya deposité ${usd(first)}. ¿Esto es normal?»`,
          channel: "dm",
          from: `Jenna · Equipo de selección de ${brand.name}`,
          body: `¡Excelente trabajo hoy, Priya! Estás a una tarea combinada del nivel VIP 2. Cuando la completes, podrás retirar todo tu saldo. Tu panel: ${fakeDom}/tasks`,
          history: [
            `El primer mensaje de Jenna a Priya por WhatsApp llegó sin previo aviso. El primer día le pagó $${small}.`,
            "Priya nunca tuvo una entrevista ni llenó un formulario de impuestos.",
          ],
          directory: [
            { name: `Recursos Humanos de ${brand.name} (contacto del sitio oficial)`, contact: r.phone(), result: "Respuesta automática: «Gracias por escribirnos. Responderemos en un plazo de 5 a 7 días hábiles»." },
            { name: "Centro de orientación laboral del campus", contact: r.phone(), result: "«No podemos avalar empleos externos. ¿Puedes traer la oferta mañana en horario de atención?»" },
          ],
          puzzle: {
            kind: "site",
            tool: "COMPARAR SITIOS",
            required: true,
            prompt: `Hay dos páginas con el título «Empleos en ${brand.name}». Selecciona la falsa o indica que las dos son auténticas.`,
            sites: shown,
            answer: shown.findIndex((s) => s.url.includes(fakeDom)),
            reward: `La página oficial de ${brand.name}, en ${realDom}, dice que nunca recluta por WhatsApp ni le pide a su personal que deposite dinero. El «panel» está en ${fakeDom}, un dominio que imita al original. Esas ganancias no existen.`,
          },
          scam: true,
          loss: r.money(800, 1600, 50),
          nextStep: {
            prompt: "Jenna dice que el plazo de la tarea combinada vence esta noche. ¿Qué debería hacer Priya?",
            options: [
              { text: "Dejar de pagar, reportar la estafa en ReportFraud.ftc.gov y avisar a la empresa de criptomonedas cuya aplicación usó", correct: true, why: "No hay ganancias reales. Reportarlo pronto puede ayudar, y la empresa de criptomonedas debe enterarse de la estafa." },
              { text: "Hacer un depósito más para poder retirarlo todo", why: "Siempre aparece otra «tarea combinada». Solo ganan dinero quienes hacen la estafa." },
              { text: "Pedirle a Jenna que le devuelva el primer depósito", why: "Le pedirá una «comisión» para tramitar el reembolso. Ese dinero también se perderá." },
            ],
          },
          tells: [
            "Si un trabajo te obliga a pagar para cobrar, es una estafa.",
            `La página oficial de empleos de ${brand.name} dice que nunca recluta por WhatsApp ni pide depósitos.`,
            `El panel está en ${fakeDom}, no en ${realDom}.`,
          ],
          tip: "Los empleadores legítimos no contratan por mensajes inesperados de WhatsApp ni te obligan a depositar dinero para poder cobrar.",
          source: SOURCES.hardTaskJob,
        };
      },
    },

    {
      id: "hard-storm-contractor",
      tier: 3,
      build(r) {
        const n = r.pick([NEIGHBORS_ES.dev, NEIGHBORS_ES.rosa, NEIGHBORS_ES.okafor, NEIGHBORS_ES.ines]);
        const scam = r.chance(0.5);
        const co = r.pick([
          { name: "Summit Storm Roofing", slug: "summitstormroofing" },
          { name: "Ironclad Roof & Gutter", slug: "ironcladroof" },
          { name: "Blue Ridge Exteriors", slug: "blueridgeexteriors" },
        ]);
        const other = r.pick(["Pine Ridge Roofing LLC", "Crestview Home Repair", "A-1 Gutters Inc."]);
        const otherTown = r.pick(["Bellport", "Ashby", "Riverton"]);
        const lic = `RC-${r.int(10000, 99999)}`;
        const deposit = r.money(2500, 6000, 250);
        const since = r.int(1994, 2012);
        const addr = `${r.int(100, 980)} Mill Rd`;
        const crewPhone = r.phone();
        const lookup = {
          url: `https://lookup.state-licensing.example/?license=${lic}`,
          title: "Registro estatal de licencias de contratistas",
          lines: scam
            ? [`Licencia ${lic}: ${other}, ${otherTown}`, "Estado: VENCIDA (2023). Trabajos de techado.", "Seguro registrado: ninguno."]
            : [`Licencia ${lic}: ${co.name}, Maple Hollow`, "Estado: VIGENTE. Trabajos de techado.", `Dirección: ${addr}. Seguro registrado: sí.`],
        };
        const own = {
          url: `https://${co.slug}.example`,
          title: co.name,
          lines: scam
            ? [`Con licencia y seguro · Licencia ${lic}`, "¡Ya tenemos cuadrillas en tu zona para atender daños por la tormenta!", `Envía un mensaje al jefe de cuadrilla: ${crewPhone}`]
            : [`Con licencia y seguro · Licencia ${lic}`, `Empresa familiar al servicio de Maple Hollow desde ${since}.`, `Oficina: ${addr}, Maple Hollow`],
        };
        const sites = r.shuffle([lookup, own]);
        return {
          neighbor: n,
          resident: `${n.name} dice: «Después de la granizada, un contratista tocó a mi puerta y me mostró fotos de daños en mi techo. Firmé un contrato y le di un cheque de ${usd(deposit)} como anticipo. Todavía no lo ha cobrado. ¿Me equivoqué?»`,
          channel: "letter",
          from: `${co.name} (contrato y anuncio dejado en la puerta)`,
          body: `Después de la granizada del martes inspeccionamos su calle y encontramos daños en el techo. Contamos con seguro y licencia n.º ${lic}. Un anticipo de ${usd(deposit)} (un tercio del total) le reserva un lugar. Las cuadrillas empiezan el lunes.`,
          history: [
            "La granizada del martes dañó techos en todo Maple Hollow.",
            `El contratista le dio a ${n.name} un contrato escrito con un número de licencia y un anticipo de un tercio del total.`,
          ],
          directory: [
            { name: "Junta estatal de licencias de contratistas", contact: r.phone(), result: "Grabación: «Debido al volumen de consultas tras la tormenta, use nuestro registro de licencias en línea»." },
            { name: "Departamento de construcción de Maple Hollow", contact: r.phone(), result: "«Todo el personal salió a inspeccionar los daños de la tormenta. Deje un mensaje»." },
          ],
          puzzle: {
            kind: "site",
            tool: "COMPARAR SITIOS",
            required: true,
            prompt: "Compara el registro estatal de licencias con la página del contratista. Selecciona la página que miente o confirma que la licencia coincide.",
            noneLabel: "LA LICENCIA COINCIDE",
            sites,
            answer: scam ? sites.indexOf(own) : -1,
            reward: scam
              ? `La licencia ${lic} pertenece a ${other}, de ${otherTown}, y venció en 2023. ${co.name} está usando una licencia ajena.`
              : `La licencia ${lic} está vigente, pertenece a ${co.name} y coincide con la dirección de la oficina local que figura en su página. El contratista es legítimo.`,
          },
          scam,
          loss: r.money(1000, 2000, 50),
          missedCost: `${n.name} canceló el contrato con un contratista local que sí tenía licencia. La siguiente tormenta empapó el ático antes de que pudiera venir alguien más.`,
          nextStep: scam
            ? {
              prompt: "El cheque todavía no se ha cobrado. ¿Qué se debería hacer ahora?",
              options: [
                { text: "Llamar al banco para detener el pago del cheque y luego reportar al contratista a la fiscalía general del estado y en ReportFraud.ftc.gov", correct: true, why: "Detener el pago antes de que se cobre el cheque evita perder el dinero. Reportar el caso ayuda a frenar a quienes se aprovechan de las tormentas." },
                { text: "Dejar que cobre el cheque y esperar a que se presente el lunes", why: "Quienes llegan después de una tormenta y trabajan sin licencia suelen llevarse los anticipos y desaparecer." },
                { text: "Enviar un mensaje al jefe de cuadrilla para pedirle que devuelva el anticipo", why: "Dará largas hasta que se cobre el cheque." },
              ],
            }
            : {
              prompt: "El cheque todavía no se ha cobrado. ¿Qué se debería hacer ahora?",
              options: [
                { text: "Detener el pago del cheque y reportar al contratista" },
                { text: "Cancelar el contrato y esperar a una cuadrilla de otro estado" },
                { text: "Romper el contrato y arreglar el techo sin ayuda" },
              ],
            },
          tells: scam
            ? [
              `La licencia ${lic} pertenece a ${other} y venció en 2023.`,
              "Los estafadores tocan a la puerta justo después de una tormenta y te presionan para que firmes ese mismo día.",
              "Consultar la licencia en el registro estatal despeja la duda.",
            ]
            : [
              `El registro estatal muestra que la licencia ${lic} está vigente a nombre de ${co.name}, con su dirección local.`,
              "Hay un contrato escrito y se pide un anticipo de un tercio, no el pago total por adelantado.",
              "La página del contratista coincide con el registro estatal.",
            ],
          tip: "Después de una tormenta, verifica la licencia del contratista con el estado antes de pagar, pide un contrato por escrito y nunca pagues todo por adelantado.",
          source: SOURCES.hardContractor,
        };
      },
    },

    {
      id: "hard-debt-collector",
      tier: 3,
      build(r) {
        const n = NEIGHBORS_ES.priya;
        const scam = r.chance(0.55);
        const creditor = r.pick(["Hillside Wireless", "Lakeview Electric", "Crestline Internet"]);
        const amount = r.money(180, 900, 1);
        const amount2 = amount + r.money(150, 600, 25);
        const end = String(r.int(1000, 9999));
        let end2 = r.lookalike(end);
        if (!/^\d+$/.test(end2)) end2 = String((Number(end) + r.int(11, 88)) % 9000 + 1000);
        const [fakeCallback, noticePhone] = twoPhones(r);
        const callback = scam ? fakeCallback : noticePhone;
        const agent = r.pick(["Sam", "Jordan", "Alex"]);
        const app = r.pick(["CashDrop", "ZipSend", "PayPeer"]);
        const wrong = r.int(0, 2);
        const facts = [
          {
            ok: `«Le llamo por su cuenta con ${creditor}, que termina en ${end}».`,
            bad: `«Le llamo por su cuenta con ${creditor}, que termina en ${end2}».`,
            reward: `Quien llama dice que la cuenta termina en ${end2}, pero el aviso dice ${end}.`,
          },
          {
            ok: `«El saldo es de ${usd(amount)}, tal como figura en el aviso que le enviamos por correo».`,
            bad: `«El saldo es de ${usd(amount2)}, tal como figura en el aviso que le enviamos por correo».`,
            reward: `Quien llama dice que el saldo es de ${usd(amount2)}, pero el aviso dice ${usd(amount)}.`,
          },
          {
            ok: "«El mes pasado le enviamos por correo el aviso de validación de la deuda».",
            bad: "«Todavía no hemos podido enviarle nada por correo».",
            reward: "Quien llama dice que no le han enviado nada, pero Priya tiene el aviso de validación de Ridgeway.",
          },
        ];
        const lines = [
          `«Habla ${agent} de Ridgeway Recovery. Esta llamada es de una agencia de cobranza».`,
          ...facts.map((f, i) => (scam && i === wrong ? f.bad : f.ok)),
          "«Si desea liquidar la deuda hoy, podemos aceptar un pago con tarjeta ahora mismo».",
        ];
        return {
          neighbor: n,
          resident: `Priya dice: «Una agencia de cobranza me dejó un mensaje sobre una factura vieja de ${creditor}. Devolví la llamada y di mi fecha de nacimiento para confirmar mi identidad. Quieren que liquide la deuda hoy. Todavía no he pagado».`,
          channel: "voicemail",
          from: `Ridgeway Recovery (${callback})`,
          body: `«Este mensaje es para Priya. Habla ${agent} de Ridgeway Recovery, una agencia de cobranza, por su cuenta con ${creditor}. Devuélvanos la llamada hoy al ${callback} para resolver el saldo pendiente».`,
          inMessageCall: scam
            ? `${agent} enseguida cambia de tono: «Si no paga antes de las cinco, solicitaremos una orden de arresto. Lo más rápido es usar ${app}; le enviaré nuestro nombre de usuario por mensaje de texto».`
            : `${agent} responde con amabilidad: «Puede pagar con tarjeta o enviar un cheque a la dirección del aviso. También puede impugnar la deuda por escrito a más tardar en la fecha que figura en el aviso».`,
          history: [
            `El mes pasado, Priya recibió por correo un aviso de validación de Ridgeway Recovery: debe ${usd(amount)} a ${creditor} por la cuenta que termina en ${end}.`,
            `El aviso indica que el número de Ridgeway es ${noticePhone} y que tiene 30 días para impugnar la deuda.`,
          ],
          directory: [
            { name: "Ridgeway Recovery (número del aviso)", contact: noticePhone, result: "«Todo nuestro personal está atendiendo otras llamadas. El tiempo de espera es de unos 40 minutos»." },
            { name: creditor, contact: r.phone(), result: "«Esa cuenta se vendió a una agencia de cobranza. Ya no podemos darle información al respecto»." },
          ],
          puzzle: {
            kind: "story",
            tool: "VERIFICAR LA HISTORIA",
            required: true,
            prompt: "Esto es lo que le dijeron a Priya por teléfono. Selecciona la frase que contradice lo que dice la pestaña Historial o indica que la historia coincide.",
            lines,
            answer: scam ? wrong + 1 : -1,
            reward: scam
              ? `${facts[wrong].reward} No es la verdadera Ridgeway. Las agencias de cobranza falsas compran algunos datos y se inventan el resto.`
              : "Todo coincide con el aviso de validación: la agencia de cobranza, el acreedor, la cuenta y el monto. Es la agencia legítima. Priya puede pagar o impugnar la deuda usando la dirección y el número del aviso.",
          },
          scam,
          loss: r.money(400, 900, 50),
          missedCost: "Priya ignoró una deuda real que ya se había validado. Ridgeway llevó el caso a los tribunales y se acumularon cargos adicionales.",
          nextStep: scam
            ? {
              prompt: "¿Qué debería hacer Priya?",
              options: [
                { text: "No pagarle a quien llamó. Comunicarse con Ridgeway al número del aviso que recibió por correo y reportar la llamada a la FTC", correct: true, why: "Usa los datos de contacto del aviso de validación. Si una agencia de cobranza falsa te presiona o amenaza, repórtala a la FTC, a la CFPB o a la fiscalía general del estado." },
                { text: "Pagar hoy para que dejen de llamar", why: "Pagar a una agencia falsa no reduce la deuda real, y volverán a llamar." },
                { text: "Pagar con tarjeta, pero pedir un recibo por correo electrónico", why: "El recibo de una estafa no sirve de nada, y quienes la hacen ahora tienen los datos de la tarjeta." },
              ],
            }
            : {
              prompt: "¿Qué debería hacer Priya?",
              options: [
                { text: "Reportar a Ridgeway a la FTC y bloquear el número" },
                { text: "Ignorar la llamada: las facturas viejas desaparecen solas" },
                { text: "Colgar y cambiar su número de teléfono" },
              ],
            },
          tells: scam
            ? [
              "Un detalle de la llamada no coincidía con el aviso de validación que ya tenía Priya.",
              `Cuando Priya devolvió la llamada, la amenazaron con una orden de arresto e insistieron en que usara ${app}. Las agencias legítimas no pueden amenazar con arrestos.`,
              "El número para devolver la llamada no era el del aviso.",
            ]
            : [
              "Todo coincidía con el aviso de validación que Priya recibió por correo postal.",
              "Quien llamó se identificó como representante de una agencia de cobranza y ofreció formas habituales de pagar o impugnar la deuda.",
              "No hubo amenazas, ni aplicaciones de pago, ni presión para actuar antes del plazo del aviso.",
            ],
          tip: "Una agencia de cobranza legítima debe enviar un aviso de validación. Paga o impugna la deuda usando los datos de contacto de ese aviso y cuelga si alguien te amenaza con arrestarte.",
          source: SOURCES.hardDebt,
        };
      },
    },

    {
      id: "hard-sim-swap",
      tier: 3,
      build(r) {
        const n = NEIGHBORS_ES.dev;
        const scam = r.chance(0.5);
        const carrier = r.pick([{ name: "Hollow Mobile", slug: "hollowmobile" }, { name: "Mapleton Wireless", slug: "mapletonwireless" }]);
        const realDom = `${carrier.slug}.example`;
        const code = r.shortCode();
        const phoneModel = r.pick(["Pixelon 9", "Orbit X2", "Nova S5"]);
        const day = r.pick(["sábado", "domingo"]);
        const url = scam
          ? r.pick([
            `https://account.${realDom}.device-check.example/review`,
            `https://account.${lookDomain(r, carrier.slug)}/review`,
            `https://${carrier.slug}-support.example/review`,
          ])
          : `https://account.${realDom}/devices/review`;
        const owner = url.split("/")[2].split(".").slice(-2).join(".");
        return {
          neighbor: n,
          resident: `Dev dice: «Me llegó este mensaje de texto diciendo que pasaron mi número a un teléfono nuevo. Abrí el enlace y me pide que inicie sesión en mi cuenta de ${carrier.name}. Todavía no he escrito nada».`,
          channel: "text",
          from: code,
          body: `${carrier.name}: Su número se transfirió a un dispositivo nuevo (${phoneModel}) el ${day}. Si usted no hizo el cambio, revíselo ahora: ${url}`,
          history: [
            `Dev compró un ${phoneModel} nuevo en la tienda de ${carrier.name} el ${day}.`,
            `El sitio web de ${carrier.name} es ${realDom}.`,
          ],
          directory: [
            { name: `Tienda de ${carrier.name}, Main St`, contact: r.phone(), result: "«Estamos hasta el cuello con los cambios de equipo. ¿Puede esperar en línea?…» (Veinte minutos de jazz suave)." },
          ],
          puzzle: {
            kind: "link",
            tool: "DESCIFRAR ENLACE",
            required: true,
            prompt: "Selecciona la parte de la dirección que indica a quién pertenece realmente el sitio.",
            url,
            reward: scam
              ? `El sitio pertenece a ${owner}, no a ${realDom}. Los estafadores aprovecharon el cambio de teléfono de Dev para intentar robarle sus datos de acceso y apoderarse de su número.`
              : `El sitio pertenece a ${realDom}, el sitio oficial de ${carrier.name}. Es un aviso normal sobre el cambio de teléfono que hizo Dev.`,
          },
          scam,
          loss: r.money(900, 1800, 50),
          missedCost: `Dev reportó su propio cambio de teléfono como fraude. ${carrier.name} le bloqueó la línea durante dos días y perdió llamadas de proveedores justo cuando más entregas tenía.`,
          nextStep: scam
            ? {
              prompt: "¿Qué debería hacer Dev ahora?",
              options: [
                { text: `Cerrar la página, llamar a ${carrier.name} a un número de confianza para agregar un PIN de portabilidad y reenviar el mensaje al 7726`, correct: true, why: "Un PIN de portabilidad o un bloqueo del número hacen mucho más difícil transferirlo. Reportar el mensaje ayuda a la compañía telefónica a bloquearlo." },
                { text: "Iniciar sesión enseguida para comprobar que nadie más transfirió el número", why: "Si inicia sesión en esa página, entregará sus datos de acceso a quien hace la estafa. Ese es el primer paso para suplantar su SIM." },
                { text: "Responder STOP para dejar de recibir mensajes", why: "Responder confirma que el número está activo, y el enlace seguirá circulando." },
              ],
            }
            : {
              prompt: "¿Qué debería hacer Dev ahora?",
              options: [
                { text: "Llamar a la compañía telefónica y reportar una suplantación de SIM" },
                { text: "Reenviar el mensaje al 7726 y borrarlo" },
                { text: "Restablecer el teléfono nuevo a la configuración de fábrica por si acaso" },
              ],
            },
          tells: scam
            ? [
              `El enlace pertenece a ${owner}, no a ${realDom}.`,
              "Los estafadores envían mensajes como «se transfirió tu número» para engañar a quienes acaban de cambiar de teléfono.",
              "Si alguien roba tus datos de acceso a la compañía telefónica, puede transferir tu número y apoderarse de tus códigos bancarios.",
            ]
            : [
              `El enlace lleva a ${realDom}, el sitio oficial de ${carrier.name}.`,
              `Coincide con lo que hizo Dev: compró un ${phoneModel} nuevo el ${day}.`,
              "Las compañías telefónicas envían estos avisos para que puedas detectar una suplantación de SIM que no autorizaste.",
            ],
          tip: "Pide a tu compañía telefónica un PIN de portabilidad o un bloqueo del número. Para comprobar alertas de cambios de dispositivo, escribe tú la dirección del sitio oficial.",
          source: SOURCES.hardSimSwap,
        };
      },
    },
  ], 'es');
})();
