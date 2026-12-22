(() => {
  // Biblioteca activa del Bot.
  // Los comandos visibles conservan los nombres conocidos, sin necesitar el punto inicial.
  window.BotContent = [
{
  "id": "plan-ganancias",
  "title": "Plan de ganancias",
  "command": "plan de ganancias",
  "aliases": [
    "plan de compensacion",
    "plan de compensación",
    "plan de comisiones"
  ],
  "phrases": [
    "como funciona el plan de ganancias",
    "como funciona el plan de compensacion",
    "donde veo el plan de ganancias"
  ],
  "keywords": [],
  "blocks": [
    {
      "type": "text",
      "content": "Consultá la capacitación de la comunidad sobre el plan de ganancias. Para porcentajes, requisitos y condiciones vigentes, verificá el plan oficial de Nu Skin correspondiente a tu mercado. Los ingresos no están garantizados."
    },
    {
      "type": "link",
      "title": "Plan de ganancias · Skool",
      "url": "https://www.skool.com/teamelites/classroom/b6a88355?md=f22b7215daf14306b3d4883d14c82eee",
      "actionLabel": "Abrir capacitación",
      "resourceKind": "link"
    }
  ],
  "sourceFlow": "guia inicio"
},
  {
    "id": "catalogos",
    "title": "Catálogos",
    "command": "catalogo",
    "aliases": [
      "catálogo",
      "catalogos",
      "catálogos"
    ],
    "phrases": [
      "ver catalogo",
      "ver catálogo",
      "catalogo de productos",
      "catálogo de productos",
      "ver catalogos",
      "ver catálogos",
      "quiero ver el catalogo",
      "quiero ver el catálogo",
      "catalogo argentina",
      "catalogo chile",
      "catalogo colombia",
      "catalogo mexico",
      "catalogo peru",
      "catalogo europa"
    ],
    "keywords": [
      "mercado",
      "pais",
      "país"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Elegí el país o mercado cuyo catálogo querés consultar:"
      },
      {
        "type": "link",
        "title": "Argentina",
        "url": "https://catalogo.nuskin.com/argentina/catalogo-argentina/",
        "actionLabel": "Abrir catálogo",
        "resourceKind": "link",
        "country": "Argentina"
      },
      {
        "type": "link",
        "title": "Chile",
        "url": "https://catalogo.nuskin.com/chile/catalogo-chile-2026/",
        "actionLabel": "Abrir catálogo",
        "resourceKind": "link",
        "country": "Chile"
      },
      {
        "type": "link",
        "title": "Colombia",
        "url": "https://catalogo.nuskin.com/colombia/catalogo-colombia/",
        "actionLabel": "Abrir catálogo",
        "resourceKind": "link",
        "country": "Colombia"
      },
      {
        "type": "link",
        "title": "México",
        "url": "https://catalogo.nuskin.com/mexico/catalogo-mexico/",
        "actionLabel": "Abrir catálogo",
        "resourceKind": "link",
        "country": "México"
      },
      {
        "type": "link",
        "title": "Perú",
        "url": "https://catalogo.nuskin.com/peru/catalogo-peru/",
        "actionLabel": "Abrir catálogo",
        "resourceKind": "link",
        "country": "Perú"
      },
      {
        "type": "link",
        "title": "Europa · Feb 2026",
        "url": "assets/catalogos/catalogo-europa-02-2026.pdf",
        "actionLabel": "Abrir catálogo",
        "description": "Catálogo de productos · Europa",
        "resourceKind": "document",
        "market": "Europa"
      }
    ],
    "sourceFlow": "catalogo"
  },
  {
    "id": "galeria-oficial",
    "title": "Galería oficial",
    "command": "galeria oficial",
    "aliases": [
      "nuskin fotos oficial",
      "smugmug"
    ],
    "phrases": [],
    "keywords": [],
    "blocks": [
      {
        "type": "text",
        "content": "Acá tenés la galería oficial de Nu Skin para LATAM, con imágenes y materiales oficiales de productos."
      },
      {
        "type": "link",
        "title": "Galería oficial Nu Skin",
        "url": "https://nuskinsocial.smugmug.com/Social/LATAM/Productos",
        "actionLabel": "Abrir galería",
        "description": "Material oficial de productos · LATAM",
        "resourceKind": "link"
      }
    ],
    "sourceFlow": "galeria oficial"
  },
  {
    "id": "info-center",
    "title": "Info Center",
    "command": "info center",
    "aliases": [],
    "phrases": [],
    "keywords": [],
    "blocks": [
      {
        "type": "text",
        "content": "¿Sabes dónde consultar toda la información sobre incentivos, Viajes de Éxito, productos y mucho más?\n\nEn el Info Center podrás encontrar toda la información que necesitas, reunida en un solo lugar. 🙌"
      },
      {
        "type": "document",
        "title": "¿Cómo encontrarlo?",
        "sections": [
          {
            "title": "🌐 Página web",
            "body": "Dirígete a:\nPerfil → Volúmenes → Entrenamiento → Info Center"
          },
          {
            "title": "📱 Stela",
            "body": "Ingresa a:\nMás → Training → Info Center"
          }
        ]
      }
    ],
    "sourceFlow": "info center"
  },
  {
    "id": "loi",
    "title": "LOI",
    "command": "loi",
    "aliases": [
      "carta loi",
      "enviar loi",
      "hacer loi"
    ],
    "phrases": [
      "como hago la loi",
      "como hacer la loi",
      "necesito hacer la loi",
      "quiero enviar la loi",
      "donde esta la loi"
    ],
    "keywords": [
      "representante de marca",
      "carta loi",
      "oficina virtual"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "¡Perfecto!\nEnviar la carta LOI es la forma de avisarle a Nu Skin que iniciás el camino para convertirte en Representante de Marca. Es un paso muy simple, pero obligatorio, que se realiza desde la oficina virtual."
      },
      {
        "type": "link",
        "title": "LOI desde el móvil",
        "url": "https://youtu.be/cH_ngeghtHs",
        "actionLabel": "Abrir",
        "description": "Video tutorial",
        "resourceKind": "video"
      },
      {
        "type": "link",
        "title": "LOI desde PC",
        "url": "https://youtu.be/3wQ6hRFWzUs",
        "actionLabel": "Abrir",
        "description": "Video tutorial",
        "resourceKind": "video"
      }
    ],
    "sourceFlow": "loi"
  },
  {
    "id": "tramites",
    "title": "Trámites",
    "command": "tramites",
    "aliases": [
      "tramite",
      "tramites cobrar",
      "tramite cobrar",
      "cobrar comisiones",
      "cobro de comisiones"
    ],
    "phrases": [
      "como cobro mis comisiones",
      "como cobrar mis comisiones",
      "que tramites necesito para cobrar",
      "necesito cobrar comisiones"
    ],
    "keywords": [
      "comisiones",
      "documentacion",
      "documentos",
      "facturar"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Tengo la documentación de inicio y los trámites para cobrar comisiones organizados por país. Escribí el país junto al comando, por ejemplo: “tramites argentina”."
      },
      {
        "type": "document",
        "title": "Trámites disponibles",
        "sections": [
          {
            "title": "Argentina",
            "body": "Escribí: tramites argentina. Para ver solo el acuerdo, escribí: acuerdo argentina."
          },
          {
            "title": "Chile",
            "body": "Escribí: tramites chile. Para ver solo el acuerdo, escribí: acuerdo chile"
          },
          {
            "title": "Colombia",
            "body": "Escribí: tramites colombia. Para ver solo el acuerdo, escribí: acuerdo colombia"
          },
          {
            "title": "España",
            "body": "Escribí: tramites españa"
          },
          {
            "title": "Italia",
            "body": "Escribí: tramites italia"
          },
          {
            "title": "México",
            "body": "Escribí: tramites mexico. Para ver solo el acuerdo, escribí: acuerdo mexico."
          },
          {
            "title": "Perú",
            "body": "Escribí: tramites peru. Para ver solo el acuerdo, escribí: acuerdo peru"
          }
        ],
        "description": "Elegí el mercado que necesitás."
      }
    ],
    "sourceFlow": "tramites cobrar"
  },
  {
    "id": "tramites-argentina",
    "title": "Trámites · Argentina",
    "command": "tramites argentina",
    "commands": [
      "tramite argentina"
    ],
    "aliases": [
      "tramites Argentina",
      "tramite Argentina",
      "cobrar comisiones Argentina",
      "cobro comisiones Argentina"
    ,
      "acuerdo argentina"
    ],
    "phrases": [
      "como cobro en Argentina",
      "como cobrar comisiones en Argentina",
      "tramites para cobrar en Argentina",
      "que necesito para cobrar en Argentina",
      "como facturar en Argentina",
      "como emitir factura en Argentina",
      "como enviar factura en Argentina",
      "como hacer una factura en Argentina"
    ],
    "keywords": [
      "tramites",
      "comisiones",
      "documentacion",
      "factura",
      "monotributo",
      "ARCA",
      "cuestionario",
      "Argentina",
      "facturar",
      "emitir factura",
      "enviar factura"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Para habilitar el cobro de comisiones en Argentina, completá estas cuatro etapas. Necesitás tener monotributo activo y una cuenta bancaria a tu nombre. No se admiten cuentas digitales como Mercado Pago."
      },
      {
        "type": "document",
        "kicker": "ETAPA 1 DE 4",
        "title": "Acuerdo de Afiliado de Marca",
        "description": "Completá el formulario y adjuntá tu constancia de inscripción en ARCA.",
        "sections": [
          {
            "title": "Requisitos",
            "body": "Tenés que contar con monotributo activo y una cuenta bancaria a tu nombre. Las cuentas digitales, como Mercado Pago, no se admiten para el pago de comisiones."
          },
          {
            "title": "Documentación",
            "body": "Completá el formulario en línea del Acuerdo del Afiliado de Marca Independiente. Si la afiliación se registra a nombre de una empresa o entidad, completá también el Formato de Entidad de Negocio. Adjuntá la constancia de inscripción en ARCA cuando el formulario te la solicite."
          }
        ],
        "actions": [
          {
            "title": "Completar formulario",
            "description": "Acuerdo de Afiliado de Marca",
            "url": "https://zfrmz.com/QqcH0KVoFpKvJjVdNVMB"
          },
          {
            "title": "Completar Formato de Entidad de Negocio",
            "description": "Para cuentas registradas como empresa o entidad",
            "url": "https://zfrmz.com/3KXywLtWFXimpAkf08i7"
          },
          {
            "title": "Obtener constancia en ARCA",
            "description": "Constancia de inscripción",
            "url": "https://seti.afip.gob.ar/padron-puc-constancia-internet/ConsultaConstanciaAction.do"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 2 DE 4",
        "title": "Oficina Virtual",
        "description": "Realizá la capacitación obligatoria de Nu Skin.",
        "sections": [
          {
            "title": "Conceptos Básicos de las Políticas",
            "body": "Ingresá a la Oficina Virtual de Nu Skin, abrí la sección Entrenamientos y completá el curso “Conceptos Básicos de las Políticas”. El curso incluye un video y un cuestionario obligatorio."
          }
        ],
        "actions": [
          {
            "title": "Ingresar a la Oficina Virtual",
            "description": "Abrir capacitaciones de Nu Skin",
            "url": "https://www.nuskin.com/vgclient/#/trainings"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 3 DE 4",
        "title": "Pon a prueba tus conocimientos",
        "description": "Cuestionario obligatorio para habilitar el cobro de comisiones.",
        "sections": [
          {
            "title": "Requisito de Nu Skin",
            "body": "Después de realizar la capacitación, Nu Skin te solicitará completar y aprobar el cuestionario “Pon a prueba tus conocimientos”. Este requisito es necesario para quedar habilitado para cobrar tus comisiones."
          },
          {
            "title": "Guía de respuestas",
            "body": "Revisá las tres capturas como guía para responder correctamente el cuestionario."
          }
        ],
        "galleryTitle": "Ver cuestionario y respuestas",
        "items": [
          {
            "src": "/api/bot-assets/09875bdd9145c1b6ffa9ad97852f6ce8aa27b5e0726d2a3b1527210138684e59.png",
            "label": "Cuestionario · Parte 1",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/8ea6987080e225bf4380bd791c3456e927806830678fb24b2ef5b67dcadd778d.jpeg",
            "label": "Cuestionario · Parte 2",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/556a43ff951dc5e311edca673d87336ff6a6b5527f47d0cecbe6760619e59669.jpeg",
            "label": "Cuestionario · Parte 3",
            "mediaType": "image"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 4 DE 4",
        "title": "Cómo emitir y enviar tu factura",
        "description": "Facturá cuando hayas completado las etapas anteriores.",
        "sections": [
              {
                "title": "Antes de emitir",
                "body": "Consultá en Stella, dentro de Comisiones > Tax Documents, la descripción y el importe de la comisión que vas a facturar. Tené a mano tu número de ID AR. Si aparecen varias comisiones, revisá cada documento: la guía de Nu Skin indica una factura por cada comisión."
              },
              {
                "title": "1. Entrá a ARCA",
                "body": "Ingresá a ARCA con tu clave fiscal. Abrí Comprobantes en línea, hacé clic en tu nombre y elegí Generar comprobantes."
              },
              {
                "title": "2. Elegí el comprobante",
                "body": "Punto de venta a utilizar: seleccioná el habilitado para Factura en línea - Monotributo y asociado a tu domicilio fiscal. Si todavía no tenés uno, verificá si ARCA te lo asignó o habilitalo desde Administración de Puntos de Venta y Domicilios. El número no tiene que ser necesariamente 1.\nTipo de comprobante: factura C (para monotributistas)."
              },
              {
                "title": "3. Fechas y concepto",
                "body": "Fecha del comprobante: el día en que emitís la factura.\nConceptos a incluir: servicios.\nPeríodo desde/hasta: el período de la comisión que figura en Tax Documents (por ejemplo, del 01/MM/AAAA al último día de ese mes).\nVencimiento para el pago: la fecha de la factura, como indicaba el instructivo anterior. Luego tocá Continuar."
              },
              {
                "title": "4. Datos de Nu Skin",
                "body": "Condición frente al IVA del receptor: Responsable inscripto.\nCUIT de Nu Skin: 30-69083303-0 (30690833030). Verificá que ARCA muestre los datos de Nu Skin al ingresarlo.\nCondición de venta: contado.\nDejá el campo de remito en blanco y tocá Continuar."
              },
              {
                "title": "5. Detalle de la factura",
                "body": "Código: 001.\nProducto o servicio: copiá la descripción que figura en la factura de Tax Documents.\nCantidad: 1.\nUnidad de medida: unidad.\nPrecio unitario: el importe total de esa comisión. Luego tocá Continuar."
              },
              {
                "title": "6. Revisá y descargá",
                "body": "Comprobá todos los datos. Si encontrás un error, volvé al paso anterior y corregilo antes de confirmar. Confirmá la emisión. Si ARCA muestra otra confirmación de datos, revisala y confirmá; después descargá la factura en PDF."
              },
              {
                "title": "7. Enviá la factura",
                "body": "Adjuntá el PDF emitido por ARCA y envialo a facturas@nuskin.com.\nAsunto: Comisiones AR[tu número de ID].\nCuerpo: Buenos días, envío factura del AR[tu número de ID]. Muchas gracias.\nEl instructivo anterior estimaba una acreditación dentro de 72 horas hábiles desde que Nu Skin recibe la factura; el plazo puede variar."
              }
            ],
        "actions": [
          {
            "title": "Ver guía de Nu Skin para Tax Documents",
            "description": "Referencia visual para ubicar Tax Documents y enviar la factura (PDF)",
            "url": "/api/bot-assets/3fcf843de2056a6fbfb65a3227c1ab74865368071985349366a1763d7d75cd6e.pdf"
          }
        ]
      }
    ],
    "country": "Argentina",
    "sourceFlow": "tramites cobrar"
  },
  {
    "id": "tramites-chile",
    "title": "Trámites · Chile",
    "command": "tramites chile",
    "commands": [
      "tramite chile"
    ],
    "aliases": [
      "tramites Chile",
      "tramite Chile",
      "acuerdo afiliado Chile",
      "formato entidad de negocio Chile"
    ,
      "acuerdo chile"
    ],
    "phrases": [
      "como iniciar el negocio en Chile",
      "como completar el acuerdo de afiliado en Chile",
      "formulario de entidad de negocio Chile"
    ],
    "keywords": [
      "tramites",
      "documentacion",
      "inicio de negocio",
      "acuerdo afiliado",
      "entidad de negocio",
      "Chile"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Estos son los formularios para iniciar tu negocio en Chile. Completá el Acuerdo del Afiliado de Marca Independiente y, si la cuenta se registra a nombre de una empresa o entidad de negocio, completá también el Formato de Entidad de Negocio."
      },
      {
        "type": "document",
        "kicker": "DOCUMENTOS DE INICIO",
        "title": "Acuerdo del Afiliado de Marca Independiente",
        "description": "Formularios oficiales de inicio para Chile.",
        "sections": [
          {
            "title": "Acuerdo del Afiliado de Marca Independiente",
            "body": "Completá el acuerdo de afiliación correspondiente al mercado de Chile."
          },
          {
            "title": "Formato de Entidad de Negocio",
            "body": "Completá este formulario si la cuenta se registra a nombre de una empresa o entidad de negocio."
          }
        ],
        "actions": [
          {
            "title": "Completar Acuerdo de Afiliado",
            "description": "Formulario de afiliación — Chile",
            "url": "https://zfrmz.com/RjoouYeu6TW76uhJ14ZE"
          },
          {
            "title": "Completar Formato de Entidad de Negocio",
            "description": "Formulario para empresa o entidad — Chile",
            "url": "https://zfrmz.com/GkeAHuZiyO5HZGZVRd93"
          }
        ]
      }
    ],
    "country": "Chile",
    "sourceFlow": "tramites cobrar"
  },
  {
    "id": "tramites-colombia",
    "title": "Trámites · Colombia",
    "command": "tramites colombia",
    "commands": [
      "tramite colombia"
    ],
    "aliases": [
      "tramites Colombia",
      "tramite Colombia",
      "acuerdo afiliado Colombia",
      "formato entidad de negocio Colombia"
    ,
      "acuerdo colombia"
    ],
    "phrases": [
      "como iniciar el negocio en Colombia",
      "como completar el acuerdo de afiliado en Colombia",
      "formulario de entidad de negocio Colombia"
    ],
    "keywords": [
      "tramites",
      "documentacion",
      "inicio de negocio",
      "acuerdo afiliado",
      "entidad de negocio",
      "Colombia"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Estos son los formularios para iniciar tu negocio en Colombia. Completá el Acuerdo del Afiliado de Marca Independiente y, si la cuenta se registra a nombre de una empresa o entidad de negocio, completá también el Formato de Entidad de Negocio."
      },
      {
        "type": "document",
        "kicker": "DOCUMENTOS DE INICIO",
        "title": "Acuerdo del Afiliado de Marca Independiente",
        "description": "Formularios oficiales de inicio para Colombia.",
        "sections": [
          {
            "title": "Acuerdo del Afiliado de Marca Independiente",
            "body": "Completá el acuerdo de afiliación correspondiente al mercado de Colombia."
          },
          {
            "title": "Formato de Entidad de Negocio",
            "body": "Completá este formulario si la cuenta se registra a nombre de una empresa o entidad de negocio."
          }
        ],
        "actions": [
          {
            "title": "Completar Acuerdo de Afiliado",
            "description": "Formulario de afiliación — Colombia",
            "url": "https://zfrmz.com/rXj4wPGcUf4vcDvrubTH"
          },
          {
            "title": "Completar Formato de Entidad de Negocio",
            "description": "Formulario para empresa o entidad — Colombia",
            "url": "https://zfrmz.com/txSjvQYyY8IzmB0zhQLk"
          }
        ]
      }
    ],
    "country": "Colombia",
    "sourceFlow": "tramites cobrar"
  },
  {
    "id": "tramites-espana",
    "title": "Trámites · España",
    "command": "tramites espana",
    "commands": [
      "tramite espana"
    ],
    "aliases": [
      "tramites España",
      "tramite España",
      "cobrar comisiones España",
      "cobro comisiones España"
    ],
    "phrases": [
      "como cobro en España",
      "como cobrar comisiones en España",
      "tramites para cobrar en España",
      "que necesito para cobrar en España"
    ],
    "keywords": [
      "tramites",
      "comisiones",
      "cuenta bancaria",
      "deposito directo",
      "acuerdo distribuidor",
      "cuestionario",
      "España"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Para habilitar el cobro de comisiones en España, completá estas tres etapas. Necesitás una cuenta bancaria a tu nombre de un banco nacional. No se admiten cuentas digitales como N26, Revolut, Wise o similares."
      },
      {
        "type": "document",
        "kicker": "ETAPA 1 DE 3",
        "title": "Aceptar el Acuerdo al Distribuidor",
        "description": "Aceptá las políticas y condiciones desde tu cuenta de Nu Skin.",
        "sections": [
          {
            "title": "Dónde encontrarlo",
            "body": "Ingresá a tu cuenta de Nu Skin y abrí Volúmenes y My Workspace. Luego tocá tu nombre y aceptá la ventana emergente con las políticas y condiciones."
          }
        ],
        "galleryKicker": "GUÍA VISUAL",
        "galleryTitle": "Ver dónde aceptar el acuerdo",
        "items": [
          {
            "src": "/api/bot-assets/7b7aee3922cc9de41b4901879868b78584129d99fdb7875b38e4597ff70365f0.png",
            "label": "Aceptar el Acuerdo al Distribuidor",
            "mediaType": "image"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 2 DE 3",
        "title": "Registrar la cuenta bancaria",
        "description": "Informá la cuenta donde recibirás tus comisiones.",
        "sections": [
          {
            "title": "Requisitos de la cuenta",
            "body": "La cuenta bancaria debe estar a tu nombre y pertenecer a un banco nacional. No se admiten cuentas digitales como N26, Revolut, Wise o similares."
          },
          {
            "title": "Depósito directo",
            "body": "Ingresá a tu cuenta de Nu Skin, tocá tu nombre y abrí Perfil. Luego elegí Depósito Directo y completá los datos de tu banco y el código IBAN."
          }
        ],
        "galleryKicker": "GUÍA VISUAL",
        "galleryTitle": "Ver cómo registrar la cuenta",
        "items": [
          {
            "src": "/api/bot-assets/4e1e95518e5cc9ef65ad6f4f18e637661cc9773a937f39da8cac4260db8e20b5.png",
            "label": "Registrar cuenta bancaria",
            "mediaType": "image"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 3 DE 3",
        "title": "Pon a prueba tus conocimientos",
        "description": "Capacitación y cuestionario obligatorios para cobrar comisiones.",
        "sections": [
          {
            "title": "Capacitación obligatoria",
            "body": "Ingresá a Volúmenes y My Workspace, abrí Formaciones y seleccioná el curso “Conceptos Básicos sobre Normas”."
          },
          {
            "title": "Cuestionario",
            "body": "Después de la capacitación, Nu Skin te solicitará completar y aprobar el cuestionario. Este requisito es necesario para habilitar el cobro de tus comisiones. Revisá las cuatro capturas como guía para responderlo correctamente."
          },
          {
            "title": "Finalización",
            "body": "Cuando hayas completado las tres etapas, Nu Skin procesará la habilitación y las comisiones se depositarán automáticamente en tu cuenta bancaria."
          }
        ],
        "actions": [
          {
            "title": "Ingresar a la Oficina Virtual",
            "description": "Abrir formaciones de Nu Skin",
            "url": "https://www.nuskin.com/vgclient/#/trainings"
          }
        ],
        "galleryKicker": "CUESTIONARIO OBLIGATORIO",
        "galleryTitle": "Ver cuestionario y respuestas",
        "items": [
          {
            "src": "/api/bot-assets/4e96e32fc7c29285ab3297118ef024341e38e45cb4240e10bf121b0c87e364d0.jpeg",
            "label": "Cuestionario · Parte 1",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/5f78109e3e6a4ba832116c6997b0007f4dfc1038c9befb76b4e1f55070956da3.jpeg",
            "label": "Cuestionario · Parte 2",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/09875bdd9145c1b6ffa9ad97852f6ce8aa27b5e0726d2a3b1527210138684e59.png",
            "label": "Cuestionario · Parte 3",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/daa9e4e0b6f44f444d3bd854d5b90bd2e7d45dbdd9ba84e3a4c642322ff2c47c.png",
            "label": "Cuestionario · Parte 4",
            "mediaType": "image"
          }
        ]
      }
    ],
    "country": "España",
    "sourceFlow": "tramites cobrar"
  },
  {
    "id": "tramites-italia",
    "title": "Trámites · Italia",
    "command": "tramites italia",
    "commands": [
      "tramite italia"
    ],
    "aliases": [
      "tramites Italia",
      "tramite Italia",
      "cobrar comisiones Italia",
      "cobro comisiones Italia"
    ],
    "phrases": [
      "como cobro en Italia",
      "como cobrar comisiones en Italia",
      "tramites para cobrar en Italia",
      "que necesito para cobrar en Italia"
    ],
    "keywords": [
      "tramites",
      "comisiones",
      "acuerdo distribuidor",
      "cuestionario",
      "cuenta bancaria",
      "formulario bancario",
      "Italia"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Para habilitar el cobro de comisiones en Italia, completá estas tres etapas: aceptar el Acuerdo al Distribuidor, responder el cuestionario y enviar tus datos bancarios a Nu Skin."
      },
      {
        "type": "document",
        "kicker": "ETAPA 1 DE 3",
        "title": "Aceptar el Acuerdo al Distribuidor",
        "description": "Aceptá el acuerdo desde tu cuenta de Nu Skin.",
        "sections": [
          {
            "title": "Acuerdo obligatorio",
            "body": "Ingresá a tu cuenta de Nu Skin con tu usuario y contraseña. Buscá el Acuerdo al Distribuidor y aceptá sus términos para continuar con la habilitación del cobro de comisiones."
          }
        ],
        "actions": [
          {
            "title": "Ingresar a Nu Skin",
            "description": "Aceptar el Acuerdo al Distribuidor",
            "url": "https://www.nuskin.com/vgclient/#/trainings"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 2 DE 3",
        "title": "Completar el cuestionario",
        "description": "Respondé las preguntas obligatorias, que se encuentran en inglés.",
        "sections": [
          {
            "title": "Preguntas obligatorias",
            "body": "Después de aceptar el Acuerdo al Distribuidor, completá y aprobá las preguntas solicitadas por Nu Skin. El cuestionario para Italia se presenta en inglés."
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 3 DE 3",
        "title": "Enviar tus datos bancarios",
        "description": "Completá el formulario y envialo por correo a Nu Skin.",
        "sections": [
          {
            "title": "Formulario bancario",
            "body": "Descargá el formulario, completalo con tus datos bancarios y adjuntalo al correo."
          },
          {
            "title": "Dirección de envío",
            "body": "westeurope@nuskin.com"
          },
          {
            "title": "Modelo de correo",
            "body": "Gentile team Nu Skin,\n\ncon la presente desidero richiedere l’aggiornamento dei miei dati bancari per la ricezione dei pagamenti delle provvigioni. In allegato troverete il modulo compilato per la vostra elaborazione.\n\nVi chiedo gentilmente di confermare l’avvenuto aggiornamento o, in caso contrario, di indicarmi eventuali ulteriori informazioni necessarie.\n\nGrazie per la collaborazione.\nCordiali saluti,\n\n[Nombre y apellido]\n[Número ID]"
          }
        ],
        "actions": [
          {
            "title": "Descargar formulario bancario",
            "description": "Formulario para completar en PDF",
            "url": "/api/bot-assets/4a426b83e09ebe4fcaa79e02e6b72308aaa88a06508340a44591a885329fc779.pdf"
          }
        ]
      }
    ],
    "country": "Italia",
    "sourceFlow": "tramites cobrar"
  },
  {
    "id": "tramites-mexico",
    "title": "Trámites · México",
    "command": "tramites mexico",
    "commands": [
      "tramite mexico"
    ],
    "aliases": [
      "tramites México",
      "tramite México",
      "cobrar comisiones México",
      "cobro comisiones México"
    ,
      "acuerdo mexico"
    ],
    "phrases": [
      "como cobro en México",
      "como cobrar comisiones en México",
      "tramites para cobrar en México",
      "que necesito para cobrar en México"
    ],
    "keywords": [
      "tramites",
      "comisiones",
      "acuerdo afiliado",
      "SAT",
      "constancia fiscal",
      "cuestionario",
      "factura",
      "México"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Para habilitar el cobro de comisiones en México, completá estas cinco etapas. Necesitás una cuenta bancaria a tu nombre; no se admiten cuentas digitales para el pago de comisiones."
      },
      {
        "type": "document",
        "kicker": "ETAPA 1 DE 5",
        "title": "Completar el Acuerdo de Afiliado",
        "description": "Completá el formulario oficial de Nu Skin en línea.",
        "sections": [
          {
            "title": "Acuerdo de Afiliado de Marca",
            "body": "Completá el formulario en línea del mercado mexicano. Si la afiliación se registra como empresa o entidad, completá también el Formato de Entidad de Negocio."
          }
        ],
        "actions": [
          {
            "title": "Completar Acuerdo de Afiliado",
            "description": "Acuerdo del Afiliado de Marca Independiente — México",
            "url": "https://zfrmz.com/kvVQs6GvrLUvwfXHjwiq"
          },
          {
            "title": "Completar Formato de Entidad de Negocio",
            "description": "Para cuentas registradas como empresa o entidad — México",
            "url": "https://zfrmz.com/yLLbI0YokViEYiSXsxBM"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 2 DE 5",
        "title": "Completar correctamente el acuerdo",
        "description": "Seguí la guía para facilitar su aprobación.",
        "sections": [
          {
            "title": "Cómo completarlo",
            "body": "El Acuerdo de Afiliado actualizado se completa en línea. Usá esta guía como referencia complementaria y seguí las indicaciones del formulario oficial para enviarlo."
          }
        ],
        "actions": [
          {
            "title": "Abrir guía para completar el acuerdo",
            "description": "Instrucciones paso a paso",
            "url": "/api/bot-assets/97bec3ced436dde87eb27ff20cb674cf2870c8667b94aac35dffac824e22c646.pdf"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 3 DE 5",
        "title": "Pon a prueba tus conocimientos",
        "description": "Capacitación y cuestionario obligatorios para cobrar comisiones.",
        "sections": [
          {
            "title": "Capacitación obligatoria",
            "body": "Ingresá a la Oficina Virtual, abrí Entrenamientos y completá el curso “Conceptos Básicos de las Políticas”. El curso incluye un video."
          },
          {
            "title": "Cuestionario obligatorio",
            "body": "Después del video, respondé correctamente las cuatro preguntas para que el curso sea considerado aprobado. Este requisito debe completarse antes de enviar la documentación. Revisá las tres capturas como guía."
          }
        ],
        "actions": [
          {
            "title": "Ingresar a la Oficina Virtual",
            "description": "Abrir capacitaciones de Nu Skin",
            "url": "https://www.nuskin.com/vgclient/#/trainings"
          }
        ],
        "galleryKicker": "CUESTIONARIO OBLIGATORIO",
        "galleryTitle": "Ver cuestionario y respuestas",
        "items": [
          {
            "src": "/api/bot-assets/bdf261c1fe50022c0855e527a77ee44b0524076bf360a370117af055239064ea.jpeg",
            "label": "Cuestionario · Parte 1",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/4012d11483ab4d3bbcc5b3a30db4c99feb949cf9c9b0e5fbd9fbd3b33e40cbf2.jpeg",
            "label": "Cuestionario · Parte 2",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/c4027d70de068e1ba045ea66e61d48cb5d791ba54449ad6bdf33bfcd9736b2ed.jpeg",
            "label": "Cuestionario · Parte 3",
            "mediaType": "image"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 4 DE 5",
        "title": "Constancia de Situación Fiscal",
        "description": "Descargá la constancia y enviá la documentación.",
        "sections": [
          {
            "title": "Obtené la constancia",
            "body": "Ingresá al portal del SAT y descargá tu Constancia de Situación Fiscal actualizada."
          },
          {
            "title": "Documentos que tenés que enviar",
            "body": "Enviá la Constancia de Situación Fiscal actualizada y cualquier documentación adicional que Nu Skin te solicite a:\n\ndocumentos@nuskin.com"
          },
          {
            "title": "Asunto y cuerpo del correo",
            "body": "En el asunto indicá tu número de ID MX…\n\nEn el cuerpo escribí: “Envío documentación para el cobro de comisiones”."
          }
        ],
        "actions": [
          {
            "title": "Obtener constancia en el SAT",
            "description": "Abrir portal oficial del SAT",
            "url": "https://www.sat.gob.mx/aplicacion/login/53027/genera-tu-constancia-de-situacion-fiscal"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 5 DE 5",
        "title": "Cómo emitir y enviar tu factura",
        "description": "Facturá después de completar los requisitos anteriores.",
        "sections": [
          {
            "title": "Prepará la factura",
            "body": "Consultá tus comisiones en Stela, dentro de Documentos, Impuestos o Tax Documents. Allí encontrarás los datos necesarios para emitir la factura."
          },
          {
            "title": "Enviá la factura",
            "body": "Consultá la guía para emitir y enviar correctamente tu factura.\n\nEnviála a:\n\nfcomisionesmex@nuskin.com\n\nEn el asunto indicá tu número de ID MX…"
          }
        ],
        "actions": [
          {
            "title": "Abrir guía para enviar tu factura",
            "description": "Instrucciones paso a paso en PDF",
            "url": "/api/bot-assets/4e8b85077caa8a85108c961bfee2a92a2cc99f11fd56b55e3eaf9202d18f86a9.pdf"
          }
        ]
      }
    ],
    "country": "México",
    "sourceFlow": "tramites cobrar"
  },
  {
    "id": "tramites-peru",
    "title": "Trámites · Perú",
    "command": "tramites peru",
    "commands": [
      "tramite peru"
    ],
    "aliases": [
      "tramites Perú",
      "tramite Perú",
      "cobrar comisiones Perú",
      "cobro comisiones Perú"
    ,
      "acuerdo peru"
    ],
    "phrases": [
      "como cobro en Perú",
      "como cobrar comisiones en Perú",
      "tramites para cobrar en Perú",
      "que necesito para cobrar en Perú"
    ],
    "keywords": [
      "tramites",
      "comisiones",
      "RUC",
      "SUNAT",
      "detracciones",
      "acuerdo afiliado",
      "deposito comisiones",
      "cuestionario",
      "factura",
      "Perú"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Para cobrar tus comisiones en Perú, completá estas seis etapas. La guía inicial te ayudará a preparar tu RUC, tu cuenta de detracciones y la documentación requerida."
      },
      {
        "type": "document",
        "kicker": "ETAPA 1 DE 6",
        "title": "Proceso de Cobro de Comisiones",
        "description": "Revisá la guía completa antes de preparar los documentos.",
        "sections": [
          {
            "title": "Qué incluye la guía",
            "body": "La guía explica los documentos que tenés que presentar, los regímenes de SUNAT, la generación de la cuenta de detracciones, el envío de documentos y las capacitaciones del Centro de Aprendizaje."
          },
          {
            "title": "Antes de continuar",
            "body": "Generá tu cuenta de detracciones y verificá qué régimen corresponde a tu RUC. Utilizarás los datos proporcionados por el Banco de la Nación y SUNAT para completar los documentos siguientes."
          }
        ],
        "actions": [
          {
            "title": "Abrir guía del proceso de cobro",
            "description": "Proceso completo para Perú",
            "url": "/api/bot-assets/5bc97737202e7bace3f0415cbaa3ccde57ef8b720e828ee6b25f838fa877791c.pdf"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 2 DE 6",
        "title": "Acuerdo de Afiliado de Marca",
        "description": "Completá el formulario oficial en línea.",
        "sections": [
          {
            "title": "Prepará el acuerdo",
            "body": "Completá el formulario en línea del mercado peruano. Si la afiliación se registra como empresa o entidad, completá también el Formato de Entidad de Negocio."
          }
        ],
        "actions": [
          {
            "title": "Completar Acuerdo de Afiliado",
            "description": "Acuerdo del Afiliado de Marca Independiente — Perú",
            "url": "https://zfrmz.com/7pbw5Kx1NTr9Bwh87SRs"
          },
          {
            "title": "Completar Formato de Entidad de Negocio",
            "description": "Para cuentas registradas como empresa o entidad — Perú",
            "url": "https://zfrmz.com/N2MKpxzi9JznYJLpdMZE"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 3 DE 6",
        "title": "Formato de depósito de comisiones",
        "description": "Completá el formulario con los datos bancarios y tributarios.",
        "sections": [
          {
            "title": "Cómo completarlo",
            "body": "Descargá e imprimí el formato. Completalo utilizando los datos brindados por el Banco de la Nación y SUNAT. Cuando termines, tomá una fotografía clara del documento."
          }
        ],
        "actions": [
          {
            "title": "Descargar formato de depósito",
            "description": "Formulario para completar",
            "url": "/api/bot-assets/1c492a85c8e7eb48b6ebd1302f0fa4b67819d50c9f7d54eba5246df7e3f14fea.pdf"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 4 DE 6",
        "title": "Enviar la documentación",
        "description": "Enviá el Formato de depósito de comisiones completo a Nu Skin. El acuerdo se completa en línea.",
        "sections": [
          {
            "title": "Documentos que tenés que enviar",
            "body": "Completá el Acuerdo de Afiliado de Marca en el formulario en línea. Adjuntá a este correo una fotografía clara del Formato de depósito de comisiones completo."
          },
          {
            "title": "Dirección de envío",
            "body": "documentos@nuskin.com"
          },
          {
            "title": "Asunto y cuerpo del correo",
            "body": "En el asunto indicá tu número de ID PE…\n\nEn el cuerpo escribí: “Envío documentación para el cobro de comisiones”."
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 5 DE 6",
        "title": "Pon a prueba tus conocimientos",
        "description": "Capacitación y cuestionario obligatorios antes de facturar.",
        "sections": [
          {
            "title": "Capacitación obligatoria",
            "body": "Ingresá a la Oficina Virtual, abrí Entrenamientos y completá el curso “Conceptos Básicos de las Políticas”. El curso incluye un video."
          },
          {
            "title": "Cuestionario obligatorio",
            "body": "Después del video, completá y aprobá el cuestionario solicitado por Nu Skin. Revisá las tres capturas como guía para responderlo correctamente."
          }
        ],
        "actions": [
          {
            "title": "Ingresar a la Oficina Virtual",
            "description": "Abrir capacitaciones de Nu Skin",
            "url": "https://www.nuskin.com/vgclient/#/trainings"
          }
        ],
        "galleryKicker": "CUESTIONARIO OBLIGATORIO",
        "galleryTitle": "Ver cuestionario y respuestas",
        "items": [
          {
            "src": "/api/bot-assets/bdf261c1fe50022c0855e527a77ee44b0524076bf360a370117af055239064ea.jpeg",
            "label": "Cuestionario · Parte 1",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/4012d11483ab4d3bbcc5b3a30db4c99feb949cf9c9b0e5fbd9fbd3b33e40cbf2.jpeg",
            "label": "Cuestionario · Parte 2",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/c4027d70de068e1ba045ea66e61d48cb5d791ba54449ad6bdf33bfcd9736b2ed.jpeg",
            "label": "Cuestionario · Parte 3",
            "mediaType": "image"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 6 DE 6",
        "title": "Enviar tus facturas",
        "description": "Enviá tu factura cuando hayas completado las etapas anteriores.",
        "sections": [
          {
            "title": "Dirección de envío",
            "body": "perufacturas@nuskin.com"
          },
          {
            "title": "Asunto del correo",
            "body": "Indicá tu número de ID PE… en el asunto."
          },
          {
            "title": "Acreditación",
            "body": "Una vez que Nu Skin reciba tu factura, el depósito de las comisiones se realiza dentro de las 24 horas hábiles indicadas."
          }
        ]
      }
    ],
    "country": "Perú",
    "sourceFlow": "tramites cobrar"
  },
  {
    "id": "primera-venta",
    "title": "Primera venta",
    "command": "primera venta",
    "aliases": [
      "mi primera venta",
      "hacer primera venta",
      "primera compra cliente"
    ],
    "phrases": [
      "como hago mi primera venta",
      "como hacer mi primera venta",
      "necesito hacer una primera venta",
      "como doy de alta un cliente para comprar"
    ],
    "keywords": [
      "dar de alta cliente",
      "acompanar compra",
      "cliente nuevo"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Accede al video donde aprenderás a dar de alta un cliente y acompañarlo con su primera compra!"
      },
      {
        "type": "link",
        "title": "Tutorial · Primera venta",
        "url": "https://www.youtube.com/watch?v=-9zpcx1_Mt8",
        "actionLabel": "Abrir",
        "description": "Dar de alta un cliente y acompañarlo con su primera compra.",
        "resourceKind": "video"
      }
    ],
    "sourceFlow": "primera venta"
  },
  {
    "id": "info-argentina",
    "title": "Info Argentina",
    "command": "info argentina",
    "aliases": [
      "argentina",
      "nuskin argentina",
      "informacion argentina",
      "info nuskin argentina"
    ],
    "phrases": [
      "necesito informacion de argentina",
      "datos de nuskin argentina",
      "contacto nuskin argentina",
      "codigos de productos argentina",
      "seguimiento de pedido argentina",
      "catalogo argentina",
      "flyers argentina"
    ],
    "keywords": [
      "argentina",
      "catalogo",
      "pedidos",
      "andreani",
      "contacto",
      "call center",
      "productos",
      "flyers"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Encontrá información útil del mercado de Argentina: seguimiento de pedidos, contactos de Nu Skin, códigos de productos, catálogo y materiales de venta."
      },
      {
        "type": "document",
        "kicker": "PEDIDOS",
        "title": "Seguimiento de pedidos",
        "description": "Consultá el número de guía y seguí el envío.",
        "sections": [
          {
            "title": "Obtené el número de guía",
            "body": "Ingresá a nuskin.com con el usuario y contraseña de la persona que realizó el pedido. Abrí su perfil y elegí Historial de pedidos."
          },
          {
            "title": "Seguí el envío",
            "body": "El número de guía suele habilitarse entre 72 y 96 horas después de realizar el pedido. Copialo e ingresalo en el sitio de Andreani para consultar el estado y la fecha estimada de entrega."
          }
        ],
        "actions": [
          {
            "title": "Seguir pedido en Andreani",
            "description": "Abrir el sitio oficial",
            "url": "https://www.andreani.com/"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "CONTACTOS",
        "title": "Nu Skin Argentina",
        "description": "Teléfonos, correos y accesos útiles.",
        "sections": [
          {
            "title": "Call Center",
            "body": "+54 11 5984-1871\nLunes a viernes, de 11:00 a 21:00."
          },
          {
            "title": "Envío de documentación",
            "body": "documentos@nuskin.com"
          },
          {
            "title": "Facturas y cobro de comisiones",
            "body": "facturas@nuskin.com"
          },
          {
            "title": "CUIT de Nu Skin",
            "body": "30-69083303-0"
          }
        ],
        "actions": [
          {
            "title": "Chatear con un operador",
            "description": "Ayuda de Nu Skin Argentina",
            "url": "https://www.nuskin.com/content/nuskin/es_AR/corporate/help/chat.html"
          },
          {
            "title": "Ingresar al Centro de Aprendizaje",
            "description": "Capacitaciones de Nu Skin",
            "url": "https://www.nuskin.com/vgclient/#/trainings"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "PRODUCTOS",
        "title": "Códigos de productos",
        "description": "Códigos rápidos para pedidos y suscripciones.",
        "sections": [
          {
            "title": "Collagen+",
            "body": "Suscripción: 23002344\nPack de 3: 23130445\nPack de 6: 23130446\nPack de 12: 23130440"
          },
          {
            "title": "LumiSpa",
            "body": "LumiSpa RoseGold: 23130436\nLumiSpa: 23130433"
          },
          {
            "title": "Kit Inicio 500",
            "body": "LumiSpa 23130433 + Pack de 6 Collagen+ 23130446"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "MATERIALES",
        "title": "Materiales de venta",
        "description": "Consultá flyers con precios para compartir.",
        "sections": [
          {
            "title": "Flyers con precios",
            "body": "Abrí la colección de materiales para consultar productos y compartir información con tus clientes."
          }
        ],
        "actions": [
          {
            "title": "Ver flyers con precios",
            "description": "Materiales para compartir",
            "url": "https://photos.google.com/share/AF1QipMm7cIg5467sYlFZTOj3QvkgjtfHzBAtNlW3XLvQ2UBEnrO4ODa9jl9cqoNZVWtoQ?key=ejk3Z1dfcnV5VFo1MmIySy03V19JejFBVTVXR3F3"
          }
        ]
      }
    ],
    "country": "Argentina",
    "sourceFlow": "nuskin argentina"
  },
  {
  "id": "estrategia-colageno-europa",
  "title": "Estrategia Colágeno Europa",
  "command": "estrategia colageno europa",
  "aliases": [
    "colageno europa",
    "estrategia collagen europa",
    "estrategia collagen+ europa",
    "pack 3 colagenos europa"
  ],
  "phrases": [
    "como hago la estrategia de colageno en europa",
    "como armo el pack de 3 colagenos en europa",
    "como hacer la oferta de colageno europa"
  ],
  "keywords": [
    "europa",
    "colageno",
    "collagen",
    "15 descuento",
    "stela",
    "pack 3",
    "oferta"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "estrategia-colageno-europa",
      "title": "Estrategia Colágeno Europa",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "Estrategia Colageno Europa"
},
  {
  "id": "como-usar",
  "title": "Cómo usar",
  "command": "como usar",
  "aliases": [
    "cómo usar",
    "uso de tecnologias",
    "usar tecnologias",
    "como se usa"
  ],
  "phrases": [
    "como uso mis tecnologias",
    "quiero aprender a usar mi dispositivo",
    "como se usan las tecnologias"
  ],
  "keywords": [
    "boost",
    "lumispa",
    "lumi spa",
    "facial spa",
    "wellspa",
    "well spa",
    "face wash 180"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "index",
      "title": "Guías de productos",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "COMO USAR"
},
  {
  "id": "como-usar-boost",
  "title": "Cómo usar · Boost",
  "command": "como usar boost",
  "commands": [
    "como usar ageloc boost"
  ],
  "aliases": [
    "boost",
    "ageloc boost"
  ],
  "phrases": [
    "como uso boost",
    "como uso ageloc boost",
    "como se usa boost",
    "como se usa ageloc boost"
  ],
  "keywords": [
    "como usar",
    "Boost",
    "boost",
    "ageloc boost",
    "serum"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "como-usar-boost",
      "title": "Cómo usar · Boost",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "COMO USAR",
  "hidden": true
},
  {
  "id": "como-usar-lumispa",
  "title": "Cómo usar · LumiSpa",
  "command": "como usar lumi spa",
  "commands": [
    "como usar lumispa",
    "como usar lumi"
  ],
  "aliases": [
    "lumi spa",
    "lumispa",
    "lumi"
  ],
  "phrases": [
    "como uso lumi spa",
    "como uso lumispa",
    "como uso lumi",
    "como se usa lumi spa",
    "como se usa lumispa",
    "como se usa lumi"
  ],
  "keywords": [
    "como usar",
    "LumiSpa",
    "lumi spa",
    "lumispa",
    "lumi",
    "carga"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "como-usar-lumispa",
      "title": "Cómo usar · LumiSpa",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "COMO USAR",
  "hidden": true
},
  {
  "id": "como-usar-facial-spa",
  "title": "Cómo usar · Facial Spa",
  "command": "como usar facial spa",
  "commands": [
    "como usar galvanica facial",
    "como usar galvanic facial"
  ],
  "aliases": [
    "facial spa",
    "galvanica facial",
    "galvanic facial"
  ],
  "phrases": [
    "como uso facial spa",
    "como uso galvanica facial",
    "como uso galvanic facial",
    "como se usa facial spa",
    "como se usa galvanica facial",
    "como se usa galvanic facial"
  ],
  "keywords": [
    "como usar",
    "Facial Spa",
    "facial spa",
    "galvanica facial",
    "galvanic facial",
    "geles faciales"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "como-usar-facial-spa",
      "title": "Cómo usar · Facial Spa",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "COMO USAR",
  "hidden": true
},
  {
  "id": "como-usar-wellspa",
  "title": "Cómo usar · WellSpa",
  "command": "como usar well spa",
  "commands": [
    "como usar wellspa",
    "como usar wellspa io"
  ],
  "aliases": [
    "well spa",
    "wellspa",
    "wellspa io"
  ],
  "phrases": [
    "como uso well spa",
    "como uso wellspa",
    "como uso wellspa io",
    "como se usa well spa",
    "como se usa wellspa",
    "como se usa wellspa io"
  ],
  "keywords": [
    "como usar",
    "WellSpa",
    "well spa",
    "wellspa",
    "wellspa io"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "como-usar-wellspa",
      "title": "Cómo usar · WellSpa",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "COMO USAR",
  "hidden": true
},
  {
  "id": "como-usar-face-wash-180",
  "title": "Cómo usar · Face Wash 180",
  "command": "como usar face wash 180",
  "commands": [
    "como usar face wash"
  ],
  "aliases": [
    "face wash 180",
    "face wash"
  ],
  "phrases": [
    "como uso face wash 180",
    "como uso face wash",
    "como se usa face wash 180",
    "como se usa face wash"
  ],
  "keywords": [
    "como usar",
    "Face Wash 180",
    "face wash 180",
    "face wash"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "como-usar-face-wash-180",
      "title": "Cómo usar · Face Wash 180",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "COMO USAR",
  "hidden": true
},
  {
    "id": "fichas-tecnicas",
    "title": "Fichas técnicas",
    "command": "fichas tecnicas",
    "aliases": ["fichas técnicas", "ficha tecnica", "ficha técnica", "ver fichas", "documentacion tecnica", "documentación técnica", "pip", "pips"],
    "phrases": ["quiero ver las fichas técnicas", "dónde están las fichas técnicas", "buscar ficha de producto", "fichas en italiano", "fichas en inglés", "fichas en portugués"],
    "keywords": ["fichas tecnicas", "documentacion tecnica", "fichas de producto"],
    "blocks": [
      {"type": "text", "content": "Para buscar un PDF, escribí «ficha técnica» seguido del nombre del producto. Iris te muestra la versión en español y los otros idiomas disponibles."}
    ],
    "sourceFlow": "FICHAS TECNICAS",
    "hidden": true
  },
  {
  "id": "box-colageno",
  "title": "Box Colágeno",
  "command": "box colageno",
  "aliases": [
    "box colágeno",
    "box collagen",
    "box collagen+",
    "colageno",
    "colágeno",
    "collagen",
    "collagen+"
  ],
  "phrases": [
    "quiero informacion del colageno",
    "necesito material de colageno",
    "precios de colageno",
    "testimonios de colageno",
    "ficha tecnica colageno"
  ],
  "keywords": [
    "beauty focus collagen",
    "precios",
    "testimonios",
    "papers",
    "ficha tecnica",
    "asesorar"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "box-colageno",
      "title": "Box Colágeno",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "BOX COLAGENO OK"
},
  {
  "id": "asesorar-lumispa",
  "title": "Cómo asesorar LumiSpa",
  "command": "como asesorar lumi spa",
  "commands": [
    "como asesorar lumispa"
  ],
  "aliases": [
    "asesorar lumi",
    "asesorar lumispa",
    "asesoria lumispa",
    "vender lumispa"
  ],
  "phrases": [
    "como asesoro lumispa",
    "como vender lumispa",
    "como le explico lumispa a una clienta",
    "que le digo a una clienta de lumispa"
  ],
  "keywords": [
    "lumispa",
    "asesorar",
    "cliente",
    "cierre",
    "promo",
    "antes y despues"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "asesorar-lumispa",
      "title": "Cómo asesorar LumiSpa",
      "description": "Abrir en Contenido"
    }
  ],
  "sourceFlow": "Como asesorar Lumi Spa"
},
  {
    "id": "comunidad-llamadas",
    "title": "Comunidad y llamadas",
    "command": "comunidad ok",
    "commands": [
      "llamada"
    ],
    "aliases": [
      "comunidad",
      "llamadas",
      "reuniones",
      "zoom",
      "llamadas ok"
    ],
    "phrases": [
      "como entro a la comunidad",
      "donde son las llamadas",
      "cual es el horario de las llamadas",
      "link de zoom",
      "zoom de comunidad",
      "horarios comunidad"
    ],
    "keywords": [
      "comunidad",
      "zoom",
      "horarios",
      "lunes",
      "reuniones"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Accede al video donde aprenderas a utilizar la comunidad de la mejor manera..."
      },
      {
        "type": "link",
        "title": "Cómo usar la comunidad",
        "url": "https://www.youtube.com/watch?v=DWh6Jr4XwIc",
        "actionLabel": "Abrir",
        "description": "Video tutorial",
        "resourceKind": "video"
      },
      {
        "type": "document",
        "title": "Llamadas de comunidad",
        "sections": [
          {
            "title": "Horarios y acceso",
            "body": "El encuentro es en VIVO en Comunidad y por Zoom:\n\nCHEQUEA TU HORARIO\n\n👉🏼 LUNES\n15 PM  🇪🇺 Madrid\n10 AM  🇦🇷 🇨🇱   Argentina/Chile\n8 AM  🇨🇴 🇵🇪  Cancún/Perú/Col\n7 AM  🇲🇽       CDMX\n\nÚnase a las reuniones de Zoom aquí:\n\nID de reunión: 811 8079 1343\n\nCódigo de acceso: COMUNIDAD\n\nEl link  siempre será el mismo"
          }
        ]
      },
      {
        "type": "link",
        "title": "Entrar al Zoom",
        "url": "https://us06web.zoom.us/j/81180791343?pwd=hYgMfglRgyTCYcWTMGGqOUNSSmG1Bd.1",
        "actionLabel": "Abrir",
        "description": "Link permanente de la comunidad"
      }
    ],
    "sourceFlow": [
      "comunidad ok",
      "llamadas ok"
    ]
  },
  {
    "id": "stela",
    "title": "Stela",
    "command": "stela",
    "aliases": [
      "estela",
      "app stela",
      "descargar stela"
    ],
    "phrases": [
      "donde descargo stela",
      "como descargar stela",
      "necesito la app stela"
    ],
    "keywords": [
      "android",
      "iphone",
      "app",
      "aplicacion"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Descargá Stela según tu dispositivo:"
      },
      {
        "type": "link",
        "title": "Stela · Android",
        "url": "https://play.google.com/store/apps/details?id=com.nuskin.sol",
        "actionLabel": "Abrir",
        "description": "Google Play"
      },
      {
        "type": "link",
        "title": "Stela · iPhone",
        "url": "https://apps.apple.com/es/app/nu-skin-stela/id1569407043",
        "actionLabel": "Abrir",
        "description": "App Store"
      }
    ],
    "sourceFlow": "STELA"
  },
  {
    "id": "vera",
    "title": "Vera",
    "command": "vera",
    "aliases": [
      "app vera",
      "descargar vera"
    ],
    "phrases": [
      "donde descargo vera",
      "como descargar vera",
      "necesito la app vera"
    ],
    "keywords": [
      "android",
      "iphone",
      "app",
      "aplicacion"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Descargá Vera según tu dispositivo:"
      },
      {
        "type": "link",
        "title": "Vera · Android",
        "url": "https://play.google.com/store/apps/details?id=com.nuskin.vera",
        "actionLabel": "Abrir",
        "description": "Google Play"
      },
      {
        "type": "link",
        "title": "Vera · iPhone",
        "url": "https://apps.apple.com/es/app/nu-skin-vera/id1569408041",
        "actionLabel": "Abrir",
        "description": "App Store"
      }
    ],
    "sourceFlow": "VERA"
  },
{
    "id": "oportunidad-negocio",
    "title": "Oportunidad de negocio",
    "command": "oportunidad de negocio",
    "aliases": [
      "presentar oportunidad",
      "presentacion de negocio",
      "presentación de negocio",
      "imagenes oportunidad",
      "imágenes oportunidad"
    ],
    "phrases": [
      "quiero presentar la oportunidad de negocio",
      "como presentar el negocio",
      "material para presentar el negocio",
      "secuencia de oportunidad de negocio"
    ],
    "keywords": [
      "oportunidad",
      "negocio",
      "network marketing",
      "presentacion",
      "ingresos",
      "emprender"
    ],
    "blocks": [
      {
        "type": "opportunity-gallery",
        "title": "Ver material",
        "items": [
          {
            "src": "/assets/iris/oportunidad-negocio/01-network-marketing.jpg",
            "label": "1 de 8 · ¿Por qué el network marketing es el mejor modelo de negocio?"
          },
          {
            "src": "/assets/iris/oportunidad-negocio/02-libertad-de-tiempo.jpg",
            "label": "2 de 8 · Libertad de tiempo real"
          },
          {
            "src": "/assets/iris/oportunidad-negocio/03-ingresos-residuales.jpg",
            "label": "3 de 8 · Ingresos residuales"
          },
          {
            "src": "/assets/iris/oportunidad-negocio/04-tu-oficina-es-el-mundo.jpg",
            "label": "4 de 8 · Tu oficina es el mundo"
          },
          {
            "src": "/assets/iris/oportunidad-negocio/05-sin-techo-de-ingresos.jpg",
            "label": "5 de 8 · Sin techo de ingresos"
          },
          {
            "src": "/assets/iris/oportunidad-negocio/06-emprende-sin-riesgo.jpg",
            "label": "6 de 8 · Emprende sin riesgo"
          },
          {
            "src": "/assets/iris/oportunidad-negocio/07-tu-mente-es-tu-activo.jpg",
            "label": "7 de 8 · Tu mente es el activo más rentable"
          },
          {
            "src": "/assets/iris/oportunidad-negocio/08-no-es-para-todos.jpg",
            "label": "8 de 8 · El Network Marketing no es para todos"
          }
        ]
      }
    ],
    "sourceFlow": "OPORTUNIDAD DE NEGOCIO"
  },
  {
    "id": "crear-oferta",
    "title": "Crear una oferta",
    "command": "crear una oferta",
    "aliases": [
      "oferta",
      "crear oferta",
      "hacer una oferta",
      "oferta stela"
    ],
    "phrases": [
      "como creo una oferta",
      "como hacer una oferta en stela",
      "quiero crear una oferta",
      "como armo una oferta"
    ],
    "keywords": [
      "stela",
      "oferta",
      "producto",
      "lumispa"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "🗨️Excelente !!! ya te envío un enlace para que aprendas a  crear la oferta de tu producto.\nLos pasos del siguiente video es con el dispositivo LUMI SPA, pero puedes aplicar una oferta con cualquier producto...\n\nVamos a ello💪"
      },
      {
        "type": "link",
        "title": "Tutorial · Crear una oferta",
        "url": "https://youtube.com/shorts/3rwf04s2WHE?feature=share",
        "actionLabel": "Abrir",
        "description": "El ejemplo usa LumiSpa, pero el procedimiento puede aplicarse a otros productos.",
        "resourceKind": "video"
      }
    ],
    "sourceFlow": "OFERTA"
  },
  {
    "id": "crear-nuevo-id",
    "title": "Crear nuevo ID",
    "command": "crear nuevo id",
    "aliases": [
      "nuevo id",
      "crear id",
      "nuevo cliente",
      "dar de alta id"
    ],
    "phrases": [
      "como creo un nuevo id",
      "como crear un id",
      "como doy de alta un cliente",
      "crear id de cliente"
    ],
    "keywords": [
      "cliente",
      "miembro",
      "afiliado",
      "alta"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "🤖💬Vamos a ver un video de como generar  ID a un nuevo cliente / miembro o afiliado"
      },
      {
        "type": "link",
        "title": "Tutorial · Crear nuevo ID",
        "url": "/api/bot-assets/03730b48c8edecdce583e806d3d7f435e482ea58ac158982f8e7a69977c2a265.mp4",
        "actionLabel": "Abrir",
        "description": "Alta de cliente, miembro o afiliado",
        "resourceKind": "video"
      },
      {
        "type": "text",
        "content": "Te recomiendo pedirle a la persona, los datos que te solicita el formulario para darla de alta tú!\n\nLuego le envías el usuario y contraseña que creaste para que pueda realizar su compra 😉"
      }
    ],
    "sourceFlow": "NUEVO ID"
  },
  {
    "id": "navegar-pagina",
    "title": "Navegar página",
    "command": "navegar pagina",
    "aliases": [
      "navegar página",
      "navegar web",
      "pagina nuskin",
      "página nuskin",
      "web nuskin"
    ],
    "phrases": [
      "como navegar la pagina",
      "como navegar la página",
      "como busco precios en nuskin",
      "como veo el stock",
      "donde veo los puntos de un producto"
    ],
    "keywords": [
      "nuskin.com",
      "stock",
      "precios",
      "puntos",
      "web"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Te comparto este tutorial para aprender a navegar la página web, a encontrar los precios, a saber si hay stock, cuántos puntos da un producto, etc.\n\n¡Espero que te sirva!"
      },
      {
        "type": "link",
        "title": "Tutorial · Navegar la página",
        "url": "https://youtu.be/EZmxBEfsm5M",
        "actionLabel": "Abrir",
        "description": "Precios, stock, puntos y navegación.",
        "resourceKind": "video"
      }
    ],
    "sourceFlow": "navegar pagina"
  },
  {
    "id": "cancelacion-pedidos",
    "title": "Cancelación de pedidos",
    "command": "cancelacion de pedido",
    "aliases": ["cancelación de pedido", "cancelacion de pedidos", "cancelar pedido", "cancelar pedidos"],
    "phrases": ["como cancelar un pedido", "quiero cancelar mi pedido", "guia para cancelar pedido"],
    "keywords": ["cancelacion", "pedido", "devolver", "ventana de 15 minutos"],
    "blocks": [
      {"type":"text","content":"Te comparto la guía visual para cancelar un pedido. Abrila para verla en grande y descargar la imagen."},
      {"type":"download-image","title":"Guía de cancelación de pedidos","description":"Pasos, ventana de 15 minutos y recomendaciones.","src":"/assets/cancelacion-pedidos.jpg","filename":"guia-cancelacion-pedidos.jpg","mediaType":"image","resourceKind":"guide"}
    ],
    "sourceFlow": "CANCELACIÓN DE PEDIDOS"
  },
  {
    "id": "cambio-miembro-afiliado",
    "title": "Cambio de miembro a afiliado de marca",
    "command": "cambio miembro afiliado",
    "aliases": [
      "pasar de miembro a afiliado de marca",
      "pasar de cliente preferente a afiliado de marca",
      "convertirme en afiliado de marca",
      "cambiar tipo de cuenta"
    ],
    "phrases": [],
    "keywords": [
      "cambio de cuenta",
      "cuenta de miembro",
      "afiliado de marca",
      "afiliada de marca",
      "cliente preferente",
      "perfil de la cuenta",
      "tipo de cuenta",
      "conviertete",
      "brand affiliate"
    ],
    "blocks": [
      {
        "type": "text",
        "content": "Te comparto la guía para cambiar una cuenta existente de Miembro/Cliente Preferente a Afiliado de Marca en la web de Nu Skin. Abrí la imagen para verla en grande y descargarla.\n\nImportante: Nu Skin revisa la solicitud y, una vez aprobada, actualiza la cuenta."
      },
      {
        "type": "download-image",
        "title": "Guía · De miembro a afiliado de marca",
        "description": "Paso a paso para hacer el cambio desde la página web.",
        "src": "/assets/iris/tramites/cambio-miembro-afiliado-marca.jpg",
        "filename": "guia-cambio-miembro-afiliado-de-marca.jpg",
        "mediaType": "image",
        "resourceKind": "guide"
      }
    ],
    "sourceFlow": "CAMBIO MIEMBRO A AFILIADO DE MARCA"
  },
  {
    "id": "cambio-cliente-miembro-colombia",
    "title": "Cambio de cliente a miembro · Colombia",
    "command": "cambio cliente miembro",
    "aliases": [
      "cambio cliente a miembro",
      "cambio de cliente a miembro",
      "cliente a miembro",
      "pasar de cliente a miembro",
      "como realizar un cambio de cliente a miembro",
      "hazte miembro en colombia"
    ],
    "phrases": [],
    "keywords": ["cambio de cliente a miembro", "hacerte miembro", "link de membresia", "patrocinador", "colombia"],
    "country": "Colombia",
    "blocks": [
      {
        "type": "text",
        "content": "Esta guía muestra cómo pasar una cuenta de Cliente a Miembro en la página de Nu Skin para Colombia. El patrocinador debe enviar el enlace de membresía y acompañar al cliente durante el proceso. Abrí la imagen para verla en grande y descargarla."
      },
      {
        "type": "download-image",
        "title": "Guía · De cliente a miembro (Colombia)",
        "description": "Paso a paso para cambiar la cuenta con ayuda del patrocinador.",
        "src": "/assets/iris/tramites/cambio-cliente-miembro-colombia.jpg",
        "filename": "guia-cambio-cliente-miembro-colombia.jpg",
        "mediaType": "image",
        "resourceKind": "guide",
        "country": "Colombia"
      }
    ],
    "sourceFlow": "CAMBIO CLIENTE A MIEMBRO COLOMBIA"
  },
  {
    "id": "verificar-datos-cuenta",
    "title": "Cómo verificar tus datos · Email y teléfono",
    "command": "verificar tus datos",
    "aliases": [
      "verificar email y telefono",
      "verificar correo y telefono",
      "verificar mi correo electronico",
      "verificar mi numero de telefono"
    ],
    "phrases": [],
    "keywords": ["verificacion de datos", "verificar email", "verificar telefono", "verificar cuenta", "codigo de verificacion", "mi perfil"],
    "blocks": [
      {
        "type": "text",
        "content": "Te comparto la guía para verificar el correo electrónico y el número de teléfono de tu cuenta de Nu Skin desde Mi Perfil. Abrí la imagen para verla en grande y descargarla."
      },
      {
        "type": "download-image",
        "title": "Guía · Verificar email y teléfono",
        "description": "Pasos para confirmar tus datos con los códigos recibidos por email y SMS.",
        "src": "/assets/iris/tramites/verificar-email-telefono.jpg",
        "filename": "guia-verificar-email-telefono.jpg",
        "mediaType": "image",
        "resourceKind": "guide"
      }
    ],
    "sourceFlow": "VERIFICAR EMAIL Y TELÉFONO"
  },
{
  "id": "como-usar-galvanic-spa",
  "title": "Cómo usar · Galvanic Spa",
  "command": "como usar galvanic spa",
  "aliases": [
    "como usar galvanica",
    "como usar galvanicspa",
    "uso galvanic spa"
  ],
  "phrases": [
    "como se usa galvanic spa",
    "como se usa galvanica"
  ],
  "keywords": [
    "galvanic",
    "galvanica",
    "geles"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "galvanic-usage",
      "title": "Uso y preguntas · Galvanic Spa"
    }
  ]
},
{
  "id": "como-usar-collagen",
  "title": "Cómo usar · Collagen+",
  "command": "como usar collagen+",
  "aliases": [
    "como usar colageno",
    "como tomar colageno",
    "como preparar collagen+"
  ],
  "phrases": [
    "como se prepara collagen+",
    "como se toma el colageno"
  ],
  "keywords": [
    "collagen+",
    "colageno",
    "preparacion"
  ],
  "blocks": [
    {
      "type": "content-link",
      "guideId": "collagen-usage",
      "title": "Uso y preguntas · Collagen+"
    }
  ]
}
  ];

  window.BotCommandCatalog = [
{
  "command": "plan de ganancias",
  "topicId": "plan-ganancias",
  "label": "Plan de ganancias"
},
  {
    "command": "loi",
    "topicId": "loi",
    "label": "LOI"
  },
  {
    "command": "tramites",
    "topicId": "tramites",
    "label": "Trámites"
  },
  {
    "command": "cambio miembro afiliado",
    "topicId": "cambio-miembro-afiliado",
    "label": "De miembro a afiliado de marca"
  },
  {
    "command": "cambio cliente miembro",
    "topicId": "cambio-cliente-miembro-colombia",
    "label": "De cliente a miembro · Colombia"
  },
  {
    "command": "verificar tus datos",
    "topicId": "verificar-datos-cuenta",
    "label": "Verificar email y teléfono"
  },
  {
    "command": "primera venta",
    "topicId": "primera-venta",
    "label": "Primera venta"
  },
  {
    "command": "info argentina",
    "topicId": "info-argentina",
    "label": "Info Argentina"
  },
  {
    "command": "estrategia colageno europa",
    "topicId": "estrategia-colageno-europa",
    "label": "Estrategia Colágeno Europa"
  },
  {
    "command": "como usar",
    "topicId": "como-usar",
    "label": "Cómo usar"
  },
  {
    "command": "box colageno",
    "topicId": "box-colageno",
    "label": "Box Colágeno"
  },
  {
    "command": "como asesorar lumi spa",
    "topicId": "asesorar-lumispa",
    "label": "Cómo asesorar LumiSpa"
  },
  {
    "command": "comunidad ok",
    "topicId": "comunidad-llamadas",
    "label": "Comunidad"
  },
  {
    "command": "llamada",
    "topicId": "comunidad-llamadas",
    "label": "Llamadas"
  },
  {
    "command": "stela",
    "topicId": "stela",
    "label": "Stela"
  },
  {
    "command": "vera",
    "topicId": "vera",
    "label": "Vera"
  },
  {
    "command": "oportunidad de negocio",
    "topicId": "oportunidad-negocio",
    "label": "Oportunidad de negocio"
  },
  {
    "command": "crear una oferta",
    "topicId": "crear-oferta",
    "label": "Crear una oferta"
  },
  {
    "command": "crear nuevo id",
    "topicId": "crear-nuevo-id",
    "label": "Crear nuevo ID"
  },
  {
    "command": "navegar pagina",
    "topicId": "navegar-pagina",
    "label": "Navegar página"
  }
];
})();

