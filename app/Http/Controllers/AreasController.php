<?php

namespace App\Http\Controllers;

use App\Diagnosticos\PerfilDiagnostico;
use App\Http\Controllers\Concerns\BuscaEnCatalogo;
use App\Http\Controllers\Concerns\EliminaSinAsociaciones;
use App\Http\Controllers\Concerns\ImprimeCatalogo;
use App\Models\Area;
use App\Models\Servicio;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AreasController extends Controller
{
    use BuscaEnCatalogo, EliminaSinAsociaciones, ImprimeCatalogo;

    public function index(): Response
    {
        return Inertia::render('Catalogos/Areas/Index', [
            // Los miembros viajan sólo para poder buscar un área por el
            // nombre de alguno de sus usuarios.
            'areas' => $this->conBloqueos($this->listado([])->get()),
        ]);
    }

    /**
     * La lista entera, sin paginar, con los filtros que tenga el listado.
     */
    public function imprimir(Request $request): Response
    {
        $filtros = $this->filtros($request);

        return $this->hojaDeCatalogo(
            $request,
            'areas',
            'Áreas',
            $this->listado($filtros),
            [
                'Nombre' => fn (Area $r) => $r->nombre,
                'Usuarios' => fn (Area $r) => $r->users->pluck('name')->implode(', '),
            ],
            [
                'Búsqueda' => $filtros['buscar'] ?? null,
            ],
        );
    }

    private function filtros(Request $request): array
    {
        return $request->only(['buscar']);
    }

    /**
     * Consulta que comparten el listado y su hoja de impresión.
     */
    private function listado(array $filtros): Builder
    {
        return $this->aplicarBusqueda(Area::with('users:id,name'), $filtros['buscar'] ?? null, ['nombre', 'users.name'])
            ->withCount('users')
            ->orderBy('nombre');
    }

    public function create(): Response
    {
        return Inertia::render('Catalogos/Areas/Create', [
            'perfiles' => PerfilDiagnostico::opciones(),
            'usuarios' => User::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:255', 'unique:areas'],
            'perfil_diagnostico' => ['required', Rule::enum(PerfilDiagnostico::class)],
            'analista_responsable_id' => ['nullable', 'integer', 'exists:users,id'],
        ]);

        Area::create($datos);

        return redirect()->route('areas.index')->with('success', 'Área creada.');
    }

    public function show(Area $area): Response
    {
        return Inertia::render('Catalogos/Areas/Show', [
            'area' => $area->load([
                'users' => fn ($q) => $q->orderBy('name')->select('users.id', 'users.name'),
                'analistaResponsable:id,name,titulo',
            ]),
            // Catálogo completo del que se eligen los usuarios a agregar.
            'usuarios' => User::orderBy('name')->get(['id', 'name']),
            'perfil' => $area->perfil_diagnostico?->etiqueta(),
            'servicios' => Servicio::where('area_id', $area->id)->orderBy('clave')->get(['id', 'clave', 'descripcion']),
            ...$this->detalle($area),
        ]);
    }

    public function edit(Area $area): Response
    {
        return Inertia::render('Catalogos/Areas/Edit', [
            'area' => $area,
            'perfiles' => PerfilDiagnostico::opciones(),
            'usuarios' => User::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Area $area): RedirectResponse
    {
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:255', 'unique:areas,nombre,'.$area->id],
            'perfil_diagnostico' => ['required', Rule::enum(PerfilDiagnostico::class)],
            'analista_responsable_id' => ['nullable', 'integer', 'exists:users,id'],
        ]);

        $area->update($datos);

        return redirect()->route('areas.index')->with('success', 'Área actualizada.');
    }

    /**
     * Sólo se elimina si ningún registro importante lo usa (ver asociaciones() del modelo).
     */
    public function destroy(Area $area): RedirectResponse
    {
        return $this->eliminarSiEsPosible($area, "el área \"{$area->nombre}\"", 'areas.index', 'Área eliminada.');
    }

    /**
     * Agrega un usuario del catálogo como miembro del área. Un usuario puede
     * pertenecer a varias áreas, y agregarlo dos veces no duplica la fila.
     */
    public function agregarUsuario(Request $request, Area $area): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $area->users()->syncWithoutDetaching([$validated['user_id']]);

        return redirect()->route('areas.show', $area)->with('success', 'Usuario agregado al área.');
    }

    public function quitarUsuario(Area $area, User $user): RedirectResponse
    {
        $area->users()->detach($user->id);

        return redirect()->route('areas.show', $area)->with('success', 'Usuario quitado del área.');
    }
}
