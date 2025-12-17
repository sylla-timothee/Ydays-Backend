import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { CreateRegisterDto } from './dto/create-register.dto';
import { UpdateRegisterDto } from './dto/update-register.dto';
import { RemoveRegisterDto } from './dto/remove-registe.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class RegisterService {
  constructor(private readonly userRepository: Repository<User>) {}

  async create(createRegisterDto: CreateRegisterDto) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      const hashedPassword = await bcrypt.hash(createRegisterDto.password, 10);

      const newUser = this.userRepository.create({
        name: createRegisterDto.name,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        password: hashedPassword,
        createdAt: new Date(),
      });

      await this.userRepository.save(newUser);

      return {
        message: 'Utilisateur créé avec succès',
        user: newUser,
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(
        'Erreur lors de la création de l’utilisateur',
      );
    }
  }
  async update(id: number, updateRegisterDto: UpdateRegisterDto) {
    try {
      // Si un nouveau mot de passe est fourni, le hasher
      if (updateRegisterDto.password) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        updateRegisterDto.password = await (bcrypt as any).hash(
          updateRegisterDto.password,
          10,
        );
      }

      const result = await this.userRepository.update(id, updateRegisterDto);

      if (result && result.affected === 0) {
        throw new NotFoundException(`Utilisateur avec id ${id} introuvable`);
      }

      return { message: 'Utilisateur mis à jour avec succès' };
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        "Erreur lors de la mise à jour de l'utilisateur",
      );
    }
  }

  async remove(removeRegisterDto: RemoveRegisterDto) {
    try {
      const result = await this.userRepository.delete(removeRegisterDto.id);
      if (result && result.affected === 0) {
        throw new NotFoundException(
          `Utilisateur avec id ${removeRegisterDto.id} introuvable`,
        );
      }

      return { message: 'Utilisateur supprimé avec succès' };
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        'Erreur lors de la suppression de l’utilisateur',
      );
    }
  }
}
