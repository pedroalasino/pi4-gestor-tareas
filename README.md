# MateCode Tareas · Gestor estratégico de tareas

SPA para que los empleados de una pequeña empresa gestionen sus tareas diarias desde cualquier dispositivo.
Cada persona se registra, crea, edita, completa, ordena y elimina sus tareas, que se guardan en la nube y se
sincronizan en tiempo real. Con un botón recibe por email un resumen del estado de todas sus tareas.

**Producción:** `https://<tu-proyecto>.vercel.app` ← *(se completa después del deploy, ver [Deploy](#9-deploy-en-vercel))*

**Proyecto Integrador M4 · Henry**

## Funcionalidades

| Requisito | Estado |
|---|---|
| Registro y login con email/password y con Google | ✅ |
| Logout y sesión persistente al recargar | ✅ |
| Rutas privadas sin parpadeo mientras se verifica la sesión | ✅ |
| Errores de autenticación en español (nunca códigos internos) | ✅ |
| CRUD de tareas: crear, listar, editar, eliminar, completar | ✅ |
| Persistencia en Firestore filtrada por `userId` y sincronización en tiempo real (`onSnapshot`) | ✅ |
| Reglas de Firestore: cada usuario solo accede a sus tareas | ✅ |
| Email con el resumen de tareas vía AWS SES desde una Vercel Function | ✅ |
| Tests unitarios y de componentes con mocks | ✅ 56 tests |
| Extra 1: filtros Todas / Pendientes / Completadas | ✅ |
| Extra 2: drag & drop para reordenar (dnd-kit, también con teclado y touch) | ✅ |
| Extra 3: fechas de vencimiento, prioridad y orden por prioridad o vencimiento | ✅ |

## Stack

React 19 + TypeScript (strict) · Vite · React Router · Firebase Auth + Cloud Firestore · AWS SES (SDK v3) ·
Vercel Functions · Vitest + React Testing Library · dnd-kit

## Arquitectura

```
project-root/
├─ src/
│  ├─ pages/        Vistas: LoginPage, RegisterPage, TasksPage
│  ├─ components/   UI: TodoForm, TodoList, TodoItem, TaskToolbar, AuthForm, SummaryEmailButton…
│  ├─ features/     Lógica por dominio
│  │   ├─ auth/     AuthProvider (sesión global) y traducción de errores
│  │   └─ tasks/    taskLogic: filtrar, ordenar, contar, vencidas (funciones puras)
│  ├─ services/     Integraciones: firebase, authService, tasksService (Firestore), emailService (API)
│  ├─ routes/       AppRouter, ProtectedRoute y PublicOnlyRoute
│  ├─ hooks/        useAuth, useTasks
│  ├─ types/        Task, TaskInput, AppUser, contratos de la API
│  └─ utils/        Validaciones y formato de fechas
├─ api/             Vercel Function: send-summary.ts (adaptador HTTP)
├─ functions/       Lógica del servidor testeable: verificación de token, armado del email, cliente SES
├─ tests/           Unit, componentes, API, reglas de Firestore y mocks
├─ firestore.rules  Reglas de seguridad
└─ .env.example     Plantilla de variables, sin valores
```

```mermaid
flowchart LR
  UI[pages + components] --> H[hooks: useAuth / useTasks]
  H --> S[services]
  S --> FA[Firebase Auth]
  S --> FS[(Cloud Firestore)]
  S -- fetch + ID token --> API[/api/send-summary<br/>Vercel Function/]
  API --> V[verifica token de Firebase]
  API --> SES[AWS SES]
  FS -. protegido por .-> R[firestore.rules]
```

**La regla de las capas:** los componentes describen *qué* se muestra; los hooks deciden *cómo* se obtienen
y cambian los datos; los services son los únicos que importan Firebase o llaman a la API. Así cada parte se
puede testear sola y cambiar Firebase no obliga a tocar la UI.

## Decisiones arquitectónicas

1. **Sesión global en un `AuthProvider` que envuelve toda la app.** Usa `onAuthStateChanged` (patrón Observer):
   Firebase avisa al cargar la página, al loguearse y al salir. Envuelve todo, y no solo las rutas privadas,
   porque el header, las páginas públicas y los guards necesitan el mismo estado, con un único listener.
2. **`ProtectedRoute` con estado de carga.** Mientras Firebase restaura la sesión se muestra un loader en lugar
   de redirigir, así un usuario logueado nunca ve el login un instante. `PublicOnlyRoute` hace lo inverso.
3. **Un solo modelo de tarea en tres lugares.** La interface `Task` (TypeScript), la validación del formulario y
   `firestore.rules` exigen los mismos campos y límites (título de 1 a 100 caracteres, prioridad `low|medium|high`,
   fecha `YYYY-MM-DD` o `null`).
4. **Colección `tasks` con campo `userId`** (no subcolecciones), tal como pide la consigna. La query filtra por
   `userId` y **el orden se hace en el cliente**, así no hace falta crear índices compuestos en Firestore.
5. **Tiempo real con `onSnapshot` y limpieza de suscripciones.** `useTasks` devuelve la función de cleanup del
   listener en el `useEffect`: se corta al desmontar o al cambiar de usuario, sin memory leaks.
6. **El email sale de una función serverless, nunca del navegador.** Las credenciales de AWS viven solo en
   variables de entorno de Vercel. Ver [Flujo de envío de emails](#flujo-de-envío-de-emails).
7. **La función no confía en el cliente.** Verifica el ID token de Firebase (firma, emisor, audiencia y
   vencimiento) con las claves públicas de Google, sin service account. Manda el email **solo al email del token
   verificado**, no a una dirección que venga en el body, así el endpoint no se puede usar para mandar spam.
   Además valida y limita las tareas (máximo 200) y escapa el HTML.
8. **Lógica del servidor separada del adaptador de Vercel.** `api/send-summary.ts` solo traduce HTTP;
   `functions/sendSummaryHandler.ts` recibe sus dependencias (verificar token, enviar email) inyectadas, lo que
   permite testearla con fakes.
9. **Code splitting.** Las páginas se cargan con `React.lazy`; Firestore y dnd-kit solo se descargan al entrar a
   Tareas, así el login carga más rápido.
10. **Drag & drop solo en "Todas" + "Mi orden".** Con un filtro o un orden automático la posición sería ambigua.
    El nuevo orden se guarda en un `writeBatch` atómico.

## Instalación

Requisitos: Node 20 o más, y las cuentas de Firebase y AWS de la [configuración](#configuración-paso-a-paso).

```bash
git clone https://github.com/pedroalasino/pi4-gestor-tareas.git
cd pi4-gestor-tareas
npm install
cp .env.example .env      # en Windows: copy .env.example .env  ->  y completar los valores
npm run dev               # solo frontend: http://localhost:5173
npm run dev:full          # frontend + /api con Vercel CLI (para probar el email en local)
```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Vite |
| `npm run dev:full` | `vercel dev`: app + funciones serverless en local |
| `npm run build` | Chequeo de tipos + build de producción |
| `npm test` | Tests unitarios y de componentes |
| `npm run test:rules` | Tests de las reglas contra el emulador de Firestore (requiere Java) |

## Variables de entorno

| Variable | Dónde se usa | Para qué |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Frontend | Config web de Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Frontend | Config web de Firebase |
| `VITE_FIREBASE_PROJECT_ID` | Frontend | Config web de Firebase |
| `VITE_FIREBASE_STORAGE_BUCKET` | Frontend | Config web de Firebase |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Frontend | Config web de Firebase |
| `VITE_FIREBASE_APP_ID` | Frontend | Config web de Firebase |
| `SES_AWS_ACCESS_KEY_ID` | **Solo servidor** | Clave del usuario IAM con permiso `ses:SendEmail` |
| `SES_AWS_SECRET_ACCESS_KEY` | **Solo servidor** | Secreto de ese usuario IAM |
| `SES_AWS_REGION` | **Solo servidor** | Región de SES, por ejemplo `us-east-1` |
| `SES_FROM_EMAIL` | **Solo servidor** | Remitente verificado en SES |
| `FIREBASE_PROJECT_ID` | **Solo servidor** | Para verificar el ID token del usuario |

- Solo las variables con prefijo `VITE_` llegan al navegador. Las de AWS **no lo llevan**, a propósito.
- La config web de Firebase es pública por diseño: lo que protege los datos son las reglas de Firestore. Igual va
  en variables de entorno, como pide la consigna, para no hardcodearla y poder cambiar de proyecto.
- Vercel reserva los nombres `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_REGION`. Por eso usamos `SES_*`
  y se los pasamos al SDK explícitamente.
- `.env` está en `.gitignore` y nunca se commitea; en el repo solo está `.env.example`, vacío.

## Flujo de envío de emails

```mermaid
sequenceDiagram
  actor U as Usuario
  participant App as React (navegador)
  participant F as /api/send-summary (Vercel)
  participant G as Claves públicas de Google
  participant SES as AWS SES
  U->>App: clic en "Enviarme el resumen"
  App->>App: getIdToken() del usuario logueado
  App->>F: POST { tasks } + Authorization: Bearer <ID token>
  F->>G: verifica firma, emisor, audiencia y vencimiento
  alt token inválido
    F-->>App: 401 "Tu sesión no es válida"
  end
  F->>F: valida las tareas y arma el email (HTML escapado + texto)
  F->>SES: SendEmail(to = email del token, from = SES_FROM_EMAIL)
  SES-->>F: OK
  F-->>App: 200 { ok, sentTo }
  App-->>U: "Listo: te mandamos el resumen a …"
```

Los errores devuelven `400` (datos inválidos), `401` (sin sesión), `405` (método) y `502` (SES falló). El detalle
técnico queda en los logs del servidor; el usuario ve un mensaje claro. En la UI el botón muestra los estados
*enviando*, *enviado* y *error*.

> **Sandbox de SES:** mientras la cuenta de AWS está en sandbox, SES solo entrega a direcciones verificadas.
> Para probar, verificá en SES el email del remitente y también el del usuario que recibe el resumen.

## Seguridad

- **Firestore:** `firestore.rules` permite leer, editar y borrar solo si `userId == request.auth.uid`, no deja
  cambiar el dueño de una tarea, valida el formato de los datos y cierra cualquier otra colección.
- **Prueba explícita de "¿A puede ver las tareas de B?":** `tests/rules/firestore.rules.test.ts` lo prueba contra
  el emulador, junto con edición y borrado ajenos, cambio de dueño, datos inválidos y acceso anónimo
  (`npm run test:rules`). También se prueba a mano con dos cuentas, como se explica abajo.
- **AWS:** las credenciales solo existen en el servidor; el frontend llama a `/api`, nunca a AWS. El usuario IAM
  tiene únicamente el permiso `ses:SendEmail`.
- **Secretos:** `.env` está ignorado por git desde el primer commit.

## Testing

```bash
npm test
```

- **Unitarios:** lógica de tareas (filtros, orden, vencidas, mover), validaciones, traducción de errores de Auth,
  formato de fechas, servicio de email (con `fetch` mockeado) y el hook `useTasks` (con el service mockeado,
  incluyendo que **cancela la suscripción al desmontar**).
- **Componentes:** `TodoForm`, `TodoList` (completar, editar inline, confirmar antes de borrar, drag handles),
  `AuthForm` (validación y errores legibles), `ProtectedRoute` (loader, redirección, URL pegada) y `TasksPage`
  (filtros y envío del email con éxito y con error).
- **API:** el handler del email (401 sin sesión, ignora el destinatario del cliente, 400 con datos inválidos,
  502 sin filtrar detalles) y el armado del email (escapa HTML).
- **Mocks:** `tests/setup.ts` reemplaza el módulo de inicialización de Firebase en **todos** los tests, así
  ninguno hace llamadas reales.

## Configuración paso a paso

### 2. Firebase
1. En [console.firebase.google.com](https://console.firebase.google.com) creá un proyecto (podés desactivar Analytics).
2. **Authentication → Comenzar → Sign-in method:** habilitá *Correo electrónico/contraseña* y *Google*.
3. **Firestore Database → Crear base de datos →** modo producción, región `southamerica-east1`.
4. **Firestore → Reglas:** pegá el contenido de `firestore.rules` y publicá.
5. **Configuración del proyecto → Tus apps → Web (`</>`):** registrá la app y copiá los valores del
   `firebaseConfig` a tu `.env` (`VITE_FIREBASE_*`). Copiá también el `projectId` a `FIREBASE_PROJECT_ID`.
6. Cuando tengas la URL de Vercel: **Authentication → Configuración → Dominios autorizados →** agregala, para que
   funcione el login con Google en producción.

### 5. Probar que A no ve las tareas de B
1. Registrate con la cuenta A y creá una tarea.
2. Cerrá sesión, registrate con la cuenta B: la lista tiene que estar vacía.
3. En **Firestore → Reglas → Rules Playground:** simulá un `get` a `tasks/<id de la tarea de A>` autenticado
   con el UID de B. Tiene que dar **Denied**.

### 7. AWS SES
1. En la consola de AWS, **Amazon SES →** elegí la región (por ejemplo `us-east-1`).
2. **Identidades → Crear identidad → Dirección de email:** verificá el remitente (te llega un mail para
   confirmar). En sandbox verificá también el email con el que te registrás en la app.
3. **IAM → Usuarios → Crear usuario** (sin acceso a la consola) **→ Adjuntar políticas directamente →** crear una
   política con solo `ses:SendEmail` y `ses:SendRawEmail`.
4. En el usuario: **Credenciales de seguridad → Crear clave de acceso →** "Aplicación fuera de AWS". Copiá el ID
   y el secreto **solo** a tu `.env` (`SES_AWS_*`) y después a Vercel. Nunca al código ni al chat.

### 9. Deploy en Vercel
1. Subí el repo a GitHub y en [vercel.com](https://vercel.com) importalo (framework: Vite, se detecta solo).
2. En **Settings → Environment Variables** cargá **todas** las variables de la tabla de arriba.
3. Deploy. `vercel.json` redirige las rutas de la SPA a `index.html` sin tocar `/api`.
4. Agregá la URL a los dominios autorizados de Firebase (paso 2.6) y completá la URL arriba en este README.
5. Probá el flujo completo en producción: registro → login → crear → editar → completar → enviar email → logout.

## Uso de IA en el proceso

Usé **Claude (Anthropic)** como asistente de programación. Le pasé la consigna y la guía del PI completas; la IA
generó el código hito por hito y yo lo revisé, lo corrí en mi máquina, configuré los servicios (Firebase, AWS,
Vercel) y validé cada parte. Las cuentas y las credenciales las creé y cargué yo: la IA nunca tuvo acceso a ellas.

**Prompts que usé (reales):**
- *"[consigna y guía del PI 4 completas pegadas]"* seguido de *"hacé todo vos"*: el pedido de construir el proyecto
  completo siguiendo los 9 hitos y la estructura sugerida.
- *"¿Por qué el AUTHENTICATOR necesita envolver TODA la app y no solamente las páginas protegidas?"*
- *"email/password (proveedor nativo) apuntan al mismo centro. ¿Qué significa eso para el código de React?"*
- *"¿Por dónde voy en el trabajo?"*: para tener un resumen del avance y poder explicarlo en clase.

**Cómo influyó y qué decisiones salieron de ese trabajo:**
- **Sesión global:** a partir de la pregunta sobre el Authenticator quedó claro que el provider de sesión envuelve
  toda la app (header, páginas públicas y guards necesitan el mismo estado) y que proteger rutas es una capa aparte
  (`ProtectedRoute`) que consume ese estado.
- **Seguridad del endpoint de email:** la IA propuso no aceptar un destinatario desde el frontend y enviar solo al
  email del ID token verificado, para que la función no se pueda usar para mandar spam. Lo mantuve y está cubierto
  por un test.
- **Nombres de variables en Vercel:** como Vercel reserva `AWS_ACCESS_KEY_ID`, las variables se llaman `SES_AWS_*`
  y se pasan explícitamente al SDK.
- **Índices de Firestore:** se ordena en el cliente para no depender de índices compuestos.
- **Mocks:** durante el desarrollo, un test de página falló con `auth/invalid-api-key` porque importaba el SDK
  real. Se resolvió mockeando el módulo de inicialización de Firebase en `tests/setup.ts` para todos los tests.
- **Bundle:** la build avisó de un chunk de más de 500 kB; se separó Firestore en su propio módulo y se aplicó
  lazy loading por página.

**Dónde fue más efectiva:** para armar la estructura por capas desde el inicio, detectar riesgos de seguridad
(secretos en el frontend, endpoint abierto, reglas de Firestore), escribir tests con mocks y explicar conceptos
como el patrón Observer de `onAuthStateChanged` o el cleanup de `onSnapshot`.

**Patrones y buenas prácticas que me llevo:**
- Darle el contexto completo (consigna, guía y los errores exactos) da resultados mucho mejores que preguntas sueltas.
- Revisar y correr todo lo que genera: tipado estricto, tests y build después de cada hito.
- Pedirle que explique el *por qué* de cada decisión, para poder defenderla y no solo usarla.
- Los secretos nunca pasan por la IA: van directo al `.env` y a Vercel.
