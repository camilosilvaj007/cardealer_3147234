import { HttpException, Injectable } from '@nestjs/common';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';
import { Categoria } from './entities/categoria.entity';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriasService {
  constructor(private prisma: PrismaService) {}

  // Datos de noticias (mock inicial)
  private categorias: Categoria[] = [
    new Categoria(1, new Date('2023-10-01'), true, 'Deportes'),
    new Categoria(2, new Date('2023-10-02'), true, 'Cultura'),
    new Categoria(3, new Date('2023-10-03'), true, 'Bienestar'),
  ];

  // Crear categoría
  async create(createCategoriaDto: CreateCategoriaDto) {
    const categoriaExist = await this.prisma.categorias.findFirst({
      where: { nombre_categoria: createCategoriaDto.nombre_categoria },
    });

    if (categoriaExist) {
      // Si la categoría ya existe no hace falta crearla
      throw new HttpException(
        {
          status: 404,
          error: 'La categoria ya existe',
        },
        404,
      );
    } else {
      const CategoriaCreada = await this.prisma.categorias.create({
        data: createCategoriaDto,
      });

      return {
        success: true,
        data: CategoriaCreada,
      };
    }

    return await this.prisma.categorias.create({
      data: {
        nombre_categoria: createCategoriaDto.nombre_categoria,
        estado: createCategoriaDto.estado ?? true, // 👈 default a true si no viene
      },
    });
  }

  // Listar categorías
  async findAll() {
    const resultadosCategorias = await this.prisma.categorias.findMany({
      orderBy: [{ nombre_categoria: 'desc' }],
    })
    if(resultadosCategorias.length === 0){
      throw new HttpException(
        {
          status: false,
          error: 'categoria no encontrada',
        },
        404,
      );
    }else{
      return{
        "success": true,
        "data": resultadosCategorias,
      }
    }
  }

  // Buscar categoría por id
  async findOne(id: number) {
    let marca = await this.prisma.categorias.findFirst({
      where: { id_categoria: id },
      orderBy: [{ nombre_categoria: 'asc' }, { id_categoria: 'desc' }],
    });

    if (!marca) {
      throw new HttpException(
        {
          status: 404,
          error: 'Categoria no encontrada',
        },
        404,
      );
    } else {
      return marca;
    }
  }

 // Actualizar categoría
async update(id: number, UpdateCategoriaDto: UpdateCategoriaDto) {
  // 1. Buscar la categoría a actualizar por id
  const categoria = await this.findOne(id);

  // 2. Si no existe lanzar HttpException
  if (!categoria) {
    throw new HttpException(
      {
        status: 404,
        error: 'Categoria no encontrada',
      },
      404,
    );
  }

  // 3. Si existe, actualizarla en la DB
  const categoriaActualizada = await this.prisma.categorias.update({
    where: { id_categoria: id },
    data: UpdateCategoriaDto,
  });

  // 4. Devolver la categoría actualizada
  return categoriaActualizada;
}


  // Eliminar categoría
  async remove(id: number) {
    const categorias = await this.findOne(id);

    if (!categorias) {
      throw new HttpException(
        {
          success: false,
          error: 'Categoria no encontrada',
        },
        404,
      );
    }else{
        await this.prisma.categorias.delete({
      where: { id_categoria: id },
    });

    return {
      success: true,
      deleted_id: id,
    };
  }
}
}
  