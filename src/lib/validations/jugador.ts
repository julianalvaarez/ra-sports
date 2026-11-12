import { z } from 'zod';

const urlOpcional = z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || /^https?:\/\/.+|^\/uploads\/.+/.test(val), {
        message: 'Debe ser una URL válida (http://, https:// o /uploads/)',
    });

const trayectoriaItemSchema = z
    .object({
        club: z.string().trim().min(2, 'El nombre del club es obligatorio'),
        escudo_url: urlOpcional,
        pais: z.string().trim().min(2, 'El país del club es obligatorio'),
        es_juvenil: z.boolean().default(false),
        anio_desde: z
            .union([
                z.coerce
                    .number({ message: 'Ingresá un año' })
                    .int()
                    .min(1950, 'Año inválido')
                    .max(new Date().getFullYear(), 'El año no puede ser futuro'),
                z.literal(''),
                z.null(),
            ])
            .optional(),
        anio_hasta: z.union([z.coerce.number().int(), z.literal(''), z.null()]).optional(),
        es_actual: z.boolean().default(false),
    })
    .refine(
        (data) => {
            if (data.es_juvenil) return true;
            return typeof data.anio_desde === 'number' && !isNaN(data.anio_desde);
        },
        { message: 'Ingresá el año desde', path: ['anio_desde'] }
    )
    .refine(
        (data) => {
            if (data.es_juvenil || data.es_actual) return true;
            return data.anio_hasta !== '' && data.anio_hasta !== undefined && data.anio_hasta !== null;
        },
        { message: 'Si no es el club actual ni juveniles, indicá el año hasta', path: ['anio_hasta'] }
    )
    .refine(
        (data) => {
            if (data.es_juvenil || data.es_actual) return true;
            if (data.anio_hasta === '' || data.anio_hasta === undefined || data.anio_hasta === null) return true;
            if (typeof data.anio_desde !== 'number') return true;
            return Number(data.anio_hasta) >= data.anio_desde;
        },
        { message: 'El año hasta no puede ser anterior al año desde', path: ['anio_hasta'] }
    )
    .refine(
        (data) => !(data.es_juvenil && data.es_actual),
        { message: 'Un club no puede ser simultáneamente actual y de etapa juvenil', path: ['es_juvenil'] }
    );

const trofeoItemSchema = z.object({
    nombre: z.string().trim().min(2, 'Nombre del trofeo obligatorio'),
    anio: z.coerce
        .number({ message: 'Ingresá un año' })
        .int()
        .min(1950)
        .max(new Date().getFullYear()),
    club: z.string().trim().optional().or(z.literal('')),
});

const imagenItemSchema = z.object({
    url: z
        .string()
        .trim()
        .optional()
        .or(z.literal(''))
        .refine((val) => !val || /^https?:\/\/.+|^\/uploads\/.+/.test(val), {
            message: 'Debe ser una URL válida',
        }),
});

export const jugadorSchema = z
    .object({
        nombre: z.string().trim().min(2, 'El nombre es obligatorio'),
        fecha_nacimiento: z
            .string()
            .min(1, 'La fecha de nacimiento es obligatoria')
            .refine((val) => new Date(val) < new Date(), { message: 'La fecha debe ser en el pasado' }),
        posicion_principal: z.string().trim().min(2, 'La posición principal es obligatoria'),
        posicion_secundaria: z.string().trim().optional().or(z.literal('')),
        altura_cm: z.coerce
            .number({ message: 'Ingresá la altura en cm' })
            .int()
            .min(140, 'Altura mínima 140 cm')
            .max(230, 'Altura máxima 230 cm'),
        pasaporte: z.string().trim().optional().or(z.literal('')),
        pie: z.enum(['izquierdo', 'derecho', 'ambidiestro'], {
            message: 'Seleccioná el pie hábil',
        }),
        categoria: z.enum(['juvenil', 'profesional'], {
            message: 'Seleccioná la categoría',
        }),
        link_transfermarkt: urlOpcional,
        link_video_resumen: urlOpcional,
        trayectoria: z.array(trayectoriaItemSchema).min(1, 'Cargá al menos un club en la trayectoria'),
        trofeos: z.array(trofeoItemSchema).optional().default([]),
        imagenes: z.array(imagenItemSchema).optional().default([]),
    })
    .refine(
        (data) => data.trayectoria.filter((t) => t.es_actual).length === 1,
        { message: 'Debe haber exactamente un club marcado como actual', path: ['trayectoria'] }
    );

export type JugadorFormData = z.infer<typeof jugadorSchema>;
