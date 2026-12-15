import {
    ArrowsRightLeftIcon, ArrowUturnLeftIcon, BanknotesIcon, BeakerIcon, BuildingOffice2Icon,
    CheckBadgeIcon, ClipboardDocumentListIcon, CubeIcon, DocumentPlusIcon, DocumentTextIcon,
    EyeDropperIcon, IdentificationIcon, KeyIcon, QuestionMarkCircleIcon, ReceiptPercentIcon,
    SwatchIcon, TagIcon, UserGroupIcon, UserIcon, UsersIcon,
} from '@heroicons/react/24/outline';

// Colores de las tarjetas de acceso rápido (clases completas para Tailwind).
// Cada sección usa el acento de su grupo en el menú lateral.
export const COLORES = {
    sky:     { ficha: 'bg-sky-100 text-sky-600',         fichaHover: 'group-hover:bg-sky-500',     borde: 'hover:border-sky-300',     flecha: 'group-hover:text-sky-500' },
    indigo:  { ficha: 'bg-indigo-100 text-indigo-600',   fichaHover: 'group-hover:bg-indigo-500',  borde: 'hover:border-indigo-300',  flecha: 'group-hover:text-indigo-500' },
    emerald: { ficha: 'bg-emerald-100 text-emerald-600', fichaHover: 'group-hover:bg-emerald-500', borde: 'hover:border-emerald-300', flecha: 'group-hover:text-emerald-500' },
    amber:   { ficha: 'bg-amber-100 text-amber-600',     fichaHover: 'group-hover:bg-amber-500',   borde: 'hover:border-amber-300',   flecha: 'group-hover:text-amber-500' },
    fuchsia: { ficha: 'bg-fuchsia-100 text-fuchsia-600', fichaHover: 'group-hover:bg-fuchsia-500', borde: 'hover:border-fuchsia-300', flecha: 'group-hover:text-fuchsia-500' },
    teal:    { ficha: 'bg-teal-100 text-teal-600',       fichaHover: 'group-hover:bg-teal-500',    borde: 'hover:border-teal-300',    flecha: 'group-hover:text-teal-500' },
    violet:  { ficha: 'bg-violet-100 text-violet-600',   fichaHover: 'group-hover:bg-violet-500',  borde: 'hover:border-violet-300',  flecha: 'group-hover:text-violet-500' },
    rose:    { ficha: 'bg-rose-100 text-rose-600',       fichaHover: 'group-hover:bg-rose-500',    borde: 'hover:border-rose-300',    flecha: 'group-hover:text-rose-500' },
};

// Catálogo de accesos rápidos que el usuario puede poner en su inicio. Las
// claves deben coincidir con App\Support\AccesosRapidos::CLAVES, y `visible`
// usa los mismos permisos que la opción equivalente del menú lateral.
const CATALOGO = [
    { clave: 'nueva-historia', seccion: 'Historias Clínicas', titulo: 'Nueva historia clínica', descripcion: 'Registra un caso y sus muestras.', ruta: 'historias-clinicas.create', icono: DocumentPlusIcon, color: 'sky',
        visible: (p) => p.ver('historias-clinicas') && p.crear('historias-clinicas') },
    { clave: 'historias', seccion: 'Historias Clínicas', titulo: 'Historias clínicas', descripcion: 'Consulta y da seguimiento a los casos.', ruta: 'historias-clinicas.index', icono: ClipboardDocumentListIcon, color: 'sky',
        visible: (p) => p.ver('historias-clinicas') },
    { clave: 'cuestionario', seccion: 'Historias Clínicas', titulo: 'Preguntas del cuestionario', descripcion: 'Preguntas que se hacen al registrar un caso.', ruta: 'cuestionario.index', icono: QuestionMarkCircleIcon, color: 'sky',
        visible: (p) => p.ver('cuestionario') },
    { clave: 'diagnosticos', seccion: 'Diagnósticos', titulo: 'Diagnósticos', descripcion: 'Captura, emite y consulta resultados.', ruta: 'diagnosticos.index', icono: DocumentTextIcon, color: 'emerald',
        visible: (p) => p.alguno('diagnosticos.agregar', 'diagnosticos.modificar', 'diagnosticos.emitir', 'diagnosticos.consultar_de_otros', 'diagnosticos.modificar_emitidos', 'diagnosticos.cancelar') },
    { clave: 'nueva-nota-pago', seccion: 'Notas de pago', titulo: 'Nueva nota de pago', descripcion: 'Cobra los análisis de un caso.', ruta: 'notas-pago.create', icono: BanknotesIcon, color: 'amber',
        visible: (p) => p.granular('facturacion.agregar_facturas') },
    { clave: 'notas-pago', seccion: 'Notas de pago', titulo: 'Notas de pago', descripcion: 'Consulta, imprime y cancela notas.', ruta: 'notas-pago.index', icono: ReceiptPercentIcon, color: 'amber',
        visible: (p) => p.alguno('facturacion.agregar_facturas', 'facturacion.modificar_facturas', 'facturacion.cancelar_factura') },
    { clave: 'notas-abono', seccion: 'Notas de pago', titulo: 'Notas de abono', descripcion: 'Abonos aplicados a notas de pago.', ruta: 'notas-abono.index', icono: ArrowUturnLeftIcon, color: 'amber',
        visible: (p) => p.alguno('facturacion.agregar_notas_abono', 'facturacion.modificar_notas_abono', 'facturacion.cancelar_nota_abono') },
    { clave: 'clientes', seccion: 'Notas de pago', titulo: 'Clientes', descripcion: 'Clientes a los que se factura.', ruta: 'clientes.index', icono: UserGroupIcon, color: 'amber',
        visible: (p) => p.ver('clientes') },
    { clave: 'productos', seccion: 'Notas de pago', titulo: 'Productos', descripcion: 'Productos y precios de venta.', ruta: 'productos.index', icono: CubeIcon, color: 'amber',
        visible: (p) => p.ver('productos') },
    { clave: 'movimientos-notas-pago', seccion: 'Reportes', titulo: 'Movimientos de notas de pago', descripcion: 'Reporte de cobros y cancelaciones.', ruta: 'reportes.movimientos-notas-pago', icono: ArrowsRightLeftIcon, color: 'fuchsia',
        visible: (p) => p.granular('reportes.estados_movimientos_facturacion') },
    { clave: 'propietarios', seccion: 'Catálogos', titulo: 'Propietarios', descripcion: 'Catálogo de propietarios y explotaciones.', ruta: 'propietarios.index', icono: UserIcon, color: 'teal',
        visible: (p) => p.ver('propietarios') },
    { clave: 'especies', seccion: 'Catálogos', titulo: 'Especies', descripcion: 'Especies animales del catálogo.', ruta: 'especies.index', icono: TagIcon, color: 'teal',
        visible: (p) => p.ver('especies') },
    { clave: 'razas', seccion: 'Catálogos', titulo: 'Razas', descripcion: 'Razas de cada especie.', ruta: 'razas.index', icono: SwatchIcon, color: 'teal',
        visible: (p) => p.ver('razas') },
    { clave: 'pruebas', seccion: 'Catálogos', titulo: 'Pruebas', descripcion: 'Pruebas de laboratorio.', ruta: 'pruebas.index', icono: CheckBadgeIcon, color: 'teal',
        visible: (p) => p.ver('pruebas') },
    { clave: 'tipos-muestra', seccion: 'Catálogos', titulo: 'Tipos de muestra', descripcion: 'Muestras que recibe el laboratorio.', ruta: 'tipos-muestra.index', icono: EyeDropperIcon, color: 'teal',
        visible: (p) => p.ver('tipos-muestra') },
    { clave: 'analisis', seccion: 'Configuración General', titulo: 'Catálogo de análisis', descripcion: 'Análisis que ofrece el laboratorio.', ruta: 'servicios.index', icono: BeakerIcon, color: 'violet',
        visible: (p) => p.ver('servicios') },
    { clave: 'datos-generales', seccion: 'Configuración General', titulo: 'Datos generales', descripcion: 'Datos del laboratorio y sus documentos.', ruta: 'datos-generales.edit', icono: BuildingOffice2Icon, color: 'violet',
        visible: (p) => p.ver('datos-generales') },
    { clave: 'usuarios', seccion: 'Seguridad', titulo: 'Usuarios', descripcion: 'Cuentas de acceso al sistema.', ruta: 'users.index', icono: UsersIcon, color: 'rose',
        visible: (p) => p.ver('users') },
    { clave: 'roles', seccion: 'Seguridad', titulo: 'Roles', descripcion: 'Roles y sus permisos.', ruta: 'roles.index', icono: KeyIcon, color: 'rose',
        visible: (p) => p.ver('roles') },
    { clave: 'datos-personales', seccion: 'Seguridad', titulo: 'Datos personales', descripcion: 'Actualiza tu información y tus accesos.', ruta: 'datos-personales.edit', icono: IdentificationIcon, color: 'rose',
        visible: () => true },
];

/**
 * Accesos del catálogo que el usuario puede usar según sus permisos (los
 * mismos que el menú lateral), en el orden del catálogo.
 */
export function accesosPermitidos(auth) {
    const permisos = {
        ver: (modulo) => !!auth?.permisos?.[modulo]?.ver,
        crear: (modulo) => !!auth?.permisos?.[modulo]?.crear,
        granular: (clave) => !!auth?.permisosGranulares?.[clave],
        alguno: (...claves) => claves.some((c) => !!auth?.permisosGranulares?.[c]),
    };
    return CATALOGO.filter((a) => a.visible(permisos));
}

/**
 * Accesos elegidos (lista de claves en su orden) que el usuario puede usar.
 * Los que perdió por permisos se omiten sin borrarlos de su preferencia.
 */
export function accesosElegidos(auth, claves) {
    const permitidos = Object.fromEntries(accesosPermitidos(auth).map((a) => [a.clave, a]));
    return (claves ?? []).map((c) => permitidos[c]).filter(Boolean);
}
