window.PUBLIC_COPY = {
  "schema_version": "1.0",
  "title": {
    "es": "Informe de experiencia de cliente",
    "en": "Customer Experience Report"
  },
  "subtitle": {
    "es": "Análisis evolutivo de NPS · Ecommerce móvil",
    "en": "NPS trend analysis · Mobile ecommerce"
  },
  "notice": {
    "es": "Escenario hipotético con datos sintéticos. No representa resultados de una empresa real.",
    "en": "Hypothetical scenario with synthetic data. Does not represent results from a real company."
  },
  "pages": [
    {
      "id": "overview",
      "title": {
        "es": "Panorama general",
        "en": "Overview"
      },
      "short": {
        "es": "Resumen",
        "en": "Overview"
      },
      "icon": "layout-dashboard",
      "sections": [
        1,
        2,
        3
      ]
    },
    {
      "id": "performance",
      "title": {
        "es": "Desempeño",
        "en": "Performance"
      },
      "short": {
        "es": "Desempeño",
        "en": "Performance"
      },
      "icon": "chart-no-axes-column",
      "sections": [
        4,
        5,
        6
      ]
    },
    {
      "id": "friction",
      "title": {
        "es": "Fricciones",
        "en": "Friction"
      },
      "short": {
        "es": "Fricciones",
        "en": "Friction"
      },
      "icon": "search",
      "sections": [
        7,
        8,
        9
      ]
    },
    {
      "id": "opportunities",
      "title": {
        "es": "Oportunidades",
        "en": "Opportunities"
      },
      "short": {
        "es": "Acciones",
        "en": "Actions"
      },
      "icon": "list-checks",
      "sections": [
        10,
        11,
        12
      ]
    },
    {
      "id": "methodology",
      "title": {
        "es": "Metodología",
        "en": "Methodology"
      },
      "short": {
        "es": "Método",
        "en": "Method"
      },
      "icon": "book-open",
      "sections": [
        13
      ]
    }
  ],
  "sections": [
    {
      "id": "resumen",
      "number": 1,
      "title": {
        "es": "Resumen ejecutivo",
        "en": "Executive summary"
      },
      "headline": {
        "es": "Octubre recupera recomendación, pero el checkout sigue siendo el principal foco crítico",
        "en": "October sees recommendation recover, but checkout remains the main critical hotspot"
      },
      "lead": {
        "es": "El NPS alcanza 71,6 puntos (+3,8 frente a septiembre). La menor frecuencia de fricciones no elimina los problemas que impiden completar el pago.",
        "en": "NPS reaches 71.6 points (+3.8 versus September). Lower friction prevalence does not eliminate issues that prevent payment completion."
      },
      "blocks": [
        {
          "title": {
            "es": "Evidencia observada",
            "en": "Observed evidence"
          },
          "body": {
            "es": "La proporción de comentarios con fricción digital cae de 30,21% a 26,19%. Al mismo tiempo, la severidad digital media pasa de −1,90 a −1,96.",
            "en": "The share of comments with digital friction falls from 30.21% to 26.19%, while mean digital friction severity moves from −1.90 to −1.96."
          }
        },
        {
          "title": {
            "es": "Lectura analítica",
            "en": "Analytical interpretation"
          },
          "body": {
            "es": "Checkout concentra 604 comentarios con fricciones; 267 describen al menos una fricción crítica en esa etapa. La recuperación global no implica una resolución estructural.",
            "en": "Checkout accounts for 604 comments with friction; 267 describe at least one critical issue at that stage. Overall recovery does not establish structural resolution."
          }
        },
        {
          "title": {
            "es": "Qué mover primero",
            "en": "What to address first"
          },
          "body": {
            "es": "Priorizar la recuperación ante fallos de pago y diagnosticar la espera. La dificultad para editar la dirección requiere atención por su aumento reciente. Preservar facilidad y rapidez percibidas.",
            "en": "Prioritize recovery from payment failures and diagnose delays. Address editing difficulty merits attention given its recent increase. Preserve perceived ease and speed."
          }
        }
      ],
      "visualizations": [
        "executive_kpis",
        "nps_composition",
        "priority_summary"
      ]
    },
    {
      "id": "panorama",
      "number": 2,
      "title": {
        "es": "Panorama general del NPS",
        "en": "NPS overview"
      },
      "headline": {
        "es": "Una base de recomendación alta con señales de fricción dentro de los promotores",
        "en": "Strong recommendation with friction signals among promoters"
      },
      "lead": {
        "es": "El 81,6% de las 10.000 respuestas corresponde a promotores, el 8,4% a neutrales y el 10,0% a detractores.",
        "en": "Of 10,000 responses, 81.6% are promoters, 8.4% passives and 10.0% detractors."
      },
      "blocks": [
        {
          "title": {
            "es": "Cobertura diagnóstica",
            "en": "Diagnostic coverage"
          },
          "body": {
            "es": "4.200 comentarios utilizables (ICQ 42,0%) y 1.865 con etapa explícita (IEF 44,4%). La cobertura es alta según el instrumento del caso, pero no demuestra representatividad ni precisión estadística.",
            "en": "4,200 usable comments (42.0% ICQ) and 1,865 with an explicit journey stage (44.4% IEF). Coverage is high under the case instrument, but does not establish representativeness or statistical accuracy."
          }
        },
        {
          "title": {
            "es": "Intención y recomendación",
            "en": "Intent and recommendation"
          },
          "body": {
            "es": "330 de los 2.963 promotores que comentaron expresan alguna valoración negativa (11,14%). 450 no promotores expresan alguna valoración positiva. Son señales para explorar, no predicciones de cambio de banda.",
            "en": "330 of the 2,963 commenting promoters express some negative feedback (11.14%). 450 non-promoters express some positive feedback. These are signals to explore, not predictions of changes in NPS bands."
          }
        },
        {
          "title": {
            "es": "Balance y gravedad",
            "en": "Balance and severity"
          },
          "body": {
            "es": "El balance de valoración textual aumenta de +0,80 a +0,89; la intensidad positiva es +1,89. La severidad negativa global es −1,87 y la digital −1,96. Las métricas por polaridad se mantienen separadas.",
            "en": "The textual appraisal balance rises from +0.80 to +0.89; positive intensity is +1.89. Overall negative severity is −1.87 and digital friction severity is −1.96. Metrics by polarity remain separate."
          }
        }
      ],
      "visualizations": [
        "nps_composition",
        "coverage_plot",
        "intent_matrix",
        "intent_segments",
        "severity_distribution"
      ]
    },
    {
      "id": "contexto",
      "number": 3,
      "title": {
        "es": "Evolución y contexto comparativo",
        "en": "Trends and comparative context"
      },
      "headline": {
        "es": "Recuperación frente a septiembre, aún por debajo del inicio del semestre",
        "en": "Recovery from September, still below the start of the six-month window"
      },
      "lead": {
        "es": "El NPS sube de 67,8 a 71,6, y se mantiene 1,6 puntos por debajo de mayo. La base válida cae de 12.000 a 10.000 respuestas.",
        "en": "NPS rises from 67.8 to 71.6, still 1.6 points below May. Valid responses fall from 12,000 to 10,000."
      },
      "blocks": [
        {
          "title": {
            "es": "Volumen y cobertura",
            "en": "Volume and coverage"
          },
          "body": {
            "es": "Los comentarios utilizables bajan de 4.800 a 4.200 (−12,5%), mientras el ICQ aumenta de 40% a 42%. Comparar proporciones además de conteos permite separar cambios de volumen de cambios de participación.",
            "en": "Usable comments decrease from 4,800 to 4,200 (−12.5%), while ICQ rises from 40% to 42%. Comparing proportions alongside counts separates changes in volume from changes in share."
          }
        },
        {
          "title": {
            "es": "Composición del resultado",
            "en": "Composition of the result"
          },
          "body": {
            "es": "La descomposición descriptiva atribuye +3,71 puntos a cambios dentro de los flujos y +0,09 al cambio de composición. Es una identidad contable, no una estimación causal.",
            "en": "The descriptive decomposition allocates +3.71 points to changes within flows and +0.09 to composition changes. This is an accounting identity, not a causal estimate."
          }
        },
        {
          "title": {
            "es": "Contexto de intervención",
            "en": "Intervention context"
          },
          "body": {
            "es": "Los hitos de julio, agosto y septiembre son acciones ficticias. Las comparaciones antes/después utilizan ventanas y bases explícitas; no equivalen a experimentos controlados.",
            "en": "The July, August and September milestones are fictional actions. Before/after comparisons use explicit windows and bases; they are not controlled experiments."
          }
        }
      ],
      "visualizations": [
        "nps_history",
        "base_history",
        "mom_decomposition",
        "intervention_milestones"
      ]
    },
    {
      "id": "flujo",
      "number": 4,
      "title": {
        "es": "Desempeño por flujo",
        "en": "Performance by flow"
      },
      "headline": {
        "es": "Los tres flujos mejoran; catálogo registra el mayor avance mensual",
        "en": "All three flows improve; catalog records the largest monthly gain"
      },
      "lead": {
        "es": "Búsqueda concentra el 43,63% de las respuestas, seguida por Catálogo (36,17%) y Acceso directo (20,20%).",
        "en": "Search accounts for 43.63% of responses, followed by Catalog (36.17%) and Direct access (20.20%)."
      },
      "blocks": [
        {
          "title": {
            "es": "Búsqueda",
            "en": "Search"
          },
          "body": {
            "es": "73,39 puntos (+2,26 MoM). Es el flujo con mayor peso muestral y mejor NPS del corte.",
            "en": "73.39 points (+2.26 MoM). It has the largest sample share and highest NPS this month."
          }
        },
        {
          "title": {
            "es": "Catálogo",
            "en": "Catalog"
          },
          "body": {
            "es": "69,67 puntos (+5,55 MoM). Registra la mayor mejora, pero conserva el resultado más bajo entre los tres flujos.",
            "en": "69.67 points (+5.55 MoM). It records the largest improvement but remains the lowest-scoring of the three flows."
          }
        },
        {
          "title": {
            "es": "Acceso directo",
            "en": "Direct access"
          },
          "body": {
            "es": "71,19 puntos (+3,42 MoM). Su menor peso limita su contribución aritmética al indicador global, sin implicar menor importancia para los usuarios.",
            "en": "71.19 points (+3.42 MoM). Its smaller sample share limits its arithmetic contribution to overall NPS, without implying lower importance to users."
          }
        }
      ],
      "visualizations": [
        "flow_nps",
        "flow_composition",
        "flow_table",
        "flow_history"
      ]
    },
    {
      "id": "dispositivo",
      "number": 5,
      "title": {
        "es": "Desempeño por sistema operativo",
        "en": "Performance by operating system"
      },
      "headline": {
        "es": "Android mejora más que iOS, pero la brecha permanece",
        "en": "Android improves more than iOS, but the gap remains"
      },
      "lead": {
        "es": "Android registra 69,30 puntos en 6.020 respuestas e iOS 75,33 en 3.871. La diferencia es de 6,03 puntos.",
        "en": "Android records 69.30 points across 6,020 responses and iOS 75.33 across 3,871. The gap is 6.03 points."
      },
      "blocks": [
        {
          "title": {
            "es": "Evolución de la brecha",
            "en": "Gap over time"
          },
          "body": {
            "es": "Android mejora 5,12 puntos e iOS 1,94; la brecha se reduce aproximadamente 3,18 puntos.",
            "en": "Android improves by 5.12 points and iOS by 1.94; the gap narrows by approximately 3.18 points."
          }
        },
        {
          "title": {
            "es": "Cruce de dimensiones",
            "en": "Cross-segment view"
          },
          "body": {
            "es": "Catálogo–Android (67,88) y Acceso directo–Android (68,17) son las combinaciones de menor NPS entre los seis cruces principales. No prueban una causa técnica.",
            "en": "Catalog–Android (67.88) and Direct access–Android (68.17) are the lowest-NPS combinations among the six main cross-segments. They do not establish a technical cause."
          }
        },
        {
          "title": {
            "es": "Lectura de bases",
            "en": "Reading sample sizes"
          },
          "body": {
            "es": "Las 109 respuestas de otro sistema operativo o no identificado se conservan para reconciliar el universo. Interpretar sus cruces con cautela por el reducido volumen.",
            "en": "The 109 responses with other or unidentified operating systems are retained to reconcile the universe. Interpret their cross-segments cautiously because of their small size."
          }
        }
      ],
      "visualizations": [
        "os_comparison",
        "os_gap_history",
        "flow_os_heatmap",
        "os_table"
      ]
    },
    {
      "id": "fortalezas",
      "number": 6,
      "title": {
        "es": "Fortalezas de la experiencia",
        "en": "Experience strengths"
      },
      "headline": {
        "es": "Facilidad de uso y rapidez sostienen la valoración positiva",
        "en": "Ease of use and speed underpin positive feedback"
      },
      "lead": {
        "es": "Facilidad lidera con 1.140 comentarios; rapidez le sigue con 839. Los seis atributos son multietiqueta y se calculan sobre los 4.200 comentarios utilizables.",
        "en": "Ease of use leads with 1,140 comments; speed follows with 839. The six attributes are multi-label and calculated over 4,200 usable comments."
      },
      "blocks": [
        {
          "title": {
            "es": "Atributos que preservar",
            "en": "Attributes to preserve"
          },
          "body": {
            "es": "La utilidad funcional, claridad visual, seguridad y estabilidad complementan las fortalezas. La valoración de rapidez puede coexistir con esperas en puntos específicos del recorrido.",
            "en": "Functional utility, visual clarity, security and stability complement these strengths. Positive speed feedback can coexist with delays at particular journey stages."
          }
        },
        {
          "title": {
            "es": "Implicación de producto",
            "en": "Product implication"
          },
          "body": {
            "es": "Usar los atributos positivos como indicadores de resguardo al intervenir el checkout, el buscador o el listado. Evitar mejoras locales que deterioren la facilidad o la rapidez percibidas.",
            "en": "Use positive attributes as guardrail indicators when changing checkout, search or listings. Avoid local improvements that undermine perceived ease or speed."
          }
        }
      ],
      "visualizations": [
        "drivers_columns",
        "driver_detail",
        "driver_history"
      ]
    },
    {
      "id": "fricciones-oficiales",
      "number": 7,
      "title": {
        "es": "Fricciones por categoría funcional",
        "en": "Friction by functional category"
      },
      "headline": {
        "es": "Usabilidad lidera en volumen; los problemas técnicos concentran gravedad",
        "en": "Usability leads by volume; technical issues concentrate severity"
      },
      "lead": {
        "es": "Usabilidad suma 377 comentarios, rendimiento 364 y problemas técnicos 308. El ranking de frecuencia no equivale al de gravedad.",
        "en": "Usability accounts for 377 comments, performance for 364 and technical issues for 308. Frequency ranking is not the same as severity ranking."
      },
      "blocks": [
        {
          "title": {
            "es": "Concentración crítica",
            "en": "Critical concentration"
          },
          "body": {
            "es": "Problemas técnicos registra una severidad media de −2,66 y 246 comentarios críticos. En checkout se concentran 246 comentarios técnicos, 217 de usabilidad y 189 de rendimiento.",
            "en": "Technical issues record a mean severity of −2.66 and 246 critical comments. Checkout concentrates 246 technical, 217 usability and 189 performance comments."
          }
        },
        {
          "title": {
            "es": "Fuera de la taxonomía digital",
            "en": "Outside the digital taxonomy"
          },
          "body": {
            "es": "252 comentarios se refieren a temas comerciales u operacionales (6,0%). No deben atribuirse automáticamente a la interfaz ni sumarse al universo digital sin deduplicación.",
            "en": "252 comments concern commercial or operational topics (6.0%). They should not automatically be attributed to the interface or added to digital friction without deduplication."
          }
        },
        {
          "title": {
            "es": "Señales transversales",
            "en": "Cross-cutting signals"
          },
          "body": {
            "es": "Accesibilidad: 7 comentarios, uno crítico. Dependencias externas: 11 comentarios críticos. Requieren revisión específica; el relato no confirma una falla del proveedor.",
            "en": "Accessibility: 7 comments, one critical. External dependencies: 11 critical comments. These require focused review; reported symptoms do not confirm provider failure."
          }
        }
      ],
      "visualizations": [
        "category_columns",
        "category_detail",
        "top_localized_friction",
        "cross_cutting_signals"
      ]
    },
    {
      "id": "fricciones-semanticas",
      "number": 8,
      "title": {
        "es": "Patrones semánticos de fricción",
        "en": "Semantic friction patterns"
      },
      "headline": {
        "es": "Los fallos de pago persisten y editar la dirección emerge como nuevo foco",
        "en": "Payment failures persist and address editing emerges as a new focus"
      },
      "lead": {
        "es": "Los ocho patrones seleccionados permiten contrastar el mes actual con su trayectoria, sin confundir menciones absolutas con participación relativa.",
        "en": "The eight selected patterns allow the current month to be compared with its history without confusing absolute mentions and relative share."
      },
      "blocks": [
        {
          "title": {
            "es": "Persistentes",
            "en": "Persistent"
          },
          "body": {
            "es": "Errores al pagar: 246 comentarios (5,86%). Espera durante el pago: 189 (4,50%); su proporción sube pese a que el conteo baja de 202 a 189. La lentitud del listado se mantiene alrededor del 3%. Las interrupciones en checkout son menos frecuentes, pero críticas.",
            "en": "Payment errors: 246 comments (5.86%). Payment delays: 189 (4.50%); their share rises even as counts fall from 202 to 189. Slow listings remain near 3%. Checkout interruptions are less frequent but critical."
          }
        },
        {
          "title": {
            "es": "Emergentes y en retroceso",
            "en": "Emerging and declining"
          },
          "body": {
            "es": "Edición de dirección sube de 58 a 134 comentarios (1,21% a 3,19%). Incertidumbre de estado y dificultad de búsqueda muestran retroceso en el contexto de varios meses.",
            "en": "Address editing rises from 58 to 134 comments (1.21% to 3.19%). Status uncertainty and product findability difficulty decline across the multi-month context."
          }
        },
        {
          "title": {
            "es": "Coyunturales",
            "en": "Short-lived"
          },
          "body": {
            "es": "El filtro de disponibilidad registra un pico del 2,70% en julio y baja al 0,40% en octubre. Su evolución no justifica equipararlo a un problema persistente.",
            "en": "Availability filter issues peak at 2.70% in July and fall to 0.40% in October. Their trajectory does not warrant treating them as a persistent problem."
          }
        }
      ],
      "visualizations": [
        "pattern_history",
        "pattern_pulse",
        "pattern_detail",
        "collapsed_examples"
      ]
    },
    {
      "id": "journey",
      "number": 9,
      "title": {
        "es": "Puntos críticos del recorrido",
        "en": "Journey hotspots"
      },
      "headline": {
        "es": "Checkout concentra más de la mitad de los comentarios con fricción digital",
        "en": "Checkout accounts for over half of comments with digital friction"
      },
      "lead": {
        "es": "604 de los 1.100 comentarios con fricción digital mencionan un problema en checkout (54,91%). Su frecuencia sobre el corpus completo es 14,38%.",
        "en": "604 of the 1,100 comments with digital friction mention a checkout issue (54.91%). Its prevalence across all usable comments is 14.38%."
      },
      "blocks": [
        {
          "title": {
            "es": "Volumen frente a prevalencia",
            "en": "Volume versus prevalence"
          },
          "body": {
            "es": "Checkout baja de 674 a 604 comentarios, pero su proporción del corpus aumenta de 14,04% a 14,38%. La caída de volumen no demuestra una mejora relativa.",
            "en": "Checkout falls from 674 to 604 comments, but its share of the corpus increases from 14.04% to 14.38%. Lower volume does not establish relative improvement."
          }
        },
        {
          "title": {
            "es": "Distribución y atribución",
            "en": "Distribution and attribution"
          },
          "body": {
            "es": "El listado registra 237 comentarios; el detalle de producto 52; resumen de pedido y comprobante 35 cada uno; inicio 14. Hay 301 comentarios con alguna fricción sin etapa atribuida. Pueden coexistir con una fricción localizada en el mismo comentario.",
            "en": "Product listing records 237 comments; product details 52; order summary and confirmation 35 each; home 14. There are 301 comments with some unattributed friction. These may coexist with localized friction in the same comment."
          }
        },
        {
          "title": {
            "es": "Cómo leer el mapa",
            "en": "How to read the map"
          },
          "body": {
            "es": "Las celdas cuentan comentarios únicos por par categoría–etapa respaldado por el texto. No son un funnel de conversión ni una partición de usuarios.",
            "en": "Cells count unique comments for each category–stage pair supported by the text. They are neither a conversion funnel nor a partition of users."
          }
        }
      ],
      "visualizations": [
        "journey_columns",
        "stage_detail",
        "journey_heatmap"
      ]
    },
    {
      "id": "sintesis",
      "number": 10,
      "title": {
        "es": "Síntesis causal",
        "en": "Causal hypotheses"
      },
      "headline": {
        "es": "La pérdida de continuidad y control es la principal hipótesis experiencial",
        "en": "Loss of continuity and control is the main experiential hypothesis"
      },
      "lead": {
        "es": "Los síntomas se localizan en acciones concretas. Las causas técnicas y sus consecuencias comerciales requieren evidencia adicional.",
        "en": "Symptoms are located in specific actions. Technical causes and business consequences require additional evidence."
      },
      "blocks": [
        {
          "title": {
            "es": "Pago: continuidad",
            "en": "Payment: continuity"
          },
          "body": {
            "es": "Hecho: los relatos describen errores y congelamientos que impiden terminar. Hipótesis: pérdida de continuidad y control. Propuesta: verificar estados y trazas; diseñar recuperación segura del intento.",
            "en": "Fact: reports describe errors and freezes that prevent completion. Hypothesis: loss of continuity and control. Proposal: verify states and traces; design safe attempt recovery."
          }
        },
        {
          "title": {
            "es": "Pago: espera y estado",
            "en": "Payment: waiting and status"
          },
          "body": {
            "es": "Hecho: persisten esperas, aunque baja la incertidumbre de estado. Hipótesis: los tiempos y el feedback pueden afectar la percepción de control. Propuesta: instrumentar latencia y revisar la comprensión de estados.",
            "en": "Fact: delays persist while status uncertainty declines. Hypothesis: timing and feedback may affect perceived control. Proposal: instrument latency and review state comprehension."
          }
        },
        {
          "title": {
            "es": "Dirección: descubribilidad",
            "en": "Address: discoverability"
          },
          "body": {
            "es": "Hecho: crecen las dificultades para localizar la edición. Hipótesis: baja visibilidad o acceso confuso al control. Propuesta: validar en prototipo el acceso y la conservación del estado de compra.",
            "en": "Fact: difficulty locating editing grows. Hypothesis: low visibility or confusing access to the control. Proposal: validate access and retention of purchase state in a prototype."
          }
        }
      ],
      "visualizations": [
        "evidence_hypothesis_action"
      ]
    },
    {
      "id": "priorizacion",
      "number": 11,
      "title": {
        "es": "Priorización de oportunidades",
        "en": "Opportunity prioritization"
      },
      "headline": {
        "es": "Recuperar el pago es la prioridad estratégica; las mejoras acotadas pueden avanzar en paralelo",
        "en": "Payment recovery is the strategic priority; focused improvements can progress in parallel"
      },
      "lead": {
        "es": "Cinco iniciativas se posicionan según impacto ponderado y esfuerzo preliminar estimado. Las puntuaciones iguales se mantienen en la misma posición.",
        "en": "Five initiatives are positioned by weighted impact and preliminary estimated effort. Equal scores retain the same position."
      },
      "blocks": [
        {
          "title": {
            "es": "Impacto y esfuerzo",
            "en": "Impact and effort"
          },
          "body": {
            "es": "El impacto considera gravedad, frecuencia, alcance muestral, persistencia y claridad de evidencia. El esfuerzo es una estimación ordinal asistida por IA basada en supuestos de diseño, ingeniería e integración; requiere validación técnica.",
            "en": "Impact considers severity, frequency, sample scope, persistence and evidence clarity. Effort is an AI-assisted ordinal estimate based on design, engineering and integration assumptions; it requires technical validation."
          }
        },
        {
          "title": {
            "es": "Decisión de secuencia",
            "en": "Sequencing decision"
          },
          "body": {
            "es": "Recuperación segura y reducción de espera son estratégicas. Edición de dirección, carga del listado y feedback de estado quedan en el grupo de menor esfuerzo relativo. Un esfuerzo medio no garantiza una ejecución rápida.",
            "en": "Safe recovery and delay reduction are strategic. Address editing, listing load and state feedback are in the lower-relative-effort group. Medium effort does not guarantee quick delivery."
          }
        },
        {
          "title": {
            "es": "Resguardos",
            "en": "Guardrails"
          },
          "body": {
            "es": "Coordinar las iniciativas de pago para evitar estados incompatibles. La señal de accesibilidad crítica requiere revisión separada, independientemente de su volumen.",
            "en": "Coordinate payment initiatives to avoid incompatible states. The critical accessibility signal requires separate review, regardless of volume."
          }
        }
      ],
      "visualizations": [
        "impact_effort_matrix",
        "initiative_detail"
      ]
    },
    {
      "id": "plan",
      "number": 12,
      "title": {
        "es": "Plan de acción y seguimiento",
        "en": "Action plan and monitoring"
      },
      "headline": {
        "es": "Un horizonte de 90 días para diagnosticar, intervenir y observar resultados",
        "en": "A 90-day horizon to diagnose, intervene and observe outcomes"
      },
      "lead": {
        "es": "El cronograma es una propuesta desde el 1 de noviembre de 2026, no un compromiso de ejecución. Las metas son orientativas.",
        "en": "The schedule is a proposal starting on November 1, 2026, not a delivery commitment. Targets are indicative."
      },
      "blocks": [
        {
          "title": {
            "es": "Plan y seguimiento",
            "en": "Plan and monitoring"
          },
          "body": {
            "es": "Iniciar diagnóstico de pago y mejoras acotadas en paralelo. Revisar avances en los días 30, 60 y 90, contrastando los patrones con NPS por flujo y sistema operativo, facilidad, rapidez y gravedad crítica.",
            "en": "Begin payment diagnosis and focused improvements in parallel. Review progress at days 30, 60 and 90, comparing patterns with NPS by flow and operating system, ease, speed and critical severity."
          }
        },
        {
          "title": {
            "es": "Intervenciones históricas",
            "en": "Historical interventions"
          },
          "body": {
            "es": "Búsqueda: la dificultad pasa de 11,48% a 6,14% en la ventana comparada. Feedback de checkout: incertidumbre baja de 4,14% a 2,56%, pero aumentan errores y espera. Estabilización de pagos: no se observa mejora y solo existe un mes completo posterior.",
            "en": "Search: difficulty falls from 11.48% to 6.14% across the comparison windows. Checkout feedback: uncertainty falls from 4.14% to 2.56%, while errors and delays rise. Payment stabilization: no improvement is observed and only one full post-intervention month is available."
          }
        },
        {
          "title": {
            "es": "Qué falta medir",
            "en": "What still needs measurement"
          },
          "body": {
            "es": "Instrumentar tiempos de pago y estados de intento antes de evaluar causas o eficacia. Las comparaciones históricas son descriptivas y no atribuyen causalidad.",
            "en": "Instrument payment timing and attempt states before assessing causes or effectiveness. Historical comparisons are descriptive and do not establish causation."
          }
        }
      ],
      "visualizations": [
        "gantt",
        "initiative_scorecard",
        "intervention_comparisons"
      ]
    },
    {
      "id": "anexos",
      "number": 13,
      "title": {
        "es": "Metodología y transparencia",
        "en": "Methodology and transparency"
      },
      "headline": {
        "es": "De la voz del usuario a decisiones trazables",
        "en": "From user feedback to traceable decisions"
      },
      "lead": {
        "es": "Demostración independiente para portafolio. El escenario, las encuestas, los comentarios y las intervenciones son ficticios; los indicadores se calculan sobre ese corpus.",
        "en": "Independent portfolio demonstration. The scenario, surveys, comments and interventions are fictional; metrics are calculated from that corpus."
      },
      "blocks": [
        {
          "title": {
            "es": "Encuesta y universo",
            "en": "Survey and universe"
          },
          "body": {
            "es": "62.000 respuestas contextuales válidas en seis meses (mayo–octubre de 2026). Se simula una pregunta de recomendación 0–10 y un comentario abierto, sin exigir compra completada. No son usuarios únicos ni transacciones.",
            "en": "62,000 valid contextual responses across six months (May–October 2026). The simulation uses a 0–10 recommendation question and open comment, without requiring purchase completion. These are not unique users or transactions."
          }
        },
        {
          "title": {
            "es": "Procesamiento y clasificación",
            "en": "Processing and classification"
          },
          "body": {
            "es": "Los cálculos cuantitativos se separan de la interpretación. La clasificación admite múltiples observaciones por comentario y distingue intención, categoría, etapa, patrón y severidad. La intención no depende de la nota NPS.",
            "en": "Quantitative calculations are separated from interpretation. Classification supports multiple observations per comment and distinguishes intent, category, stage, pattern and severity. Intent is independent of the NPS score."
          }
        },
        {
          "title": {
            "es": "Indicadores de cobertura",
            "en": "Coverage indicators"
          },
          "body": {
            "es": "ICQ describe la cobertura de comentarios utilizables en las respuestas válidas. IEF describe la cobertura de atribución explícita a etapas en esos comentarios. El nivel de cobertura es diagnóstico, no confianza estadística.",
            "en": "ICQ describes coverage of usable comments among valid responses. IEF describes explicit journey-stage attribution among those comments. Coverage is diagnostic, not statistical confidence."
          }
        },
        {
          "title": {
            "es": "Unidades y denominadores",
            "en": "Units and denominators"
          },
          "body": {
            "es": "NPS es porcentaje de promotores menos porcentaje de detractores, expresado en puntos. Las frecuencias cualitativas cuentan comentarios únicos por etiqueta sobre los comentarios utilizables de la selección. Los porcentajes multietiqueta pueden superar el 100% al sumarse.",
            "en": "NPS is the percentage of promoters minus the percentage of detractors, expressed in points. Qualitative frequencies count unique comments per label over usable comments in the selection. Multi-label percentages may sum to more than 100%."
          }
        },
        {
          "title": {
            "es": "Severidad e intención",
            "en": "Severity and intent"
          },
          "body": {
            "es": "La severidad negativa representa gravedad descrita; la intensidad positiva, reconocimiento favorable. Ambas usan una escala de −3 a +3 y se agregan por separado. La matriz de intención incluye comentarios mixtos; neutral puede incluir texto sin polaridad interpretable.",
            "en": "Negative severity reflects reported impact; positive intensity reflects favorable appraisal. Both use a −3 to +3 scale and are aggregated separately. The intent matrix includes mixed comments; neutral may include text without interpretable polarity."
          }
        },
        {
          "title": {
            "es": "Límites de la demostración",
            "en": "Demonstration limitations"
          },
          "body": {
            "es": "El corpus se generó por composición de frases y contiene repeticiones. La clasificación usa un diccionario construido a partir de las formulaciones del corpus, sin utilizar etiquetas de generación; no ha generalizado correctamente a una reformulación inédita. No se acredita precisión sobre comentarios reales.",
            "en": "The corpus was generated through phrase composition and contains repetitions. Classification uses a dictionary built from the corpus wording, without generation labels; it did not generalize correctly to an unseen reformulation. Accuracy on real feedback is not established."
          }
        },
        {
          "title": {
            "es": "Alcance de la IA",
            "en": "Scope of AI"
          },
          "body": {
            "es": "La síntesis editorial asistida por IA integra perspectivas de tema, impacto y mecanismo; no se ejecutaron tres evaluadores independientes. El esfuerzo y el cronograma son estimaciones preliminares no validadas por ingeniería.",
            "en": "AI-assisted editorial synthesis integrates theme, impact and mechanism perspectives; three independent evaluators were not run. Effort and schedule are preliminary estimates not validated by engineering."
          }
        },
        {
          "title": {
            "es": "Transparencia y privacidad",
            "en": "Transparency and privacy"
          },
          "body": {
            "es": "Se presentan agregados y fragmentos sintéticos seleccionados. Las citas en inglés son traducciones. No se distribuyen registros individuales, reglas operativas, motor analítico ni material corporativo.",
            "en": "Aggregates and selected synthetic excerpts are presented. English excerpts are translations. Individual records, operational rules, analytical engine and corporate materials are not distributed."
          }
        }
      ],
      "visualizations": [
        "methodology_diagram",
        "metric_glossary",
        "limitations"
      ]
    }
  ],
  "ui": {
    "synthetic": {
      "es": "Caso demostrativo · datos sintéticos",
      "en": "Demonstration case · synthetic data"
    },
    "period": {
      "es": "Período analizado",
      "en": "Reporting period"
    },
    "nps": {
      "es": "NPS global",
      "en": "Overall NPS"
    },
    "valid": {
      "es": "Respuestas válidas",
      "en": "Valid responses"
    },
    "comments": {
      "es": "Comentarios utilizables",
      "en": "Usable comments"
    },
    "mom": {
      "es": "Variación mensual",
      "en": "Month-over-month change"
    },
    "count": {
      "es": "Comentarios",
      "en": "Comments"
    },
    "base": {
      "es": "Base",
      "en": "Base"
    },
    "share": {
      "es": "Participación",
      "en": "Share"
    },
    "severity": {
      "es": "Severidad media",
      "en": "Mean severity"
    },
    "intensity": {
      "es": "Intensidad positiva",
      "en": "Positive intensity"
    },
    "critical": {
      "es": "Comentarios críticos",
      "en": "Critical comments"
    },
    "columns": {
      "es": "Columnas",
      "en": "Columns"
    },
    "bars": {
      "es": "Barras",
      "en": "Bars"
    },
    "line": {
      "es": "Líneas",
      "en": "Line"
    },
    "pie": {
      "es": "Torta",
      "en": "Pie"
    },
    "scatter": {
      "es": "Dispersión",
      "en": "Scatter"
    },
    "table": {
      "es": "Tabla",
      "en": "Table"
    },
    "no_data": {
      "es": "Sin datos",
      "en": "No data"
    },
    "reset": {
      "es": "Restablecer filtros",
      "en": "Reset filters"
    },
    "show_quotes": {
      "es": "Ver evidencia textual",
      "en": "Show textual evidence"
    },
    "hide_quotes": {
      "es": "Ocultar evidencia textual",
      "en": "Hide textual evidence"
    },
    "download_pdf": {
      "es": "Exportar PDF",
      "en": "Export PDF"
    },
    "detail": {
      "es": "Detalle seleccionado",
      "en": "Selected detail"
    },
    "history": {
      "es": "Evolución histórica",
      "en": "Historical trends"
    },
    "pulse": {
      "es": "Pulso intramensual",
      "en": "Intramonth pulse"
    },
    "stage": {
      "es": "Etapa del recorrido",
      "en": "Journey stage"
    },
    "flow": {
      "es": "Flujo de compra",
      "en": "Purchase flow"
    },
    "pattern": {
      "es": "Patrón semántico",
      "en": "Semantic pattern"
    },
    "all_patterns": {
      "es": "Todos los patrones",
      "en": "All patterns"
    },
    "impact": {
      "es": "Impacto ponderado",
      "en": "Weighted impact"
    },
    "effort": {
      "es": "Esfuerzo estimado",
      "en": "Estimated effort"
    },
    "target": {
      "es": "Objetivo sugerido",
      "en": "Suggested target"
    },
    "actual": {
      "es": "Valor actual",
      "en": "Current value"
    },
    "previous": {
      "es": "Período anterior",
      "en": "Previous period"
    },
    "days": {
      "es": "Días",
      "en": "Days"
    },
    "pre": {
      "es": "Antes",
      "en": "Before"
    },
    "post": {
      "es": "Después",
      "en": "After"
    },
    "not_committed": {
      "es": "Plan orientativo, pendiente de validación técnica",
      "en": "Indicative plan, pending technical validation"
    },
    "overlap": {
      "es": "Un comentario puede contribuir a varias etiquetas; no sumar como una partición.",
      "en": "A comment may contribute to multiple labels; do not sum as a partition."
    },
    "quote": {
      "es": "Fragmento de comentario sintético",
      "en": "Synthetic comment excerpt"
    },
    "stage_denominator": {
      "es": "La base son los comentarios utilizables que mencionan la etapa seleccionada.",
      "en": "The base is usable comments mentioning the selected stage."
    },
    "no_causality": {
      "es": "Comparación descriptiva; no demuestra causalidad.",
      "en": "Descriptive comparison; does not establish causality."
    },
    "insufficient": {
      "es": "Texto sin polaridad interpretable",
      "en": "Text without interpretable polarity"
    },
    "unattributed": {
      "es": "Sin etapa atribuida",
      "en": "Unattributed stage"
    },
    "selection": {
      "es": "Selección",
      "en": "Selection"
    },
    "scope": {
      "es": "Alcance",
      "en": "Scope"
    },
    "low_base": {
      "es": "Base reducida: lectura exploratoria",
      "en": "Small base: exploratory interpretation"
    },
    "close": {
      "es": "Cerrar",
      "en": "Close"
    },
    "next": {
      "es": "Siguiente",
      "en": "Next"
    },
    "back": {
      "es": "Anterior",
      "en": "Previous"
    }
  },
  "pattern_notes": {
    "payment_error": {
      "es": "Fallo descrito durante el pago; los relatos seleccionados indican impedimento de finalizar.",
      "en": "Reported payment failure; selected reports indicate inability to complete."
    },
    "payment_wait": {
      "es": "Espera prolongada durante el procesamiento del pago; no se ha medido latencia técnica.",
      "en": "Prolonged waiting during payment; technical latency was not measured."
    },
    "checkout_uncertainty": {
      "es": "Incertidumbre sobre el estado del intento o el siguiente paso.",
      "en": "Uncertainty about attempt status or the next step."
    },
    "address_edit": {
      "es": "Dificultad para encontrar o utilizar la edición de dirección durante checkout.",
      "en": "Difficulty finding or using address editing during checkout."
    },
    "listing_slow": {
      "es": "Demora percibida al cargar el listado o sus componentes.",
      "en": "Perceived delay loading listings or their components."
    },
    "findability": {
      "es": "Dificultad para encontrar productos mediante navegación o búsqueda.",
      "en": "Difficulty finding products through browsing or search."
    },
    "availability_filter": {
      "es": "Resultados incompatibles con la expectativa del filtro de disponibilidad.",
      "en": "Results inconsistent with availability-filter expectations."
    },
    "checkout_interruption": {
      "es": "Cierre o congelamiento durante checkout, con pérdida de continuidad.",
      "en": "Crash or freeze during checkout, interrupting continuity."
    }
  },
  "metric_glossary": [
    {
      "term": {
        "es": "NPS",
        "en": "NPS"
      },
      "definition": {
        "es": "Promotores (9–10) menos detractores (0–6), como proporciones de respuestas válidas, expresadas en puntos. Neutrales: 7–8.",
        "en": "Promoter share (9–10) minus detractor share (0–6) among valid responses, expressed in points. Passives: 7–8."
      }
    },
    {
      "term": {
        "es": "ICQ",
        "en": "ICQ"
      },
      "definition": {
        "es": "Cobertura del corpus de comentarios respecto de las respuestas válidas.",
        "en": "Coverage of the comment corpus relative to valid responses."
      }
    },
    {
      "term": {
        "es": "IEF",
        "en": "IEF"
      },
      "definition": {
        "es": "Cobertura de comentarios con etapa del recorrido explícitamente atribuida.",
        "en": "Coverage of comments with an explicitly attributed journey stage."
      }
    },
    {
      "term": {
        "es": "Frecuencia relativa",
        "en": "Relative frequency"
      },
      "definition": {
        "es": "Comentarios únicos con una etiqueta divididos por los comentarios utilizables de la selección.",
        "en": "Unique comments with a label divided by usable comments in the selection."
      }
    },
    {
      "term": {
        "es": "MoM",
        "en": "MoM"
      },
      "definition": {
        "es": "Cambio respecto del mes anterior; puntos para NPS, puntos porcentuales para proporciones.",
        "en": "Change versus the previous month; points for NPS, percentage points for proportions."
      }
    },
    {
      "term": {
        "es": "Severidad",
        "en": "Severity"
      },
      "definition": {
        "es": "Gravedad descrita en observaciones negativas; valores más negativos indican mayor impacto relatado.",
        "en": "Reported impact of negative observations; more negative values indicate greater reported impact."
      }
    },
    {
      "term": {
        "es": "Intensidad positiva",
        "en": "Positive intensity"
      },
      "definition": {
        "es": "Intensidad de las valoraciones favorables, no equivalente a un efecto causal sobre NPS.",
        "en": "Intensity of favorable feedback, not equivalent to a causal effect on NPS."
      }
    }
  ]
}
;