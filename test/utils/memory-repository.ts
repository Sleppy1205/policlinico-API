// ============================================
// Repositorio en memoria que imita lo mínimo de Repository<T> de TypeORM
// (create, save, find, findOne, findOneBy, findAndCount, delete).
// Permite ejecutar las pruebas E2E por HTTP sin necesitar PostgreSQL:
// se ejercita todo el stack de NestJS (pipes, guards, filtros, controladores
// y servicios reales); solo la capa de base de datos es simulada.
// ============================================

type Cualquiera = Record<string, any>;

// ¿Es un operador de TypeORM tipo ILike('%texto%')?
function esOperador(cond: any): boolean {
  return cond && typeof cond === 'object' && typeof cond.type === 'string' && 'value' in cond;
}

function coincide(item: Cualquiera, where: any): boolean {
  if (!where || (typeof where === 'object' && !Array.isArray(where) && Object.keys(where).length === 0)) {
    return true;
  }
  if (Array.isArray(where)) return where.some((w) => coincide(item, w));

  return Object.entries(where).every(([clave, cond]) => {
    const actual = item[clave];
    if (esOperador(cond)) {
      const texto = String((cond as any).value).replace(/%/g, '').toLowerCase();
      return String(actual ?? '').toLowerCase().includes(texto);
    }
    if (cond && typeof cond === 'object') {
      return actual && typeof actual === 'object' && coincide(actual, cond);
    }
    return actual === cond;
  });
}

export class MemoryRepository<T extends Cualquiera> {
  private items: T[] = [];
  private secuencia = 1;

    // "porDefecto" imita los DEFAULT de la base de datos (ej. activo = true)
  constructor(
    private readonly Clase: new () => T,
    private readonly porDefecto: Cualquiera = {},
  ) {}

  create(datos: Partial<T>): T {
    return Object.assign(new this.Clase(), datos);
  }

  async save(entidad: T): Promise<T> {
    if (!entidad.id) {
      (entidad as Cualquiera).id = this.secuencia++;
      (entidad as Cualquiera).creadoEn ??= new Date();
            for (const [clave, valor] of Object.entries(this.porDefecto)) {
        if ((entidad as Cualquiera)[clave] === undefined) (entidad as Cualquiera)[clave] = valor;
      }
      this.items.push(entidad);
    } else {
      const i = this.items.findIndex((x) => x.id === entidad.id);
      if (i >= 0) this.items[i] = entidad;
      else this.items.push(entidad);
    }
    return entidad;
  }

  private ordenar(lista: T[], order?: Cualquiera): T[] {
    if (!order) return lista;
    const claves = Object.entries(order);
    return [...lista].sort((a, b) => {
      for (const [campo, dir] of claves) {
        if (a[campo] === b[campo]) continue;
        const r = a[campo] > b[campo] ? 1 : -1;
        return String(dir).toUpperCase() === 'DESC' ? -r : r;
      }
      return 0;
    });
  }

  async find(opciones: Cualquiera = {}): Promise<T[]> {
    return this.ordenar(this.items.filter((i) => coincide(i, opciones.where)), opciones.order);
  }

  async findOne(opciones: Cualquiera = {}): Promise<T | null> {
    return (await this.find(opciones))[0] ?? null;
  }

  async findOneBy(where: Cualquiera): Promise<T | null> {
    return this.items.find((i) => coincide(i, where)) ?? null;
  }

  async findAndCount(opciones: Cualquiera = {}): Promise<[T[], number]> {
    const todos = await this.find(opciones);
    const skip = opciones.skip ?? 0;
    const take = opciones.take ?? todos.length;
    return [todos.slice(skip, skip + take), todos.length];
  }

  async delete(id: number): Promise<{ affected: number }> {
    const antes = this.items.length;
    this.items = this.items.filter((i) => i.id !== id);
    return { affected: antes - this.items.length };
  }
}
