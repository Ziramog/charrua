# Charrúa Implementos Agrícolas

Landing de una sola página para demostración comercial. Next.js App Router, TypeScript, Tailwind CSS 4 y Lucide. Las fuentes Montserrat e Inter se descargan al compilar y se sirven localmente.

## Desarrollo

Con Node.js 22 LTS o posterior, abrí una terminal en la raíz del proyecto. Para una instalación nueva usá `npm ci` y copiá `.env.example` como `.env.local` si falta. En la PC de la demo ya están instaladas las dependencias.

- `npm run dev -- --hostname 127.0.0.1 --port 3017` inicia http://127.0.0.1:3017.
- `npm run lint` valida el código.
- `npm run build` compila y verifica los tipos. Luego `npm start` sirve la compilación.

## Configuración

1. El video de portada está en `public/media/lote.mp4` y `public/media/lote-movil.mp4`. Cada versión tiene un póster JPG del mismo nombre. El video de «Ver en acción» se mantiene separado en `public/media/hero-campo.mp4`.
2. Editá `NEXT_PUBLIC_WHATSAPP_NUMBER` en `.env.local`. Usá código de país y número completo, solo dígitos. El número inicial es de ejemplo. Reiniciá el servidor o recompilá.

Las imágenes de fichas y cobertura están en `public/editorial`. La portada usa dos bucles H.264 según la orientación. En la V6, los videos del disco rojo tienen 164 fotogramas a 24 fps (6,83 s). La portada usa el encuadre vertical 9:16 en celulares y el horizontal 16:9 en escritorio. Se retocaron las manchas oscuras, se ajustó el acabado del disco y se suavizó la unión del bucle. En teléfonos de poca altura se priorizan la imagen, el título y los botones. En modo de ahorro de datos o movimiento reducido se muestra el primer fotograma hasta que la persona pulse reproducir. Al reemplazar las vistas de estudio, ajustá las posiciones porcentuales x e y de los puntos y la proporción aspect en el catálogo. El catálogo y las opciones del formulario están en `src/data/products.ts`, la información comercial en `src/config/site.ts` y los colores en `src/app/globals.css`.

El cotizador abre una conversación con los datos ingresados. El usuario debe confirmar el envío. El evento `whatsapp_quote_click` se agrega a window.dataLayer con el identificador de producto. Mide la intención de contacto. No envía datos personales a analítica ni instala scripts de terceros.

## Vercel

Desde la raíz, ejecutá `npx vercel` para vincular el proyecto y crear una vista previa. También podés importar el repositorio como proyecto Next.js. Configurá en Vercel las dos variables públicas de `.env.example` y volvé a desplegar tras cada cambio. No subas `.env.local` al repositorio.

Con `NEXT_PUBLIC_IS_PROTOTYPE=true` o si falta la variable, se muestra el aviso y se emite noindex, nofollow. La URL de la demo puede ser accesible para quien tenga el enlace. Usá las protecciones de acceso de Vercel si la reunión requiere privacidad. Solo para la web definitiva usá false, comprobá el dominio canónico y ejecutá `npx vercel --prod`.

## Dirección de arte

Se aplicó el manual de identidad de diciembre de 2026. La cabecera usa la versión compacta de 224 px y la versión de nombre en celular. El pie usa la firma principal o la compacta. El verde de marca es #00613D, el grafito #142A22, la salvia #DCEAE1 y el ocre #D38D34.

- El video de portada y la imagen de cobertura son recreaciones para la presentación. El video de «Ver en acción» proviene de Sembradora_Negro_HD.
- Las vistas de estudio son ilustrativas. Se tomaron como referencias el [barre-rastrojos de Charrúa](https://charruaimplementosagricolas.com.ar/) y la [vista del acondicionador publicada en Maquinac](https://maquinac.com/2026/04/charrua-presento-un-cuerpo-acondicionador-de-suelos/). Validar su geometría con el fabricante o sustituirlas por fotos autorizadas antes de publicar.
- La aplicación de marca sobre el chasis proviene del paquete de identidad de Wolfim y es una simulación.
- Revisar con la empresa los contactos, patentes, equipos de fábrica, prestaciones y presencia en Expoagro antes del lanzamiento. El dominio y el correo son los facilitados para la demo.

## Explorador de componentes integrado (V4)

Abrí `/#cuerpo-acondicionador` o usá **Implementos → Acondicionador de suelos 3D**. La ficha carga el visor al seleccionarla. Tanto la foto como los seis modelos se sirven desde el propio proyecto y funcionan sin acceder a la demo privada.

- Pasá el mouse por cada pieza o miniatura para previsualizarla. Tocá o hacé clic para examinarla, arrastrá para girarla y usá los controles de zoom. En la vista general ampliada podés desplazar la imagen. El desplazamiento normal de la página queda libre al 100 %.
- El componente está en `src/components/acondicionador/ConditionerViewer.tsx`. El motor de dibujo está en `motor.mjs`, los estilos en `viewer.module.css` y las miniaturas en `public/explorador`. No requiere paquetes adicionales.
- Las geometrías, superficies ocultas y movimientos son aproximaciones visuales. Están alineados a `public/editorial/suelo.webp` de 1536 × 1024. Si cambia el encuadre, ajustá los centros, la detección de piezas y las máscaras de la función `mount` del motor. Los tres textos de proceso de la ficha se conservan en el catálogo.
