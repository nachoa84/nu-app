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
        "type": "text",
        "content": "Creá en Stela una oferta de 3 Collagen+ con un 15 % de descuento y compartila con tu cliente."
      },
      {
        "type": "document",
        "kicker": "ETAPA 1 DE 3",
        "title": "Producto y descuento",
        "description": "Prepará la oferta de 3 Collagen+.",
        "sections": [
          {
            "title": "Cómo funciona",
            "body": "El pack de 3 Collagen+ no existe como producto independiente en la tienda de Nu Skin. Para ofrecerlo, tenés que crear en Stela una oferta con 3 unidades y aplicar un 15 % de descuento."
          },
          {
            "title": "Código para España",
            "body": "Seleccioná el producto con el código 85892208."
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 2 DE 3",
        "title": "Crear la oferta en Stela",
        "description": "Configurá las unidades y aplicá el descuento.",
        "sections": [
          {
            "title": "Configuración",
            "body": "Creá una nueva oferta, agregá 3 unidades de Collagen+ y aplicá el 15 % de descuento. Al finalizar, generá el enlace de la oferta."
          }
        ],
        "actions": [
          {
            "title": "Ver video tutorial",
            "description": "Cómo crear la oferta en Stela",
            "url": "https://youtube.com/shorts/NYtC3fUyHz8?feature=share"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "ETAPA 3 DE 3",
        "title": "Enviar la oferta al cliente",
        "description": "Compartí el enlace y explicá cómo ingresar.",
        "sections": [
          {
            "title": "Cliente nuevo",
            "body": "Pedile su nombre, correo y teléfono para completar el alta de su cuenta. Luego compartile el enlace de la oferta y las indicaciones para ingresar."
          },
          {
            "title": "Cliente existente",
            "body": "Si ya tiene una cuenta, enviale el enlace de la oferta e indicá que ingrese con sus credenciales habituales."
          },
          {
            "title": "Importante",
            "body": "El descuento se mostrará cuando la persona ingrese desde el enlace específico de la oferta que le enviaste."
          }
        ]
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
        "type": "text",
        "content": "Elegí la tecnología o producto que querés aprender a usar. Podés escribir cualquiera de estas opciones:"
      },
      {
        "type": "document",
        "title": "Cómo usar",
        "sections": [
          {
            "title": "ageLOC Boost",
            "body": "Escribí: como usar boost"
          },
          {
            "title": "ageLOC LumiSpa",
            "body": "Escribí: como usar lumispa"
          },
          {
            "title": "ageLOC Facial Spa",
            "body": "Escribí: como usar facial spa"
          },
          {
            "title": "ageLOC WellSpa",
            "body": "Escribí: como usar wellspa"
          },
          {
            "title": "Face Wash 180",
            "body": "Escribí: como usar face wash 180"
          }
        ],
        "description": "Guías prácticas para aprender a usar cada tecnología o producto."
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
        "type": "text",
        "content": "Prepará tu ageLOC Boost y seguí esta guía para realizar correctamente una sesión de 2 minutos."
      },
      {
        "type": "document",
        "kicker": "GUÍA DE USO",
        "title": "ageLOC Boost",
        "description": "Preparación, aplicación y cuidados importantes.",
        "sections": [
          {
            "title": "Antes del primer uso",
            "body": "Podés tomarte fotografías del rostro antes de comenzar y repetirlas con el paso de los días para observar los cambios.\n\nCargá completamente el dispositivo hasta que la luz deje de parpadear. La carga inicial puede demorar entre 10 y 14 horas."
          },
          {
            "title": "Aplicación",
            "body": "Usalo sobre el rostro limpio, después del tónico.\n\n1. Deslizá el dedo hacia arriba sobre el dispositivo para encenderlo.\n2. Colocá 3 gotas de serum en el cabezal.\n3. Distribuí el serum sobre una mitad del rostro.\n4. Volvé a deslizar el dedo hacia arriba para iniciar la sesión.\n5. Trabajá esa mitad durante 1 minuto, hasta que deje de vibrar.\n6. Repetí el procedimiento en la otra mitad del rostro."
          },
          {
            "title": "Después de la sesión",
            "body": "No retires el serum. Masajeá suavemente hasta que se absorba y continuá con tu rutina habitual: hidratante y, durante el día, protector solar.\n\nUsalo una vez por día. La sesión completa dura 2 minutos."
          },
          {
            "title": "Cuidados importantes",
            "body": "El dispositivo vibra durante el uso. No es sumergible: no lo mojes ni lo sumerjas.\n\nSi se detiene mientras lo deslizás, verificá que el cabezal tenga suficiente serum para mantener el contacto con la piel."
          }
        ],
        "actions": [
          {
            "title": "Ver video de uso",
            "description": "Movimientos y aplicación de Boost",
            "url": "https://youtu.be/wNyuhIH03u4"
          }
        ]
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
        "type": "text",
        "content": "Prepará tu ageLOC LumiSpa y consultá los videos para aprender los movimientos y la forma correcta de uso."
      },
      {
        "type": "document",
        "kicker": "GUÍA DE USO",
        "title": "ageLOC LumiSpa",
        "description": "Carga inicial, seguimiento y videos explicativos.",
        "sections": [
          {
            "title": "Antes del primer uso",
            "body": "Podés tomarte fotografías del rostro de frente y de ambos lados antes de comenzar. Repetilas después de los primeros usos, a los días y a las semanas, para observar el progreso."
          },
          {
            "title": "Carga inicial",
            "body": "Conectá el dispositivo hasta que la luz deje de parpadear. La primera carga puede tardar entre 10 y 14 horas."
          },
          {
            "title": "Cuándo volver a cargarlo",
            "body": "No hace falta cargarlo todos los días. Cuando se encienda la luz naranja, normalmente después de varias semanas de uso, volvé a realizar una carga completa."
          }
        ],
        "actions": [
          {
            "title": "Ver videos de uso",
            "description": "Lista de reproducción de LumiSpa",
            "url": "https://www.youtube.com/playlist?list=PLUWelFQi1Qz4fSnq78FGfhUm4bvz6xZXD"
          }
        ]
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
        "type": "text",
        "content": "Seguí esta guía para preparar, utilizar y limpiar tu ageLOC Facial Spa."
      },
      {
        "type": "document",
        "kicker": "GUÍA DE USO",
        "title": "ageLOC Facial Spa",
        "description": "Preparación, funcionamiento y cuidados.",
        "sections": [
          {
            "title": "Antes de comenzar",
            "body": "Podés fotografiar las zonas que vas a tratar antes de la primera sesión y repetir las fotos con el paso de los días para observar el progreso."
          },
          {
            "title": "Frecuencia y preparación",
            "body": "Utilizá el dispositivo junto con los geles faciales transparente y azul. La guía recomienda realizar el tratamiento de 2 a 3 veces por semana y mantener una buena hidratación."
          },
          {
            "title": "Cómo saber si está funcionando",
            "body": "El dispositivo no vibra ni emite calor. Durante la sesión produce un sonido cada 10 segundos; después de 5 minutos emite un sonido más largo y se apaga.\n\nLa pantalla debe permanecer encendida. Sujetá los bordes plateados con la mano húmeda y utilizalo sobre la piel humedecida para mantener el contacto."
          },
          {
            "title": "Uso en otra persona",
            "body": "Si realizás el tratamiento a otra persona, mantené húmeda la mano que sostiene el dispositivo y tocá su piel con la otra mano durante toda la sesión para cerrar el circuito."
          },
          {
            "title": "Limpieza",
            "body": "Después de usarlo, retirá el excedente de gel con un paño húmedo y secá el dispositivo con una toalla limpia."
          }
        ],
        "actions": [
          {
            "title": "Ver video de uso",
            "description": "Tutorial de Facial Spa",
            "url": "https://youtu.be/g8C-j9PfueQ"
          }
        ]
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
        "type": "text",
        "content": "Prepará tu ageLOC WellSpa iO y elegí la rutina que querés realizar: Revitaliza, Recupera o Restablece."
      },
      {
        "type": "document",
        "kicker": "ANTES DE COMENZAR",
        "title": "Preparación y seguimiento",
        "description": "Registrá tu punto de partida y conocé el dispositivo.",
        "sections": [
          {
            "title": "Fotografías",
            "body": "Antes de comenzar, podés fotografiar las zonas que vas a tratar: de frente, de ambos costados y de espalda. Repetí las fotos después de las primeras sesiones y con el paso de las semanas para observar el progreso."
          },
          {
            "title": "Medidas",
            "body": "También podés medir y anotar distintas zonas del abdomen, piernas, brazos y caderas para compararlas más adelante."
          },
          {
            "title": "Tres rutinas",
            "body": "WellSpa iO permite realizar tres rutinas diferentes. Cada una utiliza movimientos y productos específicos."
          }
        ],
        "actions": [
          {
            "title": "Ver video de uso",
            "description": "Tutorial de WellSpa iO",
            "url": "https://youtu.be/kEaTX6b0RMk"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "RUTINA 1",
        "title": "Revitaliza",
        "description": "Rutina con Body Serum para el cuidado de la piel.",
        "sections": [
          {
            "title": "Producto",
            "body": "Utilizá WellSpa iO junto con Body Serum."
          },
          {
            "title": "Objetivo de la rutina",
            "body": "Esta rutina está orientada a mejorar la apariencia, suavidad e hidratación de la piel mediante el masaje corporal."
          }
        ],
        "galleryKicker": "GUÍA VISUAL",
        "galleryTitle": "Ver rutina Revitaliza",
        "items": [
          {
            "src": "/api/bot-assets/f6bd35061252b46cfcc9251a4cc40d22feb17693114bf84e73f737cdcddea451.jpeg",
            "label": "Revitaliza · Parte 1",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/beb348862f8007d482e02995e31ea49ab2f0f538e2a80abb04ce06be30e8f869.jpeg",
            "label": "Revitaliza · Parte 2",
            "mediaType": "image"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "RUTINA 2",
        "title": "Recupera",
        "description": "Masaje corporal antes o después de la actividad física.",
        "sections": [
          {
            "title": "Producto",
            "body": "Utilizá WellSpa iO junto con Body Activating Gel."
          },
          {
            "title": "Antes de ejercitarte",
            "body": "Realizá el masaje como preparación previa a la actividad física."
          },
          {
            "title": "Después de ejercitarte",
            "body": "Utilizá la rutina como masaje posterior para favorecer una sensación de relajación y recuperación en los músculos trabajados."
          }
        ],
        "galleryKicker": "GUÍA VISUAL",
        "galleryTitle": "Ver rutina Recupera",
        "items": [
          {
            "src": "/api/bot-assets/c83b726135bff0061c10e0f308bdfef82c97c6d1fcd4724b2ae66206fa6b2316.jpeg",
            "label": "Recupera · Parte 1",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/3964f2995396cf8f55cf4a2c1a5c838137b49b4c5dc239cc9be879dbb1385faf.jpeg",
            "label": "Recupera · Parte 2",
            "mediaType": "image"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "RUTINA 3",
        "title": "Restablece",
        "description": "Rutina de masaje orientada al bienestar y la relajación.",
        "sections": [
          {
            "title": "Producto",
            "body": "Utilizá WellSpa iO junto con Body Activating Gel."
          },
          {
            "title": "Objetivo de la rutina",
            "body": "Esta rutina combina movimientos de masaje orientados a favorecer la relajación, el bienestar y una sensación de ligereza corporal."
          }
        ],
        "galleryKicker": "GUÍA VISUAL",
        "galleryTitle": "Ver rutina Restablece",
        "items": [
          {
            "src": "/api/bot-assets/1442bc74657d4103065a8f00b4c51c0ebefc50dfb85d08427a524e892277b685.jpeg",
            "label": "Restablece · Parte 1",
            "mediaType": "image"
          },
          {
            "src": "/api/bot-assets/9122c8bdac58759ac1df1ef8764b32958aa502fc43599dd8bdf2a7c7b808550f.jpeg",
            "label": "Restablece · Parte 2",
            "mediaType": "image"
          }
        ]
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
        "type": "text",
        "content": "Consultá esta guía visual para aprender a utilizar Face Wash 180 correctamente."
      },
      {
        "type": "document",
        "kicker": "GUÍA DE USO",
        "title": "Face Wash 180",
        "description": "Instrucciones visuales de aplicación.",
        "sections": [
          {
            "title": "Cómo utilizarlo",
            "body": "Abrí la guía visual y seguí las indicaciones de aplicación paso a paso."
          }
        ],
        "galleryKicker": "GUÍA VISUAL",
        "galleryTitle": "Ver instrucciones de uso",
        "items": [
          {
            "src": "/api/bot-assets/2f547148a45fc71700942a8cee95b7e2b0d72f3c66d7f1101fc78164d7b1caf9.jpeg",
            "label": "Cómo usar Face Wash 180",
            "mediaType": "image"
          }
        ]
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
      "ficha tecnica colageno",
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
        "type": "text",
        "content": "Encontrá en un solo lugar los principales materiales de Beauty Focus Collagen+: capacitación, asesoramiento, precios, testimonios y documentación técnica."
      },
      {
        "type": "document",
        "kicker": "CAPACITACIÓN",
        "title": "Conocé el producto",
        "description": "Aprendé las características principales de Collagen+.",
        "sections": [
          {
            "title": "Capacitación de producto",
            "body": "Mirá esta capacitación para conocer mejor Beauty Focus Collagen+ antes de comenzar a asesorar."
          }
        ],
        "actions": [
          {
            "title": "Ver capacitación",
            "description": "Video de Beauty Focus Collagen+",
            "url": "https://youtu.be/QJvzYmBs1Hg"
          }
        ]
      },
            {
        "type": "document",
        "kicker": "ASESORAMIENTO",
        "title": "Guía para asesorar",
        "description": "Secuencia propuesta de Asesoramiento Colágeno. Adaptala a tu forma de comunicarte.",
            "collapsible": true,
        "sections": [
          {
            "category": "GENERAL",
            "title": "RC1 · Primer contacto",
            "body": "Un placer saludarte y asesorarte aquí [Nombre] ☺️\nCuéntame si ya tomaste algún colágeno? ¿Qué te gustaría mejorar incorporando este suplemento?",
            "note": "Reemplazá [Nombre] antes de enviar.",
            "copyable": true
          },
          {
            "category": "GENERAL",
            "title": "RC2 · Enviar video",
            "body": "Te dejo este video para que lo veas tranqui! ¡Es súper cortito! Y me dejo a disposición para asesorarte personalizado y enviarte más info ♡",
            "note": "Adjuntar el video correspondiente desde tus respuestas guardadas.",
            "copyable": true
          },
          {
            "category": "GENERAL",
            "title": "RC3 · ¿Para qué sirve Collagen Plus?",
            "body": "🧐Para qué sirve Collagen Plus?\nCollagen + es el único del mercado que se absorbe hasta el 99% (versus 3-6% de absorción de los otros) logrando los siguientes beneficios:\n\n🍊 fortalecimiento y crecimiento de uñas, cabello y huesos\n🚀Aumento de elastina en la piel\n🙌🏻Disminución de las arrugas\n✅Incremento del ácido hialurónico\n➖ disminuye celulitis\n\n💆🏼‍♀️Es rejuvenecedor desde adentro hacia afuera!\n¿Te imaginas tus cambios? 😍",
            "note": "Podés adjuntar imágenes según lo que la potencial clienta quiera mejorar, utilizando el stock de antes y después.",
            "copyable": true
          },
          {
            "category": "GENERAL",
            "title": "RC4 · ¿Por qué este colágeno es diferente?",
            "body": "PORQUE ESTE COLÁGENO ES DIFERENTE?\n\nPor sus ingredientes 😉\n\n🧡Uno de ellos es el Verisol: Este es un péptido bioactivo que estimula las células de la piel para que produzcan colágeno y elastina. Pudiendo así reducir las arrugas y aumentar la elasticidad y firmeza de la piel\n\n🧡Otro de sus componentes es la Luteína La cual es un potente carotenoide antioxidante, que protege la piel de diversos factores de estrés oxidativo, entre ellos la luz azul.\n\n🧡También contiene fitoceramidas las cuales actúan como barrera para mantener la humectación de la piel. Una Piel humectada es una piel mas saludable y joven.\n\n🧬 Algo que también lo hace único en el mercado es que los péptidos que lo componen son muy pequeños y eso hace que se absorba con mayor facilidad.",
            "note": "Adjuntar el video de la explicación del Colágeno Hidrolizado.",
            "copyable": true
          },
          {
            "category": "LATAM",
            "title": "RC5 · Presentar duración y packs",
            "body": "Te cuento que el pote dura 30 tomas! ¡Ósea un mes!\nTe recomiendo comprometerte a tomarlos mínimo 3 meses para poder ver resultados extraordinarios. Te paso promo de Packs de 3 - 6 colágenos que tienen descuentos especiales y cuotas sin interés 👇dime cuál te interesa 😊",
            "note": "Adjuntar la placa de precios correspondiente al país consultado.",
            "copyable": true
          },
          {
            "category": "LATAM",
            "title": "RC6 · Quiere comprar",
            "body": "🗣️ ¡Te cuento que la compra es súper fácil!\nTe pido tus datos para crear el código de cliente y te envío el paso a paso para suscribirte!\nY luego el producto te llega a tu domicilio a los 7 días hábiles aprox!",
            "copyable": true
          },
          {
            "category": "LATAM",
            "title": "RC7 · Antes y después",
            "body": "Fotos de Antes y después para enviarles si así lo requieren.",
            "note": "Adjuntar las imágenes correspondientes desde las respuestas guardadas.",
            "copyable": false
          },
          {
            "category": "EUROPA",
            "title": "RC5 · Presentar duración y packs — Europa",
            "body": "Te cuento la caja de Colágeno trae 30 sticks, se consume 1 por día! Ósea te será un mes!\n\nSi bien por suscribirte al envío mensual tiene un 10% de Dto!\n\nTe recomiendo comprometerte a tomarlos mínimo 3 meses para poder ver resultados extraordinarios.\nTe paso promo de Packs de 3 cajas de colágenos para 3 meses de tratamiento que tienen descuentos especial del 15% y cuotas sin interés 👇dime cuál te interesa 😊",
            "copyable": true
          }
        ]
      },
      {
        "type": "document",
        "kicker": "PRECIOS",
        "title": "Precios por mercado",
        "description": "Consultá flyers con precios organizados por país.",
        "sections": [
          {
            "title": "Antes de compartir un precio",
            "body": "Primero preguntale a la persona qué le gustaría mejorar y realizá un asesoramiento breve. Después compartí el flyer correspondiente a su mercado."
          },
          {
            "title": "Cierre de la conversación",
            "body": "Luego de enviar el precio, podés preguntar: “¿Qué te parece?” o “¿Te gustaría aprovechar la promoción?”."
          }
        ],
        "actions": [
          {
            "title": "Ver precios por mercado",
            "description": "Flyers organizados por país",
            "url": "https://photos.app.goo.gl/dsjn9iJgwsVJMtw86"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "TESTIMONIOS",
        "title": "Antes y después",
        "description": "Fotos, videos y testimonios para consultar.",
        "sections": [
          {
            "title": "Cómo organizarlos",
            "body": "Descargá únicamente los materiales que necesites y guardalos en un álbum de tu teléfono, por ejemplo “Antes y después · Collagen+”."
          }
        ],
        "actions": [
          {
            "title": "Ver testimonios",
            "description": "Fotos, videos y antes/después",
            "url": "https://drive.google.com/drive/folders/1TnsiJtMO7R-yIkVvy9wIE7Qj0Zc-5hM7?usp=sharing"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "DOCUMENTACIÓN",
        "title": "Fichas técnicas y estudios",
        "description": "Documentación técnica disponible de Collagen+.",
        "sections": [
          {
            "title": "Fichas técnicas",
            "body": "Consultá las fichas de producto correspondientes a Latinoamérica y Europa."
          },
          {
            "title": "Estudios",
            "body": "También podés consultar el informe científico disponible en inglés y el boletín clínico en español."
          }
        ],
        "actions": [
          {
            "title": "Ficha técnica · Latinoamérica",
            "description": "Información del producto",
            "url": "/api/bot-assets/6ad525fc49b180e60b1da0b1e5b6637979ecd66f98918d060ae832ac9d3aca45.pdf"
          },
          {
            "title": "Ficha técnica · Europa",
            "description": "Información del producto en español",
            "url": "/api/bot-assets/a2032b0a402fbb73742f1f864c791b7585c1c01ca933e33fc832a9eac20c0798.pdf"
          },
          {
            "title": "Informe científico · Inglés",
            "description": "Documentación científica disponible",
            "url": "/api/bot-assets/ac22f70433e35e0e104bcb1e030a313ac37a47913b920f34977ef2631c5c46a2.pdf"
          },
          {
            "title": "Boletín clínico · Español",
            "description": "Informe clínico en español",
            "url": "/api/bot-assets/0b8e1af100bb4914db51b7ef889664777844ccb6f662d211e708ffcac39a2930.pdf"
          }
        ]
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
        "type": "text",
        "content": "Mini manual para acompañar una conversación de asesoramiento de LumiSpa."
      },
      {
        "type": "document",
        "kicker": "MENSAJE 1 DE 5",
        "title": "Iniciar la conversación",
        "description": "Conocé a la clienta y su rutina actual.",
        "sections": [
          {
            "title": "Objetivo",
            "body": "Iniciá la conversación para saber más de la clienta: si actualmente tiene una rutina de limpieza y por qué le interesó LumiSpa."
          },
          {
            "title": "Mensaje sugerido",
            "body": "¡Hola, hermosa! 💙 Antes de pasarte toda la información, contame:\n\n¿Tenés alguna rutina de limpieza ahora?\n¿Qué te gustaría mejorar de tu piel en este momento? ✨"
          },
          {
            "title": "Siguiente paso",
            "body": "Enseguida podés enviarle información técnica para que tenga material para leer."
          }
        ]
      },
      {
        "type": "document",
        "kicker": "MENSAJE 2 DE 5",
        "title": "Información esencial de LumiSpa",
        "description": "Compartí los beneficios principales y esperá su respuesta.",
        "sections": [
          {
            "title": "Mensaje sugerido",
            "body": "Mientras me respondés, te dejo lo básico de LumiSpa 💦✨\n\nEs un dispositivo que:\n\n• Limpia y trata la piel en 2 minutos.\n• Se usa bajo la ducha.\n• Mejora la textura, los poros y la luminosidad.\n• Es suave, práctico e higiénico.\n• Da resultados visibles desde la primera semana.\n• Tiene 8 beneficios en un solo paso."
          },
          {
            "title": "Importante",
            "body": "Después de enviar la información y la placa con los beneficios, esperá su respuesta antes de continuar."
          }
        ],
        "actions": [
          {
            "title": "Ver placa de apoyo LumiSpa",
            "description": "Beneficios de LumiSpa",
            "url": "/api/bot-assets/77fa3276fe668110c078d3ee34db2a26a812bf918d2b72eeba4434dea7985f7b.jpeg"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "MENSAJE 3 DE 5",
        "title": "Antes y después",
        "description": "Compartí experiencias y materiales de clientas.",
        "sections": [
          {
            "title": "Mensaje sugerido",
            "body": "🔥 Te comparto algunos antes y después reales de clientas para que puedas ver la diferencia."
          },
          {
            "title": "Material disponible",
            "body": "En esta carpeta encontrarás distintos antes y después que podés utilizar para compartir con tus clientes."
          }
        ],
        "actions": [
          {
            "title": "Ver antes y después de LumiSpa",
            "description": "Testimonios y materiales",
            "url": "https://drive.google.com/drive/folders/13PaUpi3_zxfYLDrg2rpfew1ARqDS7bzu?usp=sharing"
          }
        ]
      },
      {
        "type": "document",
        "kicker": "MENSAJE 4 DE 5",
        "title": "Resolver dudas",
        "description": "Esperá la respuesta antes de enviar la promoción.",
        "sections": [
          {
            "title": "Mensaje sugerido",
            "body": "¿Tenés alguna duda hasta acá?\n\nSi no, ya te paso la promoción que tengo vigente ahora mismo 🫶🏼"
          },
          {
            "title": "Siguiente paso",
            "body": "Esperá su respuesta y luego enviá la promoción correspondiente a su país."
          }
        ]
      },
      {
        "type": "document",
        "kicker": "MENSAJE 5 DE 5",
        "title": "Enviar la promoción y cerrar",
        "description": "Compartí el precio y realizá una pregunta de cierre.",
        "sections": [
          {
            "title": "Consejos importantes",
            "body": "• Enviar el flyer con el precio.\n\n• Remarcar que es la promoción que tenés disponible por 24/48 horas, por el fin de semana, etc., como quieras.\n\n• Resaltar las facilidades de pago disponibles en tu país."
          },
          {
            "title": "Preguntas de cierre",
            "body": "¿Qué te parece, hermosa?\n¿Querés aprovechar la promoción?\n¿Cómo te quedaría cómodo pagarlo?"
          }
        ]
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
