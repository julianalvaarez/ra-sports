export { cn } from "cn";

export function ordenarTrayectoria<
    T extends { es_juvenil?: boolean; anio_desde?: number | null; es_actual?: boolean }
>(trayectoria: T[] | null | undefined): T[] {
    if (!trayectoria || trayectoria.length === 0) return [];

    const juveniles = trayectoria.filter((t) => Boolean(t.es_juvenil));
    const regulares = trayectoria.filter((t) => !t.es_juvenil);

    regulares.sort((a, b) => {
        const anioA = a.anio_desde ? Number(a.anio_desde) : 0;
        const anioB = b.anio_desde ? Number(b.anio_desde) : 0;
        if (anioA !== anioB) return anioA - anioB;
        if (a.es_actual && !b.es_actual) return 1;
        if (!a.es_actual && b.es_actual) return -1;
        return 0;
    });

    return [...juveniles, ...regulares];
}
