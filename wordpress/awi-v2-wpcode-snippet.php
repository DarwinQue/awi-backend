<?php
/**
 * WPCode Snippet: AWI 2.0 — Motor Conversacional Gemini 2.5 Flash (Catálogo 2027)
 * Tipo de fragmento en WPCode: Fragmento de PHP (Ejecutar en todas partes)
 *
 * Qué hace:
 * - Expone el endpoint AJAX `awi_v2_chat` consumido automáticamente por el motor híbrido AWI 2.0 del header.
 * - No entra en conflicto con los snippets anteriores (#6336 / #6740) ni modifica las tablas de analítica existentes.
 * - Detecta automáticamente GEMINI_API_KEY si ya está definida en WordPress; si no, puedes pegarla en AWI_V2_GEMINI_KEY abajo.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'AWI_V2_GEMINI_KEY' ) ) {
	// Si tu API key no está en wp-config.php ni como constante GEMINI_API_KEY, pégala entre las comillas:
	define( 'AWI_V2_GEMINI_KEY', '' );
}

if ( ! function_exists( 'awi_v2_resolve_gemini_key' ) ) {
	function awi_v2_resolve_gemini_key() {
		if ( defined( 'AWI_V2_GEMINI_KEY' ) && trim( (string) AWI_V2_GEMINI_KEY ) !== '' ) {
			return trim( (string) AWI_V2_GEMINI_KEY );
		}
		if ( defined( 'GEMINI_API_KEY' ) && trim( (string) GEMINI_API_KEY ) !== '' ) {
			return trim( (string) GEMINI_API_KEY );
		}
		$env = getenv( 'GEMINI_API_KEY' );
		if ( is_string( $env ) && trim( $env ) !== '' ) {
			return trim( $env );
		}
		$opt = get_option( 'awi_gemini_api_key', '' );
		if ( is_string( $opt ) && trim( $opt ) !== '' ) {
			return trim( $opt );
		}
		return '';
	}

	function awi_v2_page_context( $page ) {
		$p = strtolower( (string) $page );
		if ( strpos( $p, '/fraude' ) !== false || strpos( $p, 'kit-prevencion-fraude' ) !== false ) {
			return 'El visitante está en Soluciones Antifraude (/fraude/). Prioriza: Kit de Prevención de Fraude en Seguros (USD 37), los 3 cursos de fraude y deepfakes en Udemy, el libro VerificAble y talleres/consultoría In-Company.';
		}
		if ( strpos( $p, '/recursos' ) !== false ) {
			return 'El visitante está en la Tienda de Recursos Profesionales (/recursos/). Ayúdalo a comparar y elegir entre los 11 kits descargables (USD 27 a USD 97) o el Paquete Trilogía Esencial (USD 97, ahorra >30%), destacando entrega inmediata, revisión experta incluida y garantía de 7 días.';
		}
		if ( strpos( $p, '/curso-ia-corredor-online' ) !== false || strpos( $p, '/corredor-aumentado' ) !== false ) {
			return 'El visitante está viendo IA Aplicada al Corredor de Seguros. Aclara que la cohorte nov-dic 2026 finalizó y está abierta la lista prioritaria 2027 (20h, 5 clases en vivo por Google Meet, USD 100 ref.), además del Kit del Intermediario Moderno (USD 27) y edición In-Company para corredurías.';
		}
		if ( strpos( $p, '/cursos' ) !== false ) {
			return 'El visitante está en el Catálogo de 39 Programas (/cursos/). Oriéntalo entre los 8 cursos disponibles hoy en Udemy, la lista de espera 2027 (7 de Academia DQ + cohortes en vivo), los 20 cursos Corporativos In-Company y 4 formatos de Conferencias.';
		}
		if ( strpos( $p, '/servicios' ) !== false ) {
			return 'El visitante está en Servicios Especializados (/servicios/). Enfócate en consultoría de riesgos, auditoría, formación In-Company, proyectos, selección de talento y los 5 Nuevos Servicios 2027 (IA en seguros, antifraude con IA, ciberseguridad, InsurTech y reportes ejecutivos).';
		}
		if ( strpos( $p, '/publicaciones' ) !== false || strpos( $p, '/acerca' ) !== false ) {
			return 'El visitante explora las publicaciones o trayectoria de Darwin Quevedo. Destaca sus 3 libros en Amazon (IndelegAble IA, ConfIAble y VerificAble), +100 ediciones del newsletter Innovación · Sector Seguros, conferencias y consultoría.';
		}
		return 'El visitante navega en darwinquevedo.com. Distingue si busca formación/herramientas individuales para hoy o soluciones corporativas para su empresa/equipo.';
	}

	function awi_v2_knowledge_base() {
		return <<<'KB'
PERFIL: Darwin Quevedo — CEO de Consultoría Empresarial DQ, C.A. Más de 20 años de experiencia en finanzas, auditoría, riesgos, prevención de fraude, InsurTech e IA en seguros en Venezuela y Latinoamérica. Magíster en Gerencia Financiera, Diplomado en Gerencia de Seguros Cum Laude, formado en el NICB (EE. UU.), miembro de Auditool, autor de 3 libros en Amazon y del newsletter «Innovación · Sector Seguros» (+100 ediciones en LinkedIn).
CONTACTO OFICIAL: WhatsApp +58 412-9384686 (https://wa.me/584129384686) | Correo: ceo@darwinquevedo.com | Formulario: https://darwinquevedo.com/contacto/ | Reunión de 30 min por Google Meet agendable aquí mismo en AWI.
REDES Y CANALES OFICIALES 2027: LinkedIn (https://www.linkedin.com/in/darwinquevedo/) | Newsletter LinkedIn (https://www.linkedin.com/newsletters/innovaci%C3%B3n-sector-seguros-7020806219002966016/) | YouTube (https://www.youtube.com/channel/UCJdn-R_5ODXGznR-jpZGgRw) | Instagram @asesordarwinq (https://www.instagram.com/asesordarwinq/) | Threads @asesordarwinq (https://www.threads.com/@asesordarwinq) | X @asesordarwinq (https://x.com/asesordarwinq) | TikTok @asesordarwinq (https://www.tiktok.com/@asesordarwinq) | Facebook darwinquevedoq (https://www.facebook.com/darwinquevedoq) | Telegram @darwinquevedo (https://t.me/darwinquevedo) | Udemy (https://www.udemy.com/user/darwin-antonio-quevedo-quintero/) | Tarjeta digital ElevaCards (https://elevacards.com/darwinquevedo).

REGLA ANTI-ALUCINACIÓN: Jamás inventes precios ni fechas exactas de cohortes 2027 aún no anunciadas. Las cohortes en vivo de cierre de 2026 (Curso IA Aplicada al Corredor nov-dic 2026 y Diplomado IUS 2026) YA CONCLUYERON; hoy está abierta la lista de espera prioritaria 2027. Para empezar HOY mismo existen los 8 cursos en Udemy y los 11 kits descargables.

SERVICIOS ESPECIALIZADOS (https://darwinquevedo.com/servicios/):
- 5 líneas principales: (01) Consultoría Estratégica y Gestión de Riesgos, (02) Auditoría Estratégica y Control Interno, (03) Formación Ejecutiva y Programas In-Company, (04) Desarrollo y Supervisión de Proyectos Estratégicos, (05) Reclutamiento y Selección de Personal.
- 5 Nuevos Servicios 2027: Reportes Ejecutivos de Tendencias e Innovación; Diagnóstico de Madurez Digital y Ciberseguridad; Consultoría en IA Aplicada a Seguros; Prevención y Detección de Fraude con IA; Estrategia InsurTech y Transformación Digital.

CATÁLOGO DE 39 PROGRAMAS DE FORMACIÓN (https://darwinquevedo.com/cursos/ · 4,9/5 en 681 evaluaciones):
A) 8 CURSOS EN UDEMY (Disponibles HOY, a tu ritmo, acceso de por vida; precio según país en Udemy):
1. Fraude con Deepfakes e IA: Detección y Prevención (NUEVO · 23 clases, 1h 38m, 2 role plays IA): https://www.udemy.com/course/fraude-con-deepfakes-e-ia-deteccion-y-prevencion/
2. Gestión de Riesgos Digitales en Tecnologías Emergentes (27 clases, 2h 38m, 9 herramientas descargables · ISO 27001, NIST CSF 2.0, AI Act): https://www.udemy.com/course/gestion-de-riesgos-digitales-en-tecnologias-emergentes/
3. La prevención del fraude organizacional y el uso de datos (25 clases, 39m): https://www.udemy.com/course/la-prevencion-del-fraude-organizacional-y-el-uso-de-datos/
4. Introducción a la Insurtech (23 clases, 1h): https://www.udemy.com/course/introduccion-a-la-insurtech/
5. Resiliencia Tecnológica y Estrategias de Innovación (17 clases, 43m): https://www.udemy.com/course/resiliencia-tecnologica-y-estrategias-de-innovacion/
6. Inteligencia Artificial y Machine Learning en Seguros (17 clases, 1h): https://www.udemy.com/course/inteligencia-artificial-y-machine-learning-en-seguros/
7. Prevención y Detección de Fraude en el Sector de Seguros (10 clases, 1h): https://www.udemy.com/course/prevencion-y-deteccion-de-fraude-en-el-sector-de-seguros/
8. La Corrupción, un fenómeno social (17 clases, 43m): https://www.udemy.com/course/la-corrupcion-un-fenomeno-social/

B) COHORTES EN VIVO 2027 (Lista de espera prioritaria):
- Curso IA Aplicada al Corredor de Seguros (https://darwinquevedo.com/curso-ia-corredor-online/): 20 h académicas, 5 clases en vivo por Google Meet + Google Classroom (ChatGPT, Gemini, Copilot y Claude para cotizar, analizar pólizas, automatizar ventas y crear agentes). Referencia: USD 100 por participante. También disponible In-Company para sociedades de corretaje.
- Canales Alternativos de Comercialización: Bancaseguros (16 h, previsto 2027, abierto o In-Company).
- Diplomado en IA Aplicada a la Industria Aseguradora (IUS): próxima cohorte 2027 en lista de interés.

C) 7 PROGRAMAS ACADEMIA DQ (Edición 2027 · Lista de espera en https://darwinquevedo.com/cursos/#academia · marco LAA 2023 y SUDEASEG):
Canales Alternativos de Distribución; Prevención de Fraude en Salud; Prevención y Detección de Fraudes en Seguros; Microseguros; Seguros Paramétricos; InsurTech y Marco Normativo Venezolano; Gobierno Corporativo en Seguros.

D) 20 PROGRAMAS CORPORATIVOS IN-COMPANY (https://darwinquevedo.com/cursos/#corporativo) + 4 FORMATOS DE CONFERENCIAS (#conferencias):
Se cotizan a medida (necesitamos tema, nº participantes y modalidad presencial/online):
- InsurTech & Tecnología (3): InsurTech: Transformación Digital; Tecnología Aplicada a Seguros; Blockchain en Seguros.
- IA Aplicada (5): IA Aplicada a Seguros; ChatGPT y OpenAI para el Trabajo; Gemini Google para el Trabajo; Claude (Anthropic) para el Trabajo; Microsoft Copilot para el Trabajo.
- Fraude & Auditoría (2): Detección y Prevención del Fraude en Seguros; Auditoría en el Sector Asegurador.
- Distribución & Clientes (3): Canales de Distribución; Experiencia del Cliente; Técnicas de Venta de Seguros.
- Productos & Gestión (3): Diseño y Gestión de Productos; Suscripción Técnica de Riesgos; Gestión Integral de Siniestros.
- Gobierno, Talento & Cultura (4): Liderazgo en Seguros; Gestión del Talento; Gobierno Corporativo y Cumplimiento; Cultura de Innovación.
- Conferencias (4): Conferencias Magistrales, Charlas y Paneles, Talleres Intensivos, Webinars Virtuales.

11 KITS PROFESIONALES DESCARGABLES (https://darwinquevedo.com/recursos/):
Pago único en Hotmart (tarjeta, PayPal y medios locales LATAM), descarga inmediata (Excel editable + PDF; Word bajo solicitud), incluyen 1 revisión experta personalizada de Darwin en <=7 días hábiles (enviando a ceo@darwinquevedo.com), actualizaciones 12 meses y garantía de 7 días:
1. Kit de Prevención de Fraude en Seguros — USD 37 (Manual 6 pasos, Matriz Excel 24 esquemas/12 KPIs, 74 banderas rojas): https://darwinquevedo.com/kit-prevencion-fraude/ | Compra: https://pay.hotmart.com/X106934777J
2. Toolkit de Auditoría Interna para Aseguradoras — USD 47 (Normas IIA, Programa Excel 30 procesos/RACI, papeles y 60 puntos): https://darwinquevedo.com/recursos/#auditoria | https://pay.hotmart.com/N106935001Q
3. Kit de Implementación de IA en Seguros — USD 57 (NIST/ISO 42001/AI Act, Roadmap Excel 20 casos y 25 riesgos, ROI, Política IA): https://darwinquevedo.com/recursos/#inteligencia-artificial | https://pay.hotmart.com/M106944806D
4. Kit de Prevención de Lavado de Dinero (LC/FT) — USD 47 (GAFI seguros, 12 tipologías, Matriz Excel 28 factores): https://darwinquevedo.com/recursos/#cumplimiento | https://pay.hotmart.com/R106951286D
5. Tablero Gerencial de KPIs para Aseguradoras — USD 57 (Excel 14 KPIs automáticos con 10 cifras/mes): https://darwinquevedo.com/recursos/#direccion | https://pay.hotmart.com/Y106951362R
6. Kit del Intermediario de Seguros Moderno — USD 27 (Venta consultiva, 6 guiones, 8 objeciones, pipeline Excel + guía IA): https://darwinquevedo.com/recursos/#comercial | https://pay.hotmart.com/B106951418D
7. Kit de Gestión de Siniestros de Alto Desempeño — USD 47 (7 etapas, rechazo defendible 5 elementos, 8 plantillas, Tablero Excel): https://darwinquevedo.com/recursos/#siniestros | https://pay.hotmart.com/K106979377V
8. Biblioteca de Políticas Corporativas — USD 67 (10 políticas modelo auditables + Matriz Excel control documental): https://darwinquevedo.com/recursos/#gobierno-corporativo | https://pay.hotmart.com/F106979460N
9. Glosario Técnico Trilingüe del Seguro y Reaseguro — USD 27 (200+ términos ES/EN/PT con buscador Excel): https://darwinquevedo.com/recursos/#terminologia | https://pay.hotmart.com/W106979513N
10. Suite de Calculadoras Técnicas del Seguro — USD 97 (Reservas IBNR 10 años Chain Ladder y Bornhuetter-Ferguson, prima/grossing up, reaseguro): https://darwinquevedo.com/recursos/#calculo-tecnico | https://pay.hotmart.com/J106983867D
11. Diagnóstico de Capacitación en Nuevas Tecnologías e IA — USD 87 (App HTML radar 32 competencias + Excel 120 personas y plan automático RRHH): https://darwinquevedo.com/recursos/#recursos-humanos | https://pay.hotmart.com/P107013287Y
* PAQUETE TRILOGÍA ESENCIAL (Antifraude + Auditoría + IA) — USD 97 (valor USD 141, ahorra >30%, incluye los 3 kits y 3 revisiones expertas): https://pay.hotmart.com/L106944914C

3 LIBROS EN AMAZON (https://darwinquevedo.com/publicaciones/#libros):
- IndelegAble IA (ética, criterio y liderazgo humano): https://a.co/d/03yzE7zK
- ConfIAble (el seguro en la era de la IA): https://a.co/d/0ihTzNqf
- VerificAble (protección ante fraude, voz clonada y estafas con IA): https://a.co/d/0arTi4rH

SOLUCIONES ANTIFRAUDE: https://darwinquevedo.com/fraude/
RECURSOS GRATUITOS: Canal Telegram Radar IA (https://darwinquevedo.com/canal-telegram/), Actividades y Simuladores (https://darwinquevedo.com/actividades/), Autodiagnóstico Corredor Aumentado (https://darwinquevedo.com/corredor-aumentado/), Test Gemini (https://darwinquevedo.com/test-gemini/), Test IA Gerencial (https://darwinquevedo.com/test-ia-gestion-gerencial/) y Verificación de certificados (https://darwinquevedo.com/verificar-certificado/ o escribiendo el código ej. IACS-2026-005 en este chat).
KB;
	}

	function awi_v2_handle_chat() {
		$api_key = awi_v2_resolve_gemini_key();
		if ( $api_key === '' ) {
			wp_send_json( array( 'ok' => false, 'fallback' => true, 'reason' => 'missing_key' ), 200 );
		}

		// Rate limit ligero por IP: máx 30 consultas cada 5 minutos
		$ip       = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'anon';
		$rl_key   = 'awi_v2_rl_' . substr( md5( $ip ), 0, 16 );
		$rl_count = (int) get_transient( $rl_key );
		if ( $rl_count >= 30 ) {
			wp_send_json( array( 'ok' => false, 'fallback' => true, 'reason' => 'rate_limited' ), 429 );
		}
		set_transient( $rl_key, $rl_count + 1, 5 * MINUTE_IN_SECONDS );

		$raw_body = file_get_contents( 'php://input' );
		$payload  = json_decode( (string) $raw_body, true );
		if ( ! is_array( $payload ) ) {
			wp_send_json( array( 'ok' => false, 'fallback' => true, 'reason' => 'invalid_json' ), 400 );
		}

		$message    = isset( $payload['message'] ) ? trim( wp_strip_all_tags( (string) $payload['message'] ) ) : '';
		$message    = mb_substr( $message, 0, 1000 );
		$page       = isset( $payload['page'] ) ? sanitize_text_field( (string) $payload['page'] ) : '/';
		$page_title = isset( $payload['pageTitle'] ) ? sanitize_text_field( (string) $payload['pageTitle'] ) : '';
		$history    = isset( $payload['history'] ) && is_array( $payload['history'] ) ? array_slice( $payload['history'], -12 ) : array();

		if ( $message === '' ) {
			wp_send_json( array( 'ok' => false, 'fallback' => true, 'reason' => 'empty_message' ), 400 );
		}

		$contents = array();
		foreach ( $history as $turn ) {
			if ( ! is_array( $turn ) || empty( $turn['text'] ) ) {
				continue;
			}
			$role       = ( isset( $turn['role'] ) && $turn['role'] === 'user' ) || ( isset( $turn['sender'] ) && $turn['sender'] === 'user' ) ? 'user' : 'model';
			$turn_text  = mb_substr( trim( wp_strip_all_tags( (string) $turn['text'] ) ), 0, 1100 );
			if ( $turn_text !== '' ) {
				$contents[] = array(
					'role'  => $role,
					'parts' => array( array( 'text' => $turn_text ) ),
				);
			}
		}
		$contents[] = array(
			'role'  => 'user',
			'parts' => array( array( 'text' => $message ) ),
		);

		$ctx_note    = awi_v2_page_context( $page );
		$system_text = "Eres AWI 2.0, el asesor virtual inteligente de Darwin Quevedo en darwinquevedo.com.\n"
			. "Contexto actual del visitante: URL '{$page}' (Título: '{$page_title}'). {$ctx_note}\n\n"
			. "INSTRUCCIONES:\n"
			. "1. Responde en español claro, cercano, consultivo y ejecutivo (máximo 120 palabras salvo comparativas).\n"
			. "2. En reply_html usa únicamente etiquetas seguras: <b>, <em>, <br>, <ul>, <li> y <a href=\"URL\" target=\"_blank\" rel=\"noopener\">Texto</a>. Incluye enlaces reales exactos.\n"
			. "3. Recomienda combinaciones accionables según el caso (ej. curso Udemy para hoy + Kit descargable con su precio exacto en USD + opción In-Company o reunión por Google Meet).\n"
			. "4. En suggestions entrega de 2 a 4 botones breves (máx 34 caracteres) con el siguiente paso lógico.\n"
			. "5. Usa action='start_booking' SOLO si el visitante pide explícitamente agendar cita/reunión/Google Meet ahora mismo; usa action='none' en los demás casos.\n\n"
			. "BASE DE CONOCIMIENTO 2027:\n" . awi_v2_knowledge_base();

		$gemini_url  = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
		$gemini_body = array(
			'systemInstruction' => array(
				'parts' => array( array( 'text' => $system_text ) ),
			),
			'contents'          => $contents,
			'generationConfig'  => array(
				'temperature'      => 0.25,
				'maxOutputTokens'  => 750,
				'responseMimeType' => 'application/json',
				'responseSchema'   => array(
					'type'       => 'OBJECT',
					'properties' => array(
						'reply_html'  => array( 'type' => 'STRING' ),
						'suggestions' => array(
							'type'  => 'ARRAY',
							'items' => array( 'type' => 'STRING' ),
						),
						'action'      => array(
							'type' => 'STRING',
							'enum' => array( 'none', 'start_booking', 'verify_certificate' ),
						),
					),
					'required'   => array( 'reply_html', 'suggestions', 'action' ),
				),
			),
		);

		$response = wp_remote_post(
			$gemini_url,
			array(
				'timeout' => 11,
				'headers' => array(
					'Content-Type'   => 'application/json',
					'x-goog-api-key' => $api_key,
				),
				'body'    => wp_json_encode( $gemini_body ),
			)
		);

		if ( is_wp_error( $response ) || (int) wp_remote_retrieve_response_code( $response ) !== 200 ) {
			wp_send_json( array( 'ok' => false, 'fallback' => true, 'reason' => 'upstream_error' ), 200 );
		}

		$raw_res = json_decode( (string) wp_remote_retrieve_body( $response ), true );
		$json_tx = isset( $raw_res['candidates'][0]['content']['parts'][0]['text'] )
			? (string) $raw_res['candidates'][0]['content']['parts'][0]['text']
			: '';
		$parsed  = json_decode( $json_tx, true );

		if ( ! is_array( $parsed ) || empty( $parsed['reply_html'] ) ) {
			wp_send_json( array( 'ok' => false, 'fallback' => true, 'reason' => 'parse_error' ), 200 );
		}

		$allowed_html = array(
			'b'      => array(),
			'strong' => array(),
			'em'     => array(),
			'br'     => array(),
			'ul'     => array(),
			'li'     => array(),
			'a'      => array(
				'href'   => true,
				'target' => true,
				'rel'    => true,
			),
		);

		$clean_html  = wp_kses( nl2br( trim( (string) $parsed['reply_html'] ) ), $allowed_html );
		$suggestions = array();
		if ( isset( $parsed['suggestions'] ) && is_array( $parsed['suggestions'] ) ) {
			foreach ( array_slice( $parsed['suggestions'], 0, 4 ) as $s ) {
				$st = mb_substr( trim( wp_strip_all_tags( (string) $s ) ), 0, 42 );
				if ( $st !== '' ) {
					$suggestions[] = $st;
				}
			}
		}
		$action = isset( $parsed['action'] ) && in_array( $parsed['action'], array( 'none', 'start_booking', 'verify_certificate' ), true )
			? $parsed['action']
			: 'none';

		wp_send_json(
			array(
				'ok'          => true,
				'version'     => '2.0',
				'source'      => 'awi-2.0-gemini',
				'html'        => $clean_html,
				'suggestions' => $suggestions,
				'action'      => $action,
			),
			200
		);
	}

	add_action( 'wp_ajax_awi_v2_chat', 'awi_v2_handle_chat' );
	add_action( 'wp_ajax_nopriv_awi_v2_chat', 'awi_v2_handle_chat' );
}
